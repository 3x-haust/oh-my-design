import type { Page } from 'playwright';
import type { Expectation, Step } from './index.ts';
import { presentation, RESULT_STABILITY_MS } from './presentation.ts';

export function pointerMode(width: number, requested?: 'touch' | 'mouse') {
  return requested ?? (width <= 768 ? 'touch' : 'mouse');
}

function inspectExpectation(page: Page, exp: Extract<Expectation, { selector: string }>) {
  return presentation(page.locator(exp.selector),
    exp.type === 'text' ? { text: exp.value } : exp.type === 'exact-text' ? { exactText: exp.value } : { focus: exp.type === 'focused' }).catch(() => 'unavailable');
}

export async function checkExpectation(page: Page, exp: Expectation, timeout?: number): Promise<boolean> {
  if (exp.type === 'url') return page.url().includes(exp.value);
  const el = page.locator(exp.selector).first();
  const options = timeout === undefined ? {} : { timeout };
  if (exp.type === 'focused' || exp.type === 'visible' || exp.type === 'text' || exp.type === 'exact-text') {
    return await inspectExpectation(page, exp) === 'exposed';
  }
  if (exp.type === 'hidden') return el.isHidden().catch(() => false);
  if (exp.type === 'attribute') {
    const actual = exp.name === 'value'
      ? await el.inputValue(options).catch(() => null)
      : await el.getAttribute(exp.name, options).catch(() => null);
    return actual === exp.value;
  }
  return false;
}

// A client-side transition can finish after click() returns. Check all expectations
// in the same polling round rather than accepting states from different renders.
export async function observe(page: Page, expectations: readonly Expectation[]) {
  const settle = expectations.some(exp => exp.type === 'exact-text');
  const until = Date.now() + 2500 + (settle ? RESULT_STABILITY_MS : 0);
  let since: number | undefined;
  for (;;) {
    const results = await Promise.all(expectations.map(async exp => {
      if (exp.type === 'visible' || exp.type === 'text' || exp.type === 'exact-text' || exp.type === 'focused') {
        const state = await inspectExpectation(page, exp);
        return state === 'exposed' ? { ok: true } : { ok: false, reason: `${exp.type} ${exp.selector}: ${state}` };
      }
      return { ok: await checkExpectation(page, exp, 200).catch(() => false) };
    }));
    const now = Date.now();
    if (results.every(result => result.ok)) {
      since ??= now;
      if (!settle || now - since >= RESULT_STABILITY_MS) return results;
      if (now >= until) return results.map((result, i) => expectations[i]?.type === 'exact-text'
        ? { ok: false, reason: 'exact text did not settle before timeout' } : result);
    } else {
      since = undefined;
      if (now >= until) return results;
    }
    await new Promise(resolve => setTimeout(resolve, 60));
  }
}

export async function perform(page: Page, step: Step, previous: Step | undefined, touch: boolean): Promise<string | undefined> {
  const target = step.selector ? page.locator(step.selector) : undefined;
  try {
    if (step.action === 'click') {
      if (touch) await target!.tap();
      else await target!.click();
      return;
    }
    const tabbed = previous?.action === 'press' && (previous.key === 'Tab' || previous.key === 'Shift+Tab');
    // Neither fill nor Locator.press may silently repair a broken tab order.
    if (tabbed && target && await presentation(target, { focus: true }) !== 'exposed') {
      return 'tab focus missed or obscured the declared target';
    }
    if (step.action === 'fill') {
      // fill alone writes through a modal. A trial checks reachability without
      // dispatching an undeclared click or opening a picker.
      if (!tabbed) {
        if (touch) await target!.tap({ trial: true });
        else await target!.click({ trial: true });
      }
      await target!.fill(step.value!);
    } else if (target && !tabbed) await target.press(step.key!);
    else await page.keyboard.press(step.key!);
  } catch {
    return step.action === 'click' && touch ? 'touch activation failed' : 'action failed';
  }
}
