import type { Locator, Page } from 'playwright';
import { browserCallback, browserEvaluationExpression } from '../ref/browser-evaluation.ts';

// Observe only the untouched local screen. A summary may be the job itself. Ask for
// review only if a stack of passive figures precedes and displaces an actual control.
function metricStack(action?: Element) {
  const main = 'main,[role="main"]';
  const scope = (action ? action.closest(main) : document.querySelector(main)) ?? document.body;
  if (!scope) return null;
  const controls = 'button,input,select,textarea,a[href],summary,[role="button"],[role="checkbox"],[role="link"],[role="switch"]';
  const visible = (el: Element) => !el.closest('[hidden],[inert],[aria-hidden="true"],nav,[role="navigation"]') &&
    el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  const rect = (el: Element) => el.getBoundingClientRect();
  let top = Infinity;
  if (action) {
    if (!visible(action)) return null;
    top = rect(action).top;
  } else {
    for (const el of scope.querySelectorAll(controls)) {
      if (!visible(el) || el.matches(':disabled,[aria-disabled="true"]')) continue;
      const r = rect(el);
      if (r.width <= 4 || r.height <= 4 || r.bottom <= 0 || r.left >= innerWidth || r.right <= 0) continue;
      if (r.top < innerHeight / 2) return null;
      top = Math.min(top, r.top);
    }
  }
  if (!Number.isFinite(top) || top < innerHeight / 2) return null;
  const metric = (panel: Element) => {
    if (panel.matches(controls) || [...panel.querySelectorAll(controls)].some(visible)) return false;
    const texts = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
    let number = 0, label = Infinity, scanned = 0;
    for (let node = texts.nextNode(); node && scanned++ < 40; node = texts.nextNode()) {
      const el = node.parentElement, text = node.textContent?.trim();
      if (!text || !el || el.closest('svg,script,style') || !visible(el)) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (/^[+−-]?[\p{Sc}]?\s*\d[\d.,:]*\s*(?:%|\p{L}{1,4})?$/u.test(text)) number = Math.max(number, size);
      else if (/\p{L}/u.test(text)) label = Math.min(label, size);
    }
    return number >= 20 && number >= label * 1.3;
  };
  const nodes = document.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT);
  let scanned = 0;
  for (let group: Element | null = scope; group && scanned++ < 400; group = nodes.nextNode() as Element | null) {
    if (group.childElementCount < 3 || group.childElementCount > 16 || !visible(group)) continue;
    const panels = [...group.children].filter(el => visible(el) && rect(el).width >= 0.65 * innerWidth);
    for (let i = 0; i + 2 < panels.length; i++) {
      const stack = panels.slice(i, i + 3);
      const boxes = stack.map(rect);
      const start = boxes[0]!, end = boxes[2]!;
      if (start.top < -1 || start.top > innerHeight * 0.36 || end.bottom > top + 1 ||
          end.bottom - start.top < innerHeight * 0.32 || start.height < 60) continue;
      if (!boxes.every((box, n) => {
        const gap = n ? box.top - boxes[n - 1]!.bottom : 0;
        return gap >= -1 && gap <= 32 && Math.abs(box.left - start.left) <= 8 &&
          Math.abs(box.width - start.width) <= 16 && Math.abs(box.height - start.height) <= start.height * 0.25;
      })) continue;
      if (stack.every(metric)) return { height: Math.round(end.bottom - start.top), top: Math.round(top) };
    }
  }
  return null;
}

export async function taskOrderHint(page: Page, action?: Locator) {
  const stack = action ? await action.evaluate(browserCallback(metricStack))
    : await page.evaluate<ReturnType<typeof metricStack>>(browserEvaluationExpression(metricStack.toString()));
  if (!stack) return;
  return `three passive metrics take ${stack.height}px before the action at y=${stack.top}px. Try the task first and move supporting figures to its result or a compact summary.`;
}
