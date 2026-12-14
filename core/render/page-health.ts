import { PNG } from 'pngjs';
import type { Frame, Page, Request, Response } from 'playwright';
import { browserCallback } from '../ref/browser-evaluation.ts';

export const localPreview = (url: URL) => url.protocol === 'file:' ||
  (['http:', 'https:'].includes(url.protocol) && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname));

export type LoadIssue = { id: 'page-load' | 'blank-page' | 'missing-asset' | 'asset-timeout' | 'page-error'; message: string };

function assetName(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'data:' || parsed.protocol === 'blob:') return parsed.protocol;
    return parsed.pathname.split('/').at(-1)?.slice(0, 120) || 'resource';
  } catch { return 'resource'; }
}

// Catch failures before navigation. A rejected request alone is not evidence of a
// missing image: responsive candidates, hidden copies and fallback URLs can fail.
export function watchLoad(page: Page) {
  const failed = new Map<string, string>();
  // HTTP errors can still commit a document. Bind them to the frame, not
  // just its URL: another preview may already have replaced the failed one.
  const failedFrames = new Map<Frame, { url: string; reason: string }>();
  function documentResponse(request: Request, reason?: string) {
    if (request.resourceType() !== 'document' || !localPreview(new URL(request.url()))) return;
    let frame: Frame;
    try { frame = request.frame(); } catch { return; } // Navigation may precede frame creation.
    if (frame === page.mainFrame()) return;
    if (reason) failedFrames.set(frame, { url: request.url(), reason });
    else failedFrames.delete(frame);
  }
  const brokenImages = new Set<string>();
  const localImages = new Map<string, Response>();
  const pending = new Set<Request>();
  const start = (request: Request) => {
    if (['image', 'script', 'stylesheet', 'font'].includes(request.resourceType())) pending.add(request);
  };
  const finish = (request: Request) => { pending.delete(request); };
  let crashed = false;
  const error = () => { crashed = true; };
  const record = (request: Request, reason: string) => {
    const type = request.resourceType();
    const url = request.url();
    documentResponse(request, reason);
    if (type === 'image') brokenImages.add(url.split('#')[0]!);
    if (['script', 'stylesheet', 'font'].includes(type)) failed.set(url, type + ' ' + assetName(url) + ' (' + reason + ')');
  };
  const failure = (request: Request) => {
    finish(request);
    if (request.failure()?.errorText !== 'net::ERR_ABORTED') record(request, 'failed to load');
  };
  const response = (res: Response) => {
    if (res.status() >= 400) record(res.request(), 'HTTP ' + res.status());
    else if (res.ok()) {
      documentResponse(res.request());
      if (res.request().resourceType() === 'image' && localPreview(new URL(res.url()))) {
        localImages.set(res.url(), res);
      }
      failed.delete(res.url());
      brokenImages.delete(res.url().split('#')[0]!);
      if (['image', 'script', 'stylesheet', 'font'].includes(res.request().resourceType()) &&
          res.headers()['content-type']?.startsWith('text/html')) record(res.request(), 'received HTML');
    }
  };
  page.on('request', start);
  page.on('requestfinished', finish);
  page.on('requestfailed', failure);
  page.on('response', response);
  page.on('pageerror', error);
  return {
    // Each control is tried on a fresh document. Keep evidence through the
    // click, including failures in frames initially hidden by the page.
    reset() {
      failed.clear();
      failedFrames.clear();
      brokenImages.clear();
      localImages.clear();
      pending.clear();
      crashed = false;
    },
    async issues(): Promise<LoadIssue[]> {
      // Never await a streaming response body. Polling APIs, sockets and
      // analytics do not belong to the render-critical request set.
      const deadline = Date.now() + 1200;
      while (pending.size && Date.now() < deadline) await page.waitForTimeout(40);
      const slow = [...pending].map(request => request.resourceType() + ' ' + assetName(request.url()));
      // A corrupt CSS image can return 200 and still have no decoded body in
      // Chromium. Read the completed response only, never refetch a resource.
      for (const [url, response] of localImages) {
        if (pending.has(response.request())) continue;
        localImages.delete(url);
        const sizes = await response.request().sizes().catch(() => null);
        if (!sizes || sizes.responseBodySize > 65536) continue;
        const bytes = await response.body().catch(() => null);
        if (bytes?.length === 0) brokenImages.add(url.split('#')[0]!);
      }
      const missing = new Set(failed.values());
      const broken = [...brokenImages];
      async function inspect(frame: Frame) {
        const { images, fonts } = await frame.evaluate(browserCallback(renderedFailures), broken);
        for (const url of images) missing.add('image ' + assetName(url));
        for (const family of fonts) missing.add('font ' + family + ' (failed to decode or load)');
        for (const child of frame.childFrames()) {
          const url = child.url();
          const errorPage = url.startsWith('chrome-error:');
          if (!url || (!errorPage && url !== 'about:srcdoc' && !localPreview(new URL(url)))) continue;
          // Check every ancestor before descending. A responsive copy may
          // still load a broken preview even while it has no visible box.
          try {
            const host = await child.frameElement();
            try {
              const visible = await host.evaluate(browserCallback((el: Element) =>
                el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && el.clientWidth > 0 && el.clientHeight > 0));
              if (!visible) continue;
            } finally { await host.dispose(); }
            const failure = failedFrames.get(child);
            if (failure && (errorPage || failure.url.split('#')[0] === url.split('#')[0])) {
              missing.add('iframe ' + assetName(failure.url) + ' (' + failure.reason + ')');
            } else if (!errorPage) await inspect(child);
          } catch (error) {
            if (!child.isDetached() && url === child.url()) throw error;
          }
        }
      }
      await inspect(page.mainFrame());
      const issues: LoadIssue[] = [...missing].slice(0, 8).map(message => ({ id: 'missing-asset', message }));
      if (slow.length) issues.push({ id: 'asset-timeout', message: 'still loading: ' + slow.slice(0, 5).join(', ') });
      if (crashed) issues.push({ id: 'page-error', message: 'uncaught exception while rendering the page' });
      return issues;
    },
    dispose() {
      page.off('request', start);
      page.off('requestfinished', finish);
      page.off('response', response);
      page.off('requestfailed', failure);
      page.off('pageerror', error);
    },
  };
}

function renderedFailures(broken: string[]) {
  const missing = new Set<string>();
  const visible = (el: Element) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  for (const img of document.images) {
    if (!visible(img) || !img.complete || img.naturalWidth > 0) continue;
    const src = img.currentSrc || img.getAttribute('src');
    if (src) missing.add(new URL(src, document.baseURI).href);
  }
  if (broken.length) {
    const failed = new Set(broken);
    for (const el of document.querySelectorAll('*')) {
      if (!visible(el)) continue;
      for (const pseudo of [null, '::before', '::after']) {
        const style = getComputedStyle(el, pseudo);
        if (pseudo && (style.content === 'none' || style.display === 'none' || style.visibility === 'hidden')) continue;
        for (const match of style.backgroundImage.matchAll(/url\("([^"]+)"\)/g)) {
          const url = match[1]!.split('#')[0]!;
          if (failed.has(url)) missing.add(url);
        }
      }
    }
  }
  return { images: [...missing], fonts: [...document.fonts].filter(font => font.status === 'error').map(font => font.family.slice(0, 80)) };
}

// Compare actual pixels, including canvas, SVG and CSS art. Treat a small,
// exactly repeating body texture with no foreground as an empty app shell.
async function blankViewport(page: Page) {
  const { width, height, data } = PNG.sync.read(await page.screenshot({ timeout: 3000 }));
  const stride = width * 4;
  if (data.subarray(4).equals(data.subarray(0, -4))) return true;
  const tile = await page.evaluate(browserCallback(() => {
    const body = document.body;
    if (!body || [...body.children].some(el => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
      el.getBoundingClientRect().height > 0)) return null;
    const size = /^(\d+)px (\d+)px$/.exec(getComputedStyle(body).backgroundSize);
    return size ? { x: Number(size[1]), y: Number(size[2]) } : null;
  }));
  if (!tile || tile.x < 1 || tile.y < 1 || tile.x > width / 4 || tile.y > height / 4) return false;
  const rows = tile.y * stride;
  if (!data.subarray(rows).equals(data.subarray(0, -rows))) return false;
  for (let offset = 0; offset < rows; offset += stride) {
    const row = data.subarray(offset, offset + stride);
    if (!row.subarray(tile.x * 4).equals(row.subarray(0, -tile.x * 4))) return false;
  }
  return true;
}

export async function loadPreview(page: Page, url: string): Promise<LoadIssue | undefined> {
  const response = await page.goto(url, { waitUntil: 'load', timeout: 8000 }).catch(() => undefined);
  if (response === undefined) return { id: 'page-load', message: 'navigation failed or timed out' };
  if (response && !response.ok()) return { id: 'page-load', message: 'HTTP ' + response.status() };
  if (page.url() === 'about:blank') return { id: 'page-load', message: 'no document loaded' };
}

export async function checkPaint(page: Page): Promise<LoadIssue | undefined> {
  // Background polling need not stop. Only an empty first paint warrants
  // another observation, never another navigation or activation.
  // Allow the initial render to replace a temporary loading screen.
  await page.waitForTimeout(600);
  if (!await blankViewport(page)) return;
  await page.waitForTimeout(600);
  if (await blankViewport(page)) return { id: 'blank-page', message: 'no visible content in the viewport after a second paint check' };
}

/** Keep network observations attached from navigation through lazy layout checks.
 * Only a loaded and visibly painted page is eligible for interaction probes. */
export async function inspectPreview(page: Page, url: string, inspect: () => Promise<void>,
  probe?: (monitor: ReturnType<typeof watchLoad>, issues: LoadIssue[]) => Promise<void>) {
  const monitor = watchLoad(page);
  try {
    const load = await loadPreview(page, url);
    if (load) return [load];
    const blank = await checkPaint(page);
    if (!blank) await inspect();
    const issues = await monitor.issues();
    if (blank) issues.unshift(blank);
    else if (probe) await probe(monitor, issues);
    return issues;
  } finally { monitor.dispose(); }
}
