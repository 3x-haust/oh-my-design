import type { Browser, Dialog, Page } from 'playwright';
import { ENTRY_SIZES, inspectEntry, localPreview, type TrialView } from './entry.ts';
import { resolveRenderTarget } from '../render/serve.ts';
import { findingLines, inspectLoadedPage, type PageFinding } from '../design/studio-page-check.ts';
import { inspectPreview, loadPreview, type watchLoad, type LoadIssue } from '../render/page-health.ts';
import { ThinError } from './state.ts';

/**
 * One final defect check for the thin loop, with no system file or stage record behind it: what nobody intends.
 * Layout and text defects come from the studio page observer (content wider than a phone, text off the edge, faint body
 * text, a logo on a box). Dead controls are probed by clicking every visible button-like control at desktop width and
 * watching for any effect: a change to the page, a request, a navigation, a scroll, a dialog or a new window.
 */
const PROBED = 'button:not([disabled]), [role="button"]:not([aria-disabled="true"]), input[type="button"], input[type="submit"], a:not([href]), a[href="#"], a[href^="javascript:"]';
const MAX_PROBED = 60;

declare global { interface Window { __omdThinMutations?: number; __omdThinObserver?: MutationObserver } }

async function probeControls(page: Page, url: string,
  health?: { monitor: ReturnType<typeof watchLoad>; issues: LoadIssue[] }): Promise<string[]> {
  const context = page.context();
  const dead: string[] = [];
  const mark = async (): Promise<number> => {
    return page.evaluate(selector => {
      const controls = [...document.querySelectorAll(selector)].filter(element => {
        const form = element.closest('form');
        const submits = element.matches('input[type="submit"], button:not([type]), button[type="submit"]') && form !== null;
        return !(submits && !form.checkValidity());
      });
      controls.forEach((element, index) => element.setAttribute('data-omd-thin-control', String(index)));
      return controls.length;
    }, PROBED);
  };
  const count = Math.min(await mark(), MAX_PROBED);
  let reset = false;
  for (let index = 0; index < count; index += 1) {
    if (reset) {
      health?.monitor.reset();
      const error = await loadPreview(page, url);
      if (error) throw new ThinError(error.message);
      if (Math.min(await mark(), MAX_PROBED) !== count) {
        // A client-rendered toolbar may mount after the document load event.
        await page.waitForTimeout(250);
        await mark();
      }
      reset = false;
    }
    const control = page.locator(`[data-omd-thin-control="${index}"]`).first();
    if (!(await control.isVisible().catch(() => false))) continue;
    reset = true;
    const label = (await control.evaluate(element => (element.getAttribute('aria-label') ?? element.textContent ?? element.getAttribute('title') ?? element.tagName)
      .replace(/\s+/g, ' ').trim().slice(0, 60)).catch(() => '')) || `control ${index + 1}`;
    await page.evaluate(() => {
      window.__omdThinMutations = 0;
      window.__omdThinObserver = new MutationObserver(records => { window.__omdThinMutations = (window.__omdThinMutations ?? 0) + records.length; });
      window.__omdThinObserver.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    });
    let requests = 0;
    let opened = false;
    let dialog = false;
    const onRequest = (): void => { requests += 1; };
    const onPage = (): void => { opened = true; };
    page.on('request', onRequest);
    context.on('page', onPage);
    const onDialog = (event: Dialog) => { dialog = true; void event.dismiss().catch(() => undefined); };
    page.once('dialog', onDialog);
    const before = { url: page.url(), scroll: await page.evaluate(() => window.scrollY) };
    await control.click({ timeout: 2_000, noWaitAfter: true }).catch(() => undefined);
    if (!requests && !opened && !dialog && page.url() === before.url) {
      await page.waitForFunction(scroll => (window.__omdThinMutations ?? 0) > 0 || window.scrollY !== scroll,
        before.scroll, { timeout: 300 }).catch(() => undefined);
    }
    page.off('dialog', onDialog);
    const after = await page.evaluate(() => {
      window.__omdThinObserver?.disconnect();
      return { mutations: window.__omdThinMutations ?? 0, scroll: window.scrollY };
    }).catch(() => ({ mutations: 1, scroll: before.scroll }));
    page.off('request', onRequest);
    context.off('page', onPage);
    if (health) {
      if (requests) await page.waitForLoadState('load', { timeout: 1500 }).catch(() => undefined);
      health.issues.push(...await health.monitor.issues());
    }
    const live = after.mutations > 0 || requests > 0 || opened || dialog || page.url() !== before.url || after.scroll !== before.scroll;
    if (!live) dead.push(label);
    for (const extra of context.pages().filter(other => other !== page)) await extra.close().catch(() => undefined);
  }
  return dead;
}

async function withPreview<T>(target: string, run: (browser: Browser, url: string) => Promise<T>) {
  const { chromium } = await import('playwright');
  const resolved = await resolveRenderTarget(target);
  try {
    const browser = await chromium.launch({ headless: true });
    try { return await run(browser, resolved.url); }
    finally { await browser.close(); }
  } finally { await resolved.close(); }
}

export async function deadControls(target: string): Promise<string[]> {
  return withPreview(target, async (browser, url) => {
    const page = await browser.newPage({ viewport: ENTRY_SIZES.desktop });
    const error = await loadPreview(page, url);
    if (error) throw new ThinError(error.message);
    await page.waitForTimeout(250);
    return probeControls(page, url);
  });
}

async function inspectView(browser: Browser, url: string, view: TrialView) {
  const local = localPreview(new URL(url));
  const touch = local && view !== 'desktop';
  const page = await browser.newPage({ viewport: ENTRY_SIZES[view], isMobile: touch, hasTouch: touch, serviceWorkers: 'block' });
  const findings: PageFinding[] = [];
  const hints: string[] = [];
  const dead: string[] = [];
  try {
    if (touch) await page.route('**/*', route => localPreview(new URL(route.request().url())) ? route.continue() : route.abort());
    const issues = await inspectPreview(page, url, async () => {
      if (local) hints.push(...await inspectEntry(page, view));
      if (view === 'desktop' || view === 'mobile') findings.push(...await inspectLoadedPage(page, view));
    }, async (monitor, findings) => {
      if (view === 'desktop') dead.push(...await probeControls(page, url, { monitor, issues: findings }));
    });
    return { view, issues, findings, hints, dead };
  } finally { await page.context().close(); }
}

/**
 * The template tells the page check can measure, which a cycle subtracts before it is shown: a small label above a heading, an
 * explanatory line under one, arrow glyphs on links. They are named, not enforced; one stays when this page's content needs it.
 */
export const THIN_TELLS: readonly string[] = ['eyebrow-label', 'heading-subline', 'link-arrows'];

export async function thinCheck(target: string): Promise<{ defects: string[]; tells: string[] }> {
  return withPreview(target, async (browser, url) => {
    const views: TrialView[] = localPreview(new URL(url)) ? ['desktop', 'narrow', 'compact', 'mobile', 'tablet'] : ['desktop', 'mobile'];
    const results = [];
    // Bound memory use. Keep diagnostics ordered even if a viewport finishes early.
    for (let i = 0; i < views.length; i += 3) {
      results.push(...await Promise.all(views.slice(i, i + 3).map(view => inspectView(browser, url, view))));
    }
    const findings = results.flatMap(result => result.findings);
    const dead = results.flatMap(result => result.dead);
    const failures = new Map<string, LoadIssue & { views: Set<TrialView> }>();
    for (const { issues, view } of results) {
      for (const issue of issues) {
        const key = issue.id + ':' + issue.message;
        const failure = failures.get(key) ?? { ...issue, views: new Set<TrialView>() };
        failure.views.add(view);
        failures.set(key, failure);
      }
    }
    const defects = [...failures.values()].map(({ id, message, views }) =>
      `defect [${id}] ${[...views].join(', ')}: ${message}`);
    defects.push(...findingLines(findings.filter(finding => finding.tier === 'defect')));
    if (dead.length) defects.push(`defect [dead-control] desktop: clicking these changed nothing (no page change, request, navigation or scroll): ${dead.map(label => `"${label}"`).join(', ')}`);
    return {
      defects,
      tells: [...results.flatMap(result => result.hints), ...findingLines(findings.filter(finding => finding.tier === 'convention' && THIN_TELLS.includes(finding.id)), 'tell')],
    };
  });
}
