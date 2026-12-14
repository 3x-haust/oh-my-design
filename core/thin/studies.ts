import type { ThinKind } from './state.ts';

// Directions to explore before production, never a prescribed layout or a score.
const studies: Record<ThinKind, readonly [string, string]> = {
  product: [
    'Start inside the task. Choose the one thing worth seeing first. Let the person act on it and show its change in context. On a dashboard, keep the other areas recognisable through different, useful signals.',
    'Start from the decision. Put alternatives on a common scale or in their natural order. Act on a choice in place or open its detail, then return to the same choice and position.',
  ],
  marketing: [
    'Make a poster from one unmistakable detail of the offer. Arrange the type around its silhouette and recompose the crop for the phone. Let the visitor choose on the picture itself when that helps. Try the longest real choice at the smallest size and move the artwork clear of its label, price and controls.',
    'Start with the visitor’s decision. Give them a useful comparison or a live preview in the first screen. Let their choice change the main visual and the next step.',
  ],
  redesign: [
    'Preserve familiar landmarks. Put the most costly detour directly where the need arises. Show what changed there and how to undo it.',
    'Start at the last decision. Bring forward just the context it requires, preserve earlier choices and keep less common paths reachable.',
  ],
};

export function studyBrief(kind: ThinKind) {
  return {
    directions: studies[kind],
    ...(kind === 'product' ? {
      reach: 'On a phone, separate what the eye needs first from where a thumb can repeat an action. Try the action twice and undo the second one from the same grip. Keep the affected item identifiable. Check the last row above any fixed controls and the result in the related detail view. Compare both compositions with the longest item.',
    } : {}),
    ...(kind === 'marketing' ? {
      handoff: 'For bookings or purchases, collect what changes availability before showing options. Keep these choices visible as the visitor compares. Show the full price and what it covers. Change one option, keep the others and return to edit from the summary. Design the no-match recovery with real alternatives. For a demo, end at a clearly labelled preview.',
    } : {}),
    compare: 'Render both with the same content. Compare at thumbnail size for a memorable silhouette, then use each at actual size. Keep the one whose first action and result are clear. Record the tradeoff in the memo.',
    fixed: 'For slides or print instead, try an object-led composition and a type-led one. Compare the whole frame, then the next slide or a close detail.',
  };
}

export function studyLines(kind: ThinKind): string[] {
  const { directions, compare, fixed, handoff, reach } = studyBrief(kind);
  return ['Explore two compositions before building out the winner.', ...directions.map((d, i) => (i ? 'B. ' : 'A. ') + d), ...(handoff ? [handoff] : []), ...(reach ? [reach] : []), fixed, compare];
}
