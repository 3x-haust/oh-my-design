import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { createGlobalStyle, useTheme } from "styled-components";

import { fonts, Link, motionPresets, SiteFooter, usePrefs, useRoute } from "@axolotl/kit";

import afterEn from "./assets/after-en.webp";
import afterKo from "./assets/after-ko.webp";
import beforeEn from "./assets/before-en.webp";
import beforeKo from "./assets/before-ko.webp";
import { HostCommands, InstallTabs } from "./commands";
import { omd } from "./design";
import { Exploded, ExplodedLegend, faces, specimenFaces, Studies } from "./figures";
import { Root } from "./style";
import { GITHUB, Mark, NPM, useL, Wordmark } from "./ui";

const { enter, rise } = motionPresets;

const shots = { ko: { before: beforeKo, after: afterKo }, en: { before: beforeEn, after: afterEn } };

type Pin = { n: number; x: number; y: number };

function Shot({ src, alt, pins }: { src: string; alt: string; pins: Pin[] }) {
  return (
    <div className="shot">
      <img src={src} alt={alt} decoding="async" loading="lazy" />
      {pins.map((p) => (
        <span key={p.n} className="pin" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">
          {p.n}
        </span>
      ))}
    </div>
  );
}

function Plate({ tag, side, className, children }: { tag: string; side?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`plate${className ? ` ${className}` : ""}`}>
      <span className="tag" aria-hidden="true">
        {tag}
      </span>
      {side && (
        <span className="tag side" aria-hidden="true">
          {side}
        </span>
      )}
      {children}
    </div>
  );
}

export function OmdHome() {
  const scheme = useTheme().scheme;
  const lang = usePrefs((s) => s.lang);
  const setLang = usePrefs((s) => s.setLang);
  const L = useL();
  const other = lang === "ko" ? "en" : "ko";
  const s = shots[lang];
  const fig = (n: number) => L(`그림 ${n}`, `Fig. ${n}`);

  useEffect(() => {
    const hash = useRoute.getState().hash;
    if (hash.length > 1 && !history.state?.y) requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView());
  }, []);

  return (
    <Root data-scheme={scheme} data-lang={lang}>
      <PageStyle $scheme={scheme} $lang={lang} />
      <Link className="skip" href="#main">
        {L("본문 바로가기", "Skip to content")}
      </Link>

      <header className="bar wrap">
        <Link className="brand" href="/oh-my-design" aria-label="Oh My Design">
          <Mark className="brand-mark" />
          Oh My Design
        </Link>
        <nav aria-label={L("사이트", "Site")}>
          <Link className="nav-hide" href="/oh-my-design#install">
            {L("설치", "Install")}
          </Link>
          <a href={GITHUB}>GitHub</a>
          <button type="button" lang={other} onClick={() => setLang(other)}>
            {lang === "ko" ? "EN" : "한국어"}
          </button>
        </nav>
      </header>

      <main id="main">
        <section className="hero wrap" aria-labelledby="hero-title">
          <div className="hero-text">
            <motion.h1 id="hero-title" {...enter(0)}>
              {L<ReactNode>(
                <>
                  사람처럼 <br className="m" />
                  디자인하는 AI
                </>,
                <>
                  AI that designs <br className="m" />
                  like a human
                </>,
              )}
            </motion.h1>
            <motion.p className="lede" {...enter(1)}>
              {L(
                "만들기 전에 레퍼런스부터 찾아요. 한 장씩 보면서 쓸 것만 남기고, 나머지는 버려요.",
                "Before it draws anything, it goes looking for references. It looks at them one at a time, keeps what’s useful and drops the rest.",
              )}
            </motion.p>
            <motion.p className="go" {...enter(2)}>
              <Link className="go-link" href="/oh-my-design#install">
                {L("설치하기", "Install")}
              </Link>
              <span className="small">{L("무료 오픈소스 · Claude Code, Codex, Pi", "Free and open source · Claude Code, Codex, Pi")}</span>
            </motion.p>
          </div>
          <motion.figure className="hero-fig" {...enter(2)}>
            <Exploded />
            <Exploded compact />
            <figcaption className="fig-foot">
              <span>{fig(1)}</span>
              <span>{L("[ 이 페이지를 펼친 그림 ]", "[ this page, taken apart ]")}</span>
            </figcaption>
            <ExplodedLegend />
          </motion.figure>
        </section>

        <section className="refs wrap" aria-labelledby="refs-title">
          <motion.div className="head-row" {...rise}>
            <h2 id="refs-title">{L("레퍼런스부터 찾아요.", "It looks for references first.")}</h2>
          </motion.div>
          <motion.div {...rise}>
            <Plate tag={fig(2)} side={L("[ 이 페이지를 만들며 본 것, 다시 그림 ]", "[ seen while making this page, redrawn ]")}>
              <Studies />
            </Plate>
          </motion.div>
        </section>

        <section className="type wrap" aria-labelledby="type-title">
          <motion.ul className="faces" {...rise}>
            <li className="face-head">
              <h2 id="type-title">{L("글꼴은 써 보고 골라요.", "It picks a typeface by trying them.")}</h2>
            </li>
            {faces.map((f) => (
              <li key={f.id} className="face" data-kept={!!f.kept}>
                <span className="specimen" style={{ fontFamily: f.family }} lang={lang}>
                  {L("사람처럼", "human")}
                </span>
                <span className="face-name">
                  {f.kept && <span className="dot" aria-hidden="true" />}
                  {f.name}
                </span>
                <span className="face-note">{L(f.note[0], f.note[1])}</span>
              </li>
            ))}
          </motion.ul>
        </section>

        <section className="ba wrap" aria-labelledby="ba-title">
          <motion.div className="head-row" {...rise}>
            <h2 id="ba-title">{L("Ondra 페이지를 맡겨 봤어요.", "We gave it Ondra’s page.")}</h2>
            <div>
              <p className="ask">
                <code>/oh-my-design:ultradesign</code>{" "}
                {L<ReactNode>(
                  <>
                    이 레포 <span className="nw">site/ 폴더의</span> Ondra 소개 사이트 리디자인
                  </>,
                  <>
                    redesign the Ondra intro site in this repo’s <span className="nw">site/ folder</span>
                  </>,
                )}
              </p>
            </div>
          </motion.div>
          <motion.div {...rise}>
            <Plate tag={fig(3)} side={L("[ 맡기기 전, 첫 결과 ]", "[ before, first try ]")} className="ba-plate">
              <figure className="ba-before">
                <Shot src={s.before} alt={L("맡기기 전 Ondra 소개 페이지 첫 화면", "Ondra’s page before, first screen")} pins={[{ n: 1, x: 70, y: 56 }]} />
                <figcaption>{L("맡기기 전", "Before")}</figcaption>
              </figure>
              <figure className="ba-after">
                <Shot
                  src={s.after}
                  alt={L("Oh My Design이 다시 만든 Ondra 소개 페이지 첫 화면", "Ondra’s page as Oh My Design rebuilt it, first screen")}
                  pins={[
                    { n: 2, x: 30, y: 74 },
                    { n: 3, x: 71, y: 64 },
                  ]}
                />
                <figcaption>{L("첫 결과", "First try")}</figcaption>
              </figure>
              <ol className="pins">
                <li>
                  <span className="n">1</span>
                  {L("앱 화면이 작은 영상 칸 안에 들어 있었어요.", "The app sat inside a small video box.")}
                </li>
                <li>
                  <span className="n">2</span>
                  {L("앱 화면을 첫 화면에 크게 펼쳤어요.", "Now the app itself fills the first screen.")}
                </li>
                <li>
                  <span className="n">3</span>
                  {L("대답이 필요한 일이 먼저 눈에 들어와요.", "The task that needs an answer is the first thing you see.")}
                </li>
              </ol>
            </Plate>
          </motion.div>
        </section>

        <section className="eye" aria-labelledby="eye-title">
          <div className="wrap eye-in">
            <motion.div className="eye-side" {...rise}>
              <h2 id="eye-title">{L("다 만들면 처음 보는 AI가 봐요.", "Then a fresh AI looks at it.")}</h2>
              <svg className="eye-frames" viewBox="0 0 300 128" aria-hidden="true">
                <rect x={1} y={10} width={150} height={98} fill="none" stroke="currentColor" />
                <rect x={1} y={10} width={150} height={12} fill="currentColor" opacity={0.25} />
                <rect x={166} y={10} width={52} height={98} rx={6} fill="none" stroke="currentColor" />
                <rect x={234} y={10} width={64} height={98} fill="none" stroke="currentColor" strokeDasharray="3 4" />
                <text x={1} y={126} fontSize={11} fill="currentColor" style={{ fontFamily: "var(--mono)" }}>
                  {L("데스크톱", "desktop")}
                </text>
                <text x={166} y={126} fontSize={11} fill="currentColor" style={{ fontFamily: "var(--mono)" }}>
                  {L("폰", "phone")}
                </text>
                <text x={234} y={126} fontSize={11} fill="currentColor" style={{ fontFamily: "var(--mono)" }}>
                  {L("참고작", "reference")}
                </text>
              </svg>
            </motion.div>
            <motion.figure className="quote" {...rise}>
              <blockquote>
                {L(
                  "“섹션마다 모양이 똑같아요. 굵은 제목, 아이콘 줄, 작은 목업이 계속 반복돼서 크게 보이는 게 하나도 없어요.”",
                  "“Every section is the same module: a heavy headline, icon rows and a toy mockup, over and over. Nothing gets to be big.”",
                )}
              </blockquote>
              <figcaption>{L("스크린샷만 보고 Ondra 첫 판에서 짚은 한 곳이에요.", "Seeing only screenshots, this is the one spot it flagged on Ondra’s first try.")}</figcaption>
            </motion.figure>
          </div>
        </section>

        <section className="install wrap" id="install" aria-labelledby="install-title">
          <motion.div className="install-head" {...rise}>
            <h2 id="install-title">{L("한 줄로 맡기면 돼요.", "Ask in one line.")}</h2>
            <p className="label">{L("한 판마다 멈추고 보여 주면 이렇게 답해요", "After each try it stops and shows you. Reply")}</p>
            <ul className="replies">
              <li>
                <code>one more</code>
                <span className="leader" aria-hidden="true" />
                <span>{L("한 판 더 하고 다시 멈춰요.", "one more try, then it stops again.")}</span>
              </li>
              <li>
                <code>continue</code>
                <span className="leader" aria-hidden="true" />
                <span>{L("짚을 게 없을 때까지 가요. 많아야 세 판이에요.", "keeps going until nothing is flagged, three tries at most.")}</span>
              </li>
            </ul>
          </motion.div>
          <motion.div className="install-body" {...rise}>
            <InstallTabs />
            <HostCommands />
          </motion.div>
        </section>
      </main>

      <SiteFooter
        lang={lang}
        width={1360}
        brand={
          <Link className="foot-brand" href="/oh-my-design" aria-label="Oh My Design">
            <Wordmark />
          </Link>
        }
        line={L("사람처럼 디자인하는 AI", "AI that designs like a human")}
        nav={
          <>
            <a href={GITHUB}>{L("소스 코드", "Source code")}</a>
            <a href={NPM}>npm</a>
            <button type="button" lang={other} onClick={() => setLang(other)}>
              {lang === "ko" ? "English" : "한국어"}
            </button>
          </>
        }
        aside={<Link href="/">{L("아홀로틀이 만들어요", "Made by Axolotl")}</Link>}
      />
    </Root>
  );
}

const PageStyle = createGlobalStyle<{ $scheme: "light" | "dark"; $lang: "ko" | "en" }>`
  @font-face { font-family: "Galmuri11"; src: url("/projects/oh-my-design/fonts/galmuri11-400.woff2") format("woff2"); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: "Galmuri11"; src: url("/projects/oh-my-design/fonts/galmuri11-700.woff2") format("woff2"); font-weight: 700; font-style: normal; font-display: swap; }
  ${specimenFaces}
  html, body { overflow-x: clip; }
  html body {
    background: ${(p) => omd[p.$scheme].page};
    color: ${(p) => omd[p.$scheme].ink};
    font: 16px/1.6 ${fonts.text};
    text-rendering: optimizeLegibility;
    word-break: ${(p) => (p.$lang === "ko" ? "keep-all" : "normal")};
    overflow-wrap: break-word;
  }
`;
