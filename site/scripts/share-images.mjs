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
      <div style="position:relative;padding-top:44px">
        <p style="font:400 84px/1.16 ${serif};letter-spacing:-0.03em;text-decoration:underline dotted #d0361c;text-decoration-thickness:5px;text-underline-offset:14px">AI 국민 디자인,<br>이제 그만 봐도 돼요.</p>
        <p style="position:absolute;right:0;top:56px;font:italic 400 30px ${serif};color:#d0361c">그대로 둬요</p>
      </div>
      <div style="display:flex;align-items:baseline;gap:22px;margin-top:40px;padding-top:22px;border-top:1px solid rgb(27 25 21 / .3);font:400 30px ${serif};color:#8a8376"><span style="text-decoration:line-through #d0361c;text-decoration-thickness:3px">혁신적인 AI 디자인을 경험해 보세요.</span><span style="font-style:italic;font-size:26px;color:#d0361c">광고 문구는 빼요</span></div>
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
