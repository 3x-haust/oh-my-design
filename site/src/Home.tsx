import { motion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createGlobalStyle, useTheme } from "styled-components";

import { fonts, Link, motionPresets, SiteFooter, usePrefs, useRoute } from "@axolotl/kit";

import afterEn from "./assets/after-en.webp";
import afterKo from "./assets/after-ko.webp";
import beforeEn from "./assets/before-en.webp";
import beforeKo from "./assets/before-ko.webp";
import { HostCommands, InstallTabs } from "./commands";
import { omd } from "./design";
import { Exploded } from "./figures";
import { Root } from "./style";
import { GITHUB, Mark, NPM, useL, Wordmark } from "./ui";

const { enter, rise } = motionPresets;

const shots = { ko: { before: beforeKo, after: afterKo }, en: { before: beforeEn, after: afterEn } };

type Pin = { n: number; x: number; y: number };

function Shot({ src, alt, pins, band }: { src: string; alt: string; pins: Pin[]; band: [number, number] }) {
  const L = useL();
  const [zoom, setZoom] = useState(false);
  const crop = pins[0].x;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !zoom) return;
    const resize = new ResizeObserver(() => {
      el.scrollLeft = el.scrollWidth * crop / 100 - el.clientWidth / 2;
    });
    resize.observe(el);
    return () => resize.disconnect();
  }, [crop, zoom]);
  return (
    <div className="comparison" data-zoom={zoom}>
      <div className="shot" ref={ref} style={{ "--y0": band[0] / 100, "--b": (band[1] - band[0]) / 100 } as CSSProperties}>
        <div className="shot-in">
          <img src={src} alt={alt} decoding="async" loading="lazy" />
          {pins.map((p) => (
            <span key={p.n} className="pin" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">
              {p.n}
            </span>
          ))}
        </div>
      </div>
      <button className="zoom" type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
        {zoom ? L("전체 보기", "Fit to screen") : L("화면 확대", "Enlarge screenshot")}
      </button>
      {zoom && <span className="swipe">{L("옆으로 밀어 볼 수 있어요.", "Swipe to see the rest.")}</span>}
    </div>
  );
}

const findings: [string, string][] = [
  ["“확인하는 장면을 보여 줄 칸이 영어 화면과 폰에서는 비어 있어요.”", "“The card meant to prove it checks its work is empty on English desktop and on phone.”"],
  ["“첫 화면의 설명과 버튼이 제목과 따로 떠 있어요.”", "“On the first screen, the paragraph and buttons float apart from the headline.”"],
  ["“폰에서는 하나뿐인 실제 앱 화면이 알아볼 수 없을 만큼 작아져요.”", "“On phone, the one real app screenshot shrinks to a thumbnail you can’t read.”"],
];

const report: { k: [string, string]; v: [ReactNode, ReactNode] }[] = [
  {
    k: ["열어 보기", "Open"],
    v: [
      <>
        <code>http://127.0.0.1:4377/ondra</code>
        <br />
        소스는 <code>site/src</code>의 Home.tsx, hero.tsx예요.
      </>,
      <>
        <code>http://127.0.0.1:4377/ondra</code>
        <br />
        Source: Home.tsx and hero.tsx in <code>site/src</code>.
      </>,
    ],
  },
  { k: ["짚은 것", "Flagged"], v: ["페이지 전체가 한 모양을 계속 찍어 낸 것 같아요.", "The whole page is one module stamped over and over."] },
  {
    k: ["배운 것", "Learned"],
    v: [
      "진짜 문제는 구조였어요. 기능마다 제목을 두 번 말하고, 장식용 칩과 선이 250px를 차지하고, 결과 카드 13장이 다 같은 크기였어요.",
      "The real problems were structural. Each feature said its title twice, decorative chips and wires took 250px, and 13 result cards were all the same size.",
    ],
  },
  {
    k: ["다음 판", "Next try"],
    v: [
      "참고작과 맡기기 전 모습만 들고 처음부터 다시 만들어요. 첫 화면 캔버스는 다시 만들 만해요.",
      "Starts over with only the reference and the before. The first-screen canvas is worth rebuilding.",
    ],
  },
];

export function OmdHome() {
  const scheme = useTheme().scheme;
  const lang = usePrefs((s) => s.lang);
  const setLang = usePrefs((s) => s.setLang);
  const L = useL();
  const other = lang === "ko" ? "en" : "ko";
  const s = shots[lang];

  useEffect(() => {
    const hash = useRoute.getState().hash;
    if (hash.length > 1 && history.state?.y == null) requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView());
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
              {L<ReactNode>(
                <>
                  한 줄로 맡기면 레퍼런스부터 찾고, 프로젝트의 진짜 코드로 화면을 만들어요. <br className="d" />
                  다른 AI에게 검토를 맡긴 뒤 결과를 보여 줘요.
                </>,
                <>
                  Ask in one line. It finds references first and builds the screens in your project’s real code. <br className="d" />
                  Another AI checks the work before you see it.
                </>,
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
            <figcaption className="fig-cap">
              <span>01 / ONDRA</span>
              {L("Ondra 소개 페이지를 맡겼을 때 돌려받은 것을 겹겹이 펼쳤어요.", "What came back when we handed it Ondra’s page, taken apart.")}
            </figcaption>
            <Exploded src={s.after} />
            <Exploded src={s.after} compact />
          </motion.figure>
        </section>

        <section className="ba wrap" aria-labelledby="ba-title">
          <motion.div className="head-row" {...rise}>
            <h2 id="ba-title">{L("Ondra 소개 페이지를 맡겨 봤어요.", "We handed it Ondra’s page.")}</h2>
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
          </motion.div>

          <motion.div className="ba-before" {...rise}>
            <Shot src={s.before} alt={L("맡기기 전 Ondra 소개 페이지 첫 화면", "Ondra’s page before, first screen")} pins={[{ n: 1, x: 70, y: 56 }]} band={[24, 82]} />
            <div className="ba-note">
              <p className="when">
                {L("맡기기 전", "Before")}
              </p>
              <ol className="pins">
                <li>
                  <span className="n">1</span>
                  {L("앱 화면이 작은 영상 칸 안에 들어 있었어요. 소리를 켜고 처음부터 봐야 뭘 하는 앱인지 알 수 있었어요.", "The app sat inside a small video box. You had to play the film to find out what it does.")}
                </li>
              </ol>
            </div>
          </motion.div>

          <motion.div className="ba-after" {...rise}>
            <p className="when">
              {L("한 판 뒤", "After one try")}
            </p>
            <Shot
              src={s.after}
              alt={L("Oh My Design이 다시 만든 Ondra 소개 페이지 첫 화면", "Ondra’s page as Oh My Design rebuilt it, first screen")}
              pins={[
                { n: 2, x: 30, y: 74 },
                { n: 3, x: 71, y: 64 },
              ]}
              band={[42, 93]}
            />
            <ol className="pins two">
              <li>
                <span className="n">2</span>
                {L("앱 화면을 첫 화면에 크게 펼쳤어요. 채팅 하나에 적은 일이 작업으로 나뉘는 게 바로 보여요.", "The app itself fills the first screen. You see one chat split into tasks straight away.")}
              </li>
              <li>
                <span className="n">3</span>
                {L("대답이 필요한 일이 먼저 눈에 들어와요. 보는 사람이 직접 눌러 볼 수도 있어요.", "The task that needs an answer is the first thing you see, and you can answer it yourself.")}
              </li>
            </ol>
          </motion.div>
        </section>

        <section className="eye" aria-labelledby="eye-title">
          <div className="wrap">
            <motion.h2 id="eye-title" {...rise}>
              {L("다 만들면 처음 보는 AI가 스크린샷만 보고 짚어요.", "Then a fresh AI looks at the screenshots and says what’s off.")}
            </motion.h2>
            <motion.figure className="quote" {...rise}>
              <blockquote>
                {L(
                  "“섹션마다 모양이 똑같아요. 굵은 제목, 아이콘 줄, 작은 목업이 계속 반복돼서 크게 보이는 게 하나도 없어요.”",
                  "“Every section is the same module: a heavy headline, icon rows and a toy mockup, over and over. Nothing gets to be big.”",
                )}
              </blockquote>
              <figcaption>{L("위 결과를 보고 가장 크게 짚은 곳이에요. 같이 짚은 것도 있어요.", "The biggest thing it flagged on the result above. It also said:")}</figcaption>
            </motion.figure>
            <motion.ul className="also" {...rise}>
              {findings.map((f, k) => (
                <li key={k}>{L(f[0], f[1])}</li>
              ))}
            </motion.ul>
          </div>
        </section>

        <section className="stop wrap" aria-labelledby="stop-title">
          <motion.div className="stop-head" {...rise}>
            <h2 id="stop-title">{L("한 판마다 멈추고 보여 줘요.", "After every try, it stops and shows you.")}</h2>
            <p>{L("어디서 열어 보면 되는지, 뭘 짚었고 뭘 배웠는지, 다음 판에서 뭘 버릴지 적어 둬요. 계속할지는 직접 정해요.", "Where to open it, what was flagged, what it learned and what the next try throws away. You decide whether it goes on.")}</p>
            <p className="label">{L("이렇게 답하면 돼요", "Reply with")}</p>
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
          <motion.article className="sheet" {...rise} aria-label={L("Ondra 소개 페이지, 1판을 마치고 남긴 기록", "What it left after Ondra’s first try")}>
            <header className="sheet-top">
              <span>{L("Ondra 소개 페이지", "Ondra intro page")}</span>
              <span>{L("1판 · 멈춤", "Try 1 · stopped")}</span>
            </header>
            <dl>
              {report.map((r) => (
                <div key={r.k[0]} className="row">
                  <dt>{L(r.k[0], r.k[1])}</dt>
                  <dd>{L<ReactNode>(r.v[0], r.v[1])}</dd>
                </div>
              ))}
            </dl>
          </motion.article>
        </section>

        <section className="install wrap" id="install" aria-labelledby="install-title">
          <motion.div className="install-head" {...rise}>
            <h2 id="install-title">{L("한 줄로 맡기면 돼요.", "Ask in one line.")}</h2>
            <p>{L("무료 오픈소스예요. 지금 쓰는 AI에 깔고, 하고 싶은 걸 한 줄로 적으면 돼요.", "Free and open source. Install it into the agent you already use, then say what you want in one line.")}</p>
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
