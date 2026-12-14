import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { runProbe, validateProbePlan } from '../core/probe/index.ts';
import { runProbeFlow, PROBE_FLOW_SCHEMA } from '../core/probe/flow.ts';

// A three-screen fixture: login → dashboard → settings, carrying the entered email forward through the
// URL (file:// localStorage is per-file-origin, so a query param is the portable carrier). The DOM
// values are what the flow compares; the carrier is incidental.
function writeFlowFixture(dir: string, opts: { brokenContinue?: boolean; brokenSettings?: boolean } = {}): void {
  writeFileSync(join(dir, 'login.html'), `<!doctype html><html><body>
    <form id="login-form"><input id="email" /></form>
    <button id="continue" type="button">Continue</button>
    <script>document.getElementById('continue').addEventListener('click', function(){
      ${opts.brokenContinue ? '/* dead end: this control leads nowhere */' : "location.href = 'dashboard.html?email=' + encodeURIComponent(document.getElementById('email').value);"}
    });</script>
  </body></html>`);
  writeFileSync(join(dir, 'dashboard.html'), `<!doctype html><html><body>
    <div data-region="dashboard">Dashboard</div>
    <a id="open-settings" href="settings.html">Open settings</a>
    <script>document.getElementById('open-settings').addEventListener('click', function(e){ e.preventDefault(); location.href = 'settings.html' + location.search; });</script>
  </body></html>`);
  writeFileSync(join(dir, 'settings.html'), `<!doctype html><html><body>
    <div id="settings"><input id="account-email" /></div>
    <script>document.getElementById('account-email').value = ${opts.brokenSettings ? "''" : "new URLSearchParams(location.search).get('email') || ''"};</script>
  </body></html>`);
}

const flowPlan = () => ({
  schema: PROBE_FLOW_SCHEMA,
  name: 'onboarding',
  destructive: false as const,
  screens: [
    { screenId: 'login', route: '/login', arrival: [{ type: 'visible', selector: '#login-form' }],
      steps: [
        { action: 'fill', selector: '#email', value: 'user@example.com', expect: [{ type: 'attribute', selector: '#email', name: 'value', value: 'user@example.com' }] },
        { action: 'click', selector: '#continue', expect: [{ type: 'url', value: 'dashboard' }] },
      ], advancesTo: 'dashboard' },
    { screenId: 'dashboard', route: '/dashboard', arrival: [{ type: 'visible', selector: '[data-region="dashboard"]' }],
      steps: [{ action: 'click', selector: '#open-settings', expect: [{ type: 'url', value: 'settings' }] }], advancesTo: 'settings' },
    { screenId: 'settings', route: '/settings', arrival: [{ type: 'visible', selector: '#settings' }], steps: [] },
  ],
  carries: [{ fromScreen: 'login', fromLocator: '#email', toScreen: 'settings', toLocator: '#account-email' }],
});

test('a healthy flow reaches every screen and carries the entered value forward', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-flow-'));
  writeFlowFixture(dir);
  const result = await runProbeFlow(dir, flowPlan());
  assert.equal(result.schema, PROBE_FLOW_SCHEMA);
  assert.equal(result.screens.length, 3);
  assert.ok(result.screens.every((s) => s.arrivalOk), 'every screen was reached');
  assert.equal(result.carries.length, 1);
  assert.equal(result.carries[0]!.preserved, true);
  assert.deepEqual(result.carries[0]!.observed, { from: 'user@example.com', to: 'user@example.com' });
  assert.deepEqual(result.warnings, []);
});

test('a control that leads nowhere is reported as a dead end and stops the flow', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-flow-deadend-'));
  writeFlowFixture(dir, { brokenContinue: true });
  const result = await runProbeFlow(dir, flowPlan());
  assert.equal(result.screens[0]!.arrivalOk, true, 'login itself is reached');
  assert.equal(result.screens.length, 2, 'the flow stops at the unreached screen');
  assert.equal(result.screens[1]!.arrivalOk, false, 'dashboard was never reached');
  assert.ok(result.warnings.some((w) => w.id === 'FLOW-DEAD-END'), 'a dead end is reported');
});

test('a value that does not survive to a later screen is reported as state loss', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-flow-loss-'));
  writeFlowFixture(dir, { brokenSettings: true });
  const result = await runProbeFlow(dir, flowPlan());
  assert.ok(result.screens.every((s) => s.arrivalOk), 'no dead end — every screen is reachable');
  assert.equal(result.carries[0]!.preserved, false, 'the carried value was lost');
  assert.equal(result.carries[0]!.observed.from, 'user@example.com');
  assert.ok(result.warnings.some((w) => w.id === 'FLOW-STATE-LOSS'), 'state loss is reported');
});

test('the executor validates and refuses an unsafe flow before launching a browser', async () => {
  await assert.rejects(() => runProbeFlow('/nowhere', { schema: PROBE_FLOW_SCHEMA, name: 'x', destructive: false, screens: [], carries: [] }), /at least two screens/);
});

function loanPlan() {
  return {
    schema: PROBE_FLOW_SCHEMA, name: 'loan', destructive: false,
    screens: [
      { screenId: 'write', route: '/', arrival: [{ type: 'visible', selector: '#item' }], steps: [
        { action: 'fill', selector: '#item', value: '카메라', expect: [{ type: 'attribute', selector: '#item', name: 'value', value: '카메라' }] },
        { action: 'click', selector: '#next', expect: [{ type: 'visible', selector: '#review' }] },
      ], advancesTo: 'review' },
      { screenId: 'review', route: '/review', arrival: [{ type: 'visible', selector: '#review' }], steps: [] },
    ],
    carries: [{ fromScreen: 'write', fromLocator: '#item', toScreen: 'review', toLocator: '#item' }],
  };
}

function loanPages(dir: string, substitute: boolean) {
  writeFileSync(join(dir, 'index.html'), `<input id="item">
    <button id="next" onclick="sessionStorage.item=document.querySelector('#item').value; location.href='review.html'">Next</button>`);
  writeFileSync(join(dir, 'review.html'), `<main hidden id="review"><span id="item"></span></main>
    <script>setTimeout(() => {
      document.querySelector('#item').textContent = ${substitute ? "'우산'" : 'sessionStorage.item'};
      document.querySelector('#review').hidden = false;
    }, 250)</script>`);
}

test('a delayed destination reusing the source selector cannot overwrite a carried input', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-carry-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  loanPages(dir, true);
  const result = await runProbeFlow(dir, loanPlan());
  assert.deepEqual(result.carries[0]?.observed, { from: '카메라', to: '우산' });
  assert.deepEqual(result.warnings.map(w => w.id), ['FLOW-STATE-LOSS']);
});

test('flow-probe CLI persists a report, shares storage and fails unmet expectations even after arrival', t => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-flow-cli-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  loanPages(dir, false);
  mkdirSync(join(dir, '.omd', 'probes'), { recursive: true });
  const plan = loanPlan();
  const run = () => {
    writeFileSync(join(dir, '.omd/probes/flow.json'), JSON.stringify(plan));
    return spawnSync(process.execPath, [fileURLToPath(new URL('../bin/omd.ts', import.meta.url)),
      'flow-probe', '.', '--viewport', '360x640', '--json'], { cwd: dir, encoding: 'utf8',
      env: Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('OMD_'))) });
  };
  const good = run();
  assert.equal(good.status, 0, good.stderr);
  const saved = JSON.parse(readFileSync(join(dir, '.omd/.cache/probes/flow-loan.json'), 'utf8'));
  assert.deepEqual(saved, JSON.parse(good.stdout));
  assert.deepEqual(saved.viewport, { width: 360, height: 640 });
  assert.equal(saved.carries[0].preserved, true);
  plan.screens[0]!.steps[1]!.expect = [{ type: 'visible', selector: '#never' }];
  const bad = run();
  assert.equal(bad.status, 1, bad.stderr);
  const report = JSON.parse(bad.stdout);
  assert.equal(report.screens[1].arrivalOk, true);
  assert.equal(report.screens[0].steps[1].ok, false);
  assert.equal(report.warnings[0].id, 'FLOW-STEP-FAILED');
  assert.match(report.warnings[0].message, /write.*step 2/);
});

function interactionPlan(steps: object[]) {
  return { schema: PROBE_FLOW_SCHEMA, name: 'interaction', destructive: false, carries: [], screens: [
    { screenId: 'start', route: '/', arrival: [{ type: 'visible', selector: '#start' }], steps, advancesTo: 'end' },
    { screenId: 'end', route: '/#end', arrival: [{ type: 'visible', selector: '#result' }], steps: [] },
  ] };
}

test('flow click dispatches a single real touch on phones, respecting desktop and explicit mouse mode', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-pointer-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'index.html'), `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <button id="start">Confirm</button><p id="result"></p>
    <script>let taps=0; start.onpointerdown=e=>result.textContent=e.pointerType+' '+(++taps)</script>`);
  for (const [width, mode, expected] of [[390, undefined, 'touch'], [1440, undefined, 'mouse'], [360, 'mouse', 'mouse']] as const) {
    const plan = interactionPlan([{ action: 'click', selector: '#start', expect: [{ type: 'text', selector: '#result', value: expected + ' 1' }] }]);
    const run = await runProbeFlow(dir, mode ? { ...plan, pointer: mode } : plan, { width, height: 844 });
    assert.equal(run.pointer, expected);
    assert.deepEqual(run.warnings, []);
  }
});

test('flow observes real Tab focus and refuses to redirect Enter to a skipped target', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-keyboard-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const plan = interactionPlan([
    { action: 'press', key: 'Tab', expect: [{ type: 'focused', selector: '#start' }] },
    { action: 'press', key: 'Enter', selector: '#start', expect: [{ type: 'visible', selector: '#result' }] },
  ]);
  for (const skip of [false, true]) {
    writeFileSync(join(dir, 'index.html'), `<!doctype html><button id="start" ${skip ? 'tabindex="-1"' : ''}
      onclick="result.hidden=false">Save</button><button>Other</button><p id="result" hidden>Saved</p>`);
    const run = await runProbeFlow(dir, plan);
    if (!skip) assert.deepEqual(run.warnings, []);
    else {
      assert.equal(run.screens[1]?.arrivalOk, false);
      assert.match(run.warnings[0]!.message, /not focused/);
      assert.match(run.warnings[1]!.message, /tab focus/);
    }
  }
});

test('flow flags invisible feedback even after a successful retry and accepts a brief loading overlay', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-feedback-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'index.html'), `<!doctype html>
    <style>#masked{position:relative}#masked:after{content:" ";position:absolute;inset:0;background:white;pointer-events:none}
    #badge{position:relative}#badge:after{content:"";position:absolute;top:0;right:0;height:4px;width:4px;background:blue}
    #cover{position:fixed;inset:0;z-index:1;background:white;pointer-events:none}</style>
    <button id="start">Save</button><div id="warning" hidden>
    <p id="silent" style="opacity:0">Retry</p><p id="masked">Retry</p>
    <div style="height:22px;overflow:hidden;line-height:20px">
      <div role="alert" id="cropped">First<br>Second</div></div>
    <div style="height:25px;overflow:hidden;line-height:20px">
      <div role="status" id="padded"><div style="padding-bottom:18px">Retry</div></div></div>
    <p id="badge" style="pointer-events:none">Retry</p><p id="other">Loading<span hidden>Saved</span></p></div>
    <p id="result" hidden>Saved</p><div id="cover" hidden></div>
    <script>let tries=0; start.onclick=()=>{
      if(++tries===1) warning.hidden=false;
      else {result.hidden=cover.hidden=false;setTimeout(()=>cover.hidden=true,350)}
    }</script>`);
  const run = await runProbeFlow(dir, interactionPlan([
    { action: 'click', selector: '#start', expect: [
      { type: 'visible', selector: '#silent' }, { type: 'text', selector: '#masked', value: 'Retry' },
      { type: 'text', selector: '#badge', value: 'Retry' }, { type: 'text', selector: '#other', value: 'Saved' },
      { type: 'visible', selector: '#cropped' }, { type: 'visible', selector: '#padded' },
    ] },
    { action: 'click', selector: '#start', expect: [{ type: 'visible', selector: '#result' }] },
  ]));
  assert.deepEqual(run.screens[0]!.steps[0]!.expectations.map(e => e.ok), [false, false, true, false, false, true]);
  assert.equal(run.screens[0]!.steps[1]!.ok, true);
  assert.equal(run.screens[1]!.arrivalOk, true);
  assert.deepEqual(run.warnings.map(w => w.id), ['FLOW-STEP-FAILED']);
  assert.match(run.warnings[0]!.message, /#masked: obscured/);
  assert.match(run.warnings[0]!.message, /#cropped: clipped feedback/);
});

test('flow does not fill through an overlay or click a field as part of the reachability check', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-field-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'index.html'), `<!doctype html><button id="start" onclick="shade.hidden=false">Open</button>
    <input id="field" onclick="result.textContent='clicked'"><p id="result">Untouched</p>
    <div id="shade" hidden style="position:fixed;inset:0;background:white"></div>`);
  const run = await runProbeFlow(dir, interactionPlan([
    { action: 'fill', selector: '#field', value: 'one', expect: [{ type: 'text', selector: '#result', value: 'Untouched' }] },
    { action: 'click', selector: '#start', expect: [{ type: 'visible', selector: '#shade' }] },
    { action: 'fill', selector: '#field', value: 'two', expect: [{ type: 'attribute', selector: '#field', name: 'value', value: 'one' }] },
  ]));
  assert.deepEqual(run.screens[0]!.steps.map(s => s.ok), [true, true, false]);
  assert.equal(run.screens[0]!.steps[2]!.expectations[0]!.ok, true);
  assert.equal(run.screens[1]!.arrivalOk, false);
});

test('single-screen probe also checks actual touch, Tab and exposed feedback after a retry', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-single-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'index.html');
  writeFileSync(path, `<!doctype html><meta name="viewport" content="width=device-width">
    <button id="save">Save</button><div id="msg" role="alert" style="opacity:0"></div>
    <script>let attempts=0; save.onpointerdown=e=>{
      msg.textContent=e.pointerType;
      if (++attempts===2) msg.style.opacity=1;
      if (attempts===3) document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;background:white;pointer-events:none"></div>');
    }</script>`);
  const step = { action: 'click', selector: '#save', expect: [{ type: 'text', selector: '#msg', value: 'touch' }] };
  const plan = { name: 'recover', destructive: false, expectedTabOrder: ['#save'], steps: [step, step, step] };
  assert.throws(() => validateProbePlan({ ...plan, pointer: 'unknown' }), /pointer/);
  const run = await runProbe(path, validateProbePlan(plan));
  assert.equal(run.pointer, 'touch');
  assert.deepEqual(run.steps.map(s => s.ok), [false, true, false], JSON.stringify(run.warnings));
  assert.deepEqual(run.warnings.map(w => w.id), ['PROBE-DEAD-CONTROL', 'PROBE-DEAD-CONTROL']);
  assert.match(run.warnings[0]!.message, /#msg: obscured/);
});

test('exact text checks visible value, clipping and stability while preserving substring expectations', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'omd-result-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'index.html'), `<!doctype html><button id="start">Choose</button>
    <p id="result" hidden><b>B</b>3</p>
    <p id="ghost"><span style="opacity:0">B3</span></p>
    <p id="long">B30</p>
    <p id="crop" style="width:24px;white-space:nowrap;overflow:hidden">B3 후기</p>
    <p id="flash"></p>
    <script>start.onclick=()=>{
      result.hidden=false;
      flash.textContent='B3';
      setTimeout(()=>flash.textContent='B2',140);
    }</script>`);
  const exact = (selector: string, value = 'B3') => ({ type: 'exact-text', selector, value });
  const run = await runProbeFlow(dir, interactionPlan([
    { action: 'click', selector: '#start', expect: [exact('#result')] },
    { action: 'press', key: 'Escape', expect: [
      exact('#ghost'), exact('#long'), exact('#crop', 'B3 후기'), { type: 'text', selector: '#long', value: 'B3' },
    ] },
    { action: 'click', selector: '#start', expect: [exact('#flash')] },
  ]));
  assert.deepEqual(run.screens[0]!.steps.map(step => step.ok), [true, false, false]);
  assert.deepEqual(run.screens[0]!.steps[1]!.expectations.map(check => check.ok), [false, false, false, true]);
  assert.match(run.warnings[0]!.message, /#crop: clipped feedback/);
  assert.ok(run.screens[1]!.arrivalOk);
});

test('exact labels accept display contents and reject hidden glyphs and inner ellipses', async t => {
  const { chromium } = await import('playwright');
  const { presentation } = await import('../core/probe/presentation.ts');
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.setContent(`<style>p {font:30px/1.6 sans-serif}</style>
    <p id="flat"><span style="display:contents">B3</span></p>
    <p id="extra">B3<span hidden>ZZ</span></p>
    <p id="inner"><span style="display:inline-block;max-width:9px;overflow:hidden;text-overflow:ellipsis">B3</span></p>
    <p id="zero"><span style="font-size:0">B</span>3</p>
    <p id="alpha"><span style="color:rgba(38,16,16,0)">B3</span></p>`);
  const label = (id: string) => presentation(page.locator('#' + id), { exactText: 'B3' });
  assert.equal(await label('flat'), 'exposed');
  assert.equal(await label('extra'), 'exposed');
  assert.equal(await label('inner'), 'clipped feedback');
  assert.equal(await label('zero'), 'obscured');
  assert.equal(await label('alpha'), 'obscured');
});
