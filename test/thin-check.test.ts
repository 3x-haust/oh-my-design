import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import { deadControls, thinCheck } from '../core/thin/check.ts';

test('the thin defect check names a control that does nothing and passes one that acts', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-thin-check-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  writeFileSync(page, `<!doctype html><html><body>
    <button>Order now</button>
    <button onclick="document.querySelector('p').textContent = 'ordered'">Toggle</button>
    <form><input required><button>Send</button></form>
    <p></p></body></html>`);
  assert.deepEqual(await deadControls(page), ['Order now']);
});

test('the thin check names template tells apart from defects and passes a page without them', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-thin-tells-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const tells = join(root, 'tells.html');
  writeFileSync(tells, `<!doctype html><html><head><style>.more::after { content: "→"; }</style></head><body>
    <h1 style="font-size:72px">Field notes</h1>
    <a href="/start">Start reading →</a> <a href="/archive" class="more">Archive</a>
    <a href="/gh">GitHub <svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 10 10 2" stroke="#000"/></svg></a>
    <button aria-label="Next slide" onclick="this.dataset.on = 1">→</button></body></html>`);
  const found = await thinCheck(tells);
  assert.deepEqual(found.defects, []);
  assert.equal(found.tells.length, 1);
  assert.match(found.tells[0]!, /^tell \[link-arrows\] desktop: arrow glyphs on links or buttons "Start reading →", "Archive →", "GitHub \[icon\]"/);

  const plain = join(root, 'plain.html');
  writeFileSync(plain, `<!doctype html><html><body><h1 style="font-size:72px">Field notes</h1>
    <p>Seoul → Busan in one afternoon.</p><a href="/start">Start reading</a>
    <a href="/"><svg width="20" height="20"><circle cx="10" cy="10" r="8"/></svg></a>
    <button onclick="this.dataset.copied = 1">Copy <svg width="14" height="14"><rect width="10" height="10"/></svg></button></body></html>`);
  assert.deepEqual(await thinCheck(plain), { defects: [], tells: [] });
});

test('thin try taps before scrolling and verifies the outcome on each viewport independently', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-first-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  const body = `<meta name="viewport" content="width=device-width,initial-scale=1">
    <button onclick="this.nextElementSibling.hidden=false"><span>Find</span></button>
    <div hidden id="answer">Found</div>`;
  writeFileSync(page, body + '<style>@media(max-width:375px){body{padding-top:720px}}</style>');
  const failed = await tryEntry(page, 'button', '#answer');
  assert.equal(failed.ok, false);
  assert.deepEqual(failed.trials.filter(r => !r.ok).map(r => r.reason), ['action outside first screen']);
  writeFileSync(page, body);
  const passed = await tryEntry(page, 'button', '#answer');
  assert.equal(passed.ok, true);
  assert.equal(passed.trials.length, 3);
});

test('thin try rejects covered actions, preexisting results and unrelated mutations', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-first-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  const body = '<button onclick="this.dataset.pressed=1">Find</button><div hidden id="answer">Found</div>';
  const reason = async () => (await tryEntry(page, 'button', '#answer', 'desktop')).trials[0]!.reason;
  writeFileSync(page, body + '<aside style="position:fixed;inset:0">Overlay</aside>');
  assert.match(await reason(), /covered by aside/);
  writeFileSync(page, body.replace(' hidden', ''));
  assert.match(await reason(), /already visible/);
  writeFileSync(page, body);
  assert.match(await reason(), /did not appear/);
  await assert.rejects(tryEntry('https://example.com/', 'button', '#answer'), /local preview/);
});

test('thin try waits for the result to be exposed, including after a loading layer', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-loading-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  const trial = async (after: string) => {
    writeFileSync(page, `<button onclick="answer.hidden=cover.hidden=false;${after}">Find</button>
      <div hidden id="answer">Found</div>
      <aside hidden id="cover" style="position:fixed;inset:0;background:white">Loading</aside>`);
    return (await tryEntry(page, 'button', '#answer', 'mobile')).trials[0]!;
  };
  assert.match((await trial('')).reason, /covered/);
  assert.equal((await trial('setTimeout(()=>cover.hidden=true, 300)')).ok, true);
});

test('thin try selects the one displayed responsive action and refuses two displayed copies', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-responsive-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  const body = `<meta name="viewport" content="width=device-width,initial-scale=1">
    <nav><button onclick="agenda.hidden=false">Upcoming</button></nav>
    <footer><button onclick="agenda.hidden=false">Upcoming</button></footer>
    <section hidden id="agenda" style="height:2000px">Tomorrow</section>`;
  writeFileSync(page, body + `<style>
    @media(max-width:820px){nav{display:none}}
    @media(min-width:821px){footer{display:none}}
  </style>`);
  assert.equal((await tryEntry(page, 'button', '#agenda')).ok, true);
  writeFileSync(page, body);
  const ambiguous = await tryEntry(page, 'button', '#agenda', 'mobile');
  assert.equal(ambiguous.ok, false);
  assert.match(ambiguous.trials[0]!.reason, /2 visible elements/);
});

test('thin try recognizes a newly painted passive status and rejects an existing or covered one', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-status-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  const trial = async (opacity: number, cover = '') => {
    writeFileSync(page, `<button onclick="notice.style.opacity=1">Move</button>
      <div id="notice" role="status" style="opacity:${opacity};transition:opacity .15s;pointer-events:none">Moved</div>${cover}`);
    return (await tryEntry(page, 'button', '[role=status]', 'desktop')).trials[0]!;
  };
  assert.equal((await trial(0)).ok, true);
  assert.match((await trial(1)).reason, /already visible/);
  assert.match((await trial(0, '<div style="position:fixed;inset:30px 0 0;background:white"></div>')).reason, /covered/);
});

test('thin try distinguishes an opened offscreen drawer from one leaving just a sliver in view', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-drawer-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  const trial = async (move: string) => {
    writeFileSync(page, `<button onclick="drawer.style.transform='translateY(${move})'">Details</button>
      <section id="drawer" style="position:fixed;bottom:0;height:100px;transform:translateY(100%);transition:transform .1s">Today</section>`);
    return (await tryEntry(page, 'button', '#drawer', 'desktop')).trials[0]!;
  };
  assert.equal((await trial('0')).ok, true);
  assert.match((await trial('99%')).reason, /not in view/);
});

test('thin try measures the control and can verify a saved change after a single tap and reload', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const { serveDirectory } = await import('../core/render/serve.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-persist-'));
  const server = await serveDirectory(root);
  t.after(async () => { await server.close(); rmSync(root, { recursive: true, force: true }); });
  const url = server.origin + '/index.html';
  const trial = async (save: boolean, reload: boolean) => {
    writeFileSync(join(root, 'index.html'), `<meta name="viewport" content="width=device-width">
      <button style="width:44px;height:48px" role="checkbox" aria-checked="false">Done</button>
      <script>
        const button = document.querySelector('button');
        if (localStorage.done) button.setAttribute('aria-checked', 'true');
        button.onclick = () => {
          button.setAttribute('aria-checked', 'true');
          if (${save}) localStorage.done = 'yes';
        };
      </script>`);
    return (await tryEntry(url, 'button', '[aria-checked=true]', 'compact', reload)).trials[0]!;
  };
  const saved = await trial(true, true);
  assert.equal(saved.ok, true);
  assert.deepEqual(saved.actionSize, { width: 44, height: 48 });
  assert.equal((await trial(false, false)).ok, true);
  assert.match((await trial(false, true)).reason, /after reload/);
});

test('thin try follows a phone tap across documents without repeating the action', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const { serveDirectory } = await import('../core/render/serve.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-next-page-'));
  const server = await serveDirectory(root);
  t.after(async () => { await server.close(); rmSync(root, { recursive: true, force: true }); });
  const meta = '<meta name="viewport" content="width=device-width,initial-scale=1">';
  writeFileSync(join(root, 'index.html'), meta + `<a href="loans.html"
    onclick="sessionStorage.visits=Number(sessionStorage.visits||0)+1">Loans</a>`);
  writeFileSync(join(root, 'loans.html'), meta + `<main>Nothing borrowed</main>
    <script>document.querySelector('main').dataset.visits=sessionStorage.visits</script>`);
  const result = await tryEntry(server.origin + '/index.html', 'a', 'main[data-visits="1"]');
  assert.equal(result.ok, true, JSON.stringify(result.trials));
  assert.equal(result.trials.length, 3);
  const miss = await tryEntry(server.origin + '/index.html', 'a', '#never', 'compact');
  assert.match(miss.trials[0]!.reason, /did not appear/);
});

test('thin try records rendered headline lines before a tap and flags clipping separately', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-hero-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  writeFileSync(page, `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>h1 {font: 32px/40px sans-serif} @media(max-width:375px){h1{height:40px;overflow:hidden}}</style>
    <h1 hidden>Other</h1><h1>Ten <span>minutes</span><br>to <em>Skarra.</em></h1>
    <button onclick="document.querySelectorAll('h1').forEach(h=>h.remove());this.nextElementSibling.hidden=false">Go</button>
    <p hidden>09:00</p>`);
  const report = await tryEntry(page, 'button', 'p', undefined, false, 'h1');
  assert.equal(report.ok, true);
  for (const t of report.trials) {
    assert.deepEqual(t.headline?.lines.map(l => l.text), ['Ten minutes', 'to Skarra.']);
    assert.ok(t.headline?.lines.every(l => l.width > 0));
    assert.deepEqual(t.headline.notes, t.view === 'compact' ? ['line 2 possibly clipped or covered'] : []);
  }
});

test('thin try reports wrapping and an offscreen headline even when the action is buried', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-wrap-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  writeFileSync(page, `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <h1 style="margin:590px 0 0;width:6ch;font:30px/40px monospace">Island hops</h1><button>Go</button>`);
  const [trial] = (await tryEntry(page, 'button', 'p', 'compact', false, 'h1')).trials;
  assert.equal(trial!.reason, 'action outside first screen');
  assert.deepEqual(trial!.headline?.lines.map(l => l.text), ['Island', 'hops']);
  assert.deepEqual(trial!.headline?.notes, ['line 2 outside first screen']);
});

test('a tablet-only overlap is reproducible without changing the default viewport set', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-tablet-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  writeFileSync(page, `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>@media(min-width:721px) and (max-width:850px){select{position:absolute;inset:0;width:200px;height:60px}}</style>
    <button>Find seats</button><select><option>Monday</option></select>`);
  const [trial] = (await tryEntry(page, 'button', 'p', 'tablet')).trials;
  assert.equal(trial!.width, 768);
  assert.match(trial!.reason, /covered by select/);
});

test('default thin check warns about clipped headings and tablet controls before any click', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-responsive-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  writeFileSync(page, `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>
      h1{font:32px/40px sans-serif}
      @media(max-width:375px){h1{height:40px;overflow:hidden}}
      form{position:relative}button{width:120px;height:48px}
      @media(min-width:721px) and (max-width:850px){select{position:absolute;inset:0;width:130px;height:50px}}
    </style>
    <h1 hidden>Hidden header</h1><h1>Ten minutes<br>to <em>Skarra.</em></h1>
    <form><button type="button" onclick="this.form.remove()"><span>Find seats</span></button>
    <select><option>Monday</option></select></form>`);
  // Exercise the shipped tsx launcher too. Browser callbacks must survive transpilation.
  const cli = fileURLToPath(new URL('../bin/omd.mjs', import.meta.url));
  const report = JSON.parse(execFileSync(process.execPath, [cli, 'thin', 'check', 'index.html', '--json'], {
    cwd: root, encoding: 'utf8', timeout: 45_000,
  }));
  assert.deepEqual(report.defects, []);
  assert.deepEqual(report.tells, [
    'index.html: tell [headline-clip] narrow: line 2 possibly clipped or covered "to Skarra."',
    'index.html: tell [headline-clip] compact: line 2 possibly clipped or covered "to Skarra."',
    'index.html: tell [control-overlap] tablet: "Find seats" centre receives hits on select',
  ]);
});

test('default thin check ignores nested icons, hidden copies, modal backgrounds and below-fold titles', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-modal-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  writeFileSync(page, `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>a{display:block;width:120px;height:48px}aside{position:absolute;top:8px;left:8px}</style>
    <a href="/more">More</a><aside role="dialog" aria-modal="true"><a href="/close"><span>Close</span></a></aside>
    <h1 style="position:absolute;left:-2000px">Hidden copy</h1>
    <h1 style="margin-top:1200px">Long<br>page</h1>`);
  const report = await thinCheck(page);
  assert.deepEqual(report.tells.filter(line => /headline-clip|control-overlap/.test(line)), []);
});

test('thin check finds Korean text lost only at 320px and thin try can replay that width', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-320-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  writeFileSync(page, `<!doctype html><html lang="ko"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>
      body{font:18px/26px sans-serif;word-break:keep-all}
      h1{font:24px/32px sans-serif}
      @media(max-width:330px){
        h1{word-break:break-all;width:3.4em}
        p{height:26px;overflow:hidden}
      }
    </style>
    <h1>도서관에서</h1>
    <p class="notice">마지막 신청일<br>금요일 저녁까지</p>
    <div hidden>숨긴 내용</div>
    <button onclick="this.nextElementSibling.hidden=false">확인</button><output hidden>접수</output>`);
  const cli = fileURLToPath(new URL('../bin/omd.mjs', import.meta.url));
  const run = (...args: string[]) => JSON.parse(execFileSync(process.execPath,
    [cli, 'thin', ...args, '--json'], { cwd: root, encoding: 'utf8', timeout: 45_000 }));
  const report = run('check', 'index.html');
  const korean = report.tells.filter((hint: string) => hint.includes('[KO-'));
  assert.ok(korean.some((hint: string) => hint.includes('[KO-TEXT-CLIP] narrow: body/p.notice')));
  assert.ok(korean.some((hint: string) => hint.includes('[KO-MIDWORD-WRAP] narrow: body/h1')));
  assert.ok(korean.every((hint: string) => hint.includes('narrow:') && !hint.includes('금요일')));
  const trial = run('try', 'index.html', '--action', 'button', '--expect', 'output', '--viewport', 'narrow', '--headline', 'h1');
  assert.equal(trial.ok, true);
  assert.equal(trial.trials[0].width, 320);
  assert.ok(trial.trials[0].headline.lines.length > 1);
});

test('headline scans join Korean inline emphasis but respect spaces, forced breaks, blocks and explicit character wrap', async t => {
  const { chromium } = await import('playwright');
  const { inspectHeadline } = await import('../core/thin/headline.ts');
  const { entryHints } = await import('../core/thin/entry.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-inline-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const path = join(root, 'index.html');
  writeFileSync(path, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>h1{font:24px/32px sans-serif;width:1.2em;word-break:break-all;margin:0}em{font-style:normal}</style>
    <h1>신<em>청</em></h1><h1>첫 눈</h1><h1>첫<br>눈</h1>
    <h1><span style="display:block">첫</span>눈</h1>
    <h1 data-omd-korean-wrap="character">신청</h1><h1>신청</h1>`);
  const url = pathToFileURL(path).href;
  await page.goto(url);
  const titles = page.locator('h1');
  for (let i = 0; i < 6; i++) {
    const { lines, notes } = await inspectHeadline(titles.nth(i));
    assert.equal(lines.length, 2, String(i));
    assert.deepEqual(notes, i === 0 || i === 5 ? ['line 2 starts inside a Korean word at 신|청'] : [], String(i));
  }
  const hints = await entryHints(browser, page, url);
  assert.ok(hints.some(line => line.includes('[KO-MIDWORD-WRAP] narrow: headline wraps across inline text at 신|청')));
});

test('Korean review keeps lost text ahead of repeated wrap suggestions and skips accessible overflow', async t => {
  const { chromium } = await import('playwright');
  const { koreanHints } = await import('../core/thin/korean.ts');
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: {width: 320, height: 568} });
  await page.setContent(`<style>p{font:18px/26px sans-serif;width:2.4em;word-break:break-all}
    div{white-space:nowrap;font-size:18px;width:80px;overflow:hidden}</style>
    ${Array.from({length: 10}, (_, i) => `<p class="row${i}">신청합니다</p>`).join('')}
    <div class="address">문을 여는 시간은 오전입니다</div>
    <div class="scroll" style="overflow:auto">열람실 공지입니다</div>
    <div class="short" style="text-overflow:ellipsis">제목 미리보기입니다</div>`);
  const hints = await koreanHints(page, 'narrow');
  assert.equal(hints.length, 8);
  assert.match(hints[0]!, /KO-TEXT-CLIP.*address/);
  assert.equal(hints.filter(h => h.includes('KO-TEXT-CLIP')).length, 1);
});

test('thin check and try locate a passive metric stack on a single phone screen before tapping', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-task-order-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const path = join(root, 'dispatch.html');
  writeFileSync(path, `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>body{margin:0}main{padding-top:90px}section{display:grid;gap:12px;grid-template-columns:repeat(3,1fr)}
      article{height:130px;background:#eee}b{font-size:26px}small{font-size:13px}
      button{margin-top:46px;height:52px}output{display:block}
      @media(max-width:600px){section{grid-template-columns:1fr}}</style>
    <main><section><article><small>Orders</small><b>3</b></article>
      <article><small>Income</small><b>$1,284</b></article>
      <article><small>Complete</small><b>97%</b></article></section>
      <button onclick="this.nextElementSibling.textContent='Issued'">Issue</button><output></output></main>`);
  const { tells } = await thinCheck(path);
  const stacks = tells.filter(line => line.includes('[metric-stack]'));
  assert.equal(stacks.length, 3, tells.join('\n'));
  assert.ok(stacks.every(line => /narrow|compact|mobile/.test(line) && line.includes('414px') && line.includes('y=550px')));
  const phone = await tryEntry(path, 'button', 'output', 'mobile');
  assert.equal(phone.ok, true, 'the advisory must not block a working action');
  assert.match(phone.trials[0]!.metricStack!, /three passive metrics/);
  const small = await tryEntry(path, 'button', 'output', 'narrow');
  assert.equal(small.ok, false);
  assert.equal(small.trials[0]!.reason, 'action outside first screen');
  assert.match(small.trials[0]!.metricStack!, /414px/);
});

test('metric stack skips actions, ordinary lists, hidden copies, compact rows and read-only statistics', async () => {
  const { chromium } = await import('playwright');
  const { taskOrderHint } = await import('../core/thin/task-order.ts');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const panel = '<div><span>Waiting</span><strong>15</strong></div>';
    const control = '<button>Start</button>';
    const check = async (group: string, before = '', after = control, css = '') => {
      await page.setContent(`<style>main{padding-top:100px}section{min-height:370px}
        div{height:116px}strong{font-size:28px}${css}</style>
        <main>${before}<section>${group}</section>${after}</main>`);
      return taskOrderHint(page);
    };
    assert.ok(await check(panel.repeat(3)));
    assert.equal(await check(panel.repeat(3), control), undefined);
    assert.equal(await check(panel.repeat(3), '', ''), undefined);
    assert.equal(await check(panel.repeat(3), '', control, 'div{height:40px}'), undefined);
    assert.equal(await check(panel.repeat(3), '', control, 'section{opacity:0}'), undefined);
    assert.equal(await check(panel.replace('15', 'Station').repeat(3)), undefined);
    assert.equal(await check(panel.replace('15', '<a href="/detail">15</a>').repeat(3)), undefined);
    assert.equal(await check(panel.repeat(2)), undefined);
  } finally { await browser.close(); }
});

test('thin check catches a failed app and an empty painted shell only at affected widths', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-render-state-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const file = join(root, 'index.html');
  writeFileSync(file, `<!doctype html><meta name="viewport" content="width=device-width">
    <style>body{margin:0;min-height:100vh;background:radial-gradient(red 1px,transparent 2px) 0 0/16px 16px}
      @media(max-width:340px){main{opacity:0}}</style>
    <main>Saved</main><script>if(innerWidth===320)throw Error('sensitive details')</script>`);
  const { defects } = await thinCheck(file);
  assert.equal(defects.length, 2);
  assert.match(defects.join(' '), /\[blank-page\] narrow:/);
  assert.match(defects.join(' '), /\[page-error\] narrow:/);
  assert.doesNotMatch(defects.join(' '), /sensitive details/);
});

test('thin check reports current assets including pseudo backgrounds, font decode and a broken action result', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-assets-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const file = join(root, 'index.html');
  writeFileSync(join(root, 'broken.png'), 'not an image');
  writeFileSync(join(root, 'font.woff2'), 'not a font');
  writeFileSync(file, `<!doctype html><meta name="viewport" content="width=device-width">
    <link rel="stylesheet" href="lost.css"><script src="lost.js"></script>
    <style>@font-face{font-family:DemoFace;src:url(font.woff2)}
      h1{font-family:DemoFace}h1:after{content:"";display:block;height:38px;background:url(missing.svg)}
      @media(max-width:370px){h1{background:url(broken.png)}}</style>
    <h1>Projects</h1><button onclick="document.querySelector('output').innerHTML='&lt;img src=next.png?key=SECRET&gt;'">Next</button><output></output>`);
  const { defects } = await thinCheck(file);
  const messages = defects.join('\n');
  for (const asset of ['lost.css', 'lost.js', 'missing.svg', 'DemoFace']) assert.ok(messages.includes(asset), messages);
  assert.match(messages, /\[missing-asset\] narrow, compact: image broken.png/);
  assert.match(messages, /\[missing-asset\] desktop: image next.png/);
  assert.doesNotMatch(messages, /SECRET/);
});

test('thin check accepts a drawn canvas, delayed app content, hidden images and a recovered source', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-recovery-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const file = join(root, 'index.html');
  writeFileSync(join(root, 'art.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30"><rect width="30" height="30"/></svg>');
  writeFileSync(file, `<!doctype html><meta name="viewport" content="width=device-width">
    <img hidden src="bad.png"><canvas></canvas>
    <script>
    if(innerWidth>400) document.querySelector('canvas').getContext('2d').fillRect(5,5,20,20);
    else setTimeout(()=>{const img=new Image();img.onerror=()=>{img.onerror=null;img.src='art.svg'};
      img.src='lost.png';document.body.append(img)},780);
    </script>`);
  assert.deepEqual((await thinCheck(file)).defects, []);
});

test('thin check fails a rendered HTTP error and does not reopen clean pages for layout', async t => {
  const { createServer } = await import('node:http');
  const requests: string[] = [];
  const server = createServer((req, res) => {
    if (req.url === '/favicon.ico') return res.writeHead(404).end();
    requests.push(req.url!);
    res.writeHead(req.url === '/bad' ? 404 : 200, { 'Content-Type': 'text/html' });
    res.end('<h1>Notes</h1>');
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const url = 'http://127.0.0.1:' + address.port;
  assert.match((await thinCheck(url + '/bad')).defects.join(' '), /\[page-load\].*HTTP 404/);
  assert.deepEqual((await thinCheck(url + '/ok')).defects, []);
  assert.equal(requests.filter(item => item === '/ok').length, 5);
});

test('a stalled image body has a bounded wait and cannot pass while the page polls', async t => {
  const { createServer } = await import('node:http');
  const server = createServer((req, res) => {
    if (req.url === '/stall.png') {
      res.writeHead(200, { 'Content-Type': 'image/png' });
      res.write(Buffer.from([137, 80, 78, 71]));
      const timer = setTimeout(() => res.end(), 5000);
      res.on('close', () => clearTimeout(timer));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<h1>Photos</h1><img id="photo" alt="Book">
      <script>window.onload=()=>{setTimeout(()=>photo.src='/stall.png',30);setInterval(()=>fetch('/poll'),120)}</script>`);
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const { defects } = await thinCheck('http://127.0.0.1:' + address.port);
  assert.equal(defects.length, 1);
  assert.match(defects[0]!, /asset-timeout.*stall.png/);
  assert.doesNotMatch(defects[0]!, /poll/);
});

test('thin try checks a changed value in place and rejects a different value restored in the same box', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-exact-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  const run = async (restore: string) => {
    writeFileSync(page, `<!doctype html><meta name="viewport" content="width=device-width">
      <button id="choose">Select</button><p id="seat">Not selected</p>
      <script>
        if (sessionStorage.taps) {
          seat.textContent = 'Loading';
          setTimeout(() => seat.textContent = sessionStorage.taps === '1' ? '${restore}' : 'Double tap', 410);
        }
        choose.onclick = () => {
          sessionStorage.taps = String(1 + Number(sessionStorage.taps || 0));
          seat.innerHTML = '<strong>Section</strong> &nbsp; B3';
        };
      </script>`);
    return tryEntry(page, '#choose', '#seat', 'mobile', true, undefined, 'Section B3');
  };
  const correct = await run('Section B3');
  assert.equal(correct.verification, 'exact-text');
  assert.equal(correct.ok, true, JSON.stringify(correct.trials));
  const wrong = await run('Section B30');
  assert.equal(wrong.ok, false);
  assert.match(wrong.trials[0]!.reason, /after reload: result text did not match/);
  assert.doesNotMatch(JSON.stringify(wrong), /Section B30/);
});

test('thin try refuses a value already present and an optimistic value rolled back during reload', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-settle-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  const run = async (initial: string) => {
    writeFileSync(page, `<!doctype html><button onclick="result.textContent='C4'">Pick</button>
      <p id="result">${initial}</p>
      <script>if(performance.getEntriesByType('navigation')[0].type==='reload'){
        result.textContent='C4'; setTimeout(()=>result.textContent='A1',130);
      }</script>`);
    return (await tryEntry(page, 'button', '#result', 'desktop', true, undefined, 'C4')).trials[0]!;
  };
  assert.match((await run('C4')).reason, /already visible/);
  const stale = await run('A1');
  assert.equal(stale.ok, false);
  assert.match(stale.reason, /after reload/);
  await assert.rejects(tryEntry(page, 'button', '#result', 'desktop', false, undefined, '   '), /non-empty/);
});

test('thin try CLI supports an exact text expectation and rejects mistyped or empty options', async t => {
  const { spawnSync } = await import('node:child_process');
  const root = mkdtempSync(join(tmpdir(), 'omd-value-cli-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, 'index.html'), `<button onclick="statusLine.textContent='열매 2개'">Add</button><p id="statusLine">열매 1개</p>`);
  const cli = fileURLToPath(new URL('../bin/omd.mjs', import.meta.url));
  const run = (...args: string[]) => spawnSync(cli, ['thin', 'try', 'index.html', '--action', 'button', '--expect', '#statusLine',
    '--viewport', 'desktop', '--json', ...args], { cwd: root, encoding: 'utf8', timeout: 12000 });
  const good = run('--expect-text', '열매 2개');
  assert.equal(good.status, 0, good.stderr + good.stdout);
  assert.equal(JSON.parse(good.stdout).verification, 'exact-text');
  for (const args of [['--expect-txt', 'B3'], ['--expect-text', '--reload'], ['--expect-text', ' '], ['--expect-text', 'B3', '--expect-text', 'B4']]) {
    const result = run(...args);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /expect-t/);
  }
});

test('thin try clears a latched brightness hover on the result button and still rejects a painted cover', async t => {
  const { tryEntry } = await import('../core/thin/try.ts');
  const root = mkdtempSync(join(tmpdir(), 'omd-hover-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const page = join(root, 'index.html');
  const body = `<meta name="viewport" content="width=device-width">
    <style>button:hover {filter:brightness(1.09)}</style>
    <button onclick="this.setAttribute('aria-pressed','true');this.textContent='Undo'">Complete</button>`;
  const trial = async (view: 'mobile' | 'desktop') =>
    (await tryEntry(page, 'button', '[aria-pressed=true]', view, false, undefined, 'Undo')).trials[0]!;
  writeFileSync(page, body);
  for (const view of ['mobile', 'desktop'] as const) {
    const result = await trial(view);
    assert.equal(result.ok, true, result.reason);
  }
  writeFileSync(page, body + '<style>button[aria-pressed] ~ aside {position:fixed;inset:0;background:white;pointer-events:none}</style><aside></aside>');
  assert.match((await trial('mobile')).reason, /covered/);
});

test('thin check detects missing local preview documents and assets inside visible nested frames', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-preview-frames-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, 'index.html'), `<!doctype html><meta name="viewport" content="width=device-width">
    <style>@media(min-width:341px){.phone{display:none}}</style><h1>Preview</h1>
    <iframe class="phone" src="missing.html?key=private"></iframe>
    <iframe src="inner.html"></iframe>`);
  writeFileSync(join(root, 'inner.html'), '<iframe src="panel.html"></iframe>');
  writeFileSync(join(root, 'panel.html'), `<style>body:after{content:"";display:block;height:100px;background:url(sky.jpg)}</style>
    <img src="moon.png?key=private"><img hidden src="unused.png">`);
  const { serveDirectory } = await import('../core/render/serve.ts');
  const server = await serveDirectory(root);
  t.after(() => server.close());
  const { defects } = await thinCheck(server.origin + '/index.html');
  const all = defects.join('\n');
  assert.match(all, /narrow: iframe missing\.html \(HTTP 404\)/);
  assert.match(all, /image moon\.png/);
  assert.match(all, /image sky\.jpg/);
  assert.doesNotMatch(all, /unused|private/);
  assert.equal(defects.length, 3);
});

test('thin check ignores hidden or replaced preview frames and reports failed local file frames', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-preview-swaps-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const file = join(root, 'index.html');
  writeFileSync(join(root, 'active.html'), '<p>Ready</p>');
  writeFileSync(join(root, 'other.html'), '<iframe src="nested-missing.html"></iframe><img src="hidden.png">');
  const body = `<h1>Preview</h1><iframe hidden src="other.html"></iframe>
    <iframe style="opacity:0" src="hidden.html"></iframe>
    <iframe id="item" src="old.html"></iframe>
    <script>window.onload=()=>{ document.querySelector('#item').src='active.html' }</script>`;
  writeFileSync(file, body);
  assert.deepEqual((await thinCheck(file)).defects, []);
  writeFileSync(file, body + '<iframe src="unavailable.html"></iframe>');
  const { defects } = await thinCheck(file);
  assert.equal(defects.length, 1);
  assert.match(defects[0]!, /iframe unavailable\.html/);
});

test('thin check remembers a preloaded frame error when a control reveals it, including after a reset', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-hidden-preview-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const { serveDirectory } = await import('../core/render/serve.ts');
  const server = await serveDirectory(root);
  t.after(() => server.close());
  writeFileSync(join(root, 'index.html'), `<!doctype html>
    <button onclick="first.hidden=false">First</button>
    <button onclick="second.hidden=false">Second</button>
    <iframe hidden id="first" src="one.html?token=private"></iframe>
    <iframe hidden id="second" src="two.html"></iframe>
    <iframe hidden src="unused.html"></iframe>`);
  const { defects } = await thinCheck(server.origin + '/index.html');
  assert.equal(defects.length, 2);
  assert.match(defects.join(' '), /desktop: iframe one\.html \(HTTP 404\)/);
  assert.match(defects.join(' '), /desktop: iframe two\.html \(HTTP 404\)/);
  assert.doesNotMatch(defects.join(' '), /private|unused/);
});

test('thin try --study returns first and changed views from a single local interaction', async t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-study-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, 'index.html'), `<meta name="viewport" content="width=device-width,initial-scale=1">
    <button onclick="document.body.style.background='red';this.nextElementSibling.hidden=false">Show</button>
    <p hidden>Found</p>`);
  const cli = fileURLToPath(new URL('../bin/omd.mjs', import.meta.url));
  const run = (name: string) => JSON.parse(execFileSync(process.execPath,
    [cli, 'thin', 'try', 'index.html', '--action', 'button', '--expect', 'p', '--viewport', 'mobile', '--study', name, '--json'],
    { cwd: root, encoding: 'utf8', stdio: 'pipe' }));
  assert.throws(() => run('../escape'), /invalid --study/);
  const { before, after } = run('draft').trials[0].study;
  const { PNG } = await import('pngjs');
  const pixel = (file: string) => {
    assert.ok(file.startsWith('.omd/work/studies/draft-mobile-'));
    const img = PNG.sync.read(readFileSync(join(root, file)));
    assert.deepEqual([img.width, img.height], [390, 844]);
    return Array.from(img.data.subarray(-4));
  };
  assert.deepEqual(pixel(before), [255, 255, 255, 255]);
  assert.deepEqual(pixel(after), [255, 0, 0, 255]);
  writeFileSync(join(root, 'index.html'), `<meta name="viewport" content="width=device-width">
    <button onclick="document.body.style.background='blue';this.nextElementSibling.hidden=false">Show</button>
    <p hidden style="margin-top:120vh">Offscreen</p>`);
  assert.throws(() => run('draft'), (err: { stdout: string }) => {
    const result = JSON.parse(err.stdout);
    assert.equal(result.ok, false);
    assert.match(result.trials[0].reason, /not in view/);
    assert.deepEqual(pixel(result.trials[0].study.after), [0, 0, 255, 255]);
    return true;
  });
});

test('a return study follows the visible control and compares the selected text in the same tab', t => {
  const root = mkdtempSync(join(tmpdir(), 'omd-return-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const cli = fileURLToPath(new URL('../bin/omd.mjs', import.meta.url));
  const run = (...args: string[]) => JSON.parse(execFileSync(process.execPath, [cli, 'thin', 'try', 'index.html',
    '--study', 'route', '--action', '#open', '--expect', '#details', '--viewport', 'mobile', '--json', ...args],
    { cwd: root, encoding: 'utf8', stdio: 'pipe' }));
  const draw = (value: string) => writeFileSync(join(root, 'index.html'), `<meta name="viewport" content="width=device-width">
    <main><h1>Blue</h1><button id="open" onclick="this.parentNode.hidden=true;details.hidden=false">View</button></main>
    <section id="details" hidden><button onclick="details.hidden=true;document.querySelector('main').hidden=false;document.querySelector('h1').innerText='${value}'">Back</button></section>`);
  const trial = () => run('--return-action', '#details button', '--restore', 'h1');
  draw('Blue');
  assert.throws(() => run('--return-action', 'button'), /--restore/);
  const pass = trial();
  assert.equal(pass.ok, true);
  const paths = pass.trials[0].study;
  assert.equal(new Set(Object.values(paths)).size, 3);
  assert.ok(readFileSync(join(root, paths.returned)).length);
  draw('Red');
  assert.throws(trial, (err: { stdout: string }) => {
    const failed = JSON.parse(err.stdout);
    assert.equal(failed.ok, false);
    assert.match(failed.trials[0].reason, /return: result text did not match/);
    assert.ok(failed.trials[0].study.returned);
    return true;
  });
});
