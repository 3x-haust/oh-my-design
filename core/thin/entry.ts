import { localPreview } from '../render/page-health.ts';
import type { Browser, Page } from 'playwright';
import { VIEWPORTS } from './capture.ts';
import { taskOrderHint } from './task-order.ts';
import { inspectHeadline } from './headline.ts';

export const DEFAULT_SIZES = { compact: { width: 360, height: 640 }, ...VIEWPORTS };
export const ENTRY_SIZES = { ...DEFAULT_SIZES, narrow: { width: 320, height: 568 }, tablet: { width: 768, height: 1024 } };
export type TrialView = keyof typeof ENTRY_SIZES;

export { localPreview } from '../render/page-health.ts';

/** Observe the untouched screen. No action inference or extra clicks on a user's page. */
export async function inspectEntry(page: Page, view: TrialView): Promise<string[]> {
  await page.waitForFunction(() => document.fonts.status === 'loaded', undefined, { timeout: 2500 });
  const issues = await page.evaluate(() => {
    const controls = 'button, a[href], select, input, textarea, [role="button"], [role="link"]';
    const headings = [...document.querySelectorAll('h1,[role="heading"][aria-level="1"]')];
    const visible = new Set([...headings, ...document.querySelectorAll(controls)].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight &&
        !el.closest('[inert],[aria-hidden="true"]') && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    }));
    const headline = headings.findIndex(el => visible.has(el));
    const covered: string[] = [];
    for (const el of visible) {
      if (!el.matches(controls) || el.matches(':disabled,[aria-disabled="true"]') || getComputedStyle(el).pointerEvents === 'none') continue;
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const cover = hit?.closest(controls);
      // Ignore icons, nested controls and deliberate modal overlays.
      if (!cover || el.contains(cover) || cover.contains(el) ||
          cover.closest('dialog[open],[aria-modal="true"]') !== el.closest('dialog[open],[aria-modal="true"]')) continue;
      if (hit?.closest('label')?.control === el) continue;
      const label = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('name') || el.localName)
        .replace(/\s+/g, ' ').trim().slice(0, 60);
      covered.push(`"${label}" centre receives hits on ${cover.localName}`);
      if (covered.length === 3) break;
    }
    return { headline, covered, korean: /\p{Script=Hangul}/u.test(document.body.innerText) };
  });
  const hints = issues.covered.map(message => `tell [control-overlap] ${view}: ${message}`);
  const stack = await taskOrderHint(page);
  if (stack) hints.push(`tell [metric-stack] ${view}: ${stack}`);
  if (issues.headline !== -1) {
    const heading = page.locator('h1,[role="heading"][aria-level="1"]').nth(issues.headline);
    const { lines } = await inspectHeadline(heading);
    lines.forEach((line, index) => {
      if (line.inlineSplit) hints.push(`tell [KO-MIDWORD-WRAP] ${view}: headline wraps across inline text at ${line.inlineSplit} on line ${index + 1}`);
      if (line.possiblyCovered) hints.push(`tell [headline-clip] ${view}: line ${index + 1} possibly clipped or covered "${line.text.slice(0, 80)}"`);
    });
  }
  if (issues.korean) {
    const { koreanHints } = await import('./korean.ts');
    hints.push(...await koreanHints(page, view));
  }
  return hints;
}

/** Reuse the loaded desktop page. Fresh touch contexts exercise CSS and JS breakpoints independently. */
export async function entryHints(browser: Browser, desktop: Page, url: string): Promise<string[]> {
  if (!localPreview(new URL(url))) return [];
  const hints = await inspectEntry(desktop, 'desktop');
  for (const view of ['narrow', 'compact', 'mobile', 'tablet'] as const) {
    const page = await browser.newPage({ viewport: ENTRY_SIZES[view], isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    try {
      await page.route('**/*', route => localPreview(new URL(route.request().url())) ? route.continue() : route.abort());
      await page.goto(url, { waitUntil: 'load', timeout: 15_000 });
      await page.waitForTimeout(250);
      hints.push(...await inspectEntry(page, view));
    } finally { await page.context().close(); }
  }
  return hints;
}
