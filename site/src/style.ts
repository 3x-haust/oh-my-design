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

  .hero { padding-top: 28px; border-top: 1px solid var(--rule); }
  .hero-text { display: grid; grid-template-columns: 1.25fr 1fr; gap: 20px 5vw; align-items: center; }
  .hero-text h1 { grid-row: span 2; }
  .m { display: inline; }
  .d { display: none; }
  h1 { font-size: clamp(48px, 5.8vw, 92px); line-height: 1.18; }
  &[data-lang="en"] h1 { font-size: clamp(40px, 4.7vw, 76px); }
  .lede { color: var(--ink-2); align-self: end; text-wrap: pretty; }
  .hero-text .go { align-self: start; }
  .comparison { min-width: 0; }
  .zoom, .swipe { display: none; }
  .go { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 20px; }
  .go-link { font-weight: 600; color: var(--ink); text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 6px; text-decoration-color: var(--mark); transition: text-decoration-color 0.15s, color 0.15s; }
  .go-link:hover { color: var(--mark); }
  .hero-fig { margin-top: 36px; border: 1px solid var(--rule); background: var(--paper); padding: 0 clamp(12px, 2vw, 32px) 18px; }
  .fig-cap { display: flex; align-items: center; gap: 16px; border-bottom: 1px dashed var(--line-2); padding: 14px 0; margin-bottom: 18px; font: 400 14px/1.5 var(--font); color: var(--ink-2); }
  .fig-cap span { flex: none; font: 500 13px var(--mono); color: color-mix(in srgb, var(--mark) 68%, var(--ink)); }
  .exploded { display: block; width: 100%; height: auto; overflow: visible; }
  .exploded.compact { display: none; }

  h2 { font-size: 33px; line-height: 1.4; }
  &[data-lang="en"] h2 { line-height: 1.3; }

  .head-row { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 40px; align-items: end; margin-bottom: 48px; }

  .ba { padding-top: 160px; }
  .ask { padding: 14px 18px; background: var(--sunk); border-radius: 8px; font: 400 14px/1.6 var(--mono); letter-spacing: 0; color: var(--ink); }
  .ask code { color: var(--mark); }
  .when { margin-bottom: 14px; font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-3); }
  .shot { position: relative; aspect-ratio: 1440 / 900; overflow: hidden; box-shadow: 0 0 0 1px var(--shot-edge); background: var(--sunk); }
  .shot-in { position: absolute; inset: 0; }
  .shot img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .pin, .pins .n { display: inline-grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--mark); color: #fff; font: 500 13px/1 var(--mono); letter-spacing: 0; }
  .pin { position: absolute; transform: translate(-50%, -50%); box-shadow: 0 0 0 3px #fff; }
  .pins li { display: grid; grid-template-columns: 26px minmax(0, 1fr); gap: 14px; font-size: 16px; line-height: 1.6; color: var(--ink-2); }
  .ba-before { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: 40px; align-items: end; }
  .ba-before .comparison { grid-row: 1; }
  .ba-note { padding-bottom: 4px; }
  .ba-note .pins li { max-width: 22em; }
  .ba-after { margin-top: 96px; }
  .pins.two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 40px; margin-top: 24px; }
  .pins.two li { max-width: 30em; }

  .eye { margin-top: 176px; background: var(--band); color: var(--band-ink); padding: 128px 0 136px; }
  .eye h2 { max-width: 24em; color: var(--band-ink-2); font-size: 22px; line-height: 1.5; }
  .quote { margin-top: 40px; }
  .quote blockquote { font: 700 44px/1.5 var(--display); letter-spacing: 0; text-wrap: pretty; max-width: 26em; }
  &[data-lang="en"] .quote blockquote { font-size: 40px; line-height: 1.4; }
  .quote figcaption { margin-top: 56px; font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--band-ink-2); }
  .also { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px 40px; margin-top: 16px; padding-top: 20px; border-top: 1px solid color-mix(in srgb, var(--band-ink) 24%, transparent); }
  .also li { font: 400 17px/1.7 var(--display); letter-spacing: 0; color: var(--band-ink); max-width: 20em; }
  &[data-lang="en"] .also li { font-size: 16px; }

  .stop { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 40px 80px; padding-top: 176px; align-items: start; }
  .stop-head > p:not(.label) { margin-top: 20px; max-width: 24em; color: var(--ink-2); }
  .label { font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-3); }
  .stop-head .label { margin-top: 48px; }
  .replies { margin-top: 10px; max-width: 30em; border-top: 1px solid var(--line); }
  .replies li { display: flex; align-items: baseline; gap: 10px; padding: 14px 0; border-bottom: 1px solid var(--line); font-size: 15px; line-height: 1.5; color: var(--ink-2); }
  .replies code { color: var(--ink); }
  .leader { flex: 1 1 24px; min-width: 24px; border-bottom: 1px dotted var(--line-2); transform: translateY(-4px); }
  .replies li > span:last-child { flex: 0 1 auto; max-width: 18em; }
  .sheet { background: var(--paper); padding: 36px 44px 20px; box-shadow: 0 1px 0 var(--line), 0 24px 48px -32px rgb(10 10 10 / 0.3); }
  .sheet-top { display: flex; justify-content: space-between; gap: 16px; padding-bottom: 18px; border-bottom: 2px solid var(--rule); font: 700 20px/1.4 var(--display); letter-spacing: 0; }
  .sheet-top span:last-child { color: var(--mark); }
  .sheet dl { margin: 0; }
  .sheet .row { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 24px; padding: 22px 0; border-bottom: 1px solid var(--line); }
  .sheet .row:last-child { border-bottom: 0; }
  .sheet dt { font-size: 14px; line-height: 1.9; letter-spacing: 0; color: var(--ink-3); }
  .sheet dd { margin: 0; font-size: 18px; line-height: 1.65; color: var(--ink); text-wrap: pretty; }
  .sheet dd code { font-size: 15px; color: var(--ink-2); }

  .install { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 40px 80px; padding-top: 176px; padding-bottom: 176px; align-items: start; }
  .install-head p { margin-top: 20px; max-width: 22em; color: var(--ink-2); }
  .install-body { display: grid; gap: 48px; }

  .wordmark { display: inline-flex; align-items: center; gap: 8px; font: 500 17px/1 var(--font); letter-spacing: -0.01em; color: var(--ink); }
  .wordmark-mark { width: 22px; height: 22px; }
  .foot-brand { display: inline-flex; text-decoration: none; color: inherit; }

  @media (max-width: 960px) {
    .head-row, .install, .stop { grid-template-columns: 1fr; gap: 20px; }
    .ba-before { grid-template-columns: 1fr; gap: 20px; }
    .ba-before .comparison { grid-row: 2; }
    .also { grid-template-columns: 1fr; }
    .install, .stop { gap: 48px; }
  }

  @media (max-width: 640px) {
    font-size: 16px;
    .wrap { padding-left: 20px; padding-right: 20px; }
    .bar { height: 60px; }
    .bar nav { gap: 18px; }
    .nav-hide { display: none; }
    .small { font-size: 13px; }
    .hero { padding-top: 24px; }
    .hero-text h1 { grid-row: auto; }
    .hero-text { grid-template-columns: 1fr; gap: 20px; }
    .m { display: inline; }
    h1 { font-size: clamp(34px, 11vw, 52px); }
    &[data-lang="en"] h1 { font-size: clamp(28px, 8.5vw, 42px); }
    .hero-fig { margin-top: 32px; }
    .fig-cap { display: grid; gap: 5px; font-size: 13px; }
    .exploded { display: none; }
    .exploded.compact { display: block; }
    h2 { font-size: 22px; }
    .ba { padding-top: 104px; }
    .head-row { margin-bottom: 28px; }
    .ask { font-size: 12.5px; padding: 12px 14px; }
    .d { display: none; }
    .zoom { display: inline-block; padding: 12px 0; font-size: 14px; background: none; color: var(--ink); border: 0; text-decoration: underline; text-underline-offset: 4px; }
    .swipe { display: inline; margin-left: 14px; font-size: 13px; color: var(--ink-2); }
    .pin { width: 20px; height: 20px; font-size: 12px; box-shadow: 0 0 0 2px #fff; }
    .brand { padding: 12px 0; margin: -12px 0; }
    .bar nav a, .bar nav button { padding: 15px 0; }
    .bar nav button { padding: 15px 13px; margin: 0 -13px; }
    .go-link { padding: 9px 0; margin: -9px 0; }
    .foot-brand { padding: 11px 0; margin: -11px 0; }
    .ba-before { gap: 0; }
    .ba-note { display: contents; }
    .ba-before .when { grid-row: 1; }
    .ba-before .comparison { grid-row: 2; }
    .ba-before .pins { grid-row: 3; margin-top: 24px; }
    .comparison[data-zoom="true"] .shot { aspect-ratio: calc(1.6 / (2.5 * var(--b))); margin: 0 -20px; overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; scrollbar-width: none; box-shadow: none; border-top: 1px solid var(--shot-edge); border-bottom: 1px solid var(--shot-edge); }
    .shot::-webkit-scrollbar { display: none; }
    .comparison[data-zoom="true"] .shot-in { right: auto; bottom: auto; width: 250%; height: calc(100% / var(--b)); top: calc(-100% * var(--y0) / var(--b)); }
    .pins li { font-size: 15px; }
    .ba-after { margin-top: 64px; }
    .pins.two { grid-template-columns: 1fr; }
    .eye { margin-top: 112px; padding: 88px 0; }
    .eye h2 { font-size: 17px; }
    .quote { margin-top: 28px; }
    .quote blockquote, &[data-lang="en"] .quote blockquote { font-size: 26px; line-height: 1.55; }
    .quote figcaption { margin-top: 36px; }
    .also li { font-size: 15px; }
    .stop { padding-top: 112px; }
    .sheet { margin: 0 -20px; padding: 28px 20px 8px; }
    .sheet-top { font-size: 16px; }
    .sheet .row { grid-template-columns: 1fr; gap: 4px; padding: 18px 0; }
    .sheet dd { font-size: 16px; }
    .sheet dd code { font-size: 13px; overflow-wrap: anywhere; }
    .install { padding-top: 112px; padding-bottom: 112px; }
    .install-body { gap: 40px; }
    .replies li { display: grid; gap: 2px; padding: 12px 0; }
    .leader { display: none; }
  }
`;
