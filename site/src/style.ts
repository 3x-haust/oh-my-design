import styled from "styled-components";

import { omdCss } from "./design";

export const Root = styled.div`
  ${omdCss}

  color: var(--ink);
  font: 16px/1.6 var(--font);

  h1, h2, h3 { margin: 0; font-weight: 500; font-synthesis: none; text-wrap: balance; }
  p { margin: 0; text-wrap: pretty; }
  ul, ol { margin: 0; padding: 0; list-style: none; }
  figure, blockquote { margin: 0; }
  a { color: inherit; }
  code { font-family: var(--mono); font-size: 0.86em; }
  p code, li code { padding: 0.08em 0.32em; background: var(--paper-2); white-space: nowrap; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--pen); outline-offset: 3px; }

  .skip { position: absolute; left: -999px; top: 8px; background: var(--ink); color: var(--page); padding: 8px 12px; z-index: 30; }
  .skip:focus { left: 8px; }

  .paper { max-width: 1320px; margin: 0 auto; padding: 0 40px; }

  .pen-note { position: absolute; color: var(--pen); font: italic 400 17px/1.2 var(--serif); white-space: nowrap; pointer-events: none; }
  &[data-pen="off"] .pen, &[data-pen="off"] .pen-note, &[data-pen="off"] .x { display: none; }

  .mast-top { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 16px; padding: 14px 0 10px; border-bottom: 1px solid var(--rule); font: 500 13px/1.3 var(--font); color: var(--ink-2); }
  .mast-mid { font: italic 400 14px/1.3 var(--serif); }
  .mast-tools { display: flex; justify-content: flex-end; gap: 6px; }
  .mast-tools button { display: inline-flex; align-items: center; gap: 7px; border: 0; background: none; padding: 5px 8px; font: inherit; color: var(--ink-2); cursor: pointer; }
  .mast-tools button:hover { color: var(--ink); background: var(--paper-2); }
  .pen-toggle i { width: 26px; height: 15px; border: 1px solid var(--line-2); border-radius: 99px; position: relative; transition: background 0.2s, border-color 0.2s; }
  .pen-toggle i::after { content: ""; position: absolute; top: 2px; left: 2px; width: 9px; height: 9px; border-radius: 50%; background: var(--ink-3); transition: transform 0.2s, background 0.2s; }
  .pen-toggle[aria-pressed="true"] { color: var(--pen); }
  .pen-toggle[aria-pressed="true"] i { border-color: var(--pen); }
  .pen-toggle[aria-pressed="true"] i::after { background: var(--pen); transform: translateX(11px); }

  .nameplate { display: flex; align-items: center; justify-content: center; gap: 0.22em; padding: 18px 0 12px; font: 600 clamp(46px, 8.6vw, 128px)/1 var(--serif); letter-spacing: -0.025em; color: var(--ink); text-decoration: none; font-synthesis: none; }
  .nameplate-mark { width: 0.62em; height: 0.62em; flex: none; }
  .mast-rule { height: 6px; border-top: 3px solid var(--rule); border-bottom: 1px solid var(--rule); }
  .mast-nav { display: flex; justify-content: center; flex-wrap: wrap; gap: 4px 30px; padding: 11px 0; border-bottom: 1px solid var(--rule); font: 500 14px/1.3 var(--font); }
  .mast-nav a { color: var(--ink-2); text-decoration: none; }
  .mast-nav a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; }

  .front { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); }
  .front > * { padding-top: 44px; padding-bottom: 56px; }
  .lead { position: relative; padding-right: 44px; border-right: 1px solid var(--line-2); }
  .lead h1 { font: 500 clamp(52px, 7vw, 104px)/1.06 var(--serif); letter-spacing: -0.025em; text-decoration: underline dotted var(--pen); text-decoration-thickness: 0.05em; text-underline-offset: 0.14em; }
  &[data-lang="ko"] .lead h1 { font-weight: 400; font-size: clamp(40px, 6vw, 88px); letter-spacing: -0.035em; line-height: 1.16; }
  &[data-pen="off"] .lead h1 { text-decoration: none; }
  .stet { top: 52px; right: 44px; font-size: 20px; }
  .deck { margin-top: 30px; padding-top: 22px; border-top: 1px solid var(--line-2); max-width: 36em; font: 400 23px/1.5 var(--serif); }
  .deck .x { display: block; position: relative; width: fit-content; margin-bottom: 4px; color: var(--ink-3); }
  .deck-note { left: calc(100% + 18px); top: 50%; translate: 0 -50%; font-size: 17px; }
  .cols { margin-top: 30px; columns: 2; column-gap: 40px; column-rule: 1px solid var(--line); font: 400 17px/1.72 var(--serif); color: var(--ink-2); }
  .cols p { break-inside: avoid; }
  .cols p + p { margin-top: 0.9em; }
  .drop::first-letter { float: left; font: 500 4.1em/0.82 var(--serif); padding: 0.08em 0.1em 0 0; color: var(--ink); }

  .rail { padding-left: 32px; display: flex; flex-direction: column; gap: 22px; }
  .rail-head { font: 400 22px/1.3 var(--serif); }
  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 22px; }
  .btn { display: inline-flex; align-items: center; height: 44px; padding: 0 20px; background: var(--ink); color: var(--page); font: 600 15px/1 var(--font); text-decoration: none; transition: opacity 0.15s; }
  .btn:hover { opacity: 0.86; }
  .btn .x { color: var(--page); margin-left: 8px; }
  .textlink { font: 400 17px/1.3 var(--serif); text-underline-offset: 4px; }
  .pull { margin-top: 12px; padding-top: 20px; border-top: 3px double var(--rule); }
  .pull p { font: italic 400 27px/1.32 var(--serif); letter-spacing: -0.01em; }
  &[data-lang="ko"] .pull p { font-style: normal; }
  .pull p::before { content: "“"; display: block; height: 0.5em; font: 400 72px/1 var(--serif); color: var(--pen); }

  .sec { margin-top: 0; padding-top: 0; }
  .sec > h2, .sec .install-grid h2 { padding-top: 16px; border-top: 3px solid var(--rule); font: 500 clamp(34px, 4.2vw, 58px)/1.12 var(--serif); letter-spacing: -0.02em; }
  &[data-lang="ko"] .sec h2 { font-weight: 400; letter-spacing: -0.03em; line-height: 1.22; }
  .sec { padding-bottom: 0; }
  main > .sec { margin-top: clamp(80px, 10vw, 140px); }
  .sub { margin-top: 18px; font: 400 19px/1.55 var(--serif); color: var(--ink-2); max-width: 34em; }
  .note { margin-top: 30px; max-width: 46em; font: 400 16.5px/1.65 var(--serif); color: var(--ink-2); }

  .steps { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); margin-top: 36px; border-top: 1px solid var(--rule); }
  .steps li { position: relative; padding: 22px 24px 6px; }
  .steps li:first-child { padding-left: 0; }
  .steps li + li { border-left: 1px solid var(--line-2); }
  .steps h3 { font: 500 25px/1.2 var(--serif); }
  .steps p { margin-top: 12px; font: 400 16px/1.68 var(--serif); color: var(--ink-2); }
  .step-bracket { position: absolute; left: -14px; top: 14px; width: 26px; height: calc(100% - 10px); }
  .step-note { right: 0; top: -30px; font-size: 17px; }

  .stop-grid { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 56px; margin-top: 36px; align-items: start; }
  .replies .sub { margin-top: 0; font-size: 18px; }
  .replies ul { margin-top: 18px; border-top: 1px solid var(--rule); }
  .replies li { padding: 18px 0; border-bottom: 1px solid var(--line); }
  .replies li code { font: 600 15px/1.4 var(--mono); color: var(--ink); }
  .replies li p { margin-top: 6px; font: 400 16.5px/1.6 var(--serif); color: var(--ink-2); }

  .sub.wide { max-width: 44em; }
  .tries { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 36px; border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule); }
  .tries figure { padding: 24px 24px 18px; }
  .tries figure:first-child { padding-left: 0; }
  .tries figure:last-child { padding-right: 0; }
  .tries figure + figure { border-left: 1px solid var(--line-2); }
  .tries figcaption { margin-top: 12px; font: italic 400 15.5px/1.3 var(--serif); color: var(--ink-2); }

  .tells { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 36px; border-top: 1px solid var(--rule); }
  .tells li { padding: 22px 24px 26px; border-bottom: 1px solid var(--line-2); }
  .tells li:nth-child(3n + 1) { padding-left: 0; }
  .tells li:nth-child(3n) { padding-right: 0; }
  .tells li:not(:nth-child(3n + 1)) { border-left: 1px solid var(--line-2); }
  .tells h3 { margin-top: 16px; font: 400 19px/1.35 var(--serif); }
  .specimen { display: grid; place-items: center; height: 170px; background: var(--sheet); outline: 1px solid var(--line); outline-offset: -1px; overflow: hidden; }
  .sp { display: grid; justify-items: start; gap: 8px; color: var(--ink); font-family: var(--font); word-break: normal; }
  .sp-eyebrow { font: 700 11.5px/1 var(--font); letter-spacing: 0.24em; color: var(--tmpl); }
  .sp-num { font: 700 30px/1 var(--font); color: var(--tmpl); }
  .sp-h { font: 750 25px/1.1 var(--font); letter-spacing: -0.03em; }
  .sp-colour { gap: 2px; }
  .sp-grad { background: linear-gradient(90deg, #6b5cf6, #e256b9); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .sp-link { font: 600 19px/1 var(--font); color: var(--tmpl); }
  .sp-caption { justify-items: center; gap: 12px; }
  .sp-img { display: block; width: 150px; height: 80px; background: var(--bar); }
  .sp-cap { font-size: 12.5px; font-style: italic; color: var(--ink-3); }
  .sp-card { display: block; width: 92px; height: 110px; border-radius: 14px; background: color-mix(in srgb, var(--tmpl) 22%, var(--sheet)); rotate: -9deg; box-shadow: 0 14px 30px -12px rgb(80 60 160 / 0.4); }

  .install-grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 56px; align-items: start; }
  .install-grid > div:last-child { padding-top: 34px; }
  .facts { margin-top: 26px; display: grid; gap: 14px; }
  .facts li { font: 400 16px/1.62 var(--serif); color: var(--ink-2); padding-left: 16px; position: relative; }
  .facts li::before { content: ""; position: absolute; left: 0; top: 0.72em; width: 5px; height: 5px; background: var(--ink-3); }

  .end { margin-top: clamp(96px, 12vw, 160px); display: grid; justify-items: center; gap: 28px; text-align: center; padding-top: 40px; padding-bottom: 8px; }
  .end h2 { font: 500 clamp(40px, 6vw, 88px)/1.08 var(--serif); letter-spacing: -0.025em; }
  &[data-lang="ko"] .end h2 { font-weight: 400; letter-spacing: -0.03em; }
  .end-cmd { width: 100%; max-width: 540px; }
  .end-links { display: flex; gap: 24px; font: 400 17px/1 var(--serif); }
  .end-links a { color: var(--ink-2); text-underline-offset: 4px; }
  .end-links a:hover { color: var(--ink); }

  .wordmark { display: inline-flex; align-items: center; gap: 8px; font: 600 20px/1 var(--serif); letter-spacing: -0.01em; color: var(--ink); }
  .wordmark-mark { width: 24px; height: 24px; }
  .foot-brand { display: inline-flex; text-decoration: none; color: inherit; }

  @media (max-width: 1180px) {
    .steps { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .steps li:nth-child(4) { padding-left: 0; border-left: 0; }
    .steps li:nth-child(n + 4) { border-top: 1px solid var(--line-2); }
  }
  @media (max-width: 960px) {
    .paper { padding: 0 24px; }
    .mast-mid { display: none; }
    .mast-top { grid-template-columns: 1fr auto; }
    .front { grid-template-columns: minmax(0, 1fr); }
    .lead { padding-right: 0; border-right: 0; }
    .stet { right: 0; top: 34px; }
    .rail { padding-left: 0; padding-top: 28px; border-top: 1px solid var(--rule); }
    .stop-grid, .install-grid { grid-template-columns: minmax(0, 1fr); gap: 36px; }
    .install-grid > div:last-child { padding-top: 0; }
    .tells { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .tells li, .tells li:nth-child(n) { padding: 22px 20px 24px; border-left: 0; }
    .tells li:nth-child(2n + 1) { padding-left: 0; }
    .tells li:nth-child(2n) { padding-right: 0; border-left: 1px solid var(--line-2); }
  }
  @media (max-width: 640px) {
    .paper { padding: 0 18px; }
    .mast-date { font-size: 12px; }
    .nameplate { padding: 14px 0 10px; }
    .mast-nav { gap: 4px 18px; font-size: 13.5px; }
    .mast-nav .nav-hide { display: none; }
    .front > * { padding-top: 30px; padding-bottom: 36px; }
    .stet { top: 22px; font-size: 16px; }
    .deck { font-size: 20px; }
    .deck .x { padding-right: 0; }
    .deck-note { position: static; display: block; translate: none; margin-top: 2px; font-size: 15px; }
    .cols { columns: 1; font-size: 16.5px; }
    .steps { grid-template-columns: minmax(0, 1fr); }
    .steps li, .steps li + li, .steps li:nth-child(n) { padding: 20px 0 14px; border-left: 0; border-top: 1px solid var(--line-2); }
    .steps li:first-child { border-top: 0; }
    .step-bracket { display: none; }
    .step-note { top: 22px; }
    .tries { grid-template-columns: minmax(0, 1fr); }
    .tries figure, .tries figure:first-child, .tries figure:last-child { padding: 20px 0 14px; }
    .tries figure + figure { border-left: 0; border-top: 1px solid var(--line-2); }
    .tells { grid-template-columns: minmax(0, 1fr); }
    .tells li, .tells li:nth-child(n) { padding: 20px 0 22px; border-left: 0; }
    .pull p { font-size: 23px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`;
