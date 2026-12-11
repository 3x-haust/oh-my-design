import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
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
import { CommandPill, InstallLine, InstallTabs } from "./commands";
import { omd } from "./design";
import { Root } from "./style";
import { GITHUB, Mark, NPM, useL, Wordmark } from "./ui";

const { enter, rise } = motionPresets;

const shots = {
  ko: { before: beforeKo, after: afterKo, beforePhone: beforeKoPhone, afterPhone: afterKoPhone },
  en: { before: beforeEn, after: afterEn, beforePhone: beforeEnPhone, afterPhone: afterEnPhone },
};

function Shot({ desk, phone, alt, className }: { desk: string; phone: string; alt: string; className?: string }) {
  return (
    <picture className={`shot ${className ?? ""}`}>
      <source media="(max-width: 640px)" srcSet={phone} />
      <img src={desk} alt={alt} loading="lazy" decoding="async" />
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

  const thumb = <img className="thumb" src={s.after} alt="" aria-hidden="true" />;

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
                <span className="line">사람처럼 {thumb}</span>
                <span className="line">디자인하는 AI</span>
              </>,
              <>
                <span className="line">AI that designs</span>
                <span className="line">like a person {thumb}</span>
              </>,
            )}
          </motion.h1>
          <motion.p className="lede" {...enter(1)}>
            {L(
              "디자이너처럼 레퍼런스부터 찾아요. 한 장에 한 가지씩 보고, 쓸 것만 남기고 나머지는 버려요.",
              "Like a designer, it starts with references. It looks at one thing per image, keeps what fits and throws out the rest.",
            )}
          </motion.p>
          <motion.div className="cta" {...enter(2)}>
            <InstallLine />
            <p className="meta">{L("Claude Code, Codex, Pi에서 써요. 무료 오픈소스예요.", "Works in Claude Code, Codex and Pi. Free and open source.")}</p>
          </motion.div>
        </section>

        <section className="proof" aria-labelledby="proof-title">
          <motion.div className="proof-head" {...rise}>
            <h2 id="proof-title">{L("Ondra 소개 페이지를 한 줄로 맡겨 봤어요.", "We handed it Ondra's page in one line.")}</h2>
            <p className="ask">
              <code>
                /oh-my-design:ultradesign{" "}
                {L("이 레포 site/ 폴더의 Ondra 소개 사이트 리디자인", "redesign the Ondra intro site in this repo's site/ folder")}
              </code>
            </p>
            <p className="sub">
              {L(
                "지금 페이지부터 찍고, 레퍼런스를 골라 실제 코드로 다시 짰어요. 레퍼런스에서는 정리하는 방식만 보고, 그림이나 문구는 가져오지 않아요.",
                "It shot the page as it was, picked references and rebuilt it in the real code. From a reference it takes how things are arranged, never its pictures or words.",
              )}
            </p>
          </motion.div>
          <motion.div className="pair" {...rise}>
            <figure>
              <Shot desk={s.before} phone={s.beforePhone} alt={L("맡기기 전 Ondra 소개 페이지 첫 화면", "Ondra's page before, first screen")} />
              <figcaption>{L("맡기기 전", "Before")}</figcaption>
            </figure>
            <figure>
              <Shot desk={s.after} phone={s.afterPhone} alt={L("Oh My Design이 다시 만든 Ondra 소개 페이지 첫 화면", "Ondra's page as Oh My Design rebuilt it, first screen")} />
              <figcaption className="now">{L("첫 번째 결과", "First try")}</figcaption>
            </figure>
          </motion.div>
        </section>

        <section className="stop" aria-labelledby="stop-title">
          <motion.div className="stop-copy" {...rise}>
            <h2 id="stop-title">{L("한 판 끝날 때마다 멈추고 보여 줘요.", "It stops after every try and shows you.")}</h2>
            <p className="sub">
              {L(
                "스크린샷만 본 리뷰어가 아직 AI 티가 나는 곳을 하나 짚어 줘요. 다음 판은 고쳐 쓰지 않고 새로 짜요. 더 갈지만 정하면 돼요.",
                "A reviewer who sees only the screenshots points at the one spot that still looks machine-made. The next try is rebuilt, not patched. You only decide whether to go on.",
              )}
            </p>
          </motion.div>
          <motion.div className="note" {...rise}>
            <p className="note-head">{L("Ondra 첫 번째 결과에서 짚은 곳", "What it flagged on Ondra's first try")}</p>
            <blockquote>
              {L(
                "섹션마다 모양이 똑같아요. 굵은 제목, 아이콘 줄, 작은 목업이 계속 반복돼서 크게 보이는 게 하나도 없어요.",
                "Every section is the same module: a heavy headline, icon rows and a toy mockup, over and over. Nothing gets to be big.",
              )}
            </blockquote>
            <p className="next">{L("다음 판에는 섹션마다 문장 하나, 큰 화면 하나만 둬요.", "Next try: one sentence and one large thing per section.")}</p>
            <ul className="replies">
              <li>
                <code>one more</code>
                <span>{L("한 번 더 만들고 다시 멈춰요.", "Makes one more try and stops again.")}</span>
              </li>
              <li>
                <code>continue</code>
                <span>{L("짚을 게 없거나 세 번째 판까지 가면 멈춰요.", "Goes on until nothing is flagged or the third try is done.")}</span>
              </li>
            </ul>
          </motion.div>
        </section>

        <section className="install" id="install" aria-labelledby="install-title">
          <motion.div className="install-copy" {...rise}>
            <h2 id="install-title">{L("깔고 나면 한 줄로 맡기면 돼요.", "Install it, then ask in one line.")}</h2>
            <p className="sub">
              {L(
                <>
                  쓰는 도구를 고르고, 이 명령 뒤에 하고 싶은 걸 적어요. 패키지는 <code>@3xhaust/</code>가 붙은 걸로 깔아야 해요.
                </>,
                <>
                  Pick your agent and type what you want after this command. Install the package under <code>@3xhaust/</code>; the plain one on npm is someone else's.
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
        line={L("사람처럼 디자인하는 AI예요.", "AI that designs like a person.")}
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
