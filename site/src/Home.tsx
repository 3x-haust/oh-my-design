import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import styled, { createGlobalStyle, useTheme } from "styled-components";

import { fonts, Link, motionPresets, SiteFooter, usePrefs, useRoute } from "@axolotl/kit";

import { CommandBox, InstallTabs } from "./commands";
import { omd } from "./design";
import { GITHUB, Mark, Marked, NPM, PenNote, useL, Wordmark } from "./pen";
import { Root } from "./style";
import { Beside, RefBoard } from "./board";
import { CycleSheet, StopReport } from "./sheets";

const { enter, rise, item } = motionPresets;

function useToday(lang: "ko" | "en") {
  return new Intl.DateTimeFormat(lang === "ko" ? "ko-KR" : "en-US", { year: "numeric", month: "long", day: "numeric", weekday: "long" }).format(new Date());
}

export function OmdHome() {
  const scheme = useTheme().scheme;
  const lang = usePrefs((s) => s.lang);
  const setLang = usePrefs((s) => s.setLang);
  const L = useL();
  const other = lang === "ko" ? "en" : "ko";
  const [pen, setPen] = useState(true);
  const today = useToday(lang);

  useEffect(() => {
    const hash = useRoute.getState().hash;
    if (hash.length > 1 && !history.state?.y) requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView());
  }, []);

  return (
    <Root data-scheme={scheme} data-lang={lang} data-pen={pen ? "on" : "off"}>
      <PageStyle $scheme={scheme} $lang={lang} />
      <Link className="skip" href="#main">
        {L("본문 바로가기", "Skip to content")}
      </Link>

      <header className="paper mast">
        <div className="mast-top">
          <span className="mast-date">{today}</span>
          <span className="mast-mid">{L("Claude Code · Codex · Pi에서 써요", "For Claude Code, Codex and Pi")}</span>
          <span className="mast-tools">
            <button type="button" className="pen-toggle" aria-pressed={pen} onClick={() => setPen((v) => !v)}>
              <i aria-hidden="true" />
              {L("고친 자국", "Edit marks")}
            </button>
            <button type="button" className="lang" lang={other} onClick={() => setLang(other)}>
              {lang === "ko" ? "EN" : "한국어"}
            </button>
          </span>
        </div>
        <Link className="nameplate" href="/oh-my-design" aria-label="Oh My Design">
          <Mark className="nameplate-mark" />
          Oh My Design
        </Link>
        <div className="mast-rule" />
        <nav className="mast-nav" aria-label={L("사이트", "Site")}>
          <Link href="/oh-my-design#refs">{L("레퍼런스", "References")}</Link>
          <Link className="nav-hide" href="/oh-my-design#beside">{L("옆에 두기", "Side by side")}</Link>
          <Link href="/oh-my-design#how">{L("만드는 순서", "How it works")}</Link>
          <Link className="nav-hide" href="/oh-my-design#stop">{L("멈추면", "When it stops")}</Link>
          <Link href="/oh-my-design#install">{L("설치", "Install")}</Link>
          <a href={GITHUB}>GitHub</a>
        </nav>
      </header>

      <main id="main">
        <section className="paper front">
          <div className="lead">
            <motion.h1 {...enter(0)}>
              {L<ReactNode>(
                <>
                  사람처럼
                  <br />
                  디자인하는 AI
                </>,
                "AI that designs like a person.",
              )}
            </motion.h1>
            <PenNote className="stet" delay={0.6}>
              {L("그대로 둬요", "stet")}
            </PenNote>
            <motion.p className="deck" {...enter(1)}>
              <span className="x">
                <Marked shape="strike" delay={0.9}>
                  {L("혁신적인 AI 디자인을 경험해 보세요.", "Experience AI-powered design.")}
                </Marked>
                <PenNote className="deck-note" delay={1.3}>
                  {L("광고 문구는 빼요", "cut the ad copy")}
                </PenNote>
              </span>
              <span className="deck-real">
                {L("디자이너처럼 레퍼런스부터 찾아요. 한 장에 한 가지씩 보고, 쓸 것만 남기고 나머지는 버려요.", "Like a designer, it starts with references. One job per image: it keeps the few that fit and throws out the rest.")}
              </span>
            </motion.p>
          </div>

          <motion.aside className="rail" {...enter(3)}>
            <p className="rail-head">{L("치는 건 이 줄 하나예요.", "This line is all you type.")}</p>
            <CommandBox id="hero" />
            <div className="actions">
              <Link className="btn" href="/oh-my-design#install">
                {L("설치하기", "Install")}
                <span className="x">
                  {" "}
                  <Marked shape="cross" delay={1.6}>
                    →
                  </Marked>
                </span>
              </Link>
              <a className="textlink" href={GITHUB}>
                {L("GitHub에서 보기", "View on GitHub")}
              </a>
            </div>
          </motion.aside>
        </section>

        <section className="paper proof" aria-label={L("레퍼런스 보드", "Reference board")}>
          <RefBoard />
        </section>

        <section className="paper sec" id="refs">
          <motion.h2 {...rise}>{L("한 장에는 한 가지만 봐요.", "One image, one job.")}</motion.h2>
          <motion.p className="sub wide" {...rise}>
            {L(
              "README, 로고, 쓰는 말, 실제 데이터를 먼저 읽고 레퍼런스를 찾아요. 글꼴 짝, 그리드, 물건 다루는 법, 데이터 보여 주는 법처럼 이미지마다 할 일을 하나씩 붙여서 남겨요.",
              "It reads the README, logo, wording and real data first, then looks for references. Each image it keeps gets one job: a type pairing, a grid, an object treatment, a way of showing data.",
            )}
          </motion.p>
          <ul className="ref-cols">
            {refCols.map((c, i) => (
              <motion.li key={c.en[0]} {...item(i)}>
                <h3>{L(c.ko[0], c.en[0])}</h3>
                <p>{L(c.ko[1], c.en[1])}</p>
              </motion.li>
            ))}
          </ul>
        </section>

        <section className="paper sec" id="beside">
          <motion.h2 {...rise}>{L("고른 완성작 하나는 끝까지 옆에 둬요.", "One finished work stays beside it to the end.")}</motion.h2>
          <motion.p className="sub wide" {...rise}>
            {L(
              "첫 번째 시도에서 실제로 완성된 작품 하나를 골라 찍어 둬요. 있는 서비스를 고칠 때는 같은 일을 잘 정리한 제품을 고르고, 생김새는 가져오지 않아요.",
              "On the first try it picks one real finished work and captures it. For a redesign it picks a product that organises the same work well, and leaves its look behind.",
            )}
          </motion.p>
          <Beside />
        </section>

        <section className="paper sec" id="how">
          <motion.h2 {...rise}>{L("그다음은 디자이너가 하는 순서 그대로예요.", "Then it works the way a designer does.")}</motion.h2>
          <ol className="steps">
            {steps.map((s, i) => (
              <motion.li key={s.ko[0]} {...item(i)}>
                <h3>{L(s.ko[0], s.en[0])}</h3>
                <p>{L(s.ko[1], s.en[1])}</p>
              </motion.li>
            ))}
          </ol>
        </section>

        <section className="paper sec" id="stop">
          <motion.h2 {...rise}>{L("그리고 멈춰서 보여 줘요.", "Then it stops and shows you.")}</motion.h2>
          <div className="stop-grid">
            <motion.div {...rise}>
              <StopReport />
            </motion.div>
            <motion.div className="replies" {...rise}>
              <p className="sub">{L("계속할지만 정하면 돼요. 같은 명령 뒤에 이렇게 답해요.", "All you decide is whether to keep going. Reply after the same command.")}</p>
              <ul>
                {replies.map((r) => (
                  <li key={r.cmd[0]}>
                    <code>{L(r.cmd[0], r.cmd[1])}</code>
                    <p>{L(r.ko, r.en)}</p>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        <section className="paper sec" id="fresh">
          <motion.h2 {...rise}>{L("다시 만들 땐 새 대화에서 시작해요.", "Every new try starts in a fresh chat.")}</motion.h2>
          <motion.p className="sub wide" {...rise}>
            {L(
              "앞에서 가져가는 건 짧은 메모, 남길 그림, 참고하던 사이트뿐이에요. 그래서 고쳐 쓰지 않고 정말 새로 만들어요.",
              "It carries over a short note, the images worth keeping and the reference site. Nothing else, so each try is a real redo, not a patch.",
            )}
          </motion.p>
          <div className="tries">
            {(
              [
                ["template", true, "첫 번째", "First try"],
                ["split", true, "두 번째", "Second try"],
                ["object", false, "세 번째", "Third try"],
              ] as const
            ).map(([layout, marked, ko, en], i) => (
              <motion.figure key={layout} {...item(i)}>
                <CycleSheet layout={layout} marked={marked} />
                <figcaption>{L(ko, en)}</figcaption>
              </motion.figure>
            ))}
          </div>
          <motion.p className="note" {...rise}>
            {L(
              <>
                Pi에서는 새 대화가 알아서 열려요. Claude Code나 Codex에서는 <code>/clear</code>를 치거나 새 채팅을 열고 같은 명령을 다시 쳐요.
              </>,
              <>
                On Pi the fresh chat opens by itself. In Claude Code or Codex, run <code>/clear</code> or open a new chat and type the same command.
              </>,
            )}
          </motion.p>
        </section>

        <section className="paper sec" id="cut">
          <motion.h2 {...rise}>{L("AI 국민 디자인에 꼭 있는 것부터 빼요.", "What every AI-default page has goes first.")}</motion.h2>
          <motion.p className="sub wide" {...rise}>
            {L("아래 여섯 개는 페이지에 꼭 필요할 때만 남겨요. 이 페이지에서도 보기로만 썼어요.", "These six stay only when the page really needs them. This page uses them only as examples.")}
          </motion.p>
          <ul className="tells">
            {tells.map((t, i) => (
              <motion.li key={t.key} {...item(i)}>
                <div className="specimen" aria-hidden="true">
                  {t.specimen}
                </div>
                <h3>{L(t.ko, t.en)}</h3>
              </motion.li>
            ))}
          </ul>
          <motion.p className="note" {...rise}>
            {L(
              <>
                <code>omd thin check</code>는 깨진 레이아웃, 화면 밖으로 나간 글자, 안 눌리는 버튼을 찾아요. 제목 위 라벨이나 링크 화살표처럼 잴 수 있는 건 이름까지 짚어 줘요.
              </>,
              <>
                <code>omd thin check</code> finds broken layouts, text running off the edge and buttons that do nothing. It also names the template habits it can measure, like a label above a heading or an arrow on a link.
              </>,
            )}
          </motion.p>
        </section>

        <section className="paper sec" id="install">
          <div className="install-grid">
            <motion.div {...rise}>
              <h2>{L("설치", "Install")}</h2>
              <p className="sub">{L("Claude Code, Codex, Pi에서 써요. MIT 라이선스예요.", "Works in Claude Code, Codex and Pi. MIT licensed.")}</p>
              <ul className="facts">
                <li>
                  {L(
                    <>
                      npm에 있는 스코프 없는 <code>oh-my-design</code>은 다른 사람 프로젝트예요.
                    </>,
                    <>
                      The unscoped <code>oh-my-design</code> package on npm is someone else's.
                    </>,
                  )}
                </li>
                <li>
                  {L(
                    <>
                      <code>oh-my-design uninstall</code>은 설치만 되돌려요. 프로젝트의 <code>.omd/</code> 기록은 그대로 둬요.
                    </>,
                    <>
                      <code>oh-my-design uninstall</code> removes the install and leaves your project's <code>.omd/</code> records alone.
                    </>,
                  )}
                </li>
                <li>
                  {L(
                    <>
                      브라우저는 Darwin arm64와 Linux x64에서 <code>browser-rs</code>를 먼저 쓰고, 안 되면 Playwright와 Chromium을 써요. Chromium이 없으면 <code>npx playwright install chromium</code>을 실행해요.
                    </>,
                    <>
                      On Darwin arm64 and Linux x64 it drives the browser with <code>browser-rs</code>, otherwise with Playwright and Chromium. If Chromium is missing, run <code>npx playwright install chromium</code>.
                    </>,
                  )}
                </li>
              </ul>
            </motion.div>
            <motion.div {...rise}>
              <InstallTabs />
            </motion.div>
          </div>
        </section>

        <motion.section className="paper end" {...rise}>
          <h2>{L("요청은 한 줄이면 돼요.", "One line is enough.")}</h2>
          <div className="end-cmd">
            <CommandBox id="end" />
          </div>
          <p className="end-links">
            <a href={GITHUB}>{L("소스 코드", "Source code")}</a>
            <a href={NPM}>npm</a>
            <a href={`${GITHUB}/blob/main/LICENSE`}>MIT</a>
          </p>
        </motion.section>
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
            <Link href="/oh-my-design#install">{L("설치", "Install")}</Link>
            <a href={GITHUB}>{L("소스 코드", "Source code")}</a>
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

const steps: { ko: [string, string]; en: [string, string] }[] = [
  {
    ko: ["그려요", "코드를 짜기 전에 첫 화면 시안을 두세 장 그리고 하나만 남겨요. 색만 바꾼 시안은 없어요. 배치부터 달라요."],
    en: ["Sketches", "Two or three comps of the first screen before any code, then it keeps one. Different layouts, not one layout in three colours."],
  },
  {
    ko: ["만들어요", "프로젝트의 진짜 코드로 화면을 만들고, 컴퓨터와 폰 크기로 찍어요. 평범하게 나오면 다듬지 않고 버린 뒤 다시 짜요."],
    en: ["Builds", "The screens go into your project's real code and get shot at desktop and phone width. If they come out ordinary, it starts over instead of polishing."],
  },
  {
    ko: ["덜어 내요", "템플릿이 넣었을 법한 것부터 빼요. 이 페이지에 꼭 필요한 것만 남겨요."],
    en: ["Subtracts", "What a template would have put there goes first. Only what this page needs stays."],
  },
  {
    ko: ["보여 줘요", "스크린샷만 받은 새 리뷰어가 사람 디자이너가 안 만든 것 같은 곳을 딱 하나 짚어요."],
    en: ["Shows", "A reviewer who gets only the screenshots points at the one spot that least looks like a designer made it."],
  },
];

const refCols: { ko: [string, string]; en: [string, string] }[] = [
  {
    ko: ["어디서 찾나요", "실제 제품 사이트와 Dribbble, Cosmos, siteinspire에서 찾아요. 검색 결과는 한 장으로 모아 한눈에 봐요."],
    en: ["Where it looks", "Real products' own sites, plus Dribbble, Cosmos and siteinspire. Search results come back as one image to look over."],
  },
  {
    ko: ["안 여는 곳", "robots.txt로 AI를 막은 사이트는 열지 않아요. 그래서 Pinterest, Behance, Are.na, Godly는 아예 찾지 않아요."],
    en: ["Where it won't go", "A site whose robots.txt asks AI agents to stay out stays closed. That's why Pinterest, Behance, Are.na and Godly aren't searched at all."],
  },
  {
    ko: ["가져오지 않는 것", "레퍼런스의 그림, 문구, 로고는 쓰지 않아요. 글꼴과 이미지는 자유 라이선스이거나 직접 만든 것만 써요."],
    en: ["What it never takes", "No pixels, copy or logos from a reference. Fonts and images are free-licensed or made for the project."],
  },
];

const replies: { cmd: [string, string]; ko: string; en: string }[] = [
  { cmd: ["one more", "one more"], ko: "한 번 더 만들고 다시 멈춰요.", en: "Makes one more try and stops again." },
  {
    cmd: ["continue", "continue"],
    ko: "리뷰어가 더 짚을 게 없거나, 지난번보다 안 나아지거나, 세 번째까지 만들면 멈춰요.",
    en: "Keeps going until the reviewer has nothing to point at, a try doesn't beat the last one, or it has made three.",
  },
  {
    cmd: ["continue without stopping: <요청>", "continue without stopping: <request>"],
    ko: "처음부터 안 멈추고 끝까지 가는 새 요청이에요.",
    en: "Starts a new request that never stops to ask.",
  },
];

const tells: { key: string; ko: string; en: string; specimen: ReactNode }[] = [
  {
    key: "label",
    ko: "제목 위에 붙은 영어 대문자 라벨",
    en: "An all-caps label above the heading",
    specimen: (
      <div className="sp sp-label">
        <span className="sp-eyebrow">
          <Marked shape="circle" delay={0.3}>
            FEATURES
          </Marked>
        </span>
        <span className="sp-h">Everything you need</span>
      </div>
    ),
  },
  {
    key: "number",
    ko: "섹션마다 붙은 번호",
    en: "A number on every section",
    specimen: (
      <div className="sp sp-number">
        <span className="sp-num">
          <Marked shape="cross" delay={0.35}>
            01
          </Marked>
        </span>
        <span className="sp-h">Our process</span>
      </div>
    ),
  },
  {
    key: "colour",
    ko: "색만 바꾼 제목 둘째 줄",
    en: "A second headline line in another colour",
    specimen: (
      <div className="sp sp-colour">
        <span className="sp-h">Build faster.</span>
        <span className="sp-h">
          <Marked shape="scribble" delay={0.4}>
            <span className="sp-grad">Ship smarter.</span>
          </Marked>
        </span>
      </div>
    ),
  },
  {
    key: "arrow",
    ko: "링크 끝에 붙은 화살표",
    en: "An arrow at the end of a link",
    specimen: (
      <div className="sp sp-arrow">
        <span className="sp-link">
          Learn more{" "}
          <Marked shape="cross" delay={0.45}>
            →
          </Marked>
        </span>
      </div>
    ),
  },
  {
    key: "caption",
    ko: "작업을 변명하는 설명 글",
    en: "A caption that apologises for the work",
    specimen: (
      <div className="sp sp-caption">
        <i className="sp-img" />
        <span className="sp-cap">
          <Marked shape="strike" delay={0.5}>
            Illustrative mockup only
          </Marked>
        </span>
      </div>
    ),
  },
  {
    key: "tilt",
    ko: "괜히 기울여 놓은 카드",
    en: "A card tilted for no reason",
    specimen: (
      <div className="sp sp-tilt">
        <Marked shape="circle" delay={0.55}>
          <i className="sp-card" />
        </Marked>
      </div>
    ),
  },
];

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
