import styled from "styled-components";

import { omdCss } from "./design";

export const Root = styled.div`
  ${omdCss}

  color: var(--ink);
  font: 400 17px/1.7 var(--font);
  letter-spacing: -0.01em;
  -webkit-font-smoothing: antialiased;
  &[data-lang="en"] { letter-spacing: 0; }

  h1, h2 { margin: 0; font-family: var(--display); font-weight: 700; font-synthesis: none; text-wrap: balance; letter-spacing: 0; }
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
  .small { font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-3); }

  .bar { display: flex; align-items: center; justify-content: space-between; height: 72px; }
  .brand { display: inline-flex; align-items: center; gap: 8px; font: 500 15px/1 var(--font); letter-spacing: -0.01em; text-decoration: none; color: var(--ink); }
  .brand-mark { width: 20px; height: 20px; }
  .bar nav { display: flex; align-items: center; gap: 28px; }
  .bar nav a, .bar nav button { padding: 6px 0; border: 0; background: none; color: var(--ink-2); font: 400 14px/1 var(--font); letter-spacing: 0; text-decoration: none; cursor: pointer; transition: color 0.15s; }
  .bar nav a:hover, .bar nav button:hover { color: var(--ink); }

  .plate { position: relative; background: var(--paper); padding: 56px 64px; }
  .tag { position: absolute; top: 20px; left: 18px; writing-mode: vertical-rl; font: 400 11px/1 var(--mono); letter-spacing: 0.04em; color: var(--ink-3); white-space: nowrap; }
  .tag.side { left: auto; right: 18px; transform: none; }

  .hero { padding-top: 40px; }
  .hero-text { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 16px 40px; align-items: end; }
  .hero-text h1 { grid-column: 1 / -1; }
  h1 { font-size: 66px; line-height: 1.25; }
  &[data-lang="en"] h1 { font-size: 55px; }
  .m { display: none; }
  .lede { max-width: 40em; color: var(--ink-2); }
  .go { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 20px; }
  .go-link { font-weight: 600; color: var(--ink); text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 6px; text-decoration-color: var(--mark); transition: text-decoration-color 0.15s, color 0.15s; }
  .go-link:hover { color: var(--mark); }
  .hero-fig { margin-top: 44px; padding-top: 28px; border-top: 1px solid var(--rule); }
  .fig-foot { display: flex; justify-content: space-between; margin-top: 12px; font: 400 11px/1.5 var(--mono); letter-spacing: 0.04em; color: var(--ink-3); }
  .exploded { display: block; width: 100%; height: auto; overflow: visible; }
  .exploded.compact, .legend { display: none; }

  h2 { font-size: 33px; line-height: 1.4; }
  &[data-lang="en"] h2 { line-height: 1.3; }

  .head-row { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 40px; align-items: end; margin-bottom: 40px; }
  .head-row p { max-width: 36em; color: var(--ink-2); }

  .refs { padding-top: 176px; }
  .studies { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 48px 40px; }
  .study.big { grid-column: span 2; grid-row: span 2; }
  .study svg { display: block; width: 100%; height: auto; overflow: visible; }
  .study[data-kept="false"] svg { opacity: 0.5; }
  .study p { margin-top: 14px; font-size: 14px; line-height: 1.55; letter-spacing: 0; color: var(--ink-2); max-width: 24em; }
  .study.big p { font-size: 16px; color: var(--ink); max-width: 28em; }
  .verdict { display: block; margin-bottom: 2px; font: 400 12px/1.5 var(--mono); color: var(--mark); }
  .study[data-kept="false"] .verdict { color: var(--ink-3); }

  .type { padding-top: 176px; }
  .faces { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; background: var(--line-2); border-top: 1px solid var(--rule); border-bottom: 1px solid var(--line-2); }
  .faces li { background: var(--page); padding: 32px 28px 30px 0; display: flex; flex-direction: column; min-height: 300px; }
  .faces li:not(.face-head) { padding-left: 28px; }
  .face-head p { margin-top: 20px; max-width: 18em; color: var(--ink-2); }
  .specimen { font-size: 64px; line-height: 1.1; color: var(--ink-2); margin-bottom: auto; padding-bottom: 32px; white-space: nowrap; }
  .face[data-kept="true"] { grid-column: span 2; }
  .face[data-kept="true"] .specimen { font-size: 132px; line-height: 1; color: var(--ink); font-weight: 700; }
  .face-name { display: flex; align-items: center; gap: 8px; font: 400 12px/1.5 var(--mono); letter-spacing: 0.02em; color: var(--ink); }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--mark); }
  .face-note { margin-top: 4px; font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-3); max-width: 22em; }
  .face[data-kept="true"] .face-note { color: var(--ink-2); }

  .ba { padding-top: 176px; }
  .ba .head-row { align-items: start; }
  .ba .head-row p { color: var(--ink-2); }
  .ask { margin-top: 14px; padding: 14px 18px; background: var(--sunk); border-radius: 8px; font: 400 14px/1.6 var(--mono); letter-spacing: 0; color: var(--ink); max-width: none; }
  .ba .head-row .ask { color: var(--ink); }
  .ask code { color: var(--mark); }
  .ba-plate { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 32px 40px; align-items: end; }
  .shot { position: relative; aspect-ratio: 1440 / 900; box-shadow: 0 0 0 1px var(--shot-edge); background: var(--sunk); }
  .shot img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .pin, .pins .n, .legend .n { display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--mark); color: #fff; font: 500 12px/1 var(--mono); letter-spacing: 0; }
  .pin { position: absolute; transform: translate(-50%, -50%); box-shadow: 0 0 0 3px var(--paper); }
  .ba figcaption { margin-top: 12px; font: 400 12px/1.5 var(--mono); color: var(--ink-3); }
  .ba-before .shot { filter: saturate(0.8); }
  .pins { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 40px; padding-top: 24px; border-top: 1px solid var(--line); }
  .pins li { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 12px; font-size: 15px; line-height: 1.55; color: var(--ink-2); }

  .eye { margin-top: 176px; background: var(--band); color: var(--band-ink); }
  .eye-in { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 40px; padding-top: 136px; padding-bottom: 136px; align-items: start; }
  .eye-side p { margin-top: 20px; max-width: 22em; color: var(--band-ink-2); }
  .eye-frames { display: block; width: 320px; max-width: 100%; margin-top: 40px; color: var(--band-ink-2); overflow: visible; }
  .quote blockquote { font: 400 33px/1.6 var(--display); letter-spacing: 0; text-wrap: pretty; max-width: 22em; }
  &[data-lang="en"] .quote blockquote { line-height: 1.5; }
  .quote figcaption { margin-top: 28px; font: 400 12px/1.5 var(--mono); color: var(--band-ink-2); }

  .install { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 40px 80px; padding-top: 176px; padding-bottom: 176px; align-items: start; }
  .install-head .label { margin-top: 48px; font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-3); }
  .replies { margin-top: 10px; max-width: 30em; border-top: 1px solid var(--line); }
  .replies li { display: flex; align-items: baseline; gap: 10px; padding: 14px 0; border-bottom: 1px solid var(--line); font-size: 15px; line-height: 1.5; color: var(--ink-2); }
  .replies code { color: var(--ink); }
  .leader { flex: 1 1 24px; min-width: 24px; border-bottom: 1px dotted var(--line-2); transform: translateY(-4px); }
  .replies li > span:last-child { flex: 0 1 auto; max-width: 18em; }
  .install-body { display: grid; gap: 48px; }

  .wordmark { display: inline-flex; align-items: center; gap: 8px; font: 500 17px/1 var(--font); letter-spacing: -0.01em; color: var(--ink); }
  .wordmark-mark { width: 22px; height: 22px; }
  .foot-brand { display: inline-flex; text-decoration: none; color: inherit; }

  @media (max-width: 1180px) {
    .studies { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  @media (max-width: 960px) {
    .head-row, .eye-in, .install { grid-template-columns: 1fr; gap: 20px; }
    .faces { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .face-head { grid-column: span 2; min-height: 0 !important; }
    .faces li:nth-child(6) { grid-column: span 2; }
    .ba-plate { grid-template-columns: 1fr; }
    .pins { grid-template-columns: 1fr; }
    .install { gap: 48px; }
  }

  @media (max-width: 640px) {
    font-size: 16px;
    .wrap { padding-left: 20px; padding-right: 20px; }
    .bar { height: 60px; }
    .bar nav { gap: 18px; }
    .nav-hide { display: none; }
    .small { font-size: 13px; }
    .hero { padding-top: 24px; }
    .hero-text { grid-template-columns: 1fr; gap: 20px; }
    .m { display: inline; }
    h1 { font-size: 44px; }
    &[data-lang="en"] h1 { font-size: 33px; }
    .hero-fig { margin-top: 32px; padding-top: 24px; }
    .plate { padding: 36px 20px 24px 36px; }
    .exploded { display: none; }
    .exploded.compact { display: block; }
    .legend { display: grid; gap: 8px; margin-top: 20px; }
    .legend li { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 10px; align-items: baseline; font-size: 14px; line-height: 1.5; color: var(--ink-3); }
    .legend .n { background: var(--ink); color: var(--page); }
    .legend strong { font-weight: 600; color: var(--ink); }
    .tag { top: 14px; left: 10px; }
    .tag.side { right: 8px; }
    h2 { font-size: 22px; }
    .refs, .type, .ba { padding-top: 112px; }
    .head-row { margin-bottom: 28px; }
    .studies { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 16px; }
    .study.big { grid-row: auto; }
    .study p { font-size: 13px; }
    .study.big p { font-size: 15px; }
    .faces li { min-height: 200px; padding: 22px 14px 20px 0; }
    .faces li:not(.face-head) { padding-left: 14px; }
    .specimen { font-size: 34px; padding-bottom: 20px; }
    .face[data-kept="true"] .specimen { font-size: 88px; }
    .face-note { font-size: 13px; }
    .ask { font-size: 12.5px; padding: 12px 14px; }
    .ba-plate { gap: 24px; }
    .eye { margin-top: 112px; }
    .eye-in { padding-top: 88px; padding-bottom: 88px; gap: 40px; }
    .eye-frames { margin-top: 32px; }
    .quote blockquote { font-size: 22px; }
    .install { padding-top: 112px; padding-bottom: 112px; }
    .install-body { gap: 40px; }
    .replies li { display: grid; gap: 2px; padding: 12px 0; }
    .leader { display: none; }
  }
`;
