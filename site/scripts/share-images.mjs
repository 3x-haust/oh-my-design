import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const site = resolve(import.meta.dirname, "..");
const { chromium } = createRequire(resolve(site, "../../axolotl/package.json"))("playwright-core");
const live = process.env.SITE_URL || "http://localhost:4180";

const font = `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Apple SD Gothic Neo', 'Pretendard', system-ui, sans-serif`;
const face = (w) =>
  `@font-face{font-family:"Galmuri11";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(join(site, "public/fonts", `galmuri11-${w}.woff2`)).toString("base64")}) format("woff2")}`;
const base = `${face(400)}${face(700)}*{margin:0;box-sizing:border-box}html,body{width:100%;height:100%}body{font-family:${font};-webkit-font-smoothing:antialiased}`;
const mark = (ink, pen, size) =>
  `<svg viewBox="0 0 64 64" width="${size}" height="${size}"><circle cx="32" cy="33" r="6.5" fill="${ink}"/><path d="M47 14 C36 7 15 10 9 24 C3 38 14 52 32 53 C50 54 60 43 57 29 C55 18 43 12 27 15" fill="none" stroke="${pen}" stroke-width="5" stroke-linecap="round"/></svg>`;
const ink = "#2b0f0d";
const row = (n, text, size, pad) =>
  `<div style="display:grid;grid-template-columns:44px 1fr;align-items:baseline;border-bottom:1.5px solid ${ink};padding:${pad}px 0 ${Math.round(pad * 0.7)}px"><span style="font:500 15px/1 ${font};color:#c2301a">${n}</span><span style="font:700 ${size}px/1 'Galmuri11';white-space:nowrap">${text}</span></div>`;
const og = (rows) => `<body style="background:#f2d7d0;color:${ink};position:relative;overflow:hidden">
      <div style="position:absolute;left:56px;top:48px;display:flex;align-items:center;gap:10px;font:500 22px/1 ${font};letter-spacing:-0.01em">${mark(ink, "#c2301a", 26)}Oh My Design</div>
      <div style="position:absolute;left:56px;right:56px;bottom:44px">${rows.map(([t, s, p], i) => row(i + 1, t, s, p)).join("")}</div>
    </body>`;

const jobs = [
  ["public/icon-32.png", 32, 32, `<body style="display:grid;place-items:center">${mark(ink, "#c2301a", 32)}</body>`],
  ["public/icon-180.png", 180, 180, `<body style="background:#f2d7d0;display:grid;place-items:center">${mark(ink, "#c2301a", 132)}</body>`],
  ["public/og/home.png", 1200, 630, og([["사람처럼", 156, 0], ["디자인하는 AI", 96, 16], ["레퍼런스부터 찾아요", 54, 14], ["한 장씩 봐요", 36, 12]])],
  ["public/og/home-en.png", 1200, 630, og([["AI that designs", 108, 0], ["like a human", 84, 16], ["It finds references first", 48, 14], ["looks at one at a time", 36, 12]])],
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
