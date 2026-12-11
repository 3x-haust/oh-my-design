import styled from "styled-components";

import { omdCss } from "./design";

export const Root = styled.div`
  ${omdCss}

  color: var(--ink);
  font: 400 17px/1.7 var(--font);
  letter-spacing: -0.01em;
  -webkit-font-smoothing: antialiased;
  &[data-lang="en"] { letter-spacing: 0; }

  h1, h2 { margin: 0; font-family: var(--display); font-weight: 400; font-synthesis: none; text-wrap: balance; }
  &[data-lang="ko"] h1, &[data-lang="ko"] h2 { word-spacing: -0.06em; }
  p, li { margin: 0; text-wrap: pretty; }
  ol, ul { margin: 0; padding: 0; list-style: none; }
  figure, blockquote { margin: 0; }
  a { color: inherit; }
  code { font: 400 14px/1.7 var(--mono); letter-spacing: 0; }
  .nw { white-space: nowrap; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; border-radius: 2px; }

  .skip { position: absolute; left: -999px; top: 8px; background: var(--ink); color: var(--page); padding: 8px 12px; z-index: 30; }
  .skip:focus { left: 8px; }

  .wrap { max-width: 1440px; margin: 0 auto; padding-left: 40px; padding-right: 40px; }
  .cols { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 40px; }
  .small { font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-3); }

  .bar { display: flex; align-items: center; justify-content: space-between; height: 72px; }
  .brand { display: inline-flex; align-items: center; gap: 8px; font: 500 15px/1 var(--font); letter-spacing: -0.01em; text-decoration: none; color: var(--ink); }
  .brand-mark { width: 20px; height: 20px; }
  .bar nav { display: flex; align-items: center; gap: 28px; }
  .bar nav a, .bar nav button { padding: 6px 0; border: 0; background: none; color: var(--ink-2); font: 400 14px/1 var(--font); letter-spacing: 0; text-decoration: none; cursor: pointer; transition: color 0.15s; }
  .bar nav a:hover, .bar nav button:hover { color: var(--ink); }

  .hero { padding-top: 40px; }
  .hero-type { align-items: start; }
  h1 { font-size: 54px; line-height: 1.28; letter-spacing: -0.01em; }
  &[data-lang="en"] h1 { line-height: 1.12; letter-spacing: -0.015em; }
  .hero-side { padding-top: 38px; }
  &[data-lang="en"] .hero-side { padding-top: 33px; }
  .lede { max-width: 30em; color: var(--ink-2); }
  .go { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 20px; margin-top: 11px; }
  .go a { color: var(--ink); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; text-decoration-color: var(--line-2); transition: text-decoration-color 0.15s; }
  .go a:hover { text-decoration-color: var(--ink); }

  .work { margin-top: 48px; }
  .frame { position: relative; aspect-ratio: 1440 / 900; border-radius: 4px; overflow: hidden; box-shadow: 0 0 0 1px var(--shot-edge); background: var(--sunk); }
  .frame picture { position: absolute; inset: 0; transition: opacity 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
  .frame picture[data-on="false"] { opacity: 0; }
  .frame img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; filter: var(--shot-dim); }
  .work-side { display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; }
  .work-side figcaption { max-width: 17em; text-wrap: balance; }
  .flip { display: flex; gap: 20px; }
  .flip button { padding: 4px 0; border: 0; background: none; color: var(--ink-3); font: 400 14px/1.5 var(--font); letter-spacing: 0; cursor: pointer; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; text-decoration-color: transparent; transition: color 0.15s, text-decoration-color 0.15s; }
  .flip button:hover { color: var(--ink-2); }
  .flip button[aria-pressed="true"] { color: var(--ink); text-decoration-color: var(--ink); }

  .section { padding-top: 160px; align-items: start; }
  h2 { font-size: 34px; line-height: 1.35; letter-spacing: -0.005em; margin-top: -6px; }
  &[data-lang="en"] h2 { line-height: 1.2; letter-spacing: -0.01em; margin-top: -3px; }
  .section-head { position: sticky; top: 40px; }
  .section-head p { max-width: 24em; margin-top: 20px; color: var(--ink-2); text-wrap: balance; }
  .section-head .said { margin-top: 16px; }

  .steps li { display: grid; grid-template-columns: 56px minmax(0, 34em); padding: 0 0 28px; color: var(--ink-2); }
  .steps li + li { padding-top: 26px; border-top: 1px solid var(--line); }
  .steps li::before { counter-increment: step; content: counter(step, decimal-leading-zero); font: 400 14px/1.7 var(--font); font-variant-numeric: tabular-nums; letter-spacing: 0; color: var(--ink-3); padding-top: 2px; }
  .steps { counter-reset: step; }
  .steps strong { font-weight: 400; color: var(--ink); }
  .steps .spec { margin-top: 12px; color: var(--ink-2); text-indent: -0.42em; text-wrap: balance; }
  .steps .spec code { color: var(--ink-2); }
  .steps p.spec { text-indent: 0; }

  .install { padding-bottom: 160px; }
  .install-body { display: grid; gap: 48px; }

  .wordmark { display: inline-flex; align-items: center; gap: 8px; font: 500 17px/1 var(--font); letter-spacing: -0.01em; color: var(--ink); }
  .wordmark-mark { width: 22px; height: 22px; }
  .foot-brand { display: inline-flex; text-decoration: none; color: inherit; }

  @media (max-width: 960px) {
    .cols { grid-template-columns: 1fr; }
    .hero-type { gap: 24px; }
    .section { gap: 32px; }
    .section-head { position: static; }
    .hero-side, &[data-lang="en"] .hero-side { padding-top: 0; }
    .work { gap: 16px; }
    .work-side { order: 2; gap: 4px; }
    .work-side figcaption { max-width: none; }
  }

  @media (max-width: 640px) {
    font-size: 16px;
    .wrap { padding-left: 20px; padding-right: 20px; }
    .bar { height: 60px; }
    .bar nav { gap: 18px; }
    .nav-hide { display: none; }
    .small { font-size: 13px; }
    .hero { padding-top: 32px; }
    h1 { font-size: 36px; }
    .hero-type { gap: 18px; }
    .work { margin-top: 32px; }
    .frame { width: 76%; margin-left: auto; aspect-ratio: 390 / 484; }
    .section { padding-top: 104px; }
    h2 { font-size: 26px; margin-top: 0; }
    .section-head p { margin-top: 16px; }
    .steps li { grid-template-columns: 36px minmax(0, 1fr); padding-bottom: 22px; }
    .steps li + li { padding-top: 20px; }
    .steps li::before { font-size: 13px; }
    .steps .spec code { font-size: 12.5px; }
    .install { padding-bottom: 104px; }
    .install-body { gap: 40px; }
  }
`;
