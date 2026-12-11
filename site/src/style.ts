import styled from "styled-components";

import { omdCss } from "./design";

export const Root = styled.div`
  ${omdCss}

  color: var(--ink);
  font: 400 17px/1.7 var(--font);
  letter-spacing: -0.01em;
  -webkit-font-smoothing: antialiased;
  &[data-lang="en"] { letter-spacing: 0; }

  h1, h2 { margin: 0; font-weight: 400; font-size: inherit; }
  p, li, dd { margin: 0; text-wrap: pretty; }
  ol, ul, dl { margin: 0; padding: 0; list-style: none; }
  figure, blockquote { margin: 0; }
  a { color: inherit; }
  code { font: 400 14px/1.7 var(--mono); letter-spacing: 0; }
  .nw { white-space: nowrap; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; border-radius: 2px; }

  .skip { position: absolute; left: -999px; top: 8px; background: var(--ink); color: var(--page); padding: 8px 12px; z-index: 30; }
  .skip:focus { left: 8px; }

  .wrap { max-width: 1440px; margin: 0 auto; padding-left: 40px; padding-right: 40px; }
  .small { font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-3); }
  .dot { display: inline-block; width: 7px; height: 7px; margin-right: 10px; border-radius: 50%; background: var(--mark); vertical-align: 0.12em; }

  .bar { display: flex; align-items: center; justify-content: space-between; height: 72px; }
  .brand { display: inline-flex; align-items: center; gap: 8px; font: 500 15px/1 var(--font); letter-spacing: -0.01em; text-decoration: none; color: var(--ink); }
  .brand-mark { width: 20px; height: 20px; }
  .bar nav { display: flex; align-items: center; gap: 28px; }
  .bar nav a, .bar nav button { padding: 6px 0; border: 0; background: none; color: var(--ink-2); font: 400 14px/1 var(--font); letter-spacing: 0; text-decoration: none; cursor: pointer; transition: color 0.15s; }
  .bar nav a:hover, .bar nav button:hover { color: var(--ink); }

  /* The chart: every row is one size smaller than the one above, numbered down the left edge. */
  .hero { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 64px; align-items: end; min-height: calc(100svh - 72px); padding-top: 8px; padding-bottom: 32px; }
  .chart { --num: 56px; }
  .row {
    display: grid;
    grid-template-columns: var(--num) minmax(0, 1fr);
    align-items: baseline;
    border-bottom: 1px solid var(--rule);
    color: var(--ink);
    text-decoration: none;
    font-family: var(--display);
    font-weight: 700;
    font-synthesis: none;
    letter-spacing: 0;
    word-spacing: 0;
    white-space: nowrap;
  }
  .row .n { font: 500 15px/1 var(--font); font-variant-numeric: tabular-nums; color: var(--mark); letter-spacing: 0; }
  .row .t { display: block; }
  a.row { transition: background-color 0.15s; }
  a.row:hover { background: var(--hover); }
  a.row:focus-visible { outline-offset: -2px; border-radius: 0; }

  .r1 { font-size: 192px; line-height: 1; padding: 0 0 14px; }
  .r2 { font-size: 120px; line-height: 1; padding: 18px 0 14px; }
  .r3 { font-size: 72px; line-height: 1; padding: 16px 0 12px; }
  .r4 { font-size: 54px; line-height: 1; padding: 14px 0 10px; }
  .r5 { font-size: 42px; line-height: 1; padding: 12px 0 8px; }
  .r6 { font-size: 36px; line-height: 1; padding: 11px 0 7px; }
  .r7 { font-size: 30px; line-height: 1; padding: 10px 0 6px; }
  &[data-lang="en"] .r1 { font-size: 156px; line-height: 1.02; white-space: normal; padding-top: 0; padding-bottom: 30px; }
  &[data-lang="en"] .r2 { font-size: 96px; }
  &[data-lang="en"] .r3 { font-size: 48px; }
  &[data-lang="en"] .r4 { font-size: 42px; }
  &[data-lang="en"] .r5 { font-size: 36px; }
  &[data-lang="en"] .r6 { font-size: 30px; }
  &[data-lang="en"] .r7 { font-size: 24px; }

  .hero-side { display: grid; gap: 14px; padding-bottom: 6px; }
  .lede { color: var(--ink-2); text-wrap: balance; }
  .cmd code { display: block; padding: 12px 14px; border-radius: 8px; background: var(--sunk); color: var(--ink); overflow-x: auto; white-space: nowrap; }
  .ph { color: var(--ink-3); font-family: var(--font); }
  .go { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 20px; margin-top: 4px; }
  .go a { color: var(--ink); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; text-decoration-color: var(--line-2); transition: text-decoration-color 0.15s; }
  .go a:hover { text-decoration-color: var(--ink); }

  /* Each step continues the chart further down the page. */
  .step { padding-top: 136px; scroll-margin-top: 0; }
  .step-head {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: baseline;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--rule);
    font: 700 36px/1.1 var(--display);
    font-synthesis: none;
    letter-spacing: 0;
    word-spacing: 0;
  }
  .step-head .t { text-wrap: balance; }
  .step-head .n { font: 500 15px/1 var(--font); font-variant-numeric: tabular-nums; color: var(--mark); }
  .install .step-head { grid-template-columns: minmax(0, 1fr); padding-left: 56px; }
  .step-body { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 16px 64px; padding: 32px 0 0 56px; align-items: start; }
  .note { order: 2; max-width: 34em; font-size: 14px; line-height: 1.6; letter-spacing: 0; color: var(--ink-3); text-wrap: pretty; }
  .step-body > * { grid-column: 2; }

  .log { width: 100%; border-collapse: collapse; font-size: 15px; line-height: 1.5; letter-spacing: 0; }
  .log th { padding: 0 16px 10px 0; border-bottom: 1px solid var(--line-2); text-align: left; font-weight: 400; font-size: 13px; color: var(--ink-3); }
  .log td { padding: 12px 16px 12px 0; border-bottom: 1px solid var(--line); vertical-align: baseline; color: var(--ink-3); }
  .log .where { width: 96px; }
  .log .query { font: 400 13.5px/1.5 var(--mono); }
  .log tr[data-kept] td { color: var(--ink); }
  .log tr[data-kept] .where, .log tr[data-kept] .query { color: var(--ink-2); }

  .kept { border-top: 1px solid var(--line-2); }
  .kept li { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 24px; padding: 16px 0; border-bottom: 1px solid var(--line); color: var(--ink-2); }
  .kept .name { color: var(--ink); }

  .picks { display: grid; gap: 40px; }
  .faces { display: flex; flex-wrap: wrap; gap: 4px 26px; font-size: 22px; line-height: 1.5; letter-spacing: -0.01em; }
  .faces li { color: var(--ink-3); text-decoration: line-through; text-decoration-color: var(--line-2); }
  .faces li[data-chosen] { color: var(--ink); text-decoration: none; font-family: var(--display); font-weight: 700; letter-spacing: 0; }
  .comps { display: grid; gap: 10px; }
  .comps ul { border-top: 1px solid var(--line-2); }
  .comps li { padding: 12px 0; border-bottom: 1px solid var(--line); color: var(--ink-3); }
  .comps li[data-chosen] { color: var(--ink); }

  .said blockquote p { font-size: 24px; line-height: 1.55; letter-spacing: -0.015em; color: var(--ink); text-indent: -0.4em; text-wrap: balance; }
  &[data-lang="en"] .said blockquote p { letter-spacing: -0.01em; }
  .said figcaption { margin-top: 16px; }

  .replies { border-top: 1px solid var(--line-2); }
  .replies div { display: grid; grid-template-columns: 140px minmax(0, 1fr); gap: 24px; align-items: baseline; padding: 16px 0; border-bottom: 1px solid var(--line); }
  .replies code { font-size: 15px; color: var(--ink); }
  .replies dd { color: var(--ink-2); }

  .install { padding-bottom: 160px; }
  .install-body { display: grid; gap: 48px; }

  .wordmark { display: inline-flex; align-items: center; gap: 8px; font: 500 17px/1 var(--font); letter-spacing: -0.01em; color: var(--ink); }
  .wordmark-mark { width: 22px; height: 22px; }
  .foot-brand { display: inline-flex; text-decoration: none; color: inherit; }

  @media (max-width: 1180px) {
    .hero { grid-template-columns: minmax(0, 1fr); gap: 40px; align-items: start; min-height: 0; }
    .hero-side { max-width: 30em; }
    .r1 { font-size: 144px; }
    .r2 { font-size: 96px; }
    .r3 { font-size: 60px; }
    .r4 { font-size: 48px; }
    .r5 { font-size: 36px; }
    .r6 { font-size: 30px; }
    .r7 { font-size: 24px; }
    &[data-lang="en"] .r1 { font-size: 132px; }
    &[data-lang="en"] .r2 { font-size: 84px; }
    &[data-lang="en"] .r3 { font-size: 48px; }
    &[data-lang="en"] .r4 { font-size: 42px; }
    &[data-lang="en"] .r5 { font-size: 36px; }
    &[data-lang="en"] .r6 { font-size: 30px; }
    &[data-lang="en"] .r7 { font-size: 24px; }
  }

  @media (max-width: 960px) {
    .r1 { font-size: 108px; }
    .r2 { font-size: 72px; }
    .r3 { font-size: 48px; }
    .r4 { font-size: 36px; }
    .r5 { font-size: 30px; }
    .r6 { font-size: 24px; }
    .r7 { font-size: 21px; }
    &[data-lang="en"] .r1 { font-size: 96px; }
    &[data-lang="en"] .r2 { font-size: 66px; }
    &[data-lang="en"] .r3 { font-size: 36px; }
    &[data-lang="en"] .r4 { font-size: 33px; }
    &[data-lang="en"] .r5 { font-size: 30px; }
    &[data-lang="en"] .r6 { font-size: 27px; }
    &[data-lang="en"] .r7 { font-size: 21px; }
    .step-body { grid-template-columns: minmax(0, 1fr); gap: 20px; }
    .step-body > * { grid-column: auto; }
  }

  @media (max-width: 640px) {
    font-size: 16px;
    .wrap { padding-left: 20px; padding-right: 20px; }
    .bar { height: 60px; }
    .bar nav { gap: 18px; }
    .nav-hide { display: none; }
    .small { font-size: 13px; }
    .hero { padding-top: 4px; padding-bottom: 0; gap: 36px; }
    .chart { --num: 28px; }
    .row .n, .step-head .n { font-size: 13px; }
    .r1 { font-size: 78px; padding: 2px 0 10px; }
    .r2 { font-size: 42px; padding: 12px 0 10px; }
    .r3 { font-size: 30px; padding: 12px 0 8px; }
    .r4 { font-size: 24px; padding: 11px 0 7px; }
    .r5 { font-size: 21px; padding: 10px 0 6px; }
    .r6 { font-size: 18px; padding: 10px 0 6px; }
    .r7 { font-size: 15px; padding: 9px 0 5px; }
    &[data-lang="en"] .r1 { font-size: 48px; padding-top: 10px; line-height: 1.05; white-space: normal; }
    &[data-lang="en"] .r2 { font-size: 36px; }
    &[data-lang="en"] .r3 { font-size: 18px; }
    &[data-lang="en"] .r4 { font-size: 17px; }
    &[data-lang="en"] .r5 { font-size: 16px; }
    &[data-lang="en"] .r6 { font-size: 15px; }
    &[data-lang="en"] .r7 { font-size: 13px; }
    .cmd code { font-size: 12.5px; }
    .step { padding-top: 96px; }
    .step-head { grid-template-columns: 28px minmax(0, 1fr); font-size: 24px; line-height: 1.25; white-space: normal; }
    .install .step-head { padding-left: 0; }
    .step-body { padding: 24px 0 0; gap: 28px; }
    .log { font-size: 14px; }
    .faces { font-size: 18px; gap: 2px 18px; }
    .log thead { display: none; }
    .log, .log tbody, .log tr, .log td { display: block; }
    .log tr { padding: 12px 0; border-bottom: 1px solid var(--line); }
    .log td { padding: 0; border: 0; }
    .log .where { width: auto; font-size: 13px; }
    .log .query { font-size: 12.5px; }
    .log .got { margin-top: 2px; }
    .kept li { grid-template-columns: minmax(0, 1fr); gap: 4px; }
    .said blockquote p { font-size: 20px; }
    .replies div { grid-template-columns: 96px minmax(0, 1fr); gap: 12px; }
    .install { padding-bottom: 104px; }
    .install-body { gap: 40px; }
  }
`;
