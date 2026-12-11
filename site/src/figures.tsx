import type { ReactNode } from "react";

import { useL } from "./ui";

const W = 900;
const D = 300;
const A = 1;
const B = 0;
const C = -0.5;
const E = 0.34;
const OX = 160;
const OY = 14;
const GAP = 110;

const at = (u: number, v: number, i: number) => [A * u + C * v + OX, B * u + E * v + OY + i * GAP] as const;
const plane = (i: number) => `matrix(${A} ${B} ${C} ${E} ${OX} ${OY + i * GAP})`;
const flat = { vectorEffect: "non-scaling-stroke" as const };

function References() {
  const frames = Array.from({ length: 12 }, (_, k) => ({ x: 28 + (k % 6) * 142, y: 26 + Math.floor(k / 6) * 130, k }));
  const kept = 8;
  return (
    <>
      {frames.map(({ x, y, k }) => (
        <g key={k} opacity={k === kept ? 1 : 0.62}>
          <rect x={x} y={y} width={128} height={116} fill="none" stroke="var(--ink-2)" strokeWidth={1} style={flat} />
          <rect x={x + 12} y={y + 14} width={40 + (k % 3) * 18} height={10} fill="var(--ink-2)" />
          <rect x={x + 12} y={y + 32} width={86} height={5} fill="var(--line-2)" />
          <rect x={x + 12} y={y + 44} width={64} height={5} fill="var(--line-2)" />
          <rect x={x + 12} y={y + 60} width={104} height={44} fill="none" stroke="var(--line-2)" strokeWidth={1} style={flat} />
          {k !== kept && <line x1={x} y1={y + 116} x2={x + 128} y2={y} stroke="var(--ink-3)" strokeWidth={1} style={flat} />}
        </g>
      ))}
      <ellipse cx={28 + 2 * 142 + 64} cy={156 + 58} rx={96} ry={86} fill="none" stroke="var(--mark)" strokeWidth={2.2} style={flat} transform="rotate(-4 376 214)" />
    </>
  );
}

function Grid() {
  const cols = Array.from({ length: 12 }, (_, k) => 40 + k * (62 + 8));
  return (
    <>
      {cols.map((x) => (
        <rect key={x} x={x} y={24} width={62} height={D - 48} fill="var(--mark)" opacity={0.16} />
      ))}
      {cols.map((x) => (
        <line key={`l${x}`} x1={x} y1={24} x2={x} y2={D - 24} stroke="var(--mark)" strokeOpacity={0.5} strokeWidth={1} style={flat} />
      ))}
    </>
  );
}

function Type() {
  return (
    <>
      <text x={40} y={200} fontSize={144} fill="var(--ink)" style={{ fontFamily: "var(--display)", fontWeight: 700 }}>
        사람처럼
      </text>
      <text x={660} y={130} fontSize={60} fill="var(--ink-2)" style={{ fontFamily: "var(--display)" }}>
        가나다
      </text>
      <text x={660} y={230} fontSize={60} fill="var(--ink-2)" style={{ fontFamily: "var(--display)" }}>
        Aa 123
      </text>
    </>
  );
}

function Colour() {
  const swatches = [
    { x: 40, fill: "#f2d7d0" },
    { x: 320, fill: "#2b0f0d" },
    { x: 600, fill: "#c2301a" },
  ];
  return (
    <>
      {swatches.map((s) => (
        <rect key={s.x} x={s.x} y={28} width={260} height={196} fill={s.fill} stroke="var(--ink)" strokeWidth={1} style={flat} />
      ))}
      {swatches.map((s) => (
        <text key={`t${s.x}`} x={s.x} y={270} fontSize={30} fill="var(--ink-2)" style={{ fontFamily: "var(--mono)" }}>
          {s.fill}
        </text>
      ))}
    </>
  );
}

function Screen() {
  return (
    <>
      <rect x={0} y={0} width={W} height={D} fill="#f2d7d0" />
      <line x1={28} y1={34} x2={W - 28} y2={34} stroke="#2b0f0d" strokeOpacity={0.3} strokeWidth={1} style={flat} />
      <text x={28} y={104} fontSize={56} fill="#2b0f0d" style={{ fontFamily: "var(--display)", fontWeight: 700 }}>
        사람처럼 디자인하는 AI
      </text>
      <rect x={28} y={130} width={320} height={8} fill="#2b0f0d" opacity={0.4} />
      <rect x={28} y={148} width={80} height={8} fill="#c2301a" />
      {[0, 1, 2, 3, 4].map((k) => (
        <rect key={k} x={160 + k * 18} y={176 + k * 20} width={560} height={28} fill="#f8e9e4" stroke="#2b0f0d" strokeWidth={1} style={flat} />
      ))}
    </>
  );
}

const layers: { draw: () => ReactNode; name: [string, string]; note: [string, string]; fill?: string }[] = [
  { draw: References, name: ["레퍼런스", "References"], note: ["한 장씩 보고 하나만 남겨요", "seen one by one"] },
  { draw: Grid, name: ["격자", "Grid"], note: ["12칸", "12 columns"] },
  { draw: Type, name: ["글꼴", "Typeface"], note: ["Galmuri11", "Galmuri11"] },
  { draw: Colour, name: ["색", "Colour"], note: ["로즈, 적갈색, 주홍", "rose, oxblood, vermilion"] },
  { draw: Screen, name: ["첫 화면", "First screen"], note: ["지금 보는 이 화면", "this screen"] },
];

export function Exploded({ compact }: { compact?: boolean }) {
  const L = useL();
  const last = layers.length - 1;
  const corners = [at(0, 0, 0), at(W, 0, 0), at(W, D, 0), at(0, D, 0)];
  const height = OY + last * GAP + D * E + 10;
  return (
    <svg className={compact ? "exploded compact" : "exploded"} viewBox={`0 0 ${compact ? 1110 : 1360} ${height}`} role="img" aria-label={L("이 페이지를 레퍼런스, 격자, 글꼴, 색, 첫 화면 다섯 겹으로 나눠 그린 그림", "This page drawn apart in five layers: references, grid, typeface, colour, first screen")}>
      {corners.map(([x, y], k) => (
        <line key={k} x1={x} y1={y} x2={x} y2={y + last * GAP} stroke="var(--ink-3)" strokeWidth={1} strokeDasharray="4 6" />
      ))}
      {layers
        .map((layer, i) => ({ layer, i }))
        .reverse()
        .map(({ layer, i }) => {
          const [ax, ay] = at(W, D * 0.5, i);
          const Draw = layer.draw;
          return (
            <g key={i}>
              <g transform={plane(i)}>
                <rect x={0} y={0} width={W} height={D} fill="var(--paper)" fillOpacity={i === last ? 1 : 0.92} stroke="var(--ink)" strokeWidth={1.5} style={flat} />
                <Draw />
              </g>
              <circle cx={ax} cy={ay} r={compact ? 8 : 4} fill="var(--mark)" />
              {compact ? (
                <>
                  <line x1={ax} y1={ay} x2={1070} y2={ay} stroke="var(--ink)" strokeWidth={2} />
                  <circle cx={1070} cy={ay} r={34} fill="var(--ink)" />
                  <text x={1070} y={ay + 12} fontSize={34} textAnchor="middle" fill="var(--page)" style={{ fontFamily: "var(--mono)" }}>
                    {i + 1}
                  </text>
                </>
              ) : (
                <>
                  <line x1={ax} y1={ay} x2={1100} y2={ay} stroke="var(--ink)" strokeWidth={1} />
                  <text x={1114} y={ay - 3} fontSize={16} fill="var(--ink)" style={{ fontFamily: "var(--font)", fontWeight: 600 }}>
                    {L(layer.name[0], layer.name[1])}
                  </text>
                  <text x={1114} y={ay + 19} fontSize={13} fill="var(--ink-3)" style={{ fontFamily: "var(--mono)" }}>
                    {L(layer.note[0], layer.note[1])}
                  </text>
                </>
              )}
            </g>
          );
        })}
    </svg>
  );
}

export function ExplodedLegend() {
  const L = useL();
  return (
    <ol className="legend">
      {layers.map((layer, i) => (
        <li key={i}>
          <span className="n">{i + 1}</span>
          <span>
            <strong>{L(layer.name[0], layer.name[1])}</strong> {L(layer.note[0], layer.note[1])}
          </span>
        </li>
      ))}
    </ol>
  );
}

const ink = "var(--ink)";
const ink2 = "var(--ink-2)";
const soft = "var(--line-2)";

function Study({ id }: { id: string }) {
  switch (id) {
    case "manual":
      return (
        <>
          {[0, 1, 2].map((k) => (
            <ellipse key={k} cx={210} cy={60 + k * 46} rx={92} ry={30} fill="var(--paper)" stroke={ink} strokeWidth={1.2} />
          ))}
          <line x1={118} y1={60} x2={118} y2={152} stroke={ink2} strokeDasharray="3 4" />
          <line x1={302} y1={60} x2={302} y2={152} stroke={ink2} strokeDasharray="3 4" />
          <ellipse cx={210} cy={106} rx={30} ry={10} fill="none" stroke={ink} />
          {[60, 106, 152].map((y, k) => (
            <g key={y}>
              <line x1={302} y1={y} x2={352} y2={y} stroke={ink} />
              <rect x={358} y={y - 4} width={[40, 28, 34][k]} height={7} fill={ink2} />
            </g>
          ))}
          <rect x={24} y={24} width={64} height={10} fill={ink} />
          {[44, 56, 68, 80, 92, 104].map((y) => (
            <rect key={y} x={24} y={y} width={y % 24 ? 60 : 52} height={4} fill={soft} />
          ))}
        </>
      );
    case "dots":
      return (
        <>
          <path d="M40 126 L80 84 L176 76 L216 52 L300 58 L340 102 L352 126 Z" fill="none" stroke={ink} strokeWidth={1.2} />
          <circle cx={104} cy={128} r={22} fill="none" stroke={ink} strokeWidth={1.2} />
          <circle cx={300} cy={128} r={22} fill="none" stroke={ink} strokeWidth={1.2} />
          <path d="M150 82 L196 60 L250 62 L270 80" fill="none" stroke={ink2} />
          {[
            [104, 128],
            [222, 64],
            [330, 100],
          ].map(([x, y], k) => (
            <g key={k}>
              <circle cx={x} cy={y} r={4} fill="var(--mark)" />
              <line x1={x} y1={y} x2={x + 18} y2={y - 34} stroke={ink2} />
            </g>
          ))}
        </>
      );
    case "faces":
      return (
        <>
          {["gothic-a1", "gowun-batang", "song-myung", "dongle", "nanum-pen-script", "galmuri"].map((f, k) => (
            <g key={f}>
              <rect x={24 + (k % 3) * 124} y={18 + Math.floor(k / 3) * 74} width={124} height={74} fill="none" stroke={soft} />
              <text x={86 + (k % 3) * 124} y={70 + Math.floor(k / 3) * 74} fontSize={42} textAnchor="middle" fill={ink} style={{ fontFamily: f === "galmuri" ? "var(--display)" : `"omd-${f}"` }}>
                사람
              </text>
            </g>
          ))}
        </>
      );
    case "steps":
      return (
        <>
          {[0, 1, 2].map((k) => {
            const x = 84 + k * 116;
            const h = 26 + k * 16;
            return (
              <g key={k}>
                <path d={`M${x} ${96 - h} l34 -16 l34 16 l-34 16 Z`} fill="var(--paper)" stroke={ink} />
                <path d={`M${x} ${96 - h} v${h} l34 16 v-${h} Z`} fill="var(--line)" stroke={ink} />
                <path d={`M${x + 68} ${96 - h} v${h} l-34 16 v-${h} Z`} fill="none" stroke={ink} />
                <line x1={x} y1={140} x2={x + 68} y2={140} stroke={soft} />
                <text x={x} y={156} fontSize={12} fill={ink2} style={{ fontFamily: "var(--mono)" }}>
                  0{k + 1}
                </text>
              </g>
            );
          })}
        </>
      );
    case "glyphs":
      return (
        <>
          {["사", "람", "처", "럼", "디", "자", "인", "AI"].map((g, k) => (
            <text key={g} x={56 + (k % 4) * 86} y={78 + Math.floor(k / 4) * 70} fontSize={50} textAnchor="middle" fill="var(--mark)" style={{ fontFamily: "var(--display)", fontWeight: 700 }}>
              {g}
            </text>
          ))}
        </>
      );
    case "robot":
      return (
        <>
          <rect x={20} y={14} width={360} height={150} fill={ink} />
          <ellipse cx={200} cy={92} rx={44} ry={56} fill="none" stroke="var(--page)" strokeOpacity={0.6} />
          <rect x={172} y={80} width={56} height={10} rx={5} fill="var(--mark)" />
          <rect x={150} y={34} width={100} height={7} fill="var(--page)" opacity={0.7} />
        </>
      );
    case "bento":
      return (
        <>
          {[
            [24, 18, 170, 80],
            [202, 18, 172, 38],
            [202, 62, 82, 36],
            [292, 62, 82, 36],
            [24, 106, 82, 52],
            [114, 106, 260, 52],
          ].map(([x, y, w, h], k) => (
            <rect key={k} x={x} y={y} width={w} height={h} rx={10} fill={k % 2 ? "var(--line)" : "none"} stroke={ink2} />
          ))}
        </>
      );
    case "center":
      return (
        <>
          <rect x={20} y={14} width={360} height={150} fill={ink} />
          <rect x={110} y={64} width={180} height={14} fill="var(--page)" />
          <rect x={140} y={86} width={120} height={14} fill="var(--page)" />
          <rect x={164} y={118} width={72} height={16} rx={8} fill="var(--mark)" />
        </>
      );
    case "photo":
      return (
        <>
          <rect x={20} y={14} width={360} height={150} fill="none" stroke={ink2} />
          <path d="M20 140 L96 74 L140 108 L214 48 L300 120 L380 86 L380 164 L20 164 Z" fill="var(--line)" stroke={ink2} />
          <rect x={44} y={40} width={150} height={16} fill={ink} />
          <rect x={44} y={62} width={110} height={16} fill={ink} />
        </>
      );
    default:
      return null;
  }
}

type StudyItem = { id: string; kept: boolean; big?: boolean; job: [string, string] };

const studies: StudyItem[] = [
  { id: "manual", kept: true, big: true, job: ["끝까지 옆에 둔 한 작품: 소프트웨어를 선 그림으로 풀어 주는 책 사이트", "The one work kept beside it to the end: a book site that explains software in line drawings"] },
  { id: "dots", kept: true, job: ["선 하나로 그린 물건, 짚을 곳엔 점", "One object in thin line, dots where it matters"] },
  { id: "faces", kept: true, job: ["같은 말을 여러 글꼴로, 칸마다 하나", "The same words in several faces, one per cell"] },
  { id: "steps", kept: true, job: ["단계마다 작은 입체 그림 하나", "One small drawn object per step"] },
  { id: "glyphs", kept: true, job: ["한 색으로 크게 늘어놓은 글자", "Big glyphs laid out in one ink"] },
  { id: "robot", kept: false, job: ["어두운 화면 가운데 3D 얼굴", "A 3D face in the middle of a dark screen"] },
  { id: "bento", kept: false, job: ["카드로 바둑판처럼 채운 화면", "A screen tiled with cards"] },
  { id: "center", kept: false, job: ["검은 바탕 가운데 큰 제목", "Big centred title on black"] },
  { id: "photo", kept: false, job: ["사진 위에 얹은 큰 제목", "A big title over a photo"] },
];

export function Studies() {
  const L = useL();
  return (
    <ul className="studies">
      {studies.map((s) => (
        <li key={s.id} className={`study${s.big ? " big" : ""}`} data-kept={s.kept}>
          <svg viewBox="0 0 400 180" aria-hidden="true">
            <Study id={s.id} />
            {s.kept ? (
              <ellipse cx={200} cy={90} rx={196} ry={86} fill="none" stroke="var(--mark)" strokeWidth={1.6} transform="rotate(-2 200 90)" vectorEffect="non-scaling-stroke" />
            ) : (
              <line x1={8} y1={172} x2={392} y2={8} stroke="var(--ink)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
            )}
          </svg>
          <p>
            <span className="verdict">{s.kept ? L("남김", "Kept") : L("버림", "Dropped")}</span>
            {L(s.job[0], s.job[1])}
          </p>
        </li>
      ))}
    </ul>
  );
}

type Face = { id: string; name: string; family: string; note: [string, string]; kept?: boolean };

export const faces: Face[] = [
  { id: "gothic-a1", name: "Gothic A1", family: `"omd-gothic-a1"`, note: ["어디서나 보는 고딕이에요. 기억에 안 남아요.", "A gothic you see everywhere. Nothing sticks."] },
  { id: "gowun-batang", name: "Gowun Batang", family: `"omd-gowun-batang"`, note: ["책 같아요. 도구처럼 안 보여요.", "Reads like a book, not a tool."] },
  { id: "song-myung", name: "Song Myung", family: `"omd-song-myung"`, note: ["붓 맛이 너무 세요.", "Too much brush."] },
  { id: "dongle", name: "Dongle", family: `"omd-dongle"`, note: ["말이 가벼워져요.", "Makes every line sound light."] },
  { id: "nanum-pen-script", name: "Nanum Pen Script", family: `"omd-nanum-pen-script"`, note: ["작게 쓰면 안 읽혀요.", "Unreadable when small."] },
  { id: "galmuri", name: "Galmuri11", family: "var(--display)", kept: true, note: ["화면 픽셀로 그린 글꼴이에요. 화면을 만드는 도구라서 남겼어요.", "Drawn from screen pixels. A tool that makes screens, so it stayed."] },
];

export const specimenFaces = `
${faces
  .filter((f) => !f.kept)
  .map((f) => `@font-face { font-family: "omd-${f.id}"; src: url("/projects/oh-my-design/fonts/specimen/${f.id}.woff2") format("woff2"); font-display: swap; }`)
  .join("\n")}
`;
