import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { createGlobalStyle, useTheme } from "styled-components";

import { fonts, Link, motionPresets, SiteFooter, usePrefs, useRoute } from "@axolotl/kit";

import afterEnPhone from "./assets/after-en-phone.webp";
import afterEn from "./assets/after-en.webp";
import afterKoPhone from "./assets/after-ko-phone.webp";
import afterKo from "./assets/after-ko.webp";
import beforeEnPhone from "./assets/before-en-phone.webp";
import beforeEn from "./assets/before-en.webp";
import beforeKoPhone from "./assets/before-ko-phone.webp";
import beforeKo from "./assets/before-ko.webp";
import { HostCommands, InstallTabs } from "./commands";
import { omd } from "./design";
import { Root } from "./style";
import { GITHUB, Mark, NPM, useL, Wordmark } from "./ui";

const { enter, rise } = motionPresets;

const shots = {
  ko: { before: [beforeKo, beforeKoPhone], after: [afterKo, afterKoPhone] },
  en: { before: [beforeEn, beforeEnPhone], after: [afterEn, afterEnPhone] },
};

function Capture({ src, on, alt }: { src: string[]; on: boolean; alt: string }) {
  return (
    <picture data-on={on} aria-hidden={!on}>
      <source media="(max-width: 640px)" srcSet={src[1]} />
      <img src={src[0]} alt={alt} decoding="async" />
    </picture>
  );
}

export function OmdHome() {
  const scheme = useTheme().scheme;
  const lang = usePrefs((s) => s.lang);
  const setLang = usePrefs((s) => s.setLang);
  const L = useL();
  const other = lang === "ko" ? "en" : "ko";
  const s = shots[lang];
  const [view, setView] = useState<"after" | "before">("after");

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
          <div className="cols hero-type">
            <motion.h1 id="hero-title" {...enter(0)}>
              {L<ReactNode>(
                <>
                  사람처럼
                  <br />
                  디자인하는 AI
                </>,
                <>
                  AI that designs
                  <br />
                  like a human
                </>,
              )}
            </motion.h1>
            <motion.div className="hero-side" {...enter(1)}>
              <p className="lede">
                {L<ReactNode>(
                  <>
                    만들기 전에 레퍼런스부터 찾아요.
                    <br />한 장씩 보면서 쓸 것만 남기고, 나머지는 버려요.
                  </>,
                  "Before it draws anything, it goes looking for references. It looks at them one at a time, keeps what’s useful and drops the rest.",
                )}
              </p>
              <p className="go">
                <Link href="/oh-my-design#install">{L("설치하기", "Install")}</Link>
                <span className="small">{L("무료 오픈소스 · Claude Code, Codex, Pi", "Free and open source · Claude Code, Codex, Pi")}</span>
              </p>
            </motion.div>
          </div>

          <motion.figure className="cols work" {...enter(2)}>
            <div className="work-side">
              <figcaption className="small">{L("Ondra 소개 페이지를 한 줄로 맡겨서 나온 첫 화면이에요.", "Ondra’s page, given to it in one line. This is the first try.")}</figcaption>
              <div className="flip" role="group" aria-label={L("전후 비교", "Before and after")}>
                <button type="button" aria-pressed={view === "before"} onClick={() => setView("before")}>
                  {L("맡기기 전", "Before")}
                </button>
                <button type="button" aria-pressed={view === "after"} onClick={() => setView("after")}>
                  {L("첫 결과", "First try")}
                </button>
              </div>
            </div>
            <div className="frame">
              <Capture src={s.after} on={view === "after"} alt={L("Oh My Design이 다시 만든 Ondra 소개 페이지 첫 화면", "Ondra’s page as Oh My Design rebuilt it, first screen")} />
              <Capture src={s.before} on={view === "before"} alt={L("맡기기 전 Ondra 소개 페이지 첫 화면", "Ondra’s page before, first screen")} />
            </div>
          </motion.figure>
        </section>

        <section className="cols section wrap" aria-labelledby="how-title">
          <motion.div className="section-head" {...rise}>
            <h2 id="how-title">{L("한 줄로 맡기면 이렇게 해요.", "What it does with one line")}</h2>
            <p>{L("Ondra 페이지를 맡겼을 때 실제로 한 일이에요.", "This is what it actually did with Ondra’s page.")}</p>
          </motion.div>
          <motion.ol className="steps" {...rise}>
            <li>
              <div>
                <p>
                  <strong>{L("한 줄로 맡겨요.", "You ask in one line.")}</strong>{" "}
                  {L("쓰는 AI에서 명령 뒤에 하고 싶은 걸 적으면 돼요. Ondra 때는 이렇게 적었어요.", "In your agent, type the command and what you want after it. For Ondra it was this:")}
                </p>
                <p className="spec">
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
            </li>
            <li>
              <div>
                <p>
                  <strong>{L("레퍼런스부터 찾아요.", "It looks for references first.")}</strong>{" "}
                  {L(
                    "같은 종류의 일을 잘 정리해 둔 사이트를 한 장씩 보고, 쓸\u00a0것만\u00a0남겨요. Ondra 때는 conductor.build를 골랐어요. 배치만 빌려 오고, 그림이나 문구는 안 가져왔어요.",
                    "It goes through sites that handle the same kind of work well, one at a time, and keeps only what’s useful. For Ondra it picked conductor.build. It borrowed the arrangement and left the pictures and words behind.",
                  )}
                </p>
              </div>
            </li>
            <li>
              <div>
                <p>
                  <strong>{L("다 만들면 처음 보는 AI가 봐요.", "A fresh AI looks at the result.")}</strong>{" "}
                  {L(
                    "스크린샷만 보고, 아직 AI 티가 나는 곳을 하나 짚어요. Ondra 첫\u00a0판에서는 이렇게 말했어요.",
                    "It sees only the screenshots and points at the one spot that still looks machine-made. On Ondra’s first try it said:",
                  )}
                </p>
                <blockquote className="spec">
                  {L(
                    "“섹션마다 모양이 똑같아요. 굵은 제목, 아이콘 줄, 작은\u00a0목업이 계속 반복돼서 크게 보이는 게 하나도 없어요.”",
                    "“Every section is the same module: a heavy headline, icon rows and a toy mockup, over and over. Nothing gets to be big.”",
                  )}
                </blockquote>
              </div>
            </li>
            <li>
              <div>
                <p>
                  <strong>{L("한 판마다 멈추고 보여 줘요.", "It stops after every try.")}</strong>{" "}
                  {L(
                    "“one more”라고 하면 한 판 더 하고, “continue”라고 하면 짚을 게 없을 때까지 가요. 많아야 세 판이에요.",
                    "Reply “one more” for one more try, or “continue” to keep going until nothing is flagged, three tries at most.",
                  )}
                </p>
              </div>
            </li>
          </motion.ol>
        </section>

        <section className="cols section install wrap" id="install" aria-labelledby="install-title">
          <motion.div className="section-head" {...rise}>
            <h2 id="install-title">{L("개발하실 때 이거 한번 써 보십쇼.", "Next time you build a screen, give this a go.")}</h2>
            <p className="said">{L("AI가 만든 화면은 다 똑같다는 글에 제가 남긴 답이에요.", "My reply to a post saying every AI-made screen looks the same.")}</p>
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
  @font-face { font-family: "Gowun Batang"; src: url("/projects/oh-my-design/fonts/gowun-batang-400.woff2") format("woff2"); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: "Gowun Batang"; src: url("/projects/oh-my-design/fonts/gowun-batang-700.woff2") format("woff2"); font-weight: 700; font-style: normal; font-display: swap; }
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
