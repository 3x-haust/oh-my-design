import type { Locator } from 'playwright';

/** Text layout before interaction. Keep these observations separate from the tap verdict.
 * Hit testing can flag a transparent overlay and cannot judge the photo or contrast. */
export function inspectHeadline(locator: Locator) {
  return locator.filter({ visible: true }).evaluateAll(elements => {
    const lines: { text: string; width: number; possiblyCovered?: boolean; inlineSplit?: string }[] = [];
    const notes = new Set<string>();
    if (elements.length !== 1) {
      return { lines, notes: [`headline matched ${elements.length} visible elements, expected one`] };
    }
    const root = elements[0]!;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let previous: Node | null = null, previousBlock: Element | null = null, tail = '';
    const range = document.createRange();
    const chars = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    let mid = -Infinity, left = 0, right = 0, gap = false;
    // Bound layout reads even for an accidental container selector.
    let remaining = 512;
    scan: for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node instanceof Element) {
        if (node.matches('br,wbr')) tail = '';
        continue;
      }
      const parent = node.parentElement!;
      if (!parent.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
          getComputedStyle(parent).display !== 'contents') continue;
      const canHit = getComputedStyle(parent).pointerEvents !== 'none';
      const characterWrap = parent.closest('[data-omd-korean-wrap]')?.getAttribute('data-omd-korean-wrap') === 'character';
      let block = parent;
      while (block !== root && block.parentElement && /^(inline|contents)$/.test(getComputedStyle(block).display)) {
        block = block.parentElement;
      }
      for (const { segment, index } of chars.segment(node.textContent ?? '')) {
        if (!remaining--) {
          notes.add('headline sample truncated');
          break scan;
        }
        range.setStart(node, index);
        range.setEnd(node, index + segment.length);
        const r = range.getBoundingClientRect();
        // A collapsed space at the end of a line has zero width, but still separates words.
        if (!segment.trim() || segment === '\u200b') {
          tail = '';
          if (r.width) gap = true;
          continue;
        }
        if (!r.width || !r.height) continue;
        const syllable = characterWrap ? '' : segment.normalize('NFC');
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (mid < r.top || mid >= r.bottom) {
          // The IR owns direct text per element. A headline can also span inline emphasis.
          const split = previousBlock === block && /\p{Script=Hangul}$/u.test(tail) && /^\p{Script=Hangul}/u.test(syllable)
            ? tail + '|' + syllable : undefined;
          if (split) notes.add(`line ${lines.length + 1} starts inside a Korean word at ${split}`);
          lines.push({ text: '', width: 0, ...(split && previous !== node ? { inlineSplit: split } : {}) });
          mid = y;
          left = r.left;
          right = r.right;
        }
        const line = lines[lines.length - 1]!;
        line.text += (gap && line.text ? ' ' : '') + segment;
        gap = false;
        previous = node;
        previousBlock = block;
        tail = syllable;
        left = Math.min(left, r.left);
        right = Math.max(right, r.right);
        line.width = Math.round(right - left);
        if (r.left < -1 || r.right > innerWidth + 1 || y < 0 || y >= innerHeight) {
          notes.add(`line ${lines.length} outside first screen`);
        } else if (canHit && !root.contains(document.elementFromPoint(x, y))) {
          line.possiblyCovered = true;
          notes.add(`line ${lines.length} possibly clipped or covered`);
        }
      }
    }
    if (!lines.length) notes.add('no visible headline text measured');
    return { lines, notes: [...notes] };
  });
}
