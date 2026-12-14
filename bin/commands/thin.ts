import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { invocationFromActivation, projectWriter, type Opts } from '../cli/runtime.ts';
import type { ProjectWriteAdapter } from '../../core/runtime/project-write.ts';
import { archiveCycle, findArchivedCycle, plannedArchive, projectRelative, restoreArchive, snapshotBaseline } from '../../core/thin/archive.ts';
import { studyBrief, studyLines } from '../../core/thin/studies.ts';
import { assemblePacket, COLD_EYE_QUESTION } from '../../core/thin/packet.ts';
import {
  againstOf, appendMemo, beginCycle, put, cycleDir, closeCycle, eyeAnswerPath, eyeComparison, eyeVerdict, goOn, newThinState, readThinState, requireThinState, resultDir,
  THIN_BEFORE, THIN_KINDS, THIN_MEMO, THIN_REFERENCE, ThinError, writeThinState, type ThinKind, type ThinState,
} from '../../core/thin/state.ts';

/** `omd thin`: the cycle mechanics the omd-ultradesign skill calls (state, memo, packet, archive). Internal: the human never types it. No stage records. */
const USAGE = [
  'usage: omd thin start --kind marketing|product|redesign --request "<request>" [--continue]',
  '       omd thin status [--json]',
  '       omd thin shoot <page|url> [--frame <css>] [--name <name>] [--reference | --before | --out <dir>] [--json]',
  '       omd thin refs <dribbble|cosmos|siteinspire|https-url> "<one job>" [--json]',
  '       omd thin refs keep <image-url> --job "<one job>"',
  '       omd thin review <screen.png>... --viewport desktop|mobile|frame [--comp <target.png>] [--json]',
  '       omd thin try <local-page> --action <selector> --expect <selector> [--expect-text <text>] [--headline <selector>] [--reload] [--study <name> [--return-action <selector> --restore <selection>]] [--viewport narrow|compact|mobile|tablet|desktop] [--json]',
  '       omd thin check <page|url>... [--frame <css>] [--json]',
  '       omd thin packet [--cycle <n>] [--json]',
  '       omd thin eye --prompt | --record "<the cold eye\'s answer, verbatim>"   (on Pi, omd thin eye --run asks it)',
  '       omd thin close [--keep <path>]... [--open "<how to open the result>"]',
  '       omd thin go [--continue] [--say "<what the human said>"]',
  '       omd thin begin [--json]',
].join('\n');

const FLAGS = new Set(['continue', 'json', 'prompt', 'run', 'help', 'reference', 'before', 'reload']);
type Parsed = { _: string[]; flags: Set<string>; values: Map<string, string[]> };

function parse(args: readonly string[]): Parsed {
  const parsed: Parsed = { _: [], flags: new Set(), values: new Map() };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]!;
    if (!arg.startsWith('--')) { parsed._.push(arg); continue; }
    const name = arg.slice(2);
    if (FLAGS.has(name)) { parsed.flags.add(name); continue; }
    const value = args[index + 1];
    if (value === undefined) throw new ThinError(`--${name} needs a value\n${USAGE}`);
    parsed.values.set(name, [...parsed.values.get(name) ?? [], value]);
    index += 1;
  }
  return parsed;
}
/** Written before exit: a pipe on macOS drains asynchronously. */
const emit = (value: unknown): Promise<void> => new Promise(done => { process.stdout.write(`${JSON.stringify(value)}\n`, () => done()); });
const one = (parsed: Parsed, name: string): string | undefined => parsed.values.get(name)?.at(-1);

const count = (root: string, dir: string): number => existsSync(join(root, dir))
  ? readdirSync(join(root, dir)).filter(name => /\.(?:png|jpe?g|webp)$/i.test(name)).length : 0;

function firstLine(root: string, path: string): string | null {
  if (!existsSync(join(root, path))) return null;
  return readFileSync(join(root, path), 'utf8').trim().split('\n')[0]?.slice(0, 200) ?? null;
}

function phaseLine(state: ThinState): string {
  const mode = state.mode === 'continue' ? `continue, up to cycle ${state.until}` : 'one cycle at a time';
  const phase = state.phase === 'making' ? 'being made'
    : state.phase === 'next' ? 'closed; the next cycle starts in a fresh session'
      : `stopped (${state.reason === 'no-tell' ? 'the cold eye found no tell' : state.reason === 'cap' ? `cycle ${state.until} reached`
        : state.reason === 'lost' ? `cycle ${state.cycle} did not beat cycle ${state.best}` : 'one cycle was asked for'})`;
  return `cycle ${state.cycle} (${mode}): ${phase}`;
}

function nextStep(state: ThinState): string {
  if (state.phase === 'making') return `make cycle ${state.cycle}; when done: captures into ${resultDir(state.cycle)}, omd thin packet, the cold eye, the memo, omd thin close`;
  if (state.phase === 'next') return 'in a fresh session, run omd-ultradesign again: it runs omd thin begin and makes the next cycle';
  return 'show the human the result, the cold eye\'s finding and the memo; they reply "one more" (omd thin go) or "continue" (omd thin go --continue) after omd-ultradesign';
}

/** This cycle against the one before it, in words. */
function comparisonLine(state: ThinState): string {
  const record = state.cycles?.find(entry => entry.cycle === state.cycle);
  const against = record?.against ?? againstOf(state, state.cycle);
  if (against === null) return 'first cycle: nothing to compare with';
  if (record === undefined || record.beat === null) return `not compared with cycle ${against} yet`;
  return record.beat ? `better than cycle ${against}` : `not better than cycle ${against}; cycle ${against}'s work is restored as the result and cycle ${state.cycle} is archived`;
}

function statusOf(root: string, state: ThinState) {
  const planned = plannedArchive(root, state.survivors);
  const standing = state.phase === 'making' ? state.cycle : state.best ?? state.cycle;
  return {
    ...(state.phase === 'making' ? { studies: studyBrief(state.kind) } : {}),
    state, memo: THIN_MEMO, reference: { dir: THIN_REFERENCE, captures: count(root, THIN_REFERENCE) },
    ...(state.kind === 'redesign' ? { before: THIN_BEFORE } : {}),
    result: { dir: resultDir(state.cycle), captures: count(root, resultDir(state.cycle)) },
    standing: { cycle: standing, dir: resultDir(standing) },
    comparison: comparisonLine(state),
    eye: { path: eyeAnswerPath(state.cycle), verdict: eyeVerdict(root, state.cycle), firstLine: firstLine(root, eyeAnswerPath(state.cycle)) },
    nextCycleWouldArchive: planned.changed, nextCycleWouldRestore: planned.deleted,
    next: nextStep(state),
  };
}

async function printStatus(root: string, state: ThinState, json: boolean): Promise<void> {
  const status = statusOf(root, state);
  if (json) { await emit(status); return; }
  const archive = status.nextCycleWouldArchive;
  console.log([
    phaseLine(state),
    `request: ${state.request}`,
    `kind: ${state.kind}`,
    ...(state.phase === 'making' ? studyLines(state.kind) : []),
    `memo: ${THIN_MEMO}`,
    `reference: ${THIN_REFERENCE} (${status.reference.captures} captures)`,
    ...(state.kind === 'redesign' ? [`before-state and behaviour contract: ${THIN_BEFORE}`] : []),
    `result captures: ${status.result.dir} (${status.result.captures})`,
    ...(status.standing.cycle === state.cycle ? [] : [`the result is cycle ${status.standing.cycle}'s work: ${status.standing.dir}`]),
    `cold eye: ${status.eye.firstLine === null ? `not asked yet (${status.eye.path})` : `${status.eye.path}: ${status.eye.firstLine}`}`,
    `against the previous cycle: ${status.comparison}`,
    `surviving assets: ${state.survivors.length === 0 ? 'none named' : state.survivors.join(', ')}`,
    ...(state.open === undefined ? [] : [`open the result: ${state.open}`]),
    `the next cycle would archive ${archive.length} file${archive.length === 1 ? '' : 's'} and rebuild from the starting state${archive.length === 0 ? '' : `: ${archive.slice(0, 20).join(', ')}${archive.length > 20 ? ', ...' : ''}`}`,
    `next: ${status.next}`,
  ].join('\n'));
}

export async function runThin(args: readonly string[]): Promise<never> {
  const sub = args[1];
  const parsed = parse(args.slice(2));
  const root = process.cwd();
  const json = parsed.flags.has('json');
  const writer = (): ProjectWriteAdapter => projectWriter(invocationFromActivation({ _: [] } as Opts, `omd thin ${sub ?? ''}`));
  if (sub === undefined || sub === 'help' || parsed.flags.has('help')) { console.log(USAGE); process.exit(0); }

  if (sub === 'start') {
    const kind = one(parsed, 'kind');
    const request = one(parsed, 'request')?.trim();
    if (!THIN_KINDS.includes(kind as ThinKind) || !request) throw new ThinError(USAGE);
    if (readThinState(root) !== null) throw new ThinError('a thin loop already exists in this project; omd thin status says where it is');
    const write = writer();
    const baseline = snapshotBaseline(write);
    const state = writeThinState(write, newThinState({ request, kind: kind as ThinKind, continueMode: parsed.flags.has('continue') }));
    for (const dir of [THIN_REFERENCE, resultDir(1), ...(state.kind === 'redesign' ? [THIN_BEFORE] : [])]) write.mkdir(dir);
    appendMemo(write, `# Memo\n\nRequest: ${request}\n`);
    if (json) await emit({ state, studies: studyBrief(state.kind), baselineFiles: baseline.files });
    else console.log(`${phaseLine(state)}\nstarting state recorded (${baseline.files} files); a new cycle restarts from it\n${studyLines(state.kind).join('\n')}\nnext: ${nextStep(state)}`);
    process.exit(0);
  }

  if (sub === 'eye') {
    if (parsed.flags.has('run')) {
      throw new ThinError('omd thin eye --run runs inside Pi (through omd_cli), on the session\'s own model. On Claude Code or Codex, spawn the omd-internal-cold-eye agent with only the packet folder; any other reviewer can be given the packet folder and omd thin eye --prompt.');
    }
    const answer = one(parsed, 'record')?.trim();
    if (answer !== undefined) {
      if (!answer) throw new ThinError('--record needs the cold eye\'s answer');
      const path = eyeAnswerPath(requireThinState(root).cycle);
      put(writer(), path, `${answer}\n`);
      console.log(`saved to ${path}`);
      process.exit(0);
    }
    console.log(COLD_EYE_QUESTION);
    process.exit(0);
  }

  if (sub === 'review') {
    const view = one(parsed, 'viewport');
    if (view !== 'desktop' && view !== 'mobile' && view !== 'frame') throw new ThinError(USAGE);
    const { reviewScreens } = await import('../../core/thin/review.ts');
    const review = reviewScreens(writer(), view, parsed._, one(parsed, 'comp'));
    if (json) await emit(review);
    else console.log([
      `${review.overview} (in order): ${parsed._.join(', ')}`,
      'Read the screens together. Which tasks compete, repeat or disappear below the fold?',
      ...review.notes,
      ...review.repeated.slice(0, 3).map(pair =>
        `Similar distribution of detail in ${pair.join(' and ')}. Check for duplicated work. Shared patterns can be intentional.`),
      ...(review.match ? [
        `${review.match}: comp | first render | lost edges in coral, added edges in cyan, colour and contrast in dim amber`,
        ...review.structure.map(area =>
          `${area.direction} edges in ${area.region} of ${area.path} at (${area.x}, ${area.y}), ${area.width}x${area.height}px`),
        ...review.differences.slice(0, 3).map(area =>
          `Appearance in ${area.region}: change ${area.change}, local contrast delta ${area.contrastDelta}, mean RGB delta ${area.rgbMeanDelta}`),
        'Check content, actions and hierarchy at full size. Decoration can also change edges.',
      ] : []),
    ].join('\n'));
    process.exit(0);
  }

  if (sub === 'try') {
    for (const [key, values] of parsed.values) {
      if (!['action', 'expect', 'expect-text', 'headline', 'viewport', 'study', 'return-action', 'restore'].includes(key) ||
          values.length !== 1 || values[0]!.startsWith('--')) throw new ThinError(`invalid --${key} for thin try\n${USAGE}`);
    }
    const view = one(parsed, 'viewport'), action = one(parsed, 'action'), expect = one(parsed, 'expect');
    if (parsed._.length !== 1 || !action || !expect ||
      (view !== undefined && view !== 'narrow' && view !== 'compact' && view !== 'tablet' && view !== 'mobile' && view !== 'desktop')) throw new ThinError(USAGE);
    const { tryEntry } = await import('../../core/thin/try.ts');
    const name = one(parsed, 'study');
    const back = one(parsed, 'return-action'), marker = one(parsed, 'restore');
    if ((back !== undefined || marker !== undefined) && (!name || !back?.trim() || !marker?.trim())) {
      throw new ThinError('use --study <name> --return-action <selector> --restore <selection> together');
    }
    const returnTo = back && marker ? { action: back, marker } : undefined;
    const report = await tryEntry(parsed._[0]!, action, expect, view, parsed.flags.has('reload'), one(parsed, 'headline'), one(parsed, 'expect-text'),
      name === undefined ? undefined : { name, writer: writer(), ...(returnTo ? { returnTo } : {}) });
    if (json) await emit(report);
    else for (const t of report.trials) {
      console.log(`${t.view} ${t.width}×${t.height}: ${t.ok ? 'OK' : 'FAIL'} ${t.reason}` +
        (t.top === null ? '' : ` (action ${t.actionSize?.width}×${t.actionSize?.height}, y=${t.top}–${t.bottom})`));
      if (t.study) console.log('  compare ' + [t.study.before, t.study.after, t.study.returned].filter(Boolean).join(' '));
      if (t.metricStack) console.log('  review [metric-stack] ' + t.metricStack);
      if (t.headline) {
        console.log('  headline ' + t.headline.lines.map(l => `${l.text} (${l.width}px)`).join(' / '));
        for (const note of t.headline.notes) console.log('  review ' + note);
      }
    }
    process.exit(report.ok ? 0 : 1);
  }

  if (sub === 'check') {
    const targets = parsed._;
    if (targets.length === 0) throw new ThinError(USAGE);
    const frame = one(parsed, 'frame');
    const { thinCheck } = await import('../../core/thin/check.ts');
    const defects: string[] = [], tells: string[] = [];
    for (const target of targets) {
      if (frame !== undefined) {
        const { inspectFrame } = await import('../../core/thin/frame.ts');
        const found = await inspectFrame(target, frame);
        tells.push(...found.tells.map(line => `${target}: ${line}`));
        continue;
      }
      const found = await thinCheck(target);
      defects.push(...found.defects.map(line => `${target}: ${line}`));
      tells.push(...found.tells.map(line => `${target}: ${line}`));
    }
    if (json) await emit({ defects, tells });
    else if (frame !== undefined) console.log(tells.join('\n') || 'no clipping found in selected frames');
    else console.log([defects.length === 0 ? 'no defects found: no broken layout, no text off the edge, no dead control' : defects.join('\n'),
      ...(tells.length === 0 ? [] : ['', 'Review these layout and template findings at the reported widths:', ...tells])].join('\n'));
    process.exit(defects.length === 0 ? 0 : 1);
  }

  if (sub === 'shoot') {
    const target = parsed._[0];
    const out = one(parsed, 'out');
    if (target === undefined || parsed._.length !== 1) throw new ThinError(USAGE);
    const dir = parsed.flags.has('reference') ? THIN_REFERENCE : parsed.flags.has('before') ? THIN_BEFORE
      : out !== undefined ? projectRelative(root, out) : resultDir(requireThinState(root).cycle);
    const { shoot, slug } = await import('../../core/thin/capture.ts');
    const name = slug(one(parsed, 'name') ?? (/^https?:/.test(target) ? new URL(target).pathname.replace(/\/$/, '') || 'home' : target.replace(/\.html?$/i, '')));
    const frame = one(parsed, 'frame');
    let files: string[];
    if (frame !== undefined) {
      const { inspectFrame } = await import('../../core/thin/frame.ts');
      const file = `${dir}/${name}-frame.png`;
      const { png } = await inspectFrame(target, frame, true);
      put(writer(), file, png!);
      files = [file];
    } else files = await shoot(target, writer(), dir, name);
    if (json) await emit({ files });
    else console.log(`${files.join('\n')}\nlook at them before going on`);
    process.exit(0);
  }

  const state = requireThinState(root);
  if (sub === 'status') { await printStatus(root, state, json); process.exit(0); }

  if (sub === 'refs') {
    const dir = `${cycleDir(state.cycle)}/refs`;
    const capture = await import('../../core/thin/capture.ts');
    if (parsed._[0] === 'keep') {
      const url = parsed._[1];
      const job = one(parsed, 'job')?.trim();
      if (url === undefined || !job) throw new ThinError(USAGE);
      const file = await capture.keepImage(url, job, writer(), dir);
      console.log(`kept ${file} for: ${job}`);
      process.exit(0);
    }
    const [source, query] = parsed._;
    if (source === undefined || query === undefined) throw new ThinError(USAGE);
    const found = await capture.searchGallery(source, query, writer(), dir);
    if (json) await emit(found);
    else console.log([`${found.file}: the results of ${found.url}, as one image; look at it`,
      ...found.items.slice(0, 16).map(item => `  ${item.image}${item.link === null ? '' : `  (${item.link})`}`),
      'keep the few that each serve one job: omd thin refs keep <image-url> --job "<the job>"'].join('\n'));
    process.exit(0);
  }

  if (sub === 'packet') {
    const cycle = one(parsed, 'cycle') === undefined ? state.cycle : Number(one(parsed, 'cycle'));
    if (!Number.isSafeInteger(cycle) || cycle < 1 || cycle > state.cycle) throw new ThinError(`--cycle must be 1..${state.cycle}`);
    const packet = assemblePacket(writer(), cycle, againstOf(state, cycle));
    if (json) await emit(packet);
    else console.log([`cold-eye packet: ${packet.dir} (${packet.result.length} result, ${packet.other.length} other, ${packet.reference.length} reference images, nothing else)`,
      ...(packet.reference.length === 0 ? [`no reference captures in ${THIN_REFERENCE}: the eye looks without a measure`] : []),
      `answer goes verbatim to ${eyeAnswerPath(cycle)}`].join('\n'));
    process.exit(0);
  }

  if (sub === 'close') {
    const survivors = (parsed.values.get('keep') ?? []).map(path => {
      const relative = projectRelative(root, path);
      if (!existsSync(join(root, relative))) throw new ThinError(`--keep ${path} does not exist`);
      return relative;
    });
    const verdict = eyeVerdict(root, state.cycle);
    const next = closeCycle(state, verdict, { survivors, open: one(parsed, 'open'), beat: eyeComparison(root, state.cycle) });
    const write = writer();
    if (next.reason === 'lost') {
      // The losing cycle is archived, not deleted, and the earlier work it lost to stands again as the result.
      const earlier = findArchivedCycle(root, next.best!);
      if (earlier === null) throw new ThinError(`cycle ${state.cycle} did not beat cycle ${next.best}, but no archive of cycle ${next.best} exists to restore`);
      const archived = archiveCycle(write, state.cycle, survivors);
      restoreArchive(write, earlier);
      if (!json) console.log(`cycle ${state.cycle} did not beat cycle ${next.best}: archived to ${archived.dir}; cycle ${next.best}'s work restored from ${earlier}`);
    }
    const closed = writeThinState(write, next);
    if (!json && verdict === 'missing') console.log(`no cold-eye answer at ${eyeAnswerPath(state.cycle)}; closed without one`);
    await printStatus(root, closed, json);
    process.exit(0);
  }

  if (sub === 'go') {
    const said = one(parsed, 'say')?.trim();
    const write = writer();
    const next = writeThinState(write, goOn(state, parsed.flags.has('continue')));
    appendMemo(write, `\nHuman, after cycle ${state.cycle}: ${said || (parsed.flags.has('continue') ? 'continue' : 'one more')}\n`);
    await printStatus(root, next, json);
    process.exit(0);
  }

  if (sub === 'begin') {
    const next = beginCycle(state);
    const write = writer();
    // The tree holds the standing result: this cycle's work, or the earlier work restored after this one lost.
    const archive = archiveCycle(write, state.best ?? state.cycle, state.survivors);
    const begun = writeThinState(write, next);
    write.mkdir(resultDir(begun.cycle));
    const carried = [THIN_MEMO, THIN_REFERENCE, ...begun.survivors, ...(begun.kind === 'redesign' ? [THIN_BEFORE] : [])];
    if (json) await emit({ state: begun, archive, carried, studies: studyBrief(begun.kind) });
    else console.log([phaseLine(begun),
      `cycle ${state.best ?? state.cycle}'s work archived to ${archive.dir} (${archive.archived.length} files; never read it), starting state restored`,
      ...(archive.unrestorable.length === 0 ? [] : [`could not restore (too large for the baseline): ${archive.unrestorable.join(', ')}`]),
      `carried: ${carried.join(', ')}`,
      ...studyLines(begun.kind),
      `next: ${nextStep(begun)}`].join('\n'));
    process.exit(0);
  }

  throw new ThinError(USAGE);
}
