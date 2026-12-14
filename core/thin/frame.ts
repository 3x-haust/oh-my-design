import { existsSync } from 'node:fs';
import { browserEvaluationExpression } from '../ref/browser-evaluation.ts';
import { resolveRenderTarget } from '../render/serve.ts';
import { VIEWPORTS } from './capture.ts';
import { localPreview } from './entry.ts';
import { ThinError } from './state.ts';

// Runs in Chromium. All distances are rendered CSS pixels, including transformed slide coordinates.
async function measureFrame(selector: string) {
  // Settle entrance motion before measuring. Finishing it only during the screenshot would
  // capture the final slide at the moving slide's earlier coordinates.
  await document.fonts.ready;
  for (const animation of document.getAnimations()) {
    if (animation.playState !== 'running') continue;
    const end = animation.effect?.getComputedTiming().endTime;
    if (animation.playbackRate && Number.isFinite(end)) animation.finish();
    else animation.pause();
  }
  const visible = (el: Element) => !el.closest('[aria-hidden="true"],[inert]') &&
    el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  const frames = [...document.querySelectorAll(selector)].filter(visible);
  const root = frames[0];
  if (!root || frames.length !== 1) throw new Error(`--frame needs one visible frame, found ${frames.length}: ${selector}`);
  // Scroll the document only. scrollIntoView also scrolls overflow:hidden ancestors,
  // which can hide a viewer crop or change which part of a slide appears missing.
  const initial = root.getBoundingClientRect();
  if (initial.top < 0 || initial.left < 0 || initial.bottom > innerHeight || initial.right > innerWidth) {
    window.scrollBy({ top: initial.top, left: initial.left, behavior: 'instant' });
  }
  await document.fonts.ready;
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const box = root.getBoundingClientRect();
  const clip = { x: box.x, y: box.y, width: box.width, height: box.height };
  const edges = ['left', 'right', 'top', 'bottom'] as const;
  const overflow = (r: DOMRect, limit: DOMRect, container?: Element) => {
    const css = container && getComputedStyle(container);
    const distances = [limit.left - r.left, r.right - limit.right, limit.top - r.top, r.bottom - limit.bottom];
    return distances.flatMap((distance, i) => {
      if (css && (i < 2 ? css.overflowX : css.overflowY) === 'visible') return [];
      return distance > 1 ? [`${edges[i]} ${Math.round(distance)}px`] : [];
    });
  };
  const outside = new Set(overflow(box, new DOMRect(0, 0, innerWidth, innerHeight)));
  for (let el = root.parentElement; el && el !== document.documentElement; el = el.parentElement) {
    for (const edge of overflow(box, el.getBoundingClientRect(), el)) outside.add(edge);
  }
  const tells = new Set<string>();
  const inspect = (el: Element, label: string, rects: DOMRect[], kind: string) => {
    if (!visible(el) || el.closest('defs,clipPath,mask,symbol,.sr-only,.visually-hidden')) return;
    const report = (boundary: Element) => {
      const limit = boundary === root ? box : boundary.getBoundingClientRect();
      for (const rect of rects) {
        if (!rect.width || !rect.height) continue;
        const excess = overflow(rect, limit, boundary === root ? undefined : boundary);
        if (!excess.length) continue;
        const where = boundary === root ? 'frame' : boundary.localName;
        tells.add(`tell [frame-${kind}-clip] "${label.slice(0, 72)}" crosses ${where} ${excess.join(', ')}`);
        return true;
      }
      return false;
    };
    if (report(root)) return;
    for (let parent: Element | null = el; parent && parent !== root; parent = parent.parentElement) {
      if (getComputedStyle(parent).overflow !== 'visible' && report(parent)) break;
    }
  };
  // Range rectangles include unused font ascenders and descenders. Refine single horizontal
  // runs using ink bounds so that tight display type does not look clipped.
  const ctx = document.createElement('canvas').getContext('2d');
  const textRects = (el: Element, label: string, range: Range) => {
    const rects = [...range.getClientRects()];
    if (!ctx || rects.length !== 1) return rects;
    const css = getComputedStyle(el);
    if (css.writingMode !== 'horizontal-tb' || css.textTransform !== 'none') return rects;
    const rect = rects[0]!;
    ctx.font = css.font || `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    const metrics = ctx.measureText(label);
    let scale = rect.height / (metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent);
    let baseline = rect.y + metrics.fontBoundingBoxAscent * scale;
    if (el instanceof SVGTextContentElement) {
      const matrix = el.getScreenCTM();
      if (!matrix || matrix.b || matrix.c || matrix.d <= 0 || !el.getNumberOfChars() ||
          !['auto', 'alphabetic'].includes(css.dominantBaseline)) return rects;
      const origin = el.getStartPositionOfChar(0);
      if (origin.y !== el.getEndPositionOfChar(el.getNumberOfChars() - 1).y) return rects;
      scale = matrix.d;
      baseline = origin.matrixTransform(matrix).y;
    }
    if (!Number.isFinite(scale) || scale <= 0) return rects;
    const top = metrics.actualBoundingBoxAscent * scale;
    const bottom = metrics.actualBoundingBoxDescent * scale;
    return [new DOMRect(rect.x, baseline - top, rect.width, top + bottom)];
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node && tells.size < 12; node = walker.nextNode()) {
    const text = node.textContent ?? '';
    const label = text.trim();
    const el = node.parentElement;
    if (!label || !el || el.closest('script,style,title,desc')) continue;
    range.setStart(node, text.indexOf(label));
    range.setEnd(node, text.trimEnd().length);
    inspect(el, label, textRects(el, label, range), 'text');
  }
  // Leave backgrounds, unlabelled artwork and decorative bleed alone.
  for (const el of root.querySelectorAll('img[alt],svg[role="img"][aria-label]')) {
    if (tells.size >= 12) break;
    const label = (el.getAttribute('alt') || el.getAttribute('aria-label'))?.trim();
    if (label && !el.matches('[role="presentation"],[role="none"]')) inspect(el, label, [el.getBoundingClientRect()], 'image');
  }
  return { clip, outside: [...outside], tells: [...tells] };
}

/** Inspect a single local artboard without clicking viewer controls or applying website breakpoints. */
export async function inspectFrame(target: string, selector: string, capture = false) {
  if (!selector.trim()) throw new ThinError('--frame needs a CSS selector');
  const hash = /^https?:/.test(target) || existsSync(target) ? -1 : target.indexOf('#');
  const resolved = await resolveRenderTarget(hash < 0 ? target : target.slice(0, hash));
  try {
    const url = resolved.url + (hash < 0 ? '' : target.slice(hash));
    if (!localPreview(new URL(url))) throw new ThinError('--frame takes a local preview or built HTML only');
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    try {
      const page = await browser.newPage({ viewport: VIEWPORTS.desktop, reducedMotion: 'reduce', serviceWorkers: 'block' });
      await page.route('**/*', route => localPreview(new URL(route.request().url())) ? route.continue() : route.abort());
      const response = await page.goto(url, { waitUntil: 'load' });
      if (response && !response.ok()) throw new ThinError(`could not load frame: HTTP ${response.status()}`);
      await page.waitForFunction(css => document.querySelector(css) !== null, selector, { timeout: 2500 })
        .catch(() => { throw new ThinError(`--frame needs a matching CSS selector: ${selector}`); });
      const measure = () => page.evaluate<Awaited<ReturnType<typeof measureFrame>>>(
        browserEvaluationExpression(measureFrame.toString(), [selector]));
      let result = await measure();
      const width = Math.max(VIEWPORTS.desktop.width, Math.ceil(result.clip.width));
      const height = Math.max(VIEWPORTS.desktop.height, Math.ceil(result.clip.height));
      if (width * height > 32_000_000 || Math.max(width, height) > 14_000) throw new ThinError('oversized frame');
      if (width > VIEWPORTS.desktop.width || height > VIEWPORTS.desktop.height) {
        await page.setViewportSize({ width, height });
        result = await measure();
      }
      const { clip, outside, tells } = result;
      if (clip.width < 1 || clip.height < 1) throw new ThinError('empty frame');
      if (outside.length) {
        const message = `viewer clips the selected frame: ${outside.join(', ')}`;
        if (capture) throw new ThinError(message);
        tells.unshift(`tell [frame-viewer-clip] ${message}`);
      }
      const png = capture ? await page.screenshot({ clip }) : undefined;
      return { tells, png };
    } finally { await browser.close(); }
  } finally { await resolved.close(); }
}
