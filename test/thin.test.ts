import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { PNG } from 'pngjs';
import omdExtension, { type PortablePiHook } from '../extensions/omd.ts';
import { ENTRY_COMMAND, isThinPrompt, registerThin, ThinSessions } from '../extensions/omd-thin.ts';
import { coldEyeArgs, runPiColdEye } from '../core/thin/eye.ts';
import { COLD_EYE_QUESTION } from '../core/thin/packet.ts';
import { beginCycle, closeCycle, eyeAnswerPath, eyeComparison, eyeVerdict, goOn, newThinState, type ThinState } from '../core/thin/state.ts';
import { readBuildAgents } from '../adapters/build-identity.ts';

const cli = join(new URL('..', import.meta.url).pathname, 'bin', 'omd.ts');
const omd = (cwd: string, ...args: string[]) => {
  const result = spawnSync(process.execPath, [cli, 'thin', ...args], { cwd, encoding: 'utf8', env: Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('OMD_'))) });
  return { ...result, json: () => JSON.parse(result.stdout) as Record<string, unknown> };
};
const png = (width: number, height: number): Buffer => {
  const image = new PNG({ width, height });
  image.data.fill(200);
  return PNG.sync.write(image);
};
const write = (root: string, path: string, content: string | Buffer) => {
  mkdirSync(join(root, path, '..'), { recursive: true });
  writeFileSync(join(root, path), content);
};
const project = (t: TestContext): string => {
  const root = mkdtempSync(join(tmpdir(), 'omd-thin-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
};

test('cycle control: one cycle stops, continue runs to no tell or the cap, and a cycle begins only when due', () => {
  const step = newThinState({ request: 'a launch page', kind: 'marketing', continueMode: false });
  assert.equal(closeCycle(step, 'tell', { survivors: [] }).phase, 'stopped');
  const going = newThinState({ request: 'a launch page', kind: 'marketing', continueMode: true });
  assert.equal(closeCycle(going, 'tell', { survivors: [] }).phase, 'next');
  assert.equal(closeCycle(going, 'missing', { survivors: [] }).phase, 'next');
  assert.deepEqual(pick(closeCycle(going, 'none', { survivors: [] })), { phase: 'stopped', reason: 'no-tell' });
  assert.deepEqual(pick(closeCycle({ ...going, cycle: 3 }, 'tell', { survivors: [] })), { phase: 'stopped', reason: 'cap' });
  assert.throws(() => beginCycle(going));
  const stopped = closeCycle(step, 'tell', { survivors: ['public/a.png'] });
  assert.throws(() => goOn(going, false));
  const once = beginCycle(goOn(stopped, false));
  assert.deepEqual([once.cycle, once.phase, once.mode], [2, 'making', 'step']);
  const auto = goOn({ ...stopped, cycle: 3 }, true);
  assert.deepEqual([auto.mode, auto.until, auto.reason], ['continue', 4, undefined]);
  // From cycle 2 on, a cycle that does not beat the standing result stops the loop and leaves that result standing.
  const second = beginCycle(goOn(closeCycle(going, 'tell', { survivors: [], open: 'npm run dev' }), true));
  assert.equal(second.best, 1);
  const lost = closeCycle(second, 'tell', { survivors: [], beat: false, open: 'npm run preview' });
  assert.deepEqual([lost.phase, lost.reason, lost.best, lost.open], ['stopped', 'lost', 1, 'npm run dev']);
  assert.deepEqual(lost.cycles?.map(entry => [entry.cycle, entry.against, entry.beat]), [[1, null, null], [2, 1, false]]);
  const won = closeCycle(second, 'tell', { survivors: [], beat: true });
  assert.deepEqual([won.phase, won.best], ['next', 2]);
  assert.equal(closeCycle(second, 'none', { survivors: [], beat: null }).reason, 'no-tell', 'no comparison line: not a loss');
  assert.equal(closeCycle(going, 'tell', { survivors: [], beat: false }).phase, 'next', 'cycle 1 has nothing to lose to');
  const third = beginCycle(goOn(lost, false));
  assert.deepEqual([third.cycle, third.best], [3, 1], 'one more after a loss is compared with the restored result');
});
const pick = (state: ThinState) => ({ phase: state.phase, reason: state.reason });

test('omd thin: start, packet, close, go and begin archive the cycle and carry only the survivors', t => {
  const root = project(t);
  write(root, 'README.md', '# Kiln\n');
  write(root, 'package.json', '{"name":"kiln"}\n');
  assert.equal(omd(root, 'start', '--kind', 'marketing', '--request', 'a launch page for Kiln').status, 0);
  assert.notEqual(omd(root, 'start', '--kind', 'marketing', '--request', 'again').status, 0);

  write(root, 'README.md', '# Kiln, edited\n');
  write(root, 'package.json', '{"name":"kiln","dependencies":{"react":"19"}}\n');
  write(root, 'src/main.tsx', 'export {};\n');
  write(root, 'src/sections/hero.tsx', 'export {};\n');
  write(root, 'public/assets/kiln.png', png(8, 8));
  write(root, 'node_modules/x/index.js', '');
  write(root, '.omd/thin/cycles/1/result/home-desktop.png', png(1440, 900));
  write(root, '.omd/thin/cycles/1/result/home-mobile.png', png(390, 3000));
  write(root, '.omd/thin/reference/desktop.png', png(1440, 900));
  write(root, '.omd/thin/memo.md', `${readFileSync(join(root, '.omd/thin/memo.md'), 'utf8')}\n## Cycle 1\n- the kiln object carried the page\n`);

  const packet = omd(root, 'packet', '--json');
  assert.equal(packet.status, 0, packet.stderr);
  const dir = join(root, '.omd/thin/cycles/1/packet');
  assert.deepEqual(readdirSync(dir).sort(), ['reference', 'result']);
  assert.deepEqual(readdirSync(join(dir, 'reference')), ['01.png']);
  const parts = readdirSync(join(dir, 'result')).sort();
  assert.equal(parts[0], '01.png');
  assert.ok(parts.length > 2 && parts.slice(1).every(name => /^02-\d+\.png$/.test(name)), parts.join(','));

  writeFileSync(join(root, '.omd/thin/cycles/1/eye.md'), 'Tell: every section is the same card formula (result/01-1.png, 01-2.png, 02.png).\n- the hero type is a template default (01-1.png)\n');
  const closed = omd(root, 'close', '--keep', 'public/assets/kiln.png', '--open', 'npm run dev', '--json');
  assert.equal(closed.status, 0, closed.stderr);
  const status = closed.json() as { state: ThinState; eye: { verdict: string }; nextCycleWouldArchive: string[] };
  assert.equal('studies' in status, false);
  assert.deepEqual([status.state.phase, status.state.reason, status.eye.verdict], ['stopped', 'one-cycle', 'tell']);
  assert.deepEqual(status.nextCycleWouldArchive, ['README.md', 'src/main.tsx', 'src/sections/hero.tsx']);
  assert.notEqual(omd(root, 'begin').status, 0, 'a stopped loop does not begin until the human goes on');

  assert.equal(omd(root, 'go', '--say', 'warmer, and keep the kiln').status, 0);
  assert.match(readFileSync(join(root, '.omd/thin/memo.md'), 'utf8'), /Human, after cycle 1: warmer, and keep the kiln/);
  const begun = omd(root, 'begin', '--json');
  assert.equal(begun.status, 0, begun.stderr);
  assert.equal((begun.json().state as ThinState).cycle, 2);
  assert.deepEqual(begun.json().studies, omd(root, 'status', '--json').json().studies);
  assert.equal(readFileSync(join(root, 'README.md'), 'utf8'), '# Kiln\n');
  assert.equal(existsSync(join(root, 'src')), false);
  assert.ok(existsSync(join(root, 'public/assets/kiln.png')));
  assert.match(readFileSync(join(root, 'package.json'), 'utf8'), /react/);
  assert.ok(existsSync(join(root, 'node_modules/x/index.js')));
  const archive = join(root, '.omd/thin/archive/cycle-1/files');
  assert.equal(readFileSync(join(archive, 'src/sections/hero.tsx'), 'utf8'), 'export {};\n');
  assert.equal(readFileSync(join(archive, 'README.md'), 'utf8'), '# Kiln, edited\n');
  assert.ok(existsSync(join(root, '.omd/thin/cycles/2/result')));
  assert.ok(existsSync(join(root, '.omd/thin/cycles/1/eye.md')), 'earlier cycle records stay');
});

test('a redesign restarts from its own before-state, including deleted files', t => {
  const root = project(t);
  write(root, 'src/App.tsx', 'export const App = () => null;\n');
  write(root, 'src/routes.ts', 'export const routes = ["/", "/orders"];\n');
  assert.equal(omd(root, 'start', '--kind', 'redesign', '--request', 'redesign the orders screen', '--continue').status, 0);
  assert.ok(existsSync(join(root, '.omd/thin/before')));
  write(root, 'src/App.tsx', 'export const App = () => "new";\n');
  rmSync(join(root, 'src/routes.ts'));
  write(root, '.omd/thin/cycles/1/result/a.png', png(1440, 900));
  const closed = omd(root, 'close', '--json');
  assert.equal((closed.json().state as ThinState).phase, 'next', 'continue mode with no eye answer goes on');
  assert.equal(omd(root, 'begin').status, 0);
  assert.equal(readFileSync(join(root, 'src/App.tsx'), 'utf8'), 'export const App = () => null;\n');
  assert.equal(readFileSync(join(root, 'src/routes.ts'), 'utf8'), 'export const routes = ["/", "/orders"];\n');
  assert.equal(readFileSync(join(root, '.omd/thin/archive/cycle-1/files/src/App.tsx'), 'utf8'), 'export const App = () => "new";\n');
});

test('the cold eye asks one question from one source, whole before part, and its answer still reads as tell or none', t => {
  const repo = new URL('..', import.meta.url).pathname;
  const agent = readBuildAgents(repo).find(a => a.name === 'omd-internal-cold-eye')!;
  assert.equal(COLD_EYE_QUESTION, agent.instructions.trim(), 'the CLI and Pi prompt are the agent\'s own words');
  const printed = spawnSync(process.execPath, [cli, 'thin', 'eye', '--prompt'], { cwd: project(t), encoding: 'utf8' });
  assert.equal(printed.stdout.trim(), COLD_EYE_QUESTION);
  assert.match(COLD_EYE_QUESTION, /whole before the parts/);
  assert.match(COLD_EYE_QUESTION, /^Tell: .*files where it shows/m);
  assert.match(COLD_EYE_QUESTION, /at most three smaller tells, one line each/);
  assert.doesNotMatch(COLD_EYE_QUESTION, /Verdict|pass, close or no/, 'no absolute verdict');
  assert.match(COLD_EYE_QUESTION, /Only if other\/ is there, last: "Closer: result" or "Closer: other"/);
  assert.match(COLD_EYE_QUESTION, /"No tell\."/);
  assert.doesNotMatch(COLD_EYE_QUESTION, /earlier|newer|previous|cycle/i, 'the question does not say which attempt is newer');
  const root = project(t);
  const answer = (text: string) => { write(root, eyeAnswerPath(1), text); return [eyeVerdict(root, 1), eyeComparison(root, 1)]; };
  assert.deepEqual(answer('Tell: one formula stamped on every section (result/01-1.png, 02-1.png).\n- pale metadata (03.png)\n'), ['tell', null]);
  assert.deepEqual(answer('Tell: the hero is a stock split (result/01-1.png).\nCloser: other. Its sections are built around the product.\n'), ['tell', false]);
  assert.deepEqual(answer('Tell: pale metadata (result/03.png).\n**Closer:** `result`, one composition carries every screen.\n'), ['tell', true]);
  assert.deepEqual(answer('No tell.\nCloser: result - it lets the content lead.\n'), ['none', true]);
  assert.deepEqual(answer('**No tell.**\n'), ['none', null]);
  assert.deepEqual(answer('Tell: the result is closer to a template than other/ (result/01.png).\n'), ['tell', null], 'only the Closer line counts');
});

test('the packet holds result and reference in cycle 1, and adds the standing earlier result as other/ from cycle 2', t => {
  const root = project(t);
  write(root, 'README.md', '# Kiln\n');
  assert.equal(omd(root, 'start', '--kind', 'marketing', '--request', 'a launch page', '--continue').status, 0);
  write(root, 'src/page.tsx', 'export const v = 1;\n');
  write(root, '.omd/thin/cycles/1/result/home-desktop.png', png(1440, 900));
  write(root, '.omd/thin/reference/desktop.png', png(1440, 900));
  write(root, '.omd/thin/cycles/1/notes.md', 'what the maker thought');
  const first = omd(root, 'packet', '--json').json() as { dir: string; result: string[]; other: string[]; reference: string[] };
  const dir = join(root, first.dir);
  assert.deepEqual(readdirSync(dir).sort(), ['reference', 'result']);
  assert.deepEqual([first.result, first.other, first.reference], [['result/01.png'], [], ['reference/01.png']]);
  write(root, eyeAnswerPath(1), 'Tell: a stock hero (result/01.png).\n');
  assert.equal((omd(root, 'close', '--json').json().state as ThinState).phase, 'next');
  assert.equal(omd(root, 'begin').status, 0);

  write(root, 'src/page.tsx', 'export const v = 2;\n');
  write(root, '.omd/thin/cycles/2/result/home-desktop.png', png(1440, 900));
  write(root, '.omd/thin/cycles/2/result/home-mobile.png', png(390, 800));
  const second = omd(root, 'packet', '--json').json() as typeof first;
  const dir2 = join(root, second.dir);
  assert.deepEqual(readdirSync(dir2).sort(), ['other', 'reference', 'result']);
  assert.deepEqual([second.result, second.other, second.reference], [['result/01.png', 'result/02.png'], ['other/01.png'], ['reference/01.png']]);
  assert.deepEqual(JSON.parse(readFileSync(join(root, '.omd/thin/cycles/2/compare.json'), 'utf8')), { result: 2, other: 1 }, 'the mapping sits outside the packet');
  assert.ok(!readdirSync(dir2, { recursive: true }).some(name => /compare|notes|eye|memo/.test(String(name))));

  // Cycle 2 loses: it is archived, cycle 1's work stands again, and the stop report says so.
  write(root, eyeAnswerPath(2), 'Tell: every section is one card (result/01.png).\nCloser: other, it is built around the object.\n');
  const closed = omd(root, 'close');
  assert.equal(closed.status, 0, closed.stderr);
  assert.match(closed.stdout, /cycle 2 did not beat cycle 1/);
  assert.match(closed.stdout, /against the previous cycle: not better than cycle 1; cycle 1's work is restored/);
  assert.match(closed.stdout, /the result is cycle 1's work: \.omd\/thin\/cycles\/1\/result/);
  const state = JSON.parse(readFileSync(join(root, '.omd/thin/state.json'), 'utf8')) as ThinState;
  assert.deepEqual([state.phase, state.reason, state.best], ['stopped', 'lost', 1]);
  assert.equal(readFileSync(join(root, 'src/page.tsx'), 'utf8'), 'export const v = 1;\n');
  assert.equal(readFileSync(join(root, '.omd/thin/archive/cycle-2/files/src/page.tsx'), 'utf8'), 'export const v = 2;\n');

  // One more after the loss is compared with the restored cycle 1.
  assert.equal(omd(root, 'go').status, 0);
  assert.equal(omd(root, 'begin').status, 0);
  assert.equal(existsSync(join(root, 'src/page.tsx')), false);
  write(root, '.omd/thin/cycles/3/result/home-desktop.png', png(1440, 900));
  assert.equal(omd(root, 'packet').status, 0);
  assert.deepEqual(JSON.parse(readFileSync(join(root, '.omd/thin/cycles/3/compare.json'), 'utf8')), { result: 3, other: 1 });
  write(root, eyeAnswerPath(3), 'Tell: pale metadata (result/01.png).\nCloser: result, one idea carries it.\n');
  const won = omd(root, 'close');
  assert.match(won.stdout, /against the previous cycle: better than cycle 1/);
});

test('inside a design loop, help names only the loop\'s commands', t => {
  const root = project(t);
  const help = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' }).stdout;
  assert.match(help('--help'), /stage next/);
  assert.equal(omd(root, 'start', '--kind', 'marketing', '--request', 'a launch page').status, 0);
  const thin = help('--help');
  assert.match(thin, /thin start\|status/);
  assert.doesNotMatch(thin, /stage next|lifecycle|route |guard production/);
  assert.match(help('help', '--all'), /stage next/);
});

test('the cold eye on Pi gets only the packet images, from a neutral folder, on the session model', async t => {
  const root = project(t);
  write(root, 'packet/result/01.png', png(4, 4));
  write(root, 'packet/other/01.png', png(4, 4));
  write(root, 'packet/reference/01.png', png(4, 4));
  write(root, 'notes.md', 'rationale the eye must not see');
  const fake = join(root, 'fake-pi.mjs');
  writeFileSync(fake, `import { writeFileSync } from 'node:fs';\nwriteFileSync(${JSON.stringify(join(root, 'argv.json'))}, JSON.stringify({ argv: process.argv.slice(2), cwd: process.cwd() }));\nconsole.log('No tell.');\n`);
  const host = { node: process.execPath, cli: fake, provider: 'p', model: 'session-model' };
  assert.equal(await runPiColdEye(host, join(root, 'packet')), 'No tell.');
  const seen = JSON.parse(readFileSync(join(root, 'argv.json'), 'utf8')) as { argv: string[]; cwd: string };
  const files = seen.argv.filter(arg => arg.startsWith('@'));
  assert.deepEqual(files.map(file => file.slice(seen.cwd.length + 2)), ['result/01.png', 'other/01.png', 'reference/01.png']);
  assert.ok(files.every(file => file.startsWith(`@${seen.cwd}`) && !file.includes('.omd') && !file.includes(root)));
  assert.equal(existsSync(seen.cwd), false, 'the neutral folder is removed');
  const args = coldEyeArgs(host, []);
  for (const flag of ['--no-session', '--no-tools', '--no-extensions', '--no-skills', '--no-context-files']) assert.ok(args.includes(flag), flag);
  assert.equal(args[args.indexOf('--model') + 1], 'session-model');
});

test('a session started from omd-ultradesign is not gated, captures no workflow request and is never continued', async () => {
  const hooks = new Map<string, PortablePiHook>();
  const calls: string[][] = [];
  omdExtension({
    on: (name, hook) => { hooks.set(name, hook); }, registerCommand: () => {}, registerTool: () => {},
    execOwned(command, args, options) { return this.exec(command, args, options); },
    exec: async (_command, args) => { calls.push(args.slice(1)); return { stdout: '{"ok":false}', stderr: '', code: 1, killed: false }; },
  });
  const cwd = mkdtempSync(join(tmpdir(), 'omd-thin-pi-'));
  const legacy = mkdtempSync(join(tmpdir(), 'omd-thin-pi-legacy-'));
  const emit = (name: string, event: Parameters<PortablePiHook>[0], root = cwd) => hooks.get(name)!(event, { cwd: root });
  const final = { role: 'assistant', stopReason: 'stop', content: [{ type: 'text', text: 'Cycle 1 is closed.' }] };
  try {
    // An earlier gated run left a route behind; the entry still runs ungated.
    mkdirSync(join(cwd, '.omd'), { recursive: true });
    writeFileSync(join(cwd, '.omd/route.json'), '{}');
    const text = '/skill:omd-ultradesign a launch page for Kiln';
    assert.equal(await emit('input', { source: 'interactive', text }), undefined);
    assert.equal(await emit('before_agent_start', { prompt: `<skill name="omd-ultradesign" location="/x">\n</skill>\n\n${text}` }), undefined);
    for (const [toolName, input] of [['write', { path: 'src/main.tsx' }], ['bash', { command: 'npm run build' }], ['request_user_input', {}]] as const) {
      assert.equal(await emit('tool_call', { toolName, input }), undefined, toolName);
    }
    assert.equal(await emit('message_end', { message: final }), undefined);
    assert.equal(await emit('input', { source: 'interactive', text: 'one more' }), undefined, 'a plain reply stays in the loop');
    assert.equal(await emit('tool_call', { toolName: 'write', input: { path: 'src/main.tsx' } }), undefined);
    assert.deepEqual(calls, []);
    assert.equal(existsSync(join(cwd, '.omd/request-source.json')), false);
    // The /ultradesign alias is the same entry.
    assert.deepEqual(await emit('input', { source: 'interactive', text: '/ultradesign one more' }), { action: 'transform', text: '/skill:omd-ultradesign one more' });

    // The older gates still guard a session that never invoked the entry, in a project with a route.
    mkdirSync(join(legacy, '.omd'), { recursive: true });
    writeFileSync(join(legacy, '.omd/route.json'), '{}');
    await emit('before_agent_start', { prompt: 'fix the header' }, legacy);
    assert.equal((await emit('tool_call', { toolName: 'write', input: { path: 'src/main.tsx' } }, legacy) as { block?: boolean }).block, true);
  } finally { rmSync(cwd, { recursive: true, force: true }); rmSync(legacy, { recursive: true, force: true }); }
  assert.equal(isThinPrompt('/skill:omd-ultradesign build it'), true);
  assert.equal(isThinPrompt('$omd-ultradesign continue'), true);
  assert.equal(isThinPrompt('/ultradesign'), true);
  assert.equal(isThinPrompt('build me a page'), false);
});

test('on Pi a closed cycle opens one fresh session that invokes the entry skill', async t => {
  const root = project(t);
  write(root, '.omd/thin/state.json', JSON.stringify({ ...newThinState({ request: 'r', kind: 'product', continueMode: true }), phase: 'next' }));
  const hooks = new Map<string, (event: unknown, context: { cwd: string }) => Promise<unknown>>();
  let command: { handler(args: string, context: unknown): Promise<void> } | undefined;
  const sent: string[] = [];
  const sessions = new ThinSessions();
  registerThin({
    on: (name, hook) => { hooks.set(name, hook); },
    registerCommand: (name, definition) => { assert.equal(name, 'omd-ultradesign'); command = definition; },
    sendUserMessage: text => { sent.push(text); },
  }, sessions);
  await hooks.get('agent_settled')!({}, { cwd: root });
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.deepEqual(sent, [], 'a session that never ran the entry is left alone');
  sessions.observe(root, '/skill:omd-ultradesign one more');
  await hooks.get('agent_settled')!({}, { cwd: root });
  await hooks.get('agent_settled')!({}, { cwd: root });
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.deepEqual(sent, [`/${ENTRY_COMMAND}`]);
  const fresh: string[] = [];
  const context = { cwd: root, waitForIdle: async () => {},
    newSession: async (options: { withSession(context: unknown): Promise<void> }) => {
      await options.withSession({ sendUserMessage: async (text: string) => { fresh.push(text); } });
      return { cancelled: false };
    } };
  await command!.handler('', context);
  assert.deepEqual(fresh, ['/skill:omd-ultradesign fresh session: begin cycle 2']);
  // Typed with words, the same name hands them to the skill in this session.
  await command!.handler('continue', context);
  assert.deepEqual(sent.at(-1), '/skill:omd-ultradesign continue');
});

test('the user sees one skill; the loop internals are folded in or named internal', () => {
  const root = new URL('..', import.meta.url).pathname;
  assert.deepEqual(readdirSync(join(root, 'src/skills')), ['omd-ultradesign']);
  const skill = readFileSync(join(root, 'src/skills/omd-ultradesign/SKILL.md'), 'utf8');
  assert.doesNotMatch(skill, /omd-thin|thin-make|omd-cold-eye/);
  assert.match(skill, /`omd-internal-cold-eye`/);
  assert.match(skill, /nothing from the memo, the cold eye or this loop's history appears on the page or in its copy/);
  assert.match(skill, /Only the `omd thin` commands and the tools named in this skill belong to this loop/);
  for (const doc of ['README.md', 'README.ko.md']) {
    assert.doesNotMatch(readFileSync(join(root, doc), 'utf8'), /omd-thin|thin-make|cold-eye|omd thin/, doc);
  }
});

test('thin review aligns a tall phone capture with a double-resolution comp and locates a missing action', t => {
  const root = project(t);
  write(root, 'target.png', png(780, 1688));
  write(root, 'page-mobile.png', png(390, 2000));
  const run = () => omd(root, 'review', 'page-mobile.png', '--viewport', 'mobile', '--comp', 'target.png', '--json');
  const first = run();
  assert.equal(first.status, 0, first.stderr);
  assert.deepEqual(first.json().differences, []);
  assert.deepEqual(first.json().notes, []);
  const page = PNG.sync.read(readFileSync(join(root, 'page-mobile.png')));
  for (let y = 700; y < 760; y++) for (let x = 150; x < 240; x++) {
    const at = (y * 390 + x) * 4;
    page.data.fill(0, at, at + 3);
  }
  write(root, 'page-mobile.png', PNG.sync.write(page));
  const result = run().json() as { match: string; differences: { region: string }[] };
  assert.deepEqual(result.differences.map(area => area.region), ['bottom-centre']);
  const sheet = PNG.sync.read(readFileSync(join(root, result.match)));
  assert.equal(sheet.height, 844 + 24);
  assert.equal(sheet.width, 390 * 3 + 48);
  assert.ok(!existsSync(join(root, '.omd/thin/cycles')));
});

test('thin review keeps a whole print frame and shows scenes side by side without a comp', t => {
  const root = project(t);
  write(root, 'poster.png', png(300, 600));
  write(root, 'back.png', png(300, 600));
  const result = omd(root, 'review', 'poster.png', 'back.png', '--viewport', 'frame', '--json');
  assert.equal(result.status, 0, result.stderr);
  const sheet = PNG.sync.read(readFileSync(join(root, String(result.json().overview))));
  assert.equal(sheet.width, 430 * 2 + 36);
  assert.equal(sheet.height, 860 + 24);
  assert.equal(result.json().match, null);
});

test('thin review refuses invalid or archived input before publishing a misleading comparison', t => {
  const root = project(t);
  write(root, 'ok.png', png(10, 10));
  write(root, '.omd/thin/archive/old.png', png(10, 10));
  write(root, 'bad.png', 'broken');
  for (const path of ['bad.png', '../outside.png', '.omd/thin/archive/old.png']) {
    assert.notEqual(omd(root, 'review', 'ok.png', '--viewport', 'frame', '--comp', path).status, 0);
  }
  assert.ok(!existsSync(join(root, '.omd/thin/review')));
});

test('review points to repeated layouts across themes, ignoring common chrome and unrelated content', t => {
  const root = project(t);
  for (const name of ['tasks', 'tasks-dark', 'map', 'slide-a', 'slide-b']) {
    const image = new PNG({ width: 390, height: 844 });
    for (let y = 0; y < 844; y++) for (let x = 0; x < 390; x++) {
      const ink = name.startsWith('slide-') ? y > 300 && y < 520 : y < 80 || y > 770 ? x % 30 < 10 : name === 'map' ? x > 220 && x % 17 < 6 : x < 180 && y % 30 < 6;
      const i = (y * 390 + x) * 4;
      image.data.fill(ink === (name === 'tasks-dark') ? 250 : 10, i, i + 3);
      image.data[i + 3] = 255;
    }
    write(root, name + '.png', PNG.sync.write(image));
  }
  const result = omd(root, 'review', 'tasks.png', 'tasks-dark.png', 'map.png', 'slide-a.png', 'slide-b.png', '--viewport', 'mobile', '--json');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.json().repeated, [['tasks.png', 'tasks-dark.png']]);
  assert.match(String(result.json().notes), /Skipped layout matching for 2 captures/);
});

test('review flags aligned phone panels across themes, ignoring lists, chrome and different stacks', t => {
  const root = project(t);
  for (const name of ['shop', 'release', 'ledger', 'other']) {
    const image = new PNG({ width: 390, height: 844 });
    const gaps = name === 'other' ? [220, 390, 505] : [180, 320, 460];
    for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
      const divider = gaps.some(start => y >= start && y < start + (name === 'ledger' ? 1 : 16));
      const ink = y < 72 || y > 786 || divider || (name === 'shop' ? x < 58 && x % 7 < 4 : x > 310 && y % 15 < 4);
      const i = (y * image.width + x) * 4;
      image.data.fill(ink === (name === 'release') ? 230 : 25, i, i + 3);
      image.data[i + 3] = 255;
    }
    write(root, name + '.png', PNG.sync.write(image));
  }
  const result = omd(root, 'review', 'shop.png', 'release.png', 'ledger.png', 'other.png', '--viewport', 'mobile', '--json');
  assert.equal(result.status, 0, result.stderr);
  const notes = result.json().notes as string[];
  assert.equal(notes.length, 1);
  assert.match(notes[0]!, /shop.png and release.png near y=188, 328, 468px/);
});

test('thin frame checks scaled text, SVG and labelled images, ignoring decoration and the viewer', t => {
  const root = project(t);
  const page = (clipped: boolean) => `<!doctype html><meta charset="utf-8">
    <style>body{margin:0}.art{position:relative;transform-origin:0 0;transform:scale(.75);
      width:960px;height:540px;overflow:hidden;font:30px sans-serif}
      .bleed,img{position:absolute;right:-40px;top:80px;width:80px;height:60px}
    </style>
    <section class="art" style="opacity:0;position:absolute">Inactive</section>
    <section class="art">
      <div style="font:900 92px/.84 Arial">BOOKS</div>
      <div class="bleed" aria-hidden="true">Bleed</div><img alt="">
      <img alt="Map" style="right:${clipped ? -40 : 10}px">
      <div style="white-space:nowrap;width:${clipped ? 42 : 600}px;overflow:hidden">장소 안내</div>
      <svg width="400" height="140">
        <circle cx="420" cy="20" r="70"/>
        <text x="0" y="72" font-size="96" font-family="Arial">Title</text>
        <text x="20" y="${clipped ? 157 : 120}">Opening</text>
      </svg>
      <footer style="position:absolute;bottom:${clipped ? -20 : 10}px">Saturday</footer>
    </section><button>Viewer</button>`;
  write(root, 'broken.html', page(true));
  write(root, 'safe.html', page(false));
  const run = omd(root, 'check', 'broken.html', 'safe.html', '--frame', '.art', '--json');
  assert.equal(run.status, 0, run.stderr);
  const { defects, tells } = run.json();
  assert.deepEqual(defects, []);
  assert.ok(Array.isArray(tells) && tells.length === 4 && tells.every(line => line.startsWith('broken.html:')), run.stdout);
  assert.match(run.stdout, /frame-text-clip.*장소 안내.*div right/);
  assert.match(run.stdout, /Opening.+svg bottom/);
  assert.match(run.stdout, /Saturday.+frame bottom/);
  assert.match(run.stdout, /frame-image-clip.*Map.+frame right 30px/);
});

test('thin frame captures only the active hash slide and refuses ambiguous, absent or cropped frames', t => {
  const root = project(t);
  write(root, 'deck.html', `<!doctype html><style>body{margin:0;background:black}
    section{display:none;width:640px;height:360px;background:red;transform:scale(.5);transform-origin:0 0}
    @keyframes enter{from{transform:translateX(175px) scale(.5)}to{transform:scale(.5)}}
    :target{display:block;animation:enter 10s both}#two{background:lime}main{height:40px;overflow:hidden}
    </style><section id="one"></section><section id="two"></section>
    <main><div style="height:150px">Hidden bottom</div></main><aside>Viewer</aside>`);
  const shootFrame = (selector: string, name: string) =>
    omd(root, 'shoot', 'deck.html#two', '--out', 'out', '--name', name, '--frame', selector, '--json');
  const rendered = shootFrame('section', 'second');
  assert.equal(rendered.status, 0, rendered.stderr);
  assert.deepEqual(rendered.json().files, ['out/second-frame.png']);
  const frame = PNG.sync.read(readFileSync(join(root, 'out/second-frame.png')));
  assert.deepEqual([frame.width, frame.height], [320, 180]);
  assert.deepEqual([...frame.data.slice(-4)], [0, 255, 0, 255]);
  const cropped = omd(root, 'check', 'deck.html#two', '--frame', 'main div', '--json');
  assert.equal(cropped.status, 0, cropped.stderr);
  assert.match(cropped.stdout, /frame-viewer-clip.+bottom 110px/);
  for (const selector of ['main,aside', 'div', '#one']) {
    const rejected = shootFrame(selector, 'bad');
    assert.notEqual(rejected.status, 0, selector);
    assert.match(rejected.stderr, /frame/i);
    assert.equal(existsSync(join(root, 'out/bad-frame.png')), false);
  }
  assert.notEqual(omd(root, 'check', 'https://example.org/', '--frame', 'section').status, 0);
});

test('thin frame preserves a tall poster through capture, packet and review including the last pixel', t => {
  const root = project(t);
  write(root, 'poster.html', `<!doctype html><style>body{margin:0;overflow:hidden}
    article{width:901px;height:1603px;background:black;box-shadow:inset -1px -1px white}
    </style><article></article>`);
  assert.equal(omd(root, 'start', '--kind', 'marketing', '--request', 'a poster').status, 0);
  const shot = omd(root, 'shoot', 'poster.html', '--frame', 'article', '--json');
  assert.equal(shot.status, 0, shot.stderr);
  const packet = omd(root, 'packet', '--json');
  assert.equal(packet.status, 0, packet.stderr);
  const dir = '.omd/thin/cycles/1/packet/result';
  assert.deepEqual(readdirSync(join(root, dir)), ['01.png']);
  const image = PNG.sync.read(readFileSync(join(root, dir, '01.png')));
  assert.deepEqual([image.width, image.height], [901, 1603]);
  assert.equal(image.data.at(-4), 255);
  const review = omd(root, 'review', dir + '/01.png', '--viewport', 'frame', '--json');
  assert.equal(review.status, 0, review.stderr);
  const overview = PNG.sync.read(readFileSync(join(root, String(review.json().overview))));
  assert.deepEqual([overview.width, overview.height], [483 + 24, 860 + 24]);
  const pixel = (x: number, y: number) => overview.data[((12 + y) * overview.width + 12 + x) * 4]!;
  assert.ok(pixel(482, 20) > 0 && pixel(20, 859) > 0 && pixel(20, 20) === 0);
});

test('thin review separates a lost label from a much larger decorative addition in source coordinates', t => {
  const root = project(t);
  const comp = new PNG({ width: 780, height: 1688 });
  const actual = new PNG({ width: 390, height: 1600 });
  comp.data.fill(255);
  actual.data.fill(255);
  // Five dark strokes on a 2x comp. The render replaces them with empty space.
  for (let y = 1460; y < 1490; y++) for (let x = 540; x < 700; x++) {
    if (x % 32 < 12) comp.data.fill(0, (y * 780 + x) * 4, (y * 780 + x) * 4 + 3);
  }
  for (let y = 0; y < 210; y++) for (let x = 0; x < 390; x++) {
    if ((x + y) % 24 < 12) actual.data.fill(0, (y * 390 + x) * 4, (y * 390 + x) * 4 + 3);
  }
  write(root, 'target.png', PNG.sync.write(comp));
  write(root, 'screen.png', PNG.sync.write(actual));
  const args = ['review', 'screen.png', '--viewport', 'mobile', '--comp', 'target.png'];
  const result = omd(root, ...args, '--json');
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.ok(report.differences.slice(0, 3).every((area: {region: string}) => area.region.startsWith('top-')));
  const [lost, added] = report.structure;
  assert.deepEqual([lost.direction, lost.path, lost.region], ['lost', 'target.png', 'bottom-right']);
  assert.ok(lost.y <= 1460 && lost.y + lost.height >= 1490 && lost.x <= 540 && lost.x + lost.width >= 680);
  assert.deepEqual([added.direction, added.path], ['added', 'screen.png']);
  assert.ok(added.y + added.height < 240, 'do not stretch crop coordinates over the long source');
  const text = omd(root, ...args);
  assert.match(text.stdout, /lost edges in bottom-right of target.png[\s\S]*added edges[\s\S]*Appearance in top-/);
});

test('thin review detects changed shapes even when every tile has the same colour and contrast', t => {
  const root = project(t);
  for (const name of ['horizontal', 'vertical']) {
    const image = new PNG({ width: 390, height: 844 });
    image.data.fill(255);
    // Inside each 11px tile, exchange three complete columns for three rows.
    for (let y = 330; y < 407; y++) for (let x = 143; x < 242; x++) {
      const local = (name === 'vertical' ? x : y) % 11;
      const offset = (y * image.width + x) * 4;
      if (local >= 4 && local <= 6) image.data.fill(0, offset, offset + 3);
    }
    write(root, name + '.png', PNG.sync.write(image));
  }
  const result = omd(root, 'review', 'horizontal.png', '--viewport', 'mobile', '--comp', 'vertical.png', '--json');
  assert.equal(result.status, 0, result.stderr);
  const { differences, structure, match } = JSON.parse(result.stdout);
  assert.deepEqual(differences, []);
  assert.deepEqual(structure.map((area: {direction: string}) => area.direction), ['lost', 'added']);
  assert.ok(structure.every((area: {region: string}) => area.region === 'middle-centre'));
  const sheet = PNG.sync.read(readFileSync(join(root, match)));
  const heatColour = (x: number, y: number) => {
    const at = ((12 + y) * sheet.width + 36 + 2 * 390 + x) * 4;
    return [...sheet.data.subarray(at, at + 3)];
  };
  // Sample each stroke away from its crossings with the other orientation.
  assert.deepEqual(heatColour(147, 342), [255, 96, 78]);
  assert.deepEqual(heatColour(144, 345), [49, 224, 247]);
});

test('thin review retains appearance differences without reporting edge loss for recolouring or slight drift', t => {
  const root = project(t);
  for (const variant of ['comp', 'inverse', 'drift']) {
    const image = new PNG({ width: 640, height: 360 });
    const shift = variant === 'drift' ? 1 : 0;
    for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
      const inside = x >= 340 + shift && x < 600 + shift && y > 240 + shift && y < 310 + shift;
      const white = variant === 'inverse' ? inside : !inside;
      const at = (y * image.width + x) * 4;
      image.data.fill(white ? 255 : 0, at, at + 3);
      image.data[at + 3] = 255;
    }
    write(root, variant + '.png', PNG.sync.write(image));
  }
  for (const name of ['inverse', 'drift']) {
    const result = omd(root, 'review', name + '.png', '--viewport', 'frame', '--comp', 'comp.png', '--json');
    assert.equal(result.status, 0, result.stderr);
    const { structure, differences } = JSON.parse(result.stdout);
    assert.deepEqual(structure, []);
    assert.ok(differences.length);
  }
});

test('thin review prioritizes a missing wide outline over a small patch of dense stripes', t => {
  const root = project(t);
  const image = new PNG({ width: 390, height: 844 });
  image.data.fill(255);
  write(root, 'plain.png', PNG.sync.write(image));
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
    const stripes = y >= 18 && y < 63 && x >= 18 && x < 63 && x % 5 < 2;
    const button = y >= 684 && y < 738 && x >= 180 && x < 369;
    const offset = (y * image.width + x) * 4;
    if (button || stripes) image.data.fill(0, offset, offset + 3);
  }
  write(root, 'design.png', PNG.sync.write(image));
  const result = omd(root, 'review', 'plain.png', '--viewport', 'mobile', '--comp', 'design.png', '--json');
  assert.equal(result.status, 0, result.stderr);
  const { structure } = JSON.parse(result.stdout);
  assert.deepEqual(structure.map((a: { region: string }) => a.region), ['bottom-right', 'top-left']);
});

test('review catches a repeated phone stack after modest spacing changes without matching irregular rows', t => {
  const root = project(t);
  for (const [name, gaps] of Object.entries({
    repairs: [211, 339, 468], rehearsal: [214, 354, 496], unrelated: [211, 300, 495], rows: [211, 280, 349],
  })) {
    const image = new PNG({ width: 390, height: 844 });
    image.data.fill(255);
    // Include a header so these phone screens are not empty letterboxed frames.
    image.data.fill(48, 0, 390 * 48 * 4);
    for (const middle of gaps) for (let y = middle - 7; y < middle + 7; y++) {
      for (let x = 10; x < 380; x++) {
        const i = (y * image.width + x) * 4;
        image.data.fill(40, i, i + 3);
      }
    }
    write(root, name + '.png', PNG.sync.write(image));
  }
  const result = omd(root, 'review', 'repairs.png', 'rehearsal.png', 'unrelated.png', 'rows.png', '--viewport', 'mobile', '--json');
  assert.equal(result.status, 0, result.stderr);
  const notes = result.json().notes as string[];
  assert.equal(notes.length, 1, notes.join('\n'));
  assert.match(notes[0]!, /Similarly spaced mobile panels in repairs.png and rehearsal.png/);
});

test('review discounts shared empty space under a wide action without hiding repeated short layouts', t => {
  const root = project(t);
  for (const name of ['left', 'right', 'inverse']) {
    const image = new PNG({ width: 390, height: 844 });
    for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
      const row = Math.ceil((y + 1) * 15 / image.height) - 1;
      const column = Math.ceil((x + 1) * 12 / image.width) - 1;
      const content = row >= 2 && row < 4 && (name === 'right' ? column >= 7 : column < 6);
      const button = row === 4 || row === 5;
      const shade = y < 40 ? 33 : (x % 2 ? 0 : button ? 210 : content ? 110 : 0);
      const offset = (y * image.width + x) * 4;
      image.data.fill(name === 'inverse' ? 255 - shade : shade, offset, offset + 3);
      image.data[offset + 3] = 255;
    }
    write(root, name + '.png', PNG.sync.write(image));
  }
  const result = omd(root, 'review', 'left.png', 'right.png', 'inverse.png', '--viewport', 'mobile', '--json');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.json().repeated, [['left.png', 'inverse.png']]);
});

test('thin shoot refuses a blank phone or missing asset without publishing half a capture pair', t => {
  const root = project(t);
  write(root, 'phone.html', `<!doctype html><meta name="viewport" content="width=device-width">
    <style>@media(max-width:400px){main{display:none}}</style><main>Desktop only</main>`);
  write(root, 'missing.html', '<h1>Notes</h1><img src="cover.png" alt="Cover">');
  for (const [name, message] of [['phone', /blank-page.*mobile/], ['missing', /missing-asset.*cover.png/]] as const) {
    const result = omd(root, 'shoot', name + '.html', '--out', 'out', '--name', name, '--json');
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, message);
    for (const view of ['desktop', 'mobile']) assert.equal(existsSync(join(root, 'out', name + '-' + view + '.png')), false);
  }
});

test('start and resume offer two working compositions specific to the kind of work', t => {
  const plans = ['product', 'marketing', 'redesign'].map(kind => {
    const root = project(t);
    const start = omd(root, 'start', '--kind', kind, '--request', 'a project', '--json');
    const plan = start.json().studies as { directions: string[]; handoff?: string; reach?: string };
    assert.equal(!!plan.handoff, kind === 'marketing');
    assert.equal(!!plan.reach, kind === 'product');
    assert.equal(new Set(plan.directions).size, 2);
    assert.deepEqual(omd(root, 'status', '--json').json().studies, plan);
    const resumed = omd(root, 'status').stdout;
    if (plan.handoff) assert.ok(resumed.includes(plan.handoff));
    if (plan.reach) assert.ok(resumed.includes(plan.reach));
    for (const direction of plan.directions) assert.ok(resumed.includes(direction));
    return plan.directions;
  });
  assert.equal(new Set(plans.flat()).size, 6);
});
