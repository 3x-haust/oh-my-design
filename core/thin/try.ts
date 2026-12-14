import { chromium, type Locator, type Page } from 'playwright';
import { presentation as outcomeState, RESULT_STABILITY_MS } from '../probe/presentation.ts';
import { resolveRenderTarget } from '../render/serve.ts';
import { DEFAULT_SIZES, ENTRY_SIZES as SIZES, localPreview, type TrialView } from './entry.ts';
import { taskOrderHint } from './task-order.ts';
import { inspectHeadline } from './headline.ts';
import type { ProjectWriteAdapter } from '../runtime/project-write.ts';
import { put, ThinError } from './state.ts';

export type { TrialView } from './entry.ts';

type Study = { name: string; writer: ProjectWriteAdapter; returnTo?: { action: string; marker: string } };
const snapshot = (page: Page) => page.screenshot({ scale: 'css', timeout: 5000 });

/** Measure the entry before Playwright can scroll a buried button into view. A real tap/click
 * must reveal a new result or change an existing one to the declared text. Unrelated mutations and network traffic don't count. */
async function attempt(page: Page, url: string | null, view: TrialView, action: string, expect: string, reload: boolean, headline?: string, exactText?: string, study?: Study) {
  const viewport = SIZES[view];
  const result = { view, ...viewport, clearedHover: undefined as boolean | undefined,
    headline: undefined as Awaited<ReturnType<typeof inspectHeadline>> | undefined,
    study: undefined as { before: string; after: string; returned?: string } | undefined,
    metricStack: undefined as string | undefined,
    top: null as number | null, bottom: null as number | null,
    actionSize: null as { width: number; height: number } | null };
  const fail = (reason: string) => ({ ...result, ok: false, reason });
  if (url !== null) {
    const response = await page.goto(url, { waitUntil: 'load', timeout: 15000 });
    if (response && !response.ok()) return fail(`HTTP ${response.status()}`);
  }
  if (!localPreview(new URL(page.url()))) return fail('action requires a local preview');
  const candidates = page.locator(action);
  const button = candidates.filter({ visible: true });
  const outcome = page.locator(expect).filter({ visible: true });
  await button.first().waitFor({ state: 'visible', timeout: 3500 }).catch(() => undefined);
  await page.evaluate(async () => { await document.fonts.ready; });
  if (headline) result.headline = await inspectHeadline(page.locator(headline));
  const count = await button.count();
  if (!count && await candidates.count()) return fail('action hidden');
  if (count !== 1) return fail(`action matched ${count} visible elements, expected one`);
  if (!await button.isEnabled()) return fail('action disabled');
  const expected = exactText === undefined ? {} : { exactText };
  if (await outcomeState(outcome, expected) === 'exposed') return fail('outcome already visible before action');
  const marker = study?.returnTo && page.locator(study.returnTo.marker).filter({ visible: true });
  if (marker && await marker.count() !== 1) return fail('choose one visible starting selection for --restore');
  const original = marker && (await marker.innerText()).trim();
  if (marker && (!original || await outcomeState(marker, { exactText: original }) !== 'exposed')) {
    return fail('--restore needs a readable selection with text');
  }
  const before = study && await snapshot(page);
  const box = await button.evaluate(element => {
    const rect = element.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right,
      filter: getComputedStyle(element).filter,
      visible: element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
      hit: hit !== null && element.contains(hit), cover: hit?.tagName.toLowerCase() };
  });
  result.top = Math.round(box.top);
  result.bottom = Math.round(box.bottom);
  result.actionSize = { width: Math.round(box.right - box.left), height: Math.round(box.bottom - box.top) };
  if (!box.visible) return fail('action invisible');
  if (box.top >= viewport.height / 2) result.metricStack = await taskOrderHint(page, button);
  if (box.bottom > viewport.height + 1 || box.top < -1 || box.left < -1 || box.right > viewport.width + 1) {
    return fail('action outside first screen');
  }
  if (!box.hit) return fail(`action centre clipped or covered by ${box.cover ?? 'another layer'}`);
  try {
    if (view === 'desktop') await button.click({ timeout: 2000 });
    else await button.tap({ timeout: 2000 });
  } catch { return fail('action not interactive'); }
  // Chromium considers even a brightness-only hover filter obscured. A tap
  // can leave :hover latched too. Leave the viewport only if the activated
  // control itself now represents the result. Still require paint visibility.
  const clearHover = async () => {
    // Touch emulation can keep the computed style even after :hover no longer matches.
    const filter = await button.and(outcome).evaluateAll(nodes =>
      nodes.length === 1 ? getComputedStyle(nodes[0]!).filter : '');
    const brightness = /^brightness\(([\d.]+)\)$/.exec(filter);
    if (filter !== box.filter && brightness && Number(brightness[1]) >= 1) {
      await page.mouse.move(-1, -1);
      result.clearedHover = true;
    }
  };
  const settle = reload || exactText !== undefined || !!study;
  const failure = await waitForOutcome(outcome, expected, settle, clearHover);
  // A failed visibility check can be the most revealing pair. Capture only the
  // local response, before reload. A pair is evidence, never a passing verdict.
  if (study && before && localPreview(new URL(page.url()))) {
    const after = await snapshot(page);
    const prefix = `.omd/work/studies/${study.name}-${view}`;
    result.study = { before: prefix + '-before.png', after: prefix + '-after.png' };
    put(study.writer, result.study.before, before);
    put(study.writer, result.study.after, after);
  }
  if (failure) return fail(failure);
  if (reload) {
    const response = await page.reload({ waitUntil: 'load', timeout: 15000 });
    if (response && !response.ok()) return fail(`reload HTTP ${response.status()}`);
    const lost = await waitForOutcome(outcome, expected, true);
    if (lost) return fail(`after reload: ${lost}`);
  }
  if (study?.returnTo && result.study && original) {
    // Use the app's own way back, in this tab. Never load a fresh copy to simulate a return.
    const { action: back, marker: restore } = study.returnTo;
    const returned: { ok: boolean; reason: string } = await attempt(page, null, view, back, restore, false, undefined, original);
    if (localPreview(new URL(page.url()))) {
      result.study.returned = `.omd/work/studies/${study.name}-${view}-returned.png`;
      put(study.writer, result.study.returned, await snapshot(page));
    }
    if (!returned.ok) return fail(`return: ${returned.reason}`);
    return { ...result, ok: true, reason: 'original selection visible again after return' };
  }
  if (exactText !== undefined) return { ...result, ok: true, reason: reload ? 'exact result text retained after reload' : 'new exact result text in view' };
  return { ...result, ok: true, reason: reload ? 'result in view after reload' : 'new result in view' };
}

async function waitForOutcome(outcome: Locator, expected: { exactText?: string }, settle: boolean, clearHover?: () => Promise<void>) {
  const until = Date.now() + 3000;
  let appeared = false, mismatch = false, interrupted = false, clipped = false;
  let since: number | undefined;
  do {
    // A touch can return while Chromium is replacing the document. Retry only
    // the observation in the new document, never the action that started it.
    let state: Awaited<ReturnType<typeof outcomeState>>;
    try {
      state = await outcomeState(outcome, expected);
      if (state === 'obscured' && clearHover) {
        await clearHover();
        clearHover = undefined;
      }
    } catch (error) {
      if (!(error instanceof Error && /Execution context was destroyed|Cannot find context with specified id/.test(error.message))) throw error;
      state = 'absent';
    }
    // Saving and restoring are both asynchronous. A transient optimistic
    // value can disappear before the app reconciles with storage.
    if (state === 'exposed') {
      since ??= Date.now();
      if (!settle || Date.now() - since >= RESULT_STABILITY_MS) return null;
    } else {
      interrupted ||= since !== undefined;
      since = undefined;
      mismatch ||= state === 'text mismatch';
      clipped ||= state === 'clipped feedback';
    }
    appeared ||= state !== 'absent';
    await new Promise(resolve => setTimeout(resolve, 80));
  } while (Date.now() < until);
  if (interrupted || since !== undefined) return 'result did not stay visible and stable';
  if (clipped) return 'result text clipped';
  if (mismatch) return 'result text did not match the expected value';
  return appeared ? 'result not in view or covered' : 'expected result did not appear';
}

export async function tryEntry(target: string, action: string, expect: string, view?: TrialView, reload = false, headline?: string, exactText?: string, study?: Study) {
  if (exactText !== undefined && !exactText.trim()) throw new ThinError('--expect-text needs non-empty text');
  if (study && !/^[a-zA-Z0-9가-힣_-]{1,48}$/.test(study.name)) throw new ThinError('invalid --study name');
  const resolved = await resolveRenderTarget(target);
  try {
    if (!localPreview(new URL(resolved.url))) throw new ThinError('thin try takes a local preview or built HTML only');
    const browser = await chromium.launch({ headless: true });
    try {
      const trials = [];
      for (const name of view ? [view] : Object.keys(DEFAULT_SIZES) as TrialView[]) {
        const page = await browser.newPage({ viewport: SIZES[name], hasTouch: name !== 'desktop',
          isMobile: name !== 'desktop', serviceWorkers: 'block' });
        try {
          await page.route('**/*', route => localPreview(new URL(route.request().url())) ? route.continue() : route.abort());
          trials.push(await attempt(page, resolved.url, name, action, expect, reload, headline, exactText, study));
        } finally { await page.context().close(); }
      }
      return { action, expect, verification: exactText === undefined ? 'visibility' : 'exact-text', reload, trials, ok: trials.every(t => t.ok) };
    } finally { await browser.close(); }
  } finally { await resolved.close(); }
}
