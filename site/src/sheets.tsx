import styled from "styled-components";

import { Marked, PenStroke, useL } from "./pen";

export function DraftSheet() {
  const L = useL();
  return (
    <Draft aria-hidden="true">
      <div className="d-nav">
        <i className="d-logo" />
        <span className="d-links">
          <i />
          <i />
          <i />
        </span>
        <i className="d-pill" />
      </div>
      <div className="d-body">
        <div className="d-copy">
          <p className="d-eyebrow">
            <Marked shape="circle" delay={0.9} note={L("가장 큰 흔적: 제목 위 대문자 라벨", "Largest tell: the label over the heading")}>
              NEW · FEATURES
            </Marked>
          </p>
          <p className="d-h">
            Design faster.
            <br />
            <span className="d-grad">Ship smarter.</span>
          </p>
          <i className="d-bar" style={{ width: "86%" }} />
          <i className="d-bar" style={{ width: "64%" }} />
          <div className="d-cta">
            <span className="d-btn">Get started</span>
            <span className="d-more">
              Learn more{" "}
              <Marked shape="cross" delay={1.9}>
                →
              </Marked>
            </span>
          </div>
        </div>
        <div className="d-prop">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="d-cards">
        {[0, 1, 2].map((n) => (
          <div key={n} className="d-card">
            <i className="d-ico" />
            <i className="d-bar" style={{ width: "70%" }} />
            <i className="d-bar" style={{ width: "48%" }} />
          </div>
        ))}
      </div>
    </Draft>
  );
}

const Draft = styled.div`
  container-type: inline-size;
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: 14px;
  background: var(--sheet);
  box-shadow: var(--shadow);
  color: #26244a;
  font-family: var(--font);
  word-break: normal;

  i { display: block; }
  & > * { position: absolute; }

  .d-nav { left: 6cqw; right: 6cqw; top: 4.5cqw; display: flex; align-items: center; gap: 3cqw; }
  .d-logo { width: 9cqw; height: 2.2cqw; border-radius: 99px; background: #6b5cf6; opacity: 0.85; }
  .d-links { display: flex; gap: 2.4cqw; margin-left: auto; }
  .d-links i { width: 5.5cqw; height: 1.3cqw; border-radius: 99px; background: var(--bar-2); }
  .d-pill { width: 10cqw; height: 3.8cqw; border-radius: 99px; background: #6b5cf6; }

  .d-body { left: 6cqw; right: 6cqw; top: 15cqw; display: flex; justify-content: space-between; }
  .d-copy { position: relative; z-index: 2; width: 58cqw; }
  .d-eyebrow { font-size: 1.9cqw; font-weight: 700; letter-spacing: 0.22em; color: #6b5cf6; margin: 0 0 1.6cqw; }
  .d-h { font-size: 6.1cqw; line-height: 1.06; font-weight: 800; letter-spacing: -0.04em; margin: 0 0 3cqw; color: var(--ink); }
  .d-grad { background: linear-gradient(90deg, #6b5cf6, #e256b9); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .d-bar { height: 1.4cqw; border-radius: 99px; background: var(--bar); margin-bottom: 1.5cqw; }
  .d-cta { display: flex; align-items: center; gap: 3.4cqw; margin-top: 3cqw; font-size: 2.1cqw; font-weight: 600; }
  .d-btn { padding: 1.4cqw 3cqw; border-radius: 99px; background: #6b5cf6; color: #fff; white-space: nowrap; }
  .d-more { color: #6b5cf6; white-space: nowrap; }

  .d-prop { width: 25cqw; height: 31cqw; margin-top: 5cqw; border-radius: 3cqw; background: linear-gradient(160deg, #ece9ff, #fbe4f3); rotate: 7deg; padding: 4cqw 3cqw; display: grid; align-content: start; gap: 2cqw; box-shadow: 0 2cqw 4cqw -2cqw rgb(80 60 160 / 0.35); }
  .d-prop i { height: 1.6cqw; border-radius: 99px; background: rgb(107 92 246 / 0.25); }
  .d-prop i:first-child { height: 9cqw; border-radius: 1.6cqw; background: rgb(107 92 246 / 0.18); }

  .d-cards { left: 6cqw; right: 6cqw; bottom: 5cqw; display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.4cqw; }
  .d-card { padding: 2.6cqw; border-radius: 2cqw; background: color-mix(in srgb, var(--bar) 45%, transparent); box-shadow: inset 0 0 0 1px var(--sheet-edge); }
  .d-ico { width: 4.4cqw; height: 4.4cqw; border-radius: 1.2cqw; background: rgb(107 92 246 / 0.2); margin-bottom: 2cqw; }
  .d-card .d-bar { height: 1.2cqw; margin-bottom: 1.2cqw; }

  .note { font-size: max(2.1cqw, 9.5px); }

  [data-scheme="dark"] & .d-prop { background: linear-gradient(160deg, #2b2752, #3a2340); }
`;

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
            <rect x="68" y="20" width="42" height="56" rx="3" className="b" />
            <circle cx="89" cy="44" r="10" className="b2" />
          </g>
        )}
        {layout === "object" && (
          <g>
            <rect x="10" y="8" width="14" height="3" rx="1.5" className="b2" />
            <circle cx="40" cy="47" r="24" className="obj" />
            <circle cx="56" cy="36" r="10" className="obj2" />
            <circle cx="28" cy="64" r="6" className="obj2" />
            <rect x="76" y="26" width="34" height="5" rx="1.5" className="ink" />
            <rect x="76" y="34" width="26" height="5" rx="1.5" className="ink" />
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
  border-radius: 10px;
  background: var(--sheet);
  box-shadow: var(--shadow);

  svg { display: block; width: 100%; height: 100%; }
  .b { fill: var(--bar); }
  .b2 { fill: var(--bar-2); }
  .ink { fill: var(--ink); opacity: 0.86; }
  .acc { fill: #8a7ef0; }
  .obj { fill: var(--pen); opacity: 0.9; }
  .obj2 { fill: var(--ink); opacity: 0.86; }

  .m { position: absolute; overflow: visible; pointer-events: none; }
  .m-template { left: 4%; width: 92%; top: 63%; height: 32%; }
  .m-split { left: 6%; width: 38%; top: 44%; height: 6%; }
`;

export function StopReport() {
  const L = useL();
  const rows: [string, string, number[], boolean?][] = [
    [L("결과가 있는 곳, 여는 법", "Where the result is, how to open it"), "a", [72]],
    [L("바깥 눈의 말, 그대로", "The cold eye's answer, verbatim"), "b", [92, 58], true],
    [L("지난 사이클보다 나았는지", "Better than the last cycle or not"), "c", [30]],
    [L("이번 사이클의 메모", "This cycle's memo"), "d", [84, 70, 44]],
    [L("다음 사이클이 버리고 다시 만들 것", "What the next cycle throws away and rebuilds"), "e", [66]],
  ];
  return (
    <Report>
      {rows.map(([label, key, bars, quote]) => (
        <div key={key} className={quote ? "row quote" : "row"}>
          <p>{label}</p>
          <div className="bars">
            {bars.map((w, i) => (
              <i key={i} style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      ))}
    </Report>
  );
}

const Report = styled.div`
  padding: 10px 28px;
  border-radius: 18px;
  background: var(--sheet);
  box-shadow: var(--shadow);

  .row { display: grid; grid-template-columns: 13em minmax(0, 1fr); gap: 24px; align-items: start; padding: 20px 0; border-top: 1px solid var(--line); }
  .row:first-child { border-top: 0; }
  .row p { font-size: 14.5px; color: var(--ink-2); line-height: 1.4; }
  .bars { display: grid; gap: 9px; padding-top: 5px; }
  .bars i { display: block; height: 9px; border-radius: 99px; background: var(--bar); }
  .quote .bars { padding: 12px 14px; border-radius: 10px; background: var(--pen-wash); }
  .quote .bars i { background: color-mix(in srgb, var(--pen) 38%, transparent); }

  @media (max-width: 640px) {
    padding: 4px 20px;
    .row { grid-template-columns: 1fr; gap: 10px; padding: 16px 0; }
  }
`;
