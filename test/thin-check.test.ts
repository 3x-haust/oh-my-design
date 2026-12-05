import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
    <button aria-label="Next slide" onclick="this.dataset.on = 1">→</button></body></html>`);
  const found = await thinCheck(tells);
  assert.deepEqual(found.defects, []);
  assert.equal(found.tells.length, 1);
  assert.match(found.tells[0]!, /^tell \[link-arrows\] desktop: arrow glyphs on links or buttons "Start reading →", "Archive →"/);

  const plain = join(root, 'plain.html');
  writeFileSync(plain, `<!doctype html><html><body><h1 style="font-size:72px">Field notes</h1>
    <p>Seoul → Busan in one afternoon.</p><a href="/start">Start reading</a></body></html>`);
  assert.deepEqual(await thinCheck(plain), { defects: [], tells: [] });
});
