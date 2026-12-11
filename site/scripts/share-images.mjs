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
const face = (w, file) =>
  `@font-face{font-family:"OMD Myeongjo";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(join(site, "src/assets/fonts", file)).toString("base64")}) format("woff2")}`;
const base = `${face(400, "omd-myeongjo-regular.woff2")}*{margin:0;box-sizing:border-box}html,body{width:100%;height:100%}body{font-family:${font};-webkit-font-smoothing:antialiased}`;
const mark = (ink, pen, size) =>
  `<svg viewBox="0 0 64 64" width="${size}" height="${size}"><circle cx="32" cy="33" r="6.5" fill="${ink}"/><path d="M47 14 C36 7 15 10 9 24 C3 38 14 52 32 53 C50 54 60 43 57 29 C55 18 43 12 27 15" fill="none" stroke="${pen}" stroke-width="5" stroke-linecap="round"/></svg>`;

const jobs = [
  ["public/icon-32.png", 32, 32, `<body style="display:grid;place-items:center">${mark("#171614", "#d63a1f", 32)}</body>`],
  ["public/icon-180.png", 180, 180, `<body style="background:#f4f2ed;display:grid;place-items:center">${mark("#171614", "#d63a1f", 132)}</body>`],
  [
    "public/og/home.png",
    1200,
    630,
    `<body style="background:#f4f2ed;color:#171614;display:flex;flex-direction:column;padding:64px 80px 76px">
      <div style="display:flex;align-items:center;gap:10px;font:600 24px/1 ${font};letter-spacing:-0.01em">${mark("#171614", "#d63a1f", 30)}Oh My Design</div>
      <div style="margin-top:auto;font:400 104px/1.16 'OMD Myeongjo',serif;letter-spacing:-0.012em">사람처럼 디자인하는 <span style="font:400 0.74em/1 ${mono}">AI</span></div>
      <p style="margin-top:36px;max-width:960px;font:400 28px/1.5 ${font};color:#5d5952;letter-spacing:-0.01em">만들기 전에 레퍼런스부터 찾아요. 한 장씩 보면서 쓸 것만 남기고, 나머지는 버려요.</p>
    </body>`,
  ],
  [
    "public/og/home-en.png",
    1200,
    630,
    `<body style="background:#f4f2ed;color:#171614;display:flex;flex-direction:column;padding:64px 80px 76px">
      <div style="display:flex;align-items:center;gap:10px;font:600 24px/1 ${font};letter-spacing:-0.01em">${mark("#171614", "#d63a1f", 30)}Oh My Design</div>
      <div style="margin-top:auto;font:400 100px/1.08 'OMD Myeongjo',serif;letter-spacing:-0.02em"><span style="font:400 0.74em/1 ${mono}">AI</span> that designs<br>like a human</div>
      <p style="margin-top:36px;max-width:960px;font:400 28px/1.5 ${font};color:#5d5952;letter-spacing:-0.01em">Before it draws anything, it looks for references, one at a time, and keeps only what&rsquo;s useful.</p>
    </body>`,
  ],
];

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const [out, width, height, body] of jobs) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${base}</style></head>${body}</html>`);
  await page.evaluate(() => document.fonts.ready);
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
