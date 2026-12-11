import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { createGlobalStyle, useTheme } from "styled-components";

import { fonts, Link, motionPresets, SiteFooter, usePrefs, useRoute } from "@axolotl/kit";

import afterEn from "./assets/after-en.webp";
import afterKo from "./assets/after-ko.webp";
import beforeEn from "./assets/before-en.webp";
import beforeKo from "./assets/before-ko.webp";
import serifRegular from "./assets/fonts/omd-myeongjo-regular.woff2";
import { CommandPill, InstallLine, InstallTabs } from "./commands";
import { omd } from "./design";
import { Root } from "./style";
import { GITHUB, Mark, NPM, useL, Wordmark } from "./ui";

const { enter, rise } = motionPresets;

const shots = {
  ko: { before: beforeKo, after: afterKo },
  en: { before: beforeEn, after: afterEn },
};

function Shot({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <picture className={`shot ${className ?? ""}`}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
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

      <header className="bar">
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
        <section className="hero">
          <motion.h1 {...enter(0)}>
            {L<ReactNode>(
              <>
                사람처럼 디자인하는 <span className="ai">AI</span>
              </>,
              <>
                <span className="ai">AI</span> that designs like a human
              </>,
            )}
          </motion.h1>
          <motion.p className="lede" {...enter(1)}>
            {L(
              "만들기 전에 레퍼런스부터 찾아요. 한 장씩 보면서 쓸 것만 남기고, 나머지는 버려요.",
              "Before it draws anything, it goes looking for references. It looks at them one at a time, keeps what’s useful and drops the rest.",
            )}
          </motion.p>
          <motion.div className="cta" {...enter(2)}>
            <InstallLine />
            <p className="meta">{L("Claude Code, Codex, Pi에서 돼요. 무료 오픈소스예요.", "Works in Claude Code, Codex and Pi. Free and open source.")}</p>
          </motion.div>
        </section>

        <section className="proof" aria-labelledby="proof-title">
          <motion.div className="proof-head" {...rise}>
            <h2 id="proof-title">{L("Ondra 소개 페이지를 한 줄로 맡겨 봤어요.", "I gave it Ondra’s page in one line.")}</h2>
            <p className="ask">
              <code>
                /oh-my-design:ultradesign{" "}
                <span className="req">{L("이 레포 site/ 폴더의 Ondra 소개 사이트 리디자인", "redesign the Ondra intro site in this repo's site/ folder")}</span>
              </code>
            </p>
            <p className="sub">
              {L(
                "먼저 지금 페이지를 찍었어요. 그다음 같은 종류의 일을 잘 정리해 둔 사이트를 찾았어요. 이번엔 conductor.build였어요. 배치만 빌려 오고, 그림이나 문구는 안 가져왔어요.",
                "First it shot the page as it was. Then it went looking for a site that organises the same kind of work well, and kept conductor.build. It borrowed the arrangement, never the pictures or the words.",
              )}
            </p>
          </motion.div>
          <motion.div className="pair" {...rise}>
            <figure>
              <Shot src={s.before} alt={L("맡기기 전 Ondra 소개 페이지 첫 화면", "Ondra’s page before, first screen")} />
              <figcaption>{L("맡기기 전", "Before")}</figcaption>
            </figure>
            <figure>
              <Shot src={s.after} alt={L("Oh My Design이 다시 만든 Ondra 소개 페이지 첫 화면", "Ondra’s page as Oh My Design rebuilt it, first screen")} />
              <figcaption className="now">{L("첫 번째 결과", "First try")}</figcaption>
            </figure>
          </motion.div>
        </section>

        <section className="stop" aria-labelledby="stop-title">
          <motion.div className="stop-copy" {...rise}>
            <h2 id="stop-title">{L("한 판 끝나면 멈추고 보여 줘요.", "After each try, it stops and shows you.")}</h2>
            <p className="sub">
              {L(
                "만든 걸 처음 보는 다른 AI가 스크린샷만 보고, 아직 AI 티가 나는 곳을 하나 짚어요. 다음 판은 고쳐 쓰지 않고 처음부터 다시 짜요. 계속할지만 말해 주면 돼요.",
                "A second AI that has never seen the work looks only at the screenshots and points at the one spot that still looks machine-made. The next try starts over instead of patching. You just say whether to keep going.",
              )}
            </p>
          </motion.div>
          <motion.div className="note" {...rise}>
            <p className="note-head">{L("Ondra 첫 판에서 짚은 곳", "What it flagged on Ondra’s first try")}</p>
            <blockquote>
              {L(
                "섹션마다 모양이 똑같아요. 굵은 제목, 아이콘 줄, 작은 목업이 계속 반복돼서 크게 보이는 게 하나도 없어요.",
                "Every section is the same module: a heavy headline, icon rows and a toy mockup, over and over. Nothing gets to be big.",
              )}
            </blockquote>
            <p className="next">{L("그래서 다음 판은 섹션마다 문장 하나, 큰 화면 하나로 가요.", "So the next try gets one sentence and one large thing per section.")}</p>
            <ul className="replies">
              <li>
                <code>one more</code>
                <span>{L("한 판 더 만들고 다시 멈춰요.", "One more try, then it stops again.")}</span>
              </li>
              <li>
                <code>continue</code>
                <span>{L("짚을 게 없을 때까지 가요. 많아야 세 판까지요.", "Keeps going until nothing is flagged, three tries at most.")}</span>
              </li>
            </ul>
          </motion.div>
        </section>

        <section className="install" id="install" aria-labelledby="install-title">
          <motion.div className="install-copy" {...rise}>
            <p className="said">{L("AI가 만든 화면은 다 똑같다는 글에 남긴 답", "My reply when someone said every AI-made screen looks the same")}</p>
            <h2 id="install-title">{L("개발하실 때 이거 한번 써 보십쇼.", "Next time you build a screen, give this a go.")}</h2>
            <p className="sub">
              {L(
                <>
                  깔고 나서 아래에서 쓰는 AI를 고르고, 명령 뒤에 하고 싶은 걸 한 줄 적으면 돼요. 이름이 같은 다른 패키지가 있으니 꼭 <code>@3xhaust/</code>가 붙은 걸로 깔아 주세요.
                </>,
                <>
                  Install it, pick your agent, and write what you want after the command. Install the package under <code>@3xhaust/</code>; the plain one on npm is someone else’s.
                </>,
              )}
            </p>
          </motion.div>
          <motion.div className="install-body" {...rise}>
            <InstallTabs />
            <CommandPill />
          </motion.div>
        </section>
      </main>

      <SiteFooter
        lang={lang}
        width={1240}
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
  @font-face { font-family: "OMD Myeongjo"; src: url(${serifRegular}) format("woff2"); font-weight: 400; font-display: swap; }
  html, body { overflow-x: clip; }
  html body {
    background: ${(p) => omd[p.$scheme].page};
    color: ${(p) => omd[p.$scheme].ink};
    font: 16px/1.6 ${fonts.text};
    text-rendering: optimizeLegibility;
    word-break: ${(p) => (p.$lang === "ko" ? "keep-all" : "normal")};
    overflow-wrap: ${(p) => (p.$lang === "ko" ? "anywhere" : "normal")};
  }
`;
