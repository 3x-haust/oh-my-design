import type { Locator } from 'playwright';
import { browserCallback } from '../ref/browser-evaluation.ts';

// A saved value must outlast an immediate optimistic update or fallback render.
export const RESULT_STABILITY_MS = 350;

type Expected = { text?: string; exactText?: string; focus?: boolean };
type Presentation = 'absent' | 'obscured' | 'clipped feedback' | 'not focused' | 'text mismatch' | 'exposed';

// Hit testing misses pointer-transparent overlays. Chromium tracks paint visibility,
// but regards a covering pseudo-element as part of the element it obscures.
function inspect(elements: Element[], expected: Expected): Presentation | Promise<Presentation> {
  if (!elements.length) return 'absent';
  // Chromium counts a native focus ring touching a neighbouring alert as
  // occlusion. Only accept plain feedback if no other box can cover it.
  function touchesFocusRing(el: Element) {
    const control = document.activeElement;
    if (!control?.matches(':focus-visible') || getComputedStyle(control).outlineStyle !== 'auto' ||
        el.childElementCount || !el.textContent?.trim()) return false;
    const a = control.getBoundingClientRect(), b = el.getBoundingClientRect();
    if (a.bottom !== b.top || a.right <= b.left || a.left >= b.right) return false;
    const nodes = document.getElementsByTagName('*');
    if (nodes.length > 500) return false;
    for (const node of nodes) {
      const style = getComputedStyle(node);
      if (style.display === 'none') continue;
      if (node.shadowRoot || ['::after', '::before'].some(pseudo => getComputedStyle(node, pseudo).content !== 'none')) return false;
      if (node.contains(el)) {
        if (style.opacity !== '1' || style.filter !== 'none' || style.transform !== 'none' || style.clipPath !== 'none') return false;
        continue;
      }
      const r = node.getBoundingClientRect();
      if (r.width && r.height && r.top < b.bottom && r.bottom > b.top && r.left < b.right && r.right > b.left) return false;
    }
    return true;
  }

  const normalize = (text: string) => text.trim().replace(/\s+/gu, ' ');
  const candidates: Element[] = [];
  let failure: Presentation = 'obscured';
  for (const el of elements) {
    if (expected.focus && !el.matches(':focus')) { failure = 'not focused'; continue; }
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    if (expected.text !== undefined || expected.exactText !== undefined) {
      const rendered = el instanceof HTMLElement ? el.innerText : el.textContent ?? '';
      if (expected.exactText !== undefined ? normalize(rendered) !== normalize(expected.exactText) : !rendered.includes(expected.text!)) {
        failure = 'text mismatch';
        continue;
      }
    }
    const r = el.getBoundingClientRect();
    const left = Math.max(0, r.left), right = Math.min(innerWidth, r.right);
    const top = Math.max(0, r.top), bottom = Math.min(innerHeight, r.bottom);
    if (right <= left || bottom <= top) continue;
    const x = r.width > innerWidth ? (left + right) / 2 : r.left + r.width / 2;
    const y = r.height > innerHeight ? (top + bottom) / 2 : r.top + r.height / 2;
    if (x < left || x >= right || y < top || y >= bottom) continue;
    const hit = document.elementFromPoint(x, y);
    const style = getComputedStyle(el);
    if ((!hit || !el.contains(hit)) && style.pointerEvents !== 'none') continue;
    const mask = getComputedStyle(el, '::after');
    if (style.position !== 'static' && mask.position === 'absolute' && /^"\s*"$/.test(mask.content) &&
        mask.display !== 'none' && mask.visibility === 'visible' && mask.opacity === '1' &&
        parseFloat(mask.width) >= el.clientWidth - 1 && parseFloat(mask.height) >= el.clientHeight - 1 &&
        mask.transform === 'none' && mask.clipPath === 'none' && mask.backgroundColor.startsWith('rgb(') &&
        (mask.zIndex === 'auto' || Number(mask.zIndex) >= 0) &&
        [mask.top, mask.right, mask.bottom, mask.left].every(side => parseFloat(side) <= 0)) continue;
    candidates.push(el);
  }
  if (!candidates.length) return failure;
  return new Promise<Presentation>(resolve => {
    const observer = new IntersectionObserver(entries => {
      let state: Presentation = 'obscured';
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        // A visible centre can still leave the last line of a recovery instruction
        // below the viewport or under an overflow clip. Ignore empty padding.
        const feedback = entry.target.matches('[role="alert"],[role="status"]');
        if (feedback || expected.exactText !== undefined) {
          const clip = entry.intersectionRect;
          const text = document.createTreeWalker(entry.target, NodeFilter.SHOW_TEXT);
          const lines = document.createRange();
          let cut = false, painted = false, transparent = false;
          while (!cut && text.nextNode()) {
            if (!text.currentNode.textContent?.trim()) continue;
            lines.selectNodeContents(text.currentNode);
            const rects = [...lines.getClientRects()].filter(r => r.width && r.height);
            // innerText can include opacity-zero children. A text node
            // inside display:contents borrows the nearest real layout box.
            if (expected.exactText !== undefined) {
              const parent = text.currentNode.parentElement!;
              const style = getComputedStyle(parent);
              if (style.visibility !== 'visible') continue;
              let box: Element | null = parent;
              while (box && getComputedStyle(box).display === 'contents') box = box.parentElement;
              if (!box?.getClientRects().length) continue;
              if (!box.checkVisibility({ checkOpacity: true }) || style.fontSize === '0px' ||
                  (/^rgba\(.+, 0\)$/.test(style.webkitTextFillColor) && style.backgroundClip !== 'text')) {
                transparent = true;
                break;
              }
              // The target can be fully in view while a child truncates
              // part of the number with overflow:hidden or ellipsis.
              for (let at: Element | null = box; at && at !== entry.target; at = at.parentElement) {
                const css = getComputedStyle(at);
                if (css.display === 'inline' || css.display === 'contents' ||
                    (css.overflowX === 'visible' && css.overflowY === 'visible')) continue;
                const bounds = at.getBoundingClientRect();
                cut = rects.some(r =>
                  (css.overflowX !== 'visible' && (r.left < bounds.left - 1 || r.right > bounds.right + 1)) ||
                  (css.overflowY !== 'visible' && (r.top < bounds.top - 1 || r.bottom > bounds.bottom + 1)));
                if (cut) break;
              }
              if (cut) break;
              painted ||= rects.length > 0;
            }
            cut = rects.some(r => r.top < clip.top - 1 || r.bottom > clip.bottom + 1 || r.left < clip.left - 1 || r.right > clip.right + 1);
          }
          if (cut) { state = 'clipped feedback'; continue; }
          if (expected.exactText !== undefined && (!painted || transparent)) continue;
          if (feedback && 'isVisible' in entry && !entry.isVisible && touchesFocusRing(entry.target)) return finish('exposed');
        }
        if ('isVisible' in entry && entry.isVisible) return finish('exposed');
      }
      finish(state);
    }, { trackVisibility: true, delay: 100 } as IntersectionObserverInit);
    const timer = setTimeout(() => finish('obscured'), 300);
    function finish(state: Presentation) {
      clearTimeout(timer);
      observer.disconnect();
      resolve(state);
    }
    for (const el of candidates) observer.observe(el);
  });
}

export function presentation(locator: Locator, expected: Expected = {}) {
  return locator.evaluateAll(browserCallback(inspect), expected);
}
