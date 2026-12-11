import { motion } from "motion/react";
import type { ReactNode } from "react";
import styled from "styled-components";

import { motionPresets } from "@axolotl/kit";

import { PenNote, PenStroke, useL } from "./pen";
import { CycleSheet } from "./sheets";

const { item } = motionPresets;

type Clip = { key: string; keep: boolean; art: ReactNode; title: [string, string]; why: [string, string] };

const clips: Clip[] = [
  {
    key: "type",
    keep: true,
    title: ["글꼴 짝", "Type pairing"],
    why: ["큰 제목과 본문 글꼴이 어울리는 방식만 봐요.", "Only how the headline and body faces sit together."],
    art: (
      <g>
        <text x="10" y="56" className="t-serif">Ag</text>
        <text x="70" y="30" className="t-sans">Ag</text>
        <rect x="70" y="40" width="40" height="2.4" className="b" />
        <rect x="70" y="45" width="36" height="2.4" className="b" />
        <rect x="70" y="50" width="40" height="2.4" className="b" />
        <rect x="70" y="55" width="24" height="2.4" className="b" />
        <rect x="10" y="70" width="100" height="0.8" className="b2" />
        <rect x="10" y="76" width="58" height="2.4" className="b" />
      </g>
    ),
  },
  {
    key: "shot",
    keep: false,
    title: ["갤러리 썸네일", "Gallery shot"],
    why: ["보여 주려고 꾸민 그림이지 실제 화면이 아니에요.", "Dressed up for show. It isn't a real screen."],
    art: (
      <g>
        <defs>
          <linearGradient id="omd-shot" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c7c0ff" />
            <stop offset="1" stopColor="#ffc6e4" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="120" height="90" fill="url(#omd-shot)" />
        <g transform="rotate(-14 60 46)">
          <rect x="44" y="12" width="34" height="66" rx="7" fill="#1d1b2e" opacity="0.18" transform="translate(4 6)" />
          <rect x="44" y="12" width="34" height="66" rx="7" fill="#fff" />
          <rect x="49" y="22" width="24" height="16" rx="3" fill="#8b7fff" />
          <rect x="49" y="43" width="20" height="2.4" rx="1.2" fill="#d8d4ee" />
          <rect x="49" y="48" width="14" height="2.4" rx="1.2" fill="#d8d4ee" />
          <rect x="49" y="62" width="24" height="7" rx="3.5" fill="#1d1b2e" />
        </g>
      </g>
    ),
  },
  {
    key: "grid",
    keep: true,
    title: ["그리드", "Grid"],
    why: ["칸을 나누는 방식만 가져가요.", "Only how the page is split into columns."],
    art: (
      <g>
        {[10, 26.6, 43.2, 59.8, 76.4, 93].map((x) => (
          <rect key={x} x={x} y="6" width="17" height="78" className="col" />
        ))}
        <rect x="10" y="12" width="50" height="6" className="ink" />
        <rect x="10" y="21" width="34" height="6" className="ink" />
        <rect x="76.4" y="12" width="33.6" height="2.4" className="b2" />
        <rect x="76.4" y="17" width="28" height="2.4" className="b2" />
        <rect x="10" y="38" width="66.4" height="40" className="b" />
        <rect x="80" y="38" width="30" height="2.4" className="b2" />
        <rect x="80" y="43" width="26" height="2.4" className="b2" />
        <rect x="80" y="48" width="30" height="2.4" className="b2" />
      </g>
    ),
  },
  {
    key: "same",
    keep: false,
    title: ["같은 배치", "Same layout"],
    why: ["앞에서 본 것들과 배치가 똑같아서 더 찾아요.", "Same layout as the ones before it, so it keeps looking."],
    art: (
      <g>
        <rect x="10" y="8" width="14" height="3" rx="1.5" className="b2" />
        <rect x="88" y="7" width="22" height="5" rx="2.5" className="b2" />
        <rect x="44" y="22" width="32" height="2.4" rx="1.2" className="acc" />
        <rect x="26" y="28" width="68" height="6" rx="2" className="ink" />
        <rect x="34" y="37" width="52" height="6" rx="2" className="acc" />
        <rect x="36" y="48" width="48" height="2.4" rx="1.2" className="b" />
        <rect x="10" y="62" width="30" height="18" rx="3" className="b" />
        <rect x="45" y="62" width="30" height="18" rx="3" className="b" />
        <rect x="80" y="62" width="30" height="18" rx="3" className="b" />
      </g>
    ),
  },
  {
    key: "object",
    keep: true,
    title: ["물건 다루는 법", "Object treatment"],
    why: ["물건을 화면에 크게 놓는 방식만 봐요.", "Only how the object fills the screen."],
    art: (
      <g>
        <circle cx="38" cy="52" r="30" className="obj" />
        <ellipse cx="38" cy="86" rx="26" ry="3" className="b2" />
        <circle cx="50" cy="40" r="6" className="hi" />
        <rect x="78" y="22" width="32" height="5" className="ink" />
        <rect x="78" y="30" width="24" height="5" className="ink" />
        <rect x="78" y="42" width="32" height="2" className="b" />
        <rect x="78" y="46.5" width="28" height="2" className="b" />
        <rect x="78" y="51" width="20" height="2" className="b" />
      </g>
    ),
  },
  {
    key: "robots",
    keep: false,
    title: ["robots.txt", "robots.txt"],
    why: ["AI는 들어오지 말라고 적혀 있어서 열지 않아요.", "It asks AI agents to stay out, so it stays closed."],
    art: (
      <g className="mono">
        <text x="10" y="22">User-agent: ClaudeBot</text>
        <text x="10" y="33">Disallow: /</text>
        <text x="10" y="50">User-agent: GPTBot</text>
        <text x="10" y="61">Disallow: /</text>
      </g>
    ),
  },
];

function Chosen() {
  return (
    <svg viewBox="0 0 160 132" aria-hidden="true">
      <rect x="10" y="8" width="18" height="3" className="b2" />
      <rect x="112" y="8" width="38" height="3" className="b2" />
      <rect x="10" y="16" width="140" height="0.8" className="b2" />
      <rect x="10" y="26" width="78" height="9" className="ink" />
      <rect x="10" y="38" width="62" height="9" className="ink" />
      <rect x="10" y="54" width="60" height="2.4" className="b" />
      <rect x="10" y="59" width="52" height="2.4" className="b" />
      <rect x="96" y="24" width="54" height="66" className="obj" />
      <circle cx="123" cy="50" r="12" className="hi" />
      <rect x="10" y="70" width="22" height="7" className="ink" />
      <rect x="10" y="100" width="140" height="0.8" className="b2" />
      <rect x="10" y="108" width="42" height="2.4" className="b" />
      <rect x="10" y="113" width="36" height="2.4" className="b" />
      <rect x="59" y="108" width="42" height="2.4" className="b" />
      <rect x="59" y="113" width="30" height="2.4" className="b" />
      <rect x="108" y="108" width="42" height="2.4" className="b" />
      <rect x="108" y="113" width="38" height="2.4" className="b" />
    </svg>
  );
}

export function RefBoard() {
  const L = useL();
  const kept = clips.filter((c) => c.keep);
  return (
    <Board>
      <motion.figure className="chosen" {...item(0)}>
        <div className="sheet">
          <Chosen />
          <PenStroke shape="circle" delay={0.5} className="m m-chosen" />
          <PenNote className="chosen-note" delay={1.1}>
            {L("끝까지 옆에 둬요", "keep it beside you")}
          </PenNote>
        </div>
        <figcaption>
          <strong>{L("고른 완성작 하나", "The one finished work")}</strong>
          <span>
            <em>{L("옆에 둬요", "Beside it")}</em> {L("시안도, 만든 화면도, 리뷰어도 이것과 나란히 놓고 봐요.", "The comps, the screens and the reviewer all see it side by side.")}
          </span>
        </figcaption>
      </motion.figure>

      <ul className="clips">
        {clips.map((c, i) => (
          <motion.li key={c.key} className={c.keep ? "keep" : "cut"} {...item(i + 1)}>
            <div className="sheet">
              <svg viewBox="0 0 120 90" aria-hidden="true">
                {c.art}
              </svg>
              <PenStroke shape={c.keep ? "circle" : "cross"} delay={0.5 + i * 0.12} className={c.keep ? "m m-keep" : "m m-cut"} />
            </div>
            <p className="clip-cap">
              <strong>{L(c.title[0], c.title[1])}</strong>
              <span>
                <em>{c.keep ? L("남겨요", "Kept") : L("버려요", "Cut")}</em> {L(c.why[0], c.why[1])}
              </span>
            </p>
          </motion.li>
        ))}
      </ul>

      <motion.div className="jobs" {...item(7)}>
        <p className="jobs-path">.omd/thin/cycles/1/refs/jobs.md</p>
        <pre>
          {kept.map((c) => {
            const job = L(c.title[0], c.title[1].toLowerCase());
            return `- ${job.replace(/\s+/g, "-")}.png: ${job} (https://…)\n`;
          })}
        </pre>
      </motion.div>
    </Board>
  );
}

const Board = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 28px 40px;
  padding: 34px 0 0;
  border-top: 3px double var(--rule);

  .sheet { position: relative; background: var(--sheet); outline: 1px solid var(--line-2); outline-offset: -1px; }
  svg { display: block; width: 100%; height: auto; }
  .b { fill: var(--bar); }
  .b2 { fill: var(--bar-2); }
  .ink { fill: var(--ink); opacity: 0.86; }
  .acc { fill: var(--tmpl); opacity: 0.75; }
  .obj { fill: color-mix(in srgb, var(--pen) 70%, var(--bar-2)); }
  .hi { fill: var(--sheet); opacity: 0.55; }
  .col { fill: var(--pen-wash); }
  .t-serif { font: 400 46px/1 var(--serif); fill: var(--ink); }
  .t-sans { font: 650 22px/1 var(--font); fill: var(--ink); letter-spacing: -0.02em; }
  .mono text { font: 500 7.2px/1 var(--mono); fill: var(--ink-2); }

  .m { position: absolute; overflow: visible; pointer-events: none; }
  .m-keep { left: -7%; top: -9%; width: 114%; height: 118%; }
  .m-cut { left: 8%; top: 10%; width: 84%; height: 80%; }
  .m-chosen { left: -5%; top: -6%; width: 110%; height: 112%; }
  .chosen-note { right: 4px; bottom: calc(100% + 10px); font-size: 19px; }

  .chosen { align-self: start; }
  .chosen .sheet { margin-top: 30px; }
  figcaption, .clip-cap { display: grid; gap: 3px; margin-top: 12px; }
  figcaption strong { font: 500 21px/1.3 var(--serif); }
  .clip-cap strong { font: 500 17px/1.3 var(--serif); }
  figcaption span, .clip-cap span { font: 400 15px/1.5 var(--serif); color: var(--ink-2); }
  figcaption span { font-size: 16.5px; }
  em { font-style: italic; color: var(--pen); }

  .clips { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 30px 26px; }
  .cut .sheet svg { opacity: 0.72; }

  .jobs { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 0 40px; padding-top: 16px; border-top: 1px solid var(--rule); }
  .jobs-path { font: italic 400 15px/1.5 var(--serif); color: var(--ink-2); }
  .jobs pre { margin: 0; font: 500 13px/1.7 var(--mono); color: var(--ink); white-space: pre-wrap; }

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
    .chosen { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 0 28px; align-items: end; }
    .chosen figcaption { margin-top: 0; }
    .jobs { grid-template-columns: minmax(0, 1fr); gap: 6px; }
  }
  @media (max-width: 640px) {
    .chosen { grid-template-columns: minmax(0, 1fr); }
    .chosen figcaption { margin-top: 12px; }
    .clips { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px 18px; }
    .clip-cap span { font-size: 14px; }
    .chosen-note { font-size: 16px; }
    .jobs pre { font-size: 11.5px; }
  }
`;

const besides: { ko: [string, string]; en: [string, string]; layout: "split" | "object" | "template" }[] = [
  {
    ko: ["시안 옆에", "코드를 짜기 전에 첫 화면 시안을 두세 장 그려 완성작 옆에 놓고, 사람 디자이너가 서명할 하나를 골라요."],
    en: ["Beside the comps", "Before any code it draws two or three comps of the first screen, sets them beside the work and picks the one a senior designer would sign."],
    layout: "split",
  },
  {
    ko: ["만든 화면 옆에", "만든 화면을 컴퓨터와 폰 크기로 찍어 완성작 옆에 놓고 보면서 덜어 내요."],
    en: ["Beside the screens", "It shoots its screens at desktop and phone width, sets them beside the work and takes things out."],
    layout: "object",
  },
  {
    ko: ["리뷰어 앞에", "처음 보는 리뷰어는 결과 화면과 이 완성작만 받고, 사람 디자이너가 안 만든 티가 가장 많이 나는 곳을 짚어요."],
    en: ["In front of the reviewer", "A reviewer who has never seen it gets only the result and this work, and names the biggest sign a designer didn't make it."],
    layout: "template",
  },
];

export function Beside() {
  const L = useL();
  return (
    <BesideRow>
      {besides.map((b, i) => (
        <motion.li key={b.en[0]} {...item(i)}>
          <div className="pair" aria-hidden="true">
            <div className="mini">
              <Chosen />
            </div>
            <CycleSheet layout={b.layout} marked={b.layout === "template"} />
          </div>
          <h3>{L(b.ko[0], b.en[0])}</h3>
          <p>{L(b.ko[1], b.en[1])}</p>
        </motion.li>
      ))}
    </BesideRow>
  );
}

const BesideRow = styled.ol`
  && { margin-top: 36px; }
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid var(--rule);

  li { padding: 24px 24px 8px; }
  li:first-child { padding-left: 0; }
  li:last-child { padding-right: 0; }
  li + li { border-left: 1px solid var(--line-2); }
  .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; align-items: start; }
  .mini { background: var(--sheet); outline: 1px solid var(--line-2); outline-offset: -1px; aspect-ratio: 4 / 3; min-height: 0; overflow: hidden; }
  .mini svg { display: block; width: 100%; height: 100%; }
  .b { fill: var(--bar); }
  .b2 { fill: var(--bar-2); }
  .ink { fill: var(--ink); opacity: 0.86; }
  .obj { fill: color-mix(in srgb, var(--pen) 70%, var(--bar-2)); }
  .hi { fill: var(--sheet); opacity: 0.55; }
  h3 { margin-top: 18px; font: 500 23px/1.25 var(--serif); }
  p { margin-top: 8px; font: 400 16px/1.66 var(--serif); color: var(--ink-2); }

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
    li, li:first-child, li:last-child { padding: 22px 0 14px; }
    li + li { border-left: 0; border-top: 1px solid var(--line-2); }
    .pair { max-width: 420px; }
  }
`;
