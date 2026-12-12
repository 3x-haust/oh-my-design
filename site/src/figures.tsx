import type { ReactNode } from "react";

import { fonts } from "@axolotl/kit";

import { useL } from "./ui";

const W = 820;
const D = 512.5;
const C = -0.46;
const E = 0.36;
const OX = -C * D + 16;
const OY = 14;
const DEPTH = D * E;

const ondra = { page: "#fafafa", ink: "#18181b", blue: "#1f6fd8", amber: "#e08a00", green: "#0f9f6e" };
const flat = { vectorEffect: "non-scaling-stroke" as const };
const mono = { fontFamily: "var(--mono)" };

function Screen({ src }: { src: string }) {
  return <image href={src} x={0} y={0} width={W} height={D} preserveAspectRatio="xMidYMin slice" />;
}

function Colour() {
  const L = useL();
  const chips: { fill: string; role: [string, string] }[] = [
    { fill: ondra.ink, role: ["글자", "text"] },
    { fill: ondra.blue, role: ["진행 중", "running"] },
    { fill: ondra.amber, role: ["응답 필요", "needs you"] },
    { fill: ondra.green, role: ["완료", "done"] },
  ];
  return (
    <>
      <rect x={24} y={140} width={W - 48} height={D - 164} fill={ondra.page} stroke="var(--ink-2)" strokeWidth={1} style={flat} />
      <text x={52} y={196} fontSize={32} fill="#71717a" style={mono}>
        #fafafa
      </text>
      {chips.map((c, k) => (
        <g key={c.fill}>
          <rect x={56 + k * 186} y={226} width={156} height={136} fill={c.fill} />
          <text x={56 + k * 186} y={406} fontSize={30} fill={ondra.ink} style={mono}>
            {c.fill}
          </text>
          <text x={56 + k * 186} y={450} fontSize={30} fill="#52525b" style={{ fontFamily: fonts.text }}>
            {L(c.role[0], c.role[1])}
          </text>
        </g>
      ))}
    </>
  );
}

function Type() {
  const L = useL();
  return (
    <>
      <text x={32} y={352} fontSize={L(124, 92)} fill="var(--ink)" letterSpacing="-0.04em" style={{ fontFamily: fonts.display, fontWeight: 700 }}>
        {L("에이전트 탭은", "Stop babysitting")}
      </text>
      <line x1={32} y1={396} x2={W - 32} y2={396} stroke="var(--line-2)" strokeWidth={1} style={flat} />
      <text x={32} y={448} fontSize={30} fill="var(--ink-2)" style={mono}>
        88px · 700 · −4%
      </text>
    </>
  );
}

function Grid() {
  const s = W / 1360;
  const pad = 28 * s;
  const inner = W - pad * 2;
  const top = [1.1, 0.9].map((f) => (f / 2) * (1304 - 48) * s);
  const row = [340, 64, 150, 64, 1304 - 618].map((w) => w * s);
  const xs = row.reduce<number[]>((acc, w, k) => [...acc, k ? acc[k - 1] + row[k - 1] : pad], []);
  const band = { fill: ondra.blue, fillOpacity: 0.14, stroke: ondra.blue, strokeOpacity: 0.6, strokeWidth: 1, style: flat };
  return (
    <>
      <line x1={pad} y1={130} x2={pad} y2={D - 20} stroke={ondra.blue} strokeOpacity={0.5} strokeDasharray="6 8" strokeWidth={1} style={flat} />
      <line x1={pad + inner} y1={130} x2={pad + inner} y2={D - 20} stroke={ondra.blue} strokeOpacity={0.5} strokeDasharray="6 8" strokeWidth={1} style={flat} />
      <rect x={pad} y={150} width={top[0]} height={96} {...band} />
      <rect x={pad + top[0] + 48 * s} y={150} width={top[1]} height={96} {...band} />
      <text x={pad + 14} y={232} fontSize={28} fill="var(--ink-2)" style={mono}>
        1.1fr
      </text>
      <text x={pad + top[0] + 48 * s + 14} y={232} fontSize={28} fill="var(--ink-2)" style={mono}>
        0.9fr
      </text>
      {row.map((w, k) =>
        k % 2 ? (
          <line key={k} x1={xs[k]} y1={340} x2={xs[k] + w} y2={340} stroke={ondra.blue} strokeWidth={1.5} strokeDasharray="4 5" style={flat} />
        ) : (
          <g key={k}>
            <rect x={xs[k]} y={276} width={w} height={156} {...band} />
            <text x={xs[k] + 14} y={418} fontSize={28} fill="var(--ink-2)" style={mono}>
              {k === 4 ? "1fr" : Math.round(w / s)}
            </text>
          </g>
        ),
      )}
      <text x={W / 2} y={488} fontSize={26} textAnchor="middle" fill="var(--ink-3)" style={mono}>
        1360
      </text>
    </>
  );
}

function Reference() {
  const lines = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <>
      <rect x={0} y={0} width={W} height={300} fill={ondra.blue} fillOpacity={0.16} />
      <rect x={300} y={150} width={220} height={20} fill="var(--ink-2)" />
      <rect x={326} y={186} width={168} height={10} fill="var(--line-2)" />
      <g>
        <rect x={70} y={232} width={680} height={262} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.2} style={flat} />
        <line x1={70} y1={258} x2={750} y2={258} stroke="var(--line-2)" strokeWidth={1} style={flat} />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={88 + k * 14} cy={245} r={4} fill="var(--ink-3)" />
        ))}
        <line x1={200} y1={258} x2={200} y2={494} stroke="var(--line-2)" strokeWidth={1} style={flat} />
        <line x1={580} y1={258} x2={580} y2={494} stroke="var(--line-2)" strokeWidth={1} style={flat} />
        {lines.map((k) => (
          <rect key={`a${k}`} x={86} y={280 + k * 24} width={60 + ((k * 37) % 50)} height={7} fill="var(--line-2)" />
        ))}
        {lines.slice(0, 6).map((k) => (
          <rect key={`b${k}`} x={222} y={290 + k * 30} width={200 + ((k * 53) % 130)} height={8} fill={k === 2 ? "var(--ink-2)" : "var(--line-2)"} />
        ))}
        {lines.map((k) => (
          <rect key={`c${k}`} x={596} y={280 + k * 24} width={100 + ((k * 29) % 40)} height={7} fill="var(--line-2)" />
        ))}
      </g>
      <ellipse cx={410} cy={362} rx={376} ry={138} fill="none" stroke="var(--mark)" strokeWidth={2.2} style={flat} transform="rotate(-1.5 410 362)" />
    </>
  );
}

type Layer = { draw: (src: string) => ReactNode; name: [string, string]; note: [string[], string[]] };

const layers: Layer[] = [
  { draw: (src) => <Screen src={src} />, name: ["완성 화면", "Finished screen"], note: [["다시 만든 Ondra 첫 화면"], ["Ondra’s first screen, rebuilt"]] },
  { draw: () => <Colour />, name: ["색", "Colour"], note: [["회색 바탕에 상태 색 셋", "파랑 진행 중, 주황 응답 필요"], ["Grey paper, three status colours", "blue running, amber needs you"]] },
  { draw: () => <Type />, name: ["글꼴", "Type"], note: [["시스템 고딕 88px", "자간 −4%"], ["System sans at 88px", "tracked −4%"]] },
  { draw: () => <Grid />, name: ["격자", "Grid"], note: [["1360px 안에", "채팅 340 · 프로젝트 150 · 작업"], ["Inside 1360px:", "chat 340 · project 150 · tasks"]] },
  { draw: () => <Reference />, name: ["레퍼런스", "Reference"], note: [["conductor.build 하나만 남겼어요", "앱 화면을 첫 화면에 크게"], ["Kept one: conductor.build", "the real app, big, up top"]] },
];

const plane = (i: number, gap: number) => `matrix(1 0 ${C} ${E} ${OX} ${OY + i * gap})`;
const at = (u: number, v: number, i: number, gap: number) => [u + C * v + OX, E * v + OY + i * gap] as const;

export function Exploded({ src, compact }: { src: string; compact?: boolean }) {
  const L = useL();
  const last = layers.length - 1;
  const gap = compact ? DEPTH + 176 : 140;
  const height = OY + last * gap + DEPTH + (compact ? 176 : 14);
  const corners = compact ? [at(0, D, 0, gap), at(W, 0, 0, gap), at(W, D, 0, gap)] : [at(0, 0, 0, gap), at(W, 0, 0, gap), at(W, D, 0, gap), at(0, D, 0, gap)];
  const label = L(
    "Ondra 소개 페이지를 맡겼을 때 나온 것을 다섯 겹으로 펼친 그림: 완성 화면, 색, 글꼴, 격자, 레퍼런스",
    "What came back for Ondra’s page, taken apart in five layers: finished screen, colour, type, grid, reference",
  );
  return (
    <svg className={compact ? "exploded compact" : "exploded"} viewBox={`0 0 ${compact ? 1090 : 1360} ${height}`} role="img" aria-label={label}>
      {corners.map(([x, y], k) => (
        <line key={k} x1={x} y1={y} x2={x} y2={y + last * gap} stroke="var(--ink-3)" strokeWidth={1} strokeDasharray="4 6" style={flat} />
      ))}
      {layers
        .map((layer, i) => ({ layer, i }))
        .reverse()
        .map(({ layer, i }) => (
          <g key={i} transform={plane(i, gap)}>
            <rect x={0} y={0} width={W} height={D} fill="var(--paper)" fillOpacity={0.9} />
            {layer.draw(src)}
            <rect x={0} y={0} width={W} height={D} fill="none" stroke="var(--ink)" strokeWidth={1.5} style={flat} />
          </g>
        ))}
      {layers.map((layer, i) => {
        const note = L(layer.note[0], layer.note[1]);
        if (compact) {
          const [x, y] = at(0, D, i, gap);
          return (
            <g key={i}>
              <text x={x + 28} y={y + 66} fontSize={46} fill="var(--ink)" style={{ fontFamily: "var(--font)", fontWeight: 600 }}>
                {L(layer.name[0], layer.name[1])}
              </text>
              {note.map((line, k) => (
                <text key={k} x={x + 28} y={y + 118 + k * 46} fontSize={38} fill="var(--ink-2)" style={{ fontFamily: "var(--font)" }}>
                  {line}
                </text>
              ))}
            </g>
          );
        }
        const [ax, ay] = at(W, D * 0.22, i, gap);
        return (
          <g key={i}>
            <circle cx={ax} cy={ay} r={4} fill="var(--mark)" />
            <line x1={ax} y1={ay} x2={1106} y2={ay} stroke="var(--ink)" strokeWidth={1} style={flat} />
            <text x={1120} y={ay + 5} fontSize={16} fill="var(--ink)" style={{ fontFamily: "var(--font)", fontWeight: 600 }}>
              {L(layer.name[0], layer.name[1])}
            </text>
            {note.map((line, k) => (
              <text key={k} x={1120} y={ay + 29 + k * 20} fontSize={13.5} fill="var(--ink-2)" style={{ fontFamily: "var(--font)" }}>
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
