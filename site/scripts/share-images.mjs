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
    `<body style="background:#f4f2ed;color:#171614;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between">
      <div style="display:flex;align-items:center;gap:14px">${mark("#171614", "#d63a1f", 52)}<b style="font-size:32px;letter-spacing:-0.02em">Oh My Design</b></div>
      <div>
        <p style="font-size:76px;font-weight:750;letter-spacing:-0.045em;line-height:1.08">사람처럼<br>디자인하는 AI.</p>
        <p style="margin-top:30px;display:inline-flex;align-items:center;gap:14px;padding:16px 22px;border-radius:14px;background:#1c1b19;color:#eeece6;font:500 24px ${mono}">/oh-my-design:ultradesign <span style="color:#8f8b83">&lt;요청&gt;</span></p>
      </div>
      <div style="position:absolute;right:-40px;top:150px;width:520px;height:340px;border-radius:18px;background:#fdfcf9;box-shadow:0 0 0 1px rgb(23 22 20 / .07),0 30px 60px -30px rgb(40 30 20 / .35);padding:56px 48px">
        <p style="position:relative;display:inline-block;font-size:15px;font-weight:700;letter-spacing:.22em;color:#6b5cf6">NEW · FEATURES
          <svg style="position:absolute;left:-18px;top:-12px;width:calc(100% + 36px);height:calc(100% + 24px);overflow:visible" viewBox="0 0 100 48" preserveAspectRatio="none"><path d="M78 6 C60 -2 18 0 6 14 C-4 26 10 42 44 44 C78 46 100 34 96 20 C93 9 74 3 50 4" fill="none" stroke="#d63a1f" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
        </p>
        <p style="margin-top:18px;font-size:46px;font-weight:800;letter-spacing:-0.04em;line-height:1.06">Design faster.<br><span style="background:linear-gradient(90deg,#6b5cf6,#e256b9);-webkit-background-clip:text;color:transparent">Ship smarter.</span></p>
        <p style="margin-top:34px;font-size:22px;font-weight:650;color:#d63a1f;letter-spacing:-0.02em">가장 큰 흔적: 제목 위 대문자 라벨</p>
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
  execFileSync("cwebp", ["-quiet", "-q", "84", "-resize", "1080", "700", png, "-o", join(site, `public/card-${mode}.webp`)]);
  await ctx.close();
}
await browser.close();
rmSync(tmp, { recursive: true, force: true });
console.log(`wrote ${jobs.length + 2} files`);
