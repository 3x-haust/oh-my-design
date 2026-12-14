import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { type ProjectWriteAdapter, requireProjectWriteAdapter } from '../runtime/project-write.ts';
import { pathToFileURL } from 'node:url';
import { checkExpectation, observe, perform, pointerMode } from './interaction.ts';

export { checkExpectation } from './interaction.ts';

export type Expectation =
  | { type: 'visible' | 'hidden' | 'focused'; selector: string }
  | { type: 'text' | 'exact-text'; selector: string; value: string }
  | { type: 'url'; value: string }
  | { type: 'attribute'; selector: string; name: string; value: string };
export type Step = { action: 'click' | 'fill' | 'press'; selector?: string; value?: string; key?: string; expect?: Expectation[] };
export interface ProbePlan {
  name: string;
  destructive: false;
  pointer?: 'touch' | 'mouse';
  expectedTabOrder?: string[];
  steps: Step[];
}
export interface ProbeWarning { id: 'PROBE-TAB-DISORDER' | 'PROBE-DEAD-CONTROL'; severity: 'warn'; message: string }
export interface ProbeResult {
  name: string;
  target: string;
  pointer?: 'touch' | 'mouse';
  viewport: { width: number; height: number };
  steps: Array<{
    action: 'click' | 'fill' | 'press';
    selector?: string;
    key?: string;
    ok: boolean;
    expectations: Array<{ type: Expectation['type']; selector?: string; name?: string; value?: string; ok: boolean }>;
  }>;
  warnings: ProbeWarning[];
  tabOrder?: string[];
}

const PRESS_KEYS = new Set([
  'Tab', 'Shift+Tab', 'Enter', 'Space', 'Escape',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown',
]);
const CREDENTIAL_SELECTOR = /password|token|secret|credential|auth/i;

export function localUrl(target: string): string {
  if (!/^https?:\/\//.test(target)) {
    const path = resolve(target);
    if (!existsSync(path)) throw new Error(`no such page: ${target}`);
    return pathToFileURL(path).href;
  }
  const url = new URL(target);
  if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw new Error('probe refuses remote targets');
  if (url.username || url.password) throw new Error('probe refuses authenticated targets');
  return url.href;
}

export function validateProbePlan(input: unknown): ProbePlan {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('probe plan requires name, destructive:false, and steps[]');
  }
  const raw = input as Record<string, unknown>;
  if (typeof raw['name'] !== 'string' || !raw['name'].trim() || raw['destructive'] !== false || !Array.isArray(raw['steps'])) {
    throw new Error('probe plan requires name, destructive:false, and steps[]');
  }
  const planKeys = new Set(['name', 'destructive', 'expectedTabOrder', 'pointer', 'steps']);
  if (Object.keys(raw).some((key) => !planKeys.has(key))) {
    throw new Error('probe refuses authenticated plans');
  }
  if (raw['pointer'] !== undefined && raw['pointer'] !== 'touch' && raw['pointer'] !== 'mouse') {
    throw new Error('pointer must be touch or mouse');
  }
  const tabOrder = raw['expectedTabOrder'];
  if (tabOrder !== undefined && (!Array.isArray(tabOrder) || tabOrder.some((s) => typeof s !== 'string' || !s.trim()))) {
    throw new Error('expectedTabOrder must contain selectors');
  }
  for (const value of raw['steps']) validateProbeStep(value);
  return input as ProbePlan;
}

/** Validate one probe expectation (visible/hidden/focused/text/exact-text/url/attribute) with its closed field shape. */
export function validateProbeExpectation(value: unknown): void {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('unsupported probe expectation');
  const exp = value as Record<string, unknown>;
  const type = exp['type'];
  if (typeof type !== 'string' || !['visible', 'hidden', 'focused', 'text', 'exact-text', 'url', 'attribute'].includes(type)) {
    throw new Error('unsupported probe expectation');
  }
  const allowed = type === 'url' ? ['type', 'value']
    : type === 'attribute' ? ['type', 'selector', 'name', 'value']
      : type === 'text' || type === 'exact-text' ? ['type', 'selector', 'value'] : ['type', 'selector'];
  if (Object.keys(exp).some((key) => !allowed.includes(key))) throw new Error('invalid probe expectation fields');
  if (type !== 'url' && (typeof exp['selector'] !== 'string' || !exp['selector'].trim())) throw new Error('expectation requires selector');
  if (['text', 'exact-text', 'url', 'attribute'].includes(type) && (typeof exp['value'] !== 'string' || (type !== 'attribute' && !exp['value']))) throw new Error('expectation requires value');
  if (type === 'exact-text' && !String(exp['value']).trim()) throw new Error('exact-text requires non-empty text');
  if (type === 'attribute' && (typeof exp['name'] !== 'string' || !exp['name'].trim())) throw new Error('attribute expectation requires name');
}

/** Validate one probe step (click/fill/press) with its security constraints and declared expectations. */
export function validateProbeStep(value: unknown): void {
  const step = value as Record<string, unknown>;
  if (!step || typeof step !== 'object' || Object.keys(step).some((key) => !['action', 'selector', 'value', 'key', 'expect'].includes(key))) {
    throw new Error('probe step contains unsupported or authenticated fields');
  }
  const action = step['action'];
  if (typeof action !== 'string' || !['click', 'fill', 'press'].includes(action)) throw new Error(`unsafe probe action: ${String(action)}`);
  const selector = step['selector'];
  if (action !== 'press' && (typeof selector !== 'string' || !selector.trim())) throw new Error(`${action} requires selector`);
  if (selector !== undefined && (typeof selector !== 'string' || !selector.trim())) throw new Error('probe selector must be non-empty');
  if (action === 'click' && (step['value'] !== undefined || step['key'] !== undefined)) throw new Error('click contains unsupported fields');
  if (action === 'fill') {
    if (typeof step['value'] !== 'string' || !step['value'] || CREDENTIAL_SELECTOR.test(String(selector))) {
      throw new Error('probe refuses credential or empty fills');
    }
    if (step['key'] !== undefined) throw new Error('fill contains unsupported fields');
  }
  if (action === 'press') {
    if (typeof step['key'] !== 'string' || !PRESS_KEYS.has(step['key'])) throw new Error('press key is not in the safe navigation/activation allowlist');
    if (step['value'] !== undefined) throw new Error('press contains unsupported fields');
  }
  const expects = step['expect'];
  if (!Array.isArray(expects) || expects.length === 0) throw new Error('every probe action requires at least one declared expectation');
  for (const exp of expects) validateProbeExpectation(exp);
}

export function readProbePlan(path: string): ProbePlan {
  return validateProbePlan(JSON.parse(readFileSync(path, 'utf8')) as unknown);
}

export async function runProbe(target: string, plan: ProbePlan, viewport = { width: 390, height: 844 }): Promise<ProbeResult> {
  const validated = validateProbePlan(plan);
  const url = localUrl(target);
  const { chromium } = await import('playwright');
  // Always headless — OMD never opens a visible browser window in any situation.
  const browser = await chromium.launch({ headless: true });
  try {
    const pointer = pointerMode(viewport.width, validated.pointer);
    const touch = pointer === 'touch';
    const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch });
    page.setDefaultTimeout(3500);
    await page.goto(url, { waitUntil: 'networkidle' });
    const result: ProbeResult = { name: validated.name, target: url, viewport: { ...viewport }, pointer, steps: [], warnings: [] };

    if (validated.expectedTabOrder) {
      const actual: string[] = [];
      const matches: boolean[] = [];
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      for (let i = 0; i < validated.expectedTabOrder.length; i += 1) {
        await page.keyboard.press('Tab');
        const observed = await page.evaluate((expected) => {
          const el = document.activeElement as HTMLElement | null;
          const label = el?.id ? `#${el.id}` : el?.getAttribute('data-testid') ? `[data-testid="${el.getAttribute('data-testid')}"]` : el?.tagName.toLowerCase() ?? '';
          return { label, matches: el?.matches(expected) ?? false };
        }, validated.expectedTabOrder[i]!);
        actual.push(observed.label);
        matches.push(observed.matches && await checkExpectation(page, { type: 'focused', selector: validated.expectedTabOrder[i]! }));
      }
      result.tabOrder = actual;
      if (matches.some((match) => !match)) {
        result.warnings.push({ id: 'PROBE-TAB-DISORDER', severity: 'warn', message: `expected ${validated.expectedTabOrder.join(' -> ')}, got ${actual.join(' -> ')}` });
      }
    }

    for (const step of validated.steps) {
      const actionFailure = await perform(page, step, validated.steps[result.steps.length - 1], touch);
      const expected = step.expect ?? [];
      const checks = await observe(page, expected);
      const expectations = expected.map((exp, i) => ({ ...exp, ok: checks[i]!.ok }));
      const ok = !actionFailure && expectations.every(expectation => expectation.ok);
      result.steps.push({ action: step.action, ...(step.selector ? { selector: step.selector } : {}), ...(step.key ? { key: step.key } : {}), ok, expectations });
      if (!ok) {
        const detail = checks.flatMap(check => check.reason ? [check.reason] : []);
        const reason = actionFailure ?? (detail.join(', ') || 'unmet expectation');
        result.warnings.push({ id: 'PROBE-DEAD-CONTROL', severity: 'warn', message: `step ${result.steps.length} (${step.action}): ${reason}` });
      }
    }
    return result;
  } finally {
    await browser.close();
  }
}

export function writeProbeResult(
  cwd: string,
  relativePath: string,
  result: ProbeResult | import('./flow.ts').ProbeFlowResult,
  adapter: ProjectWriteAdapter,
): string {
  return requireProjectWriteAdapter(cwd, adapter)
    .write(relativePath, `${JSON.stringify(result, null, 2)}\n`);
}
