import styled from "styled-components";

import { PenStroke, useL } from "./pen";

type Layout = "template" | "split" | "object";

export function CycleSheet({ layout, marked }: { layout: Layout; marked?: boolean }) {
  return (
    <Mini aria-hidden="true">
      <svg viewBox="0 0 120 90">
        {layout === "template" && (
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
        )}
        {layout === "split" && (
          <g>
            <rect x="10" y="8" width="14" height="3" rx="1.5" className="b2" />
            <rect x="10" y="22" width="52" height="7" rx="2" className="ink" />
            <rect x="10" y="32" width="40" height="7" rx="2" className="ink" />
            <rect x="10" y="46" width="44" height="2.4" rx="1.2" className="b" />
            <rect x="10" y="51" width="36" height="2.4" rx="1.2" className="b" />
            <rect x="10" y="60" width="18" height="6" rx="3" className="ink" />
            <rect x="68" y="20" width="42" height="56" rx="1" className="b" />
            <circle cx="89" cy="44" r="10" className="b2" />
          </g>
        )}
        {layout === "object" && (
          <g>
            <rect x="10" y="8" width="14" height="3" rx="1.5" className="b2" />
            <circle cx="40" cy="47" r="24" className="obj" />
            <circle cx="56" cy="36" r="10" className="obj2" />
            <circle cx="28" cy="64" r="6" className="obj2" />
            <rect x="76" y="26" width="34" height="5" rx="1" className="ink" />
            <rect x="76" y="34" width="26" height="5" rx="1" className="ink" />
            <rect x="76" y="46" width="34" height="2" rx="1" className="b" />
            <rect x="76" y="50.5" width="30" height="2" rx="1" className="b" />
            <rect x="76" y="55" width="22" height="2" rx="1" className="b" />
          </g>
        )}
      </svg>
      {marked && layout === "template" && <PenStroke shape="circle" delay={0.4} className="m m-template" />}
      {marked && layout === "split" && <PenStroke shape="scribble" delay={0.5} className="m m-split" />}
    </Mini>
  );
}

const Mini = styled.div`
  position: relative;
  aspect-ratio: 4 / 3;
  background: var(--sheet);
  outline: 1px solid var(--line-2);
  outline-offset: -1px;

  svg { display: block; width: 100%; height: 100%; }
  .b { fill: var(--bar); }
  .b2 { fill: var(--bar-2); }
  .ink { fill: var(--ink); opacity: 0.86; }
  .acc { fill: var(--tmpl); opacity: 0.75; }
  .obj { fill: var(--pen); opacity: 0.9; }
  .obj2 { fill: var(--ink); opacity: 0.86; }

  .m { position: absolute; overflow: visible; pointer-events: none; }
  .m-template { left: 4%; width: 92%; top: 63%; height: 32%; }
  .m-split { left: 6%; width: 38%; top: 44%; height: 6%; }
`;

export function StopReport() {
  const L = useL();
  const rows: [string, string, number[], boolean?][] = [
    [L("결과가 있는 곳과 여는 법", "Where the result is and how to open it"), "a", [72]],
    [L("리뷰어가 한 말 그대로", "What the reviewer said, word for word"), "b", [92, 58], true],
    [L("지난번보다 나아졌는지", "Whether it beat the last try"), "c", [30]],
    [L("이번에 배운 것", "What it learned this time"), "d", [84, 70, 44]],
    [L("다음에 버리고 새로 만들 것", "What it will throw away next time"), "e", [66]],
  ];
  return (
    <Report>
      {rows.map(([label, key, bars, quote], i) => (
        <div key={key} className={quote ? "row quote" : "row"}>
          <span className="no">{i + 1}</span>
          <p>{label}</p>
          <div className="bars">
            {bars.map((w, j) => (
              <i key={j} style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      ))}
    </Report>
  );
}

const Report = styled.div`
  border-top: 3px double var(--rule);
  border-bottom: 1px solid var(--rule);

  .row { display: grid; grid-template-columns: 1.6em 13.5em minmax(0, 1fr); gap: 18px; align-items: start; padding: 18px 0; border-top: 1px solid var(--line); }
  .row:first-child { border-top: 0; }
  .no { font: italic 400 17px/1.3 var(--serif); color: var(--ink-3); }
  .row p { font: 400 16px/1.4 var(--serif); color: var(--ink); }
  .bars { display: grid; gap: 9px; padding-top: 6px; }
  .bars i { display: block; height: 7px; background: var(--bar); }
  .quote .bars { padding: 10px 12px; background: var(--pen-wash); }
  .quote .bars i { background: color-mix(in srgb, var(--pen) 40%, transparent); }

  @media (max-width: 640px) {
    .row { grid-template-columns: 1.4em minmax(0, 1fr); gap: 8px 10px; }
    .bars { grid-column: 2; }
  }
`;
