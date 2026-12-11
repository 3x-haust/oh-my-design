import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import styled, { createGlobalStyle, useTheme } from "styled-components";

import { fonts, Link, motionPresets, SiteFooter, usePrefs, useRoute } from "@axolotl/kit";

import { CommandBox, InstallTabs } from "./commands";
import { omd, omdCss } from "./design";
import { GITHUB, Marked, NPM, useL, Wordmark } from "./pen";
import { CycleSheet, DraftSheet, StopReport } from "./sheets";

const { enter, rise, item } = motionPresets;

export function OmdHome() {
  const scheme = useTheme().scheme;
  const lang = usePrefs((s) => s.lang);
  const setLang = usePrefs((s) => s.setLang);
  const L = useL();
  const other = lang === "ko" ? "en" : "ko";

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
      <header className="top">
        <div className="top-in">
          <Link className="brand" href="/oh-my-design" aria-label="Oh My Design">
            <Wordmark />
          </Link>
          <nav className="nav" aria-label={L("사이트", "Site")}>
            <Link className="nav-hide" href="/oh-my-design#how">
              {L("만드는 순서", "How it works")}
            </Link>
            <Link href="/oh-my-design#install">{L("설치", "Install")}</Link>
            <a href={GITHUB}>GitHub</a>
            <button type="button" className="lang" lang={other} onClick={() => setLang(other)}>
              {lang === "ko" ? "EN" : "한국어"}
            </button>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <motion.h1 {...enter(0)}>{L<ReactNode>(<>AI가 만든 티,<br />이제 안 나요.</>, "Your pages stop looking AI-made.")}</motion.h1>
            <motion.p className="lede" {...enter(1)}>
              {L(
                "Oh My Design은 Claude Code, Codex, Pi에서 쓰는 디자인 명령이에요. 요청을 한 줄 적으면 화면을 만들고, 처음 보는 리뷰어에게 보여 준 다음 멈춰요.",
                "Oh My Design is a design command for Claude Code, Codex and Pi. Write one line. It builds the screens, has a reviewer who has never seen them take a look, and stops for you.",
              )}
            </motion.p>
            <motion.div className="hero-cmd" {...enter(2)}>
              <CommandBox id="hero" />
              <p className="hint">
                {L("치는 건 이 줄 하나예요.", "This line is all you type.")}
              </p>
            </motion.div>
            <motion.div className="hero-links" {...enter(3)}>
              <Link className="btn btn-ink" href="/oh-my-design#install">
                {L("설치하기", "Install")}
              </Link>
              <a className="btn" href={GITHUB}>
                {L("GitHub에서 보기", "View on GitHub")}
              </a>
            </motion.div>
          </div>
          <motion.div className="hero-sheet" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}>
            <DraftSheet />
          </motion.div>
        </section>

        <Section id="how">
          <motion.div className="head" {...rise}>
            <h2>{L("디자이너가 일하는 순서 그대로 해요.", "It works the way a designer does.")}</h2>
            <p>
              {L(
                "평범하게 나오면 붙잡고 다듬지 않아요. 버리고 처음부터 다시 짜요.",
                "If it comes out ordinary, it doesn't polish it. It throws it away and starts over.",
              )}
            </p>
          </motion.div>
          <ol className="steps">
            {steps.map((s, i) => (
              <motion.li key={s.ko[0]} {...item(i)}>
                <h3>{L(s.ko[0], s.en[0])}</h3>
                <p>{L(s.ko[1], s.en[1])}</p>
              </motion.li>
            ))}
          </ol>
        </Section>

        <Section className="stop">
          <motion.div className="head" {...rise}>
            <h2>{L("그리고 멈춰서 보여 줘요.", "Then it stops and shows you.")}</h2>
            <p>
              {L(
                "계속할지만 정하면 돼요. 지난번보다 나빠졌으면 지난번 결과로 되돌려 놔요.",
                "All you decide is whether to keep going. If a new try came out worse, it puts the last one back.",
              )}
            </p>
          </motion.div>
          <div className="stop-grid">
            <motion.div {...rise}>
              <StopReport />
            </motion.div>
            <motion.div className="replies" {...rise}>
              <p className="replies-lead">{L("같은 명령 뒤에 이렇게 답해요.", "Reply after the same command.")}</p>
              <ul>
                {replies.map((r) => (
                  <li key={r.cmd[0]}>
                    <code>{L(r.cmd[0], r.cmd[1])}</code>
                    <p>{L(r.ko, r.en)}</p>
                  </li>
                ))}
              </ul>
              <p className="replies-foot">
                {L("디자인은 전부 Oh My Design이 정해요. 고를 건 계속할지 하나예요.", "Every design call is its own. Yours is only whether to keep going.")}
              </p>
            </motion.div>
          </div>
        </Section>

        <Section className="fresh">
          <motion.div className="head" {...rise}>
            <h2>{L("다시 만들 땐 새 대화에서 시작해요.", "Every new try starts in a fresh chat.")}</h2>
            <p>
              {L(
                "앞에서 가져가는 건 짧은 메모, 남길 그림, 참고하던 사이트뿐이에요. 그래서 고쳐 쓰지 않고 정말 새로 만들어요.",
                "It carries over a short note, the images worth keeping and the reference site. Nothing else, so each try is a real redo, not a patch.",
              )}
            </p>
          </motion.div>
          <div className="cycles">
            <motion.figure {...item(0)}>
              <CycleSheet layout="template" marked />
              <figcaption>{L("첫 번째", "First try")}</figcaption>
            </motion.figure>
            <Carry />
            <motion.figure {...item(1)}>
              <CycleSheet layout="split" marked />
              <figcaption>{L("두 번째", "Second try")}</figcaption>
            </motion.figure>
            <Carry />
            <motion.figure {...item(2)}>
              <CycleSheet layout="object" />
              <figcaption>{L("세 번째", "Third try")}</figcaption>
            </motion.figure>
          </div>
          <motion.p className="fresh-note" {...rise}>
            {L(
              <>
                Pi에서는 새 대화가 알아서 열려요. Claude Code나 Codex에서는 <code>/clear</code>를 치거나 새 채팅을 열고 같은 명령을 다시 쳐요.
              </>,
              <>
                On Pi the fresh chat opens by itself. In Claude Code or Codex, run <code>/clear</code> or open a new chat and type the same command.
              </>,
            )}
          </motion.p>
        </Section>

        <Section className="tells">
          <motion.div className="head" {...rise}>
            <h2>{L("템플릿에서 본 것 같은 건 먼저 빼요.", "Anything that looks like a template goes first.")}</h2>
            <p>
              {L(
                "아래 여섯 개는 페이지에 꼭 필요할 때만 남겨요. 이 페이지에서도 보기로만 썼어요.",
                "These six stay only when the page really needs them. This page uses them only as examples.",
              )}
            </p>
          </motion.div>
          <ul className="tell-grid">
            {tells.map((t, i) => (
              <motion.li key={t.key} {...item(i)}>
                <div className="specimen" aria-hidden="true">
                  {t.specimen}
                </div>
                <h3>{L(t.ko, t.en)}</h3>
              </motion.li>
            ))}
          </ul>
          <motion.p className="tells-note" {...rise}>
            {L(
              <>
                <code>omd thin check</code>는 깨진 레이아웃, 화면 밖으로 나간 글자, 안 눌리는 버튼을 찾아요. 제목 위 라벨이나 링크 화살표처럼 잴 수 있는 건 이름까지 짚어 줘요.
              </>,
              <>
                <code>omd thin check</code> finds broken layouts, text running off the edge and buttons that do nothing. It also names the template habits it can measure, like a label above a heading or an arrow on a link.
              </>,
            )}
          </motion.p>
        </Section>

        <Section id="install" className="install">
          <motion.div className="install-grid" {...rise}>
            <div className="head">
              <h2>{L("설치", "Install")}</h2>
              <p>
                {L(
                  "Claude Code, Codex, Pi에서 써요. MIT 라이선스예요.",
                  "Works in Claude Code, Codex and Pi. MIT licensed.",
                )}
              </p>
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
            </div>
            <InstallTabs />
          </motion.div>
        </Section>

        <motion.section className="end" {...rise}>
          <h2>{L("요청은 한 줄이면 돼요.", "One line is enough.")}</h2>
          <CommandBox id="end" />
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
        line={L("Claude Code, Codex, Pi에서 쓰는 디자인 명령이에요.", "A design command for Claude Code, Codex and Pi.")}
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

function Carry() {
  const L = useL();
  return (
    <motion.div className="carry" {...item(1)}>
      <span>{L("메모", "Note")}</span>
      <span>{L("그림", "Images")}</span>
      <span>{L("참고 사이트", "Reference")}</span>
    </motion.div>
  );
}

const steps: { ko: [string, string]; en: [string, string] }[] = [
  {
    ko: ["읽어요", "README, 로고, 쓰는 말, 실제 데이터부터 봐요. 있는 서비스를 고치는 일이면 지금 화면을 찍고 처음부터 끝까지 직접 써 봐요."],
    en: ["Reads", "The README, logo, wording and real data come first. For a redesign it screenshots your screens and uses them start to finish."],
  },
  {
    ko: ["모아요", "실제 제품 사이트에서 참고할 화면을 모아요. 잘 만든 사이트 하나는 끝까지 옆에 띄워 두고 비교해요."],
    en: ["Collects", "References from real product sites. One well-made site stays open beside the work the whole time."],
  },
  {
    ko: ["그려요", "코드를 짜기 전에 첫 화면 시안을 두세 장 그려요. 색만 바꾼 시안은 없어요. 배치부터 달라요."],
    en: ["Sketches", "Two or three takes on the first screen before any code. Different layouts, not one layout in three colours."],
  },
  {
    ko: ["만들어요", "프로젝트의 진짜 코드로 화면을 만들고, 컴퓨터와 폰 크기로 찍어요."],
    en: ["Builds", "The screens go into your project's real code, then get screenshotted at desktop and phone width."],
  },
  {
    ko: ["보여 줘요", "스크린샷만 받은 새 리뷰어가 사람 디자이너가 안 만든 것 같은 곳을 딱 하나 짚어요."],
    en: ["Shows", "A reviewer who gets only the screenshots points at the one spot that least looks like a designer made it."],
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

const Section = styled.section`
  max-width: 1320px;
  margin: 0 auto;
  padding: clamp(88px, 11vw, 160px) 40px 0;

  .head { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 24px 64px; align-items: end; padding-bottom: 48px; }
  .head h2 { font-family: var(--display); font-size: clamp(32px, 3.9vw, 54px); line-height: 1.12; letter-spacing: -0.035em; font-weight: 700; }
  .head p { max-width: 30em; color: var(--ink-2); font-size: 17px; }

  @media (max-width: 960px) {
    padding-left: 24px;
    padding-right: 24px;
    .head { grid-template-columns: 1fr; padding-bottom: 36px; }
  }
  @media (max-width: 640px) {
    padding: 88px 20px 0;
    .head p { font-size: 16px; }
  }
`;

const Root = styled.div`
  ${omdCss}

  color: var(--ink);
  font: 16px/1.6 var(--font);

  h1, h2, h3 { margin: 0; text-wrap: balance; }
  p { margin: 0; text-wrap: pretty; }
  ul, ol { margin: 0; padding: 0; list-style: none; }
  figure { margin: 0; }
  a { color: inherit; }
  code { font-family: var(--mono); font-size: 0.9em; }
  p code, li code { padding: 0.1em 0.38em; border-radius: 6px; background: var(--panel); white-space: nowrap; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--pen); outline-offset: 3px; border-radius: 8px; }
  &[data-lang="ko"] h1, &[data-lang="ko"] h2 { letter-spacing: -0.03em; }

  .skip { position: absolute; left: -999px; top: 8px; background: var(--ink); color: var(--page); padding: 8px 12px; border-radius: 8px; z-index: 30; }
  .skip:focus { left: 8px; }

  .top { position: sticky; top: 0; z-index: 20; background: color-mix(in srgb, var(--page) 82%, transparent); backdrop-filter: saturate(1.4) blur(14px); -webkit-backdrop-filter: saturate(1.4) blur(14px); box-shadow: 0 1px 0 var(--line); }
  .top-in { display: flex; align-items: center; justify-content: space-between; max-width: 1320px; height: 62px; margin: 0 auto; padding: 0 40px; }
  .brand { display: inline-flex; text-decoration: none; color: var(--ink); }
  .wordmark { display: inline-flex; align-items: center; gap: 9px; font: 700 17px/1 var(--display); letter-spacing: -0.02em; color: var(--ink); }
  .wordmark-mark { width: 26px; height: 26px; }
  .nav { display: flex; align-items: center; gap: 2px; }
  .nav a, .nav .lang { padding: 7px 12px; border-radius: 9px; font: 500 14.5px/1.2 var(--font); color: var(--ink-2); text-decoration: none; border: 0; background: none; cursor: pointer; }
  .nav a:hover, .nav .lang:hover { color: var(--ink); background: var(--btn); }

  main { overflow: clip; }

  .hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.04fr); gap: 72px; align-items: center; max-width: 1320px; margin: 0 auto; padding: clamp(56px, 8vw, 120px) 40px 0; }
  .hero h1 { font-family: var(--display); font-size: clamp(44px, 6vw, 86px); line-height: 1.02; letter-spacing: -0.045em; font-weight: 750; }
  &[data-lang="ko"] .hero h1 { line-height: 1.12; letter-spacing: -0.04em; }
  .lede { margin-top: 28px; max-width: 30em; font-size: clamp(17px, 1.35vw, 19px); color: var(--ink-2); }
  .hero-cmd { margin-top: 40px; }
  .hint { margin-top: 12px; font-size: 14px; color: var(--ink-3); }
  .hero-links { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 32px; }
  .hero-sheet { position: relative; padding: 34px 0 34px; }
  .hero-sheet::before { content: ""; position: absolute; inset: 0 -40% 0 -6%; border-radius: 28px 0 0 28px; background: var(--panel); z-index: -1; }

  .btn { display: inline-flex; align-items: center; height: 44px; padding: 0 20px; border-radius: 999px; background: var(--btn); color: var(--ink); font: 600 15px/1 var(--font); text-decoration: none; transition: background 0.15s; }
  .btn:hover { background: var(--btn-hover); }
  .btn-ink { background: var(--ink); color: var(--page); }
  .btn-ink:hover { background: color-mix(in srgb, var(--ink) 86%, var(--page)); }

  .steps { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border-top: 1px solid var(--line-2); }
  .steps li { padding: 26px 26px 8px 0; }
  .steps li + li { padding-left: 26px; border-left: 1px solid var(--line); }
  .steps h3 { font: 700 21px/1.2 var(--display); letter-spacing: -0.02em; }
  .steps li:last-child h3 { color: var(--pen); }
  .steps p { margin-top: 12px; font-size: 15px; color: var(--ink-2); }

  .stop-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 64px; align-items: start; }
  .replies-lead { font-size: 15px; color: var(--ink-3); margin-bottom: 8px; }
  .replies ul { border-top: 1px solid var(--line); }
  .replies li { padding: 20px 0; border-bottom: 1px solid var(--line); }
  .replies li code { display: inline-block; font: 600 15px/1.4 var(--mono); color: var(--ink); }
  .replies li p { margin-top: 6px; font-size: 15px; color: var(--ink-2); }
  .replies-foot { margin-top: 22px; font: 600 17px/1.5 var(--display); letter-spacing: -0.01em; }

  .cycles { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr); gap: 20px; align-items: center; }
  .cycles figcaption { margin-top: 14px; font-size: 14px; color: var(--ink-2); }
  .carry { display: grid; gap: 6px; justify-items: center; padding-bottom: 32px; }
  .carry span { padding: 4px 10px; border-radius: 99px; background: var(--panel); box-shadow: inset 0 0 0 1px var(--line); font-size: 12.5px; color: var(--ink-2); white-space: nowrap; }
  .fresh-note { margin-top: 40px; max-width: 40em; color: var(--ink-2); font-size: 15.5px; }

  .tell-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .tell-grid li { padding: 10px 10px 22px; border-radius: 20px; background: var(--panel); }
  .tell-grid h3 { padding: 18px 12px 0; font: 600 16.5px/1.35 var(--display); letter-spacing: -0.01em; }
  .specimen { display: grid; place-items: center; height: 190px; border-radius: 12px; background: var(--sheet); box-shadow: inset 0 0 0 1px var(--sheet-edge); overflow: hidden; }
  .sp { display: grid; justify-items: start; gap: 8px; color: var(--ink); font-family: var(--font); word-break: normal; }
  .sp-eyebrow { font: 700 11.5px/1 var(--font); letter-spacing: 0.24em; color: #6b5cf6; }
  .sp-num { font: 700 30px/1 var(--display); color: #6b5cf6; }
  .sp-h { font: 750 25px/1.1 var(--display); letter-spacing: -0.03em; }
  .sp-colour { gap: 2px; }
  .sp-grad { background: linear-gradient(90deg, #6b5cf6, #e256b9); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .sp-link { font: 600 19px/1 var(--font); color: #6b5cf6; }
  .sp-caption { justify-items: center; gap: 12px; }
  .sp-img { display: block; width: 150px; height: 86px; border-radius: 8px; background: var(--bar); }
  .sp-cap { font-size: 12.5px; font-style: italic; color: var(--ink-3); }
  .sp-card { display: block; width: 96px; height: 116px; border-radius: 14px; background: #ece9ff; rotate: -9deg; box-shadow: 0 14px 30px -12px rgb(80 60 160 / 0.4); }
  &[data-scheme="dark"] .sp-card { background: #2b2752; }
  .tells-note { margin-top: 32px; max-width: 44em; color: var(--ink-2); font-size: 15.5px; }

  .install-grid { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: 64px; align-items: start; padding-top: 56px; border-top: 1px solid var(--line-2); }
  .install .head { display: block; padding: 0; }
  .install .head p { margin-top: 18px; }
  .facts { margin-top: 28px; display: grid; gap: 14px; }
  .facts li { font-size: 14.5px; color: var(--ink-2); padding-left: 18px; position: relative; }
  .facts li::before { content: ""; position: absolute; left: 2px; top: 0.62em; width: 5px; height: 5px; border-radius: 50%; background: var(--ink-3); }

  .end { display: grid; justify-items: center; gap: 28px; max-width: 1320px; margin: clamp(96px, 12vw, 170px) auto 0; padding: 0 24px; text-align: center; }
  .end h2 { font-family: var(--display); font-size: clamp(36px, 5vw, 68px); line-height: 1.08; letter-spacing: -0.04em; font-weight: 750; }
  .end-links { display: flex; gap: 22px; font-size: 15px; }
  .end-links a { color: var(--ink-2); text-underline-offset: 4px; }
  .end-links a:hover { color: var(--ink); }

  .foot-brand { display: inline-flex; text-decoration: none; color: inherit; }

  @media (max-width: 1180px) {
    .steps { grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: 8px; }
    .steps li:nth-child(4) { padding-left: 0; border-left: 0; }
  }
  @media (max-width: 960px) {
    .top-in { padding: 0 20px; }
    .hero { grid-template-columns: minmax(0, 1fr); gap: 40px; padding: 48px 24px 0; }
    .hero-sheet { padding: 24px 0; }
    .hero-sheet > * { max-width: 680px; margin: 0 auto; }
    .hero-sheet::before { inset: 0 -24px; border-radius: 0; }
    .stop-grid, .install-grid { grid-template-columns: minmax(0, 1fr); gap: 40px; }
    .tell-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 640px) {
    .nav .nav-hide { display: none; }
    .nav a, .nav .lang { padding: 7px 9px; }
    .hero { padding: 40px 20px 0; }
    .hero-sheet::before { inset: 0 -20px; }
    .steps { grid-template-columns: minmax(0, 1fr); }
    .steps li, .steps li + li { padding: 20px 0 16px; border-left: 0; border-top: 1px solid var(--line); }
    .steps li:first-child { border-top: 0; }
    .cycles { grid-template-columns: minmax(0, 1fr); gap: 14px; }
    .carry { display: flex; justify-content: center; padding: 0; }
    .tell-grid { grid-template-columns: minmax(0, 1fr); }
    .specimen { height: 160px; }
  }
`;
