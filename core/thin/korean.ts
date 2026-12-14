import { fileURLToPath } from 'node:url';
import type { Page } from 'playwright';
import { extractInPage } from '../ir/dom.ts';
import { normalize } from '../ir/normalize.ts';
import { browserEvaluationExpression } from '../ref/browser-evaluation.ts';
import { check, loadRules } from '../rules/engine.ts';
import type { RawIr } from '../types.ts';
import type { TrialView } from './entry.ts';

const rules = loadRules(fileURLToPath(new URL('../rules/builtin/', import.meta.url))).filter(rule => rule.id.startsWith('KO-'));
const sample = browserEvaluationExpression(extractInPage.toString(), [80, null, { koreanTextOnly: true }]);

/** Use the same rendered-text rules as first-render review, without echoing private field values. */
export async function koreanHints(page: Page, view: TrialView): Promise<string[]> {
  const raw = await page.evaluate<RawIr>(sample);
  // The sample contains independent text runs with the clipping ancestor already
  // measured. Keep each rule sandbox from cloning every other run on long pages.
  const findings = raw.nodes
    .filter(node => node.koreanClip || (node.textLines?.length ?? 0) > 1)
    .flatMap(node => check(normalize({ nodes: [node] }), rules));
  // Preserve lost text ahead of wrapping suggestions when the report fills up.
  findings.sort((a, b) => Number(b.id === 'KO-TEXT-CLIP') - Number(a.id === 'KO-TEXT-CLIP'));
  const hints = new Set<string>();
  for (const finding of findings) {
    hints.add(`tell [${finding.id}] ${view}: ${finding.path} — ${finding.message}`);
  }
  return [...hints].slice(0, 8);
}
