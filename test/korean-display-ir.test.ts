import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';
import { extractIr } from '../core/render/index.ts';
import type { RawNode } from '../core/types.ts';

test('rendered IR records direct-text graphemes by line for Korean display roles', async (context) => {
  if (!existsSync(chromium.executablePath())) {
    context.skip(`Chromium is not preinstalled at ${chromium.executablePath()}`);
    return;
  }

  const temporary = mkdtempSync(join(tmpdir(), 'omd-korean-display-'));
  const fixture = join(temporary, 'display.html');
  try {
    writeFileSync(fixture, `<!doctype html>
      <meta charset="utf-8">
      <style>
        h1, blockquote p, [data-omd-display] {
          width: 100px;
          font: 32px/1 sans-serif;
          word-break: keep-all;
          text-wrap: balance;
        }
      </style>
      <h1>가나다 라마바 사아자<span>후손 제외</span></h1>
      <blockquote><p>인용문 역할 확인</p></blockquote>
      <p data-omd-display>명시 역할 확인</p>
      <p>본문 선택 유지</p>
      <h2 data-omd-korean-wrap="character" style="word-break:normal;text-wrap:balance">문맥 선택 확인</h2>`);

    const raw = await extractIr(fixture, { viewport: { width: 390, height: 844 } });
    const byText = (text: string): RawNode => {
      const node = raw.nodes.find((candidate) => candidate.text === text);
      assert.ok(node, `expected IR node for ${text}`);
      return node;
    };

    const heading = byText('가나다 라마바 사아자');
    assert.equal(heading.displayText, true);
    assert.ok(heading.textLines && heading.textLines.length >= 2, 'expected wrapped direct-text line geometry');
    assert.equal(
      heading.textLines.flatMap((line) => line.graphemes).map((grapheme) => grapheme.text).join(''),
      heading.text,
      'descendant span text must not enter the heading direct-text geometry',
    );
    for (const line of heading.textLines) {
      assert.ok(line.graphemes.length > 0);
      for (const grapheme of line.graphemes) {
        assert.ok(grapheme.box.w >= 0 && grapheme.box.h > 0);
        assert.ok(Number.isFinite(grapheme.box.x) && Number.isFinite(grapheme.box.y));
      }
    }

    assert.equal(byText('인용문 역할 확인').displayText, true, 'blockquote display role must reach direct-text descendants');
    assert.equal(byText('명시 역할 확인').displayText, true);
    assert.equal(byText('본문 선택 유지').displayText, undefined, 'ordinary body text remains contextual under KLREQ');
    assert.equal(byText('문맥 선택 확인').koreanWrap, 'character');
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

test('DOM and first-render review catch clipped Korean lines and wrapped button text without flagging intentional breaks', async t => {
  if (!existsSync(chromium.executablePath())) return t.skip('Chromium unavailable');
  const root = mkdtempSync(join(tmpdir(), 'omd-ko-clip-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const path = join(root, 'index.html');
  writeFileSync(path, `<!doctype html><html lang="ko"><meta charset="utf-8">
    <style>
      body {font:20px/30px sans-serif}
      p,section,button {width:100px;margin:0}
      .address,.scroll,.summary {white-space:nowrap;overflow:hidden}
      .notice,section {height:30px;overflow:clip}
      .scroll {overflow-x:auto}
      .summary {text-overflow:ellipsis}
      button {font:inherit;word-break:keep-all;width:64px;padding:0}
    </style>
    <h1>우리 동네<br>도서관</h1>
    <p class="address">한빛마을로 삼백이십번길</p>
    <p class="notice">도착 전에<br>알려드려요</p>
    <section><span>반납 기한<br>내일 오후</span></section>
    <p class="scroll">가로로 넘기는 내용입니다</p>
    <p class="summary">말줄임이 적용된 목록 미리보기</p>
    <button><span>예약 확인</span></button>`);
  const raw = await extractIr(path, { viewport: { width: 320, height: 568 } });
  const at = (name: string) => raw.nodes.find(n => n.name === name);
  assert.equal(at('p.address')?.koreanClip, 'body/p.address');
  assert.equal(at('p.notice')?.koreanClip, 'body/p.notice');
  assert.equal(at('span')?.koreanClip, 'body/section');
  assert.equal(at('p.scroll')?.koreanClip, null);
  assert.equal(at('p.summary')?.koreanClip, null);
  writeFileSync(join(root, 'sample.json'), JSON.stringify(raw));
  const { firstRenderTemplateTells } = await import('../core/design/first-render-template-tells.ts');
  const measurement = { captures: [{ ir: { path: 'sample.json' }, viewId: 'phone' }] };
  const tells = firstRenderTemplateTells(root, measurement as Parameters<typeof firstRenderTemplateTells>[1]);
  assert.deepEqual(tells.filter(x => x.rule === 'KO-TEXT-CLIP').map(x => x.path).sort(),
    ['body/p.address', 'body/p.notice', 'body/section/span']);
  assert.ok(tells.some(x => x.rule === 'KO-CONTROL-WRAP' && x.path === 'body/button/span'));
  assert.ok(!tells.some(x => x.rule === 'KO-MIDWORD-WRAP' && x.path === 'body/h1'));
});
