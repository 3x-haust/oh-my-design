import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const site = resolve(import.meta.dirname, "..");
const { chromium } = createRequire(resolve(site, "../../axolotl/package.json"))("playwright-core");
const live = process.env.SITE_URL || "http://localhost:4180";

const font = `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Apple SD Gothic Neo', 'Pretendard', system-ui, sans-serif`;
const mono = `ui-monospace, 'SF Mono', Menlo, monospace`;
const serif = `ui-serif, 'New York', Georgia, 'AppleMyungjo', serif`;
const base = `*{margin:0;box-sizing:border-box}html,body{width:100%;height:100%}body{font-family:${font};-webkit-font-smoothing:antialiased}`;
const mark = (ink, pen, size) =>
  `<svg viewBox="0 0 64 64" width="${size}" height="${size}"><circle cx="32" cy="33" r="6.5" fill="${ink}"/><path d="M47 14 C36 7 15 10 9 24 C3 38 14 52 32 53 C50 54 60 43 57 29 C55 18 43 12 27 15" fill="none" stroke="${pen}" stroke-width="5" stroke-linecap="round"/></svg>`;

const clip = (keep, job, art) =>
  `<div style="display:grid;grid-template-columns:150px 1fr;gap:16px;align-items:center"><div style="position:relative;background:#f7f3ea;outline:1px solid rgb(27 25 21 / .3);outline-offset:-1px"><svg viewBox="0 0 120 90" style="display:block;width:150px">${art}</svg><svg viewBox="0 0 100 48" preserveAspectRatio="none" style="position:absolute;overflow:visible;${keep ? "left:-8%;top:-10%;width:116%;height:120%" : "left:10%;top:12%;width:80%;height:76%"}"><path d="${keep ? "M78 6 C60 -2 18 0 6 14 C-4 26 10 42 44 44 C78 46 100 34 96 20 C93 9 74 3 50 4" : "M10 10 L90 40 M88 6 L12 44"}" fill="none" stroke="#d0361c" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></div><div style="font:400 22px/1.35 ${serif}"><div>${job}</div><div style="font-style:italic;color:#d0361c">${keep ? "남겨요" : "버려요"}</div></div></div>`;

const jobs = [
  ["public/icon-32.png", 32, 32, `<body style="display:grid;place-items:center">${mark("#171614", "#d63a1f", 32)}</body>`],
  ["public/icon-180.png", 180, 180, `<body style="background:#f4f2ed;display:grid;place-items:center">${mark("#171614", "#d63a1f", 132)}</body>`],
  [
    "public/og/home.png",
    1200,
    630,
    `<body style="background:#f2ede2;color:#1b1915;padding:34px 64px 0">
      <div style="display:flex;justify-content:space-between;font:500 17px ${font};color:#4f4a40;padding-bottom:10px;border-bottom:1px solid #1b1915"><span>Claude Code · Codex · Pi</span><span style="color:#d0361c">고친 자국</span></div>
      <div style="display:flex;align-items:center;justify-content:center;gap:16px;padding:14px 0 10px;font:600 76px/1 ${serif};letter-spacing:-0.025em">${mark("#1b1915", "#d0361c", 52)}Oh My Design</div>
      <div style="height:6px;border-top:3px solid #1b1915;border-bottom:1px solid #1b1915"></div>
      <div style="display:grid;grid-template-columns:1fr 330px;gap:44px;padding-top:40px">
        <div style="position:relative">
          <p style="font:400 92px/1.14 ${serif};letter-spacing:-0.035em;text-decoration:underline dotted #d0361c;text-decoration-thickness:5px;text-underline-offset:14px">사람처럼<br>디자인하는 AI</p>
          <p style="margin-top:34px;padding-top:20px;border-top:1px solid rgb(27 25 21 / .3);font:400 27px/1.45 ${serif};color:#4f4a40">디자이너처럼 레퍼런스부터 찾아요.</p>
        </div>
        <div style="display:grid;gap:18px">
          ${clip(true, "글꼴 짝", `<text x="10" y="58" style="font:400 48px ${serif.replace(/"/g, "'")};fill:#1b1915">Ag</text><rect x="70" y="34" width="40" height="3" fill="#ddd6c6"/><rect x="70" y="41" width="34" height="3" fill="#ddd6c6"/><rect x="70" y="48" width="40" height="3" fill="#ddd6c6"/><rect x="70" y="55" width="22" height="3" fill="#ddd6c6"/>`)}
          ${clip(false, "같은 배치", `<rect x="44" y="20" width="32" height="3" rx="1.5" fill="#6b5cf6" opacity=".75"/><rect x="26" y="27" width="68" height="6" rx="2" fill="#1b1915" opacity=".86"/><rect x="34" y="36" width="52" height="6" rx="2" fill="#6b5cf6" opacity=".75"/><rect x="10" y="56" width="30" height="20" rx="3" fill="#ddd6c6"/><rect x="45" y="56" width="30" height="20" rx="3" fill="#ddd6c6"/><rect x="80" y="56" width="30" height="20" rx="3" fill="#ddd6c6"/>`)}
        </div>
      </div>
    </body>`,
  ],
];

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const [out, width, height, body] of jobs) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${base}</style></head>${body}</html>`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(site, out), omitBackground: out.endsWith("-32.png") });
  await page.close();
}

const tmp = mkdtempSync(join(tmpdir(), "omd-card-"));
for (const mode of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 700 }, deviceScaleFactor: 2 });
  await ctx.addInitScript((mode) => {
    localStorage.setItem("axolotl-prefs", JSON.stringify({ state: { mode, lang: "ko" }, version: 0 }));
    localStorage.setItem("axolotl-consent", JSON.stringify({ state: { choice: "denied" }, version: 0 }));
  }, mode);
  const page = await ctx.newPage();
  await page.goto(`${live}/oh-my-design`, { waitUntil: "networkidle" });
  await page.waitForTimeout(3200);
  const png = join(tmp, `${mode}.png`);
  await page.screenshot({ path: png });
  execFileSync("cwebp", ["-quiet", "-q", "84", png, "-o", join(site, `public/card-${mode}.webp`)]);
  await ctx.close();
}
await browser.close();
rmSync(tmp, { recursive: true, force: true });
console.log(`wrote ${jobs.length + 2} files`);
