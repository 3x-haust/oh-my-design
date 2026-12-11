import styled from "styled-components";

import { omdCss } from "./design";

export const Root = styled.div`
  ${omdCss}

  color: var(--ink);
  font: 16px/1.6 var(--font);
  -webkit-font-smoothing: antialiased;

  h1, h2, h3 { margin: 0; font-family: var(--display); font-synthesis: none; text-wrap: balance; }
  p { margin: 0; text-wrap: pretty; }
  ul { margin: 0; padding: 0; list-style: none; }
  figure, blockquote { margin: 0; }
  a { color: inherit; }
  code { font-family: var(--mono); font-size: 0.9em; }
  .sub code { padding: 0.08em 0.36em; border-radius: 6px; background: var(--sunk); white-space: nowrap; }
  a:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }

  .skip { position: absolute; left: -999px; top: 8px; background: var(--ink); color: var(--page); padding: 8px 12px; z-index: 30; }
  .skip:focus { left: 8px; }

  .bar { display: flex; align-items: center; justify-content: space-between; max-width: 1320px; margin: 0 auto; padding: 26px 40px; }
  .brand { display: inline-flex; align-items: center; gap: 9px; font: 600 16px/1 var(--display); letter-spacing: -0.01em; text-decoration: none; }
  .brand-mark { width: 22px; height: 22px; }
  .bar nav { display: flex; align-items: center; gap: 4px; }
  .bar nav a, .bar nav button { padding: 8px 12px; border: 0; border-radius: 999px; background: none; color: var(--ink-2); font: 500 14.5px/1 var(--font); text-decoration: none; cursor: pointer; transition: color 0.15s; }
  .bar nav a:hover, .bar nav button:hover { color: var(--ink); }

  .hero { max-width: 1100px; margin: 0 auto; padding: clamp(72px, 15vh, 168px) 24px 0; text-align: center; }
  h1 { font-weight: 700; font-size: clamp(46px, 8.4vw, 124px); line-height: 1.02; letter-spacing: -0.05em; }
  &[data-lang="ko"] h1 { font-size: clamp(54px, 8.6vw, 128px); line-height: 1.1; letter-spacing: -0.045em; }
  h1 .line { display: block; white-space: nowrap; }
  .thumb {
    display: inline-block;
    width: 1.34em;
    height: 0.84em;
    margin-left: 0.06em;
    vertical-align: -0.06em;
    border-radius: 0.13em;
    object-fit: cover;
    object-position: 0 0;
    box-shadow: 0 0 0 1px var(--shot-edge), 0 10px 30px -14px rgb(0 0 0 / 0.35);
    filter: var(--shot-dim);
  }
  .lede { max-width: 30em; margin: 34px auto 0; color: var(--ink-2); font-size: clamp(17px, 1.45vw, 20px); line-height: 1.55; letter-spacing: -0.01em; }
  .cta { margin-top: 40px; }
  .meta { margin-top: 16px; color: var(--ink-3); font-size: 14px; }

  .sub { color: var(--ink-2); font-size: 17px; line-height: 1.65; max-width: 34em; }
  h2 { font-weight: 650; font-size: clamp(30px, 3.4vw, 48px); line-height: 1.14; letter-spacing: -0.035em; }

  .proof { max-width: 1320px; margin: 0 auto; padding: clamp(120px, 16vh, 180px) 40px 0; }
  .proof-head { max-width: 760px; }
  .ask { margin: 20px 0 18px; }
  .ask code { color: var(--ink-2); font-size: 14.5px; line-height: 1.6; }
  .ask code::before { content: "› "; color: var(--ink-3); }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 56px; }
  .shot { display: block; }
  .shot img { display: block; width: 100%; height: auto; border-radius: 14px; box-shadow: 0 0 0 1px var(--shot-edge), var(--shot-shade); filter: var(--shot-dim); }
  figcaption { margin-top: 14px; color: var(--ink-3); font-size: 14px; }
  figcaption.now { color: var(--ink); font-weight: 500; }

  .stop { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 72px; align-items: start; max-width: 1320px; margin: 0 auto; padding: clamp(120px, 16vh, 180px) 40px 0; }
  .stop-copy .sub { margin-top: 22px; }
  .note { padding: 34px 36px 30px; border-radius: 22px; background: var(--panel); border: 1px solid var(--line); }
  .note-head { color: var(--ink-3); font-size: 14px; }
  blockquote { margin-top: 14px; font: 500 clamp(20px, 1.8vw, 25px)/1.45 var(--display); letter-spacing: -0.02em; color: var(--ink); }
  .next { margin-top: 18px; color: var(--ink-2); font-size: 16px; }
  .replies { margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--line); display: grid; gap: 12px; }
  .replies li { display: grid; grid-template-columns: 112px 1fr; gap: 12px; align-items: baseline; font-size: 15.5px; color: var(--ink-2); }
  .replies code { color: var(--ink); font-size: 14.5px; }

  .install { max-width: 1320px; margin: 0 auto; padding: clamp(120px, 16vh, 180px) 40px clamp(120px, 16vh, 180px); }
  .install-copy .sub { margin-top: 22px; }
  .install-body { display: grid; gap: 28px; max-width: 760px; margin-top: 40px; }
  .install-body > div:last-child { width: 100%; margin: 0; }

  .wordmark { display: inline-flex; align-items: center; gap: 9px; font: 600 19px/1 var(--display); letter-spacing: -0.015em; color: var(--ink); }
  .wordmark-mark { width: 24px; height: 24px; }
  .foot-brand { display: inline-flex; text-decoration: none; color: inherit; }

  @media (max-width: 960px) {
    .stop { grid-template-columns: 1fr; gap: 40px; }
    .pair { gap: 16px; }
  }

  @media (max-width: 640px) {
    .bar { padding: 18px 20px; }
    .nav-hide { display: none; }
    .bar nav a, .bar nav button { padding: 8px 9px; }
    .hero { padding: 64px 20px 0; }
    h1 .line { white-space: normal; }
    .lede { margin-top: 24px; }
    .cta { margin-top: 30px; }
    .proof, .stop { padding-left: 20px; padding-right: 20px; padding-top: 104px; }
    .install { padding: 104px 20px 96px; }
    .sub { font-size: 16px; }
    .ask code { font-size: 13px; }
    .pair { grid-template-columns: 1fr; gap: 28px; margin-top: 36px; }
    .shot img { aspect-ratio: 390 / 600; object-fit: cover; object-position: 0 0; border-radius: 14px; }
    figcaption { margin-top: 10px; font-size: 13px; }
    .note { padding: 26px 22px 22px; border-radius: 18px; }
    .replies li { grid-template-columns: 1fr; gap: 2px; }
  }
`;
