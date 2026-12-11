import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { createGlobalStyle, useTheme } from "styled-components";

import { fonts, Link, motionPresets, SiteFooter, usePrefs, useRoute } from "@axolotl/kit";

import { HostCommands, InstallTabs } from "./commands";
import { omd } from "./design";
import { Root } from "./style";
import { GITHUB, Mark, NPM, useL, Wordmark } from "./ui";

const { rise } = motionPresets;

type Pair = [string, string];

const steps: { id: string; line: Pair }[] = [
  { id: "find", line: ["레퍼런스부터 찾아요", "It finds references first"] },
  { id: "look", line: ["한 장씩 봐요", "looks at one at a time"] },
  { id: "keep", line: ["쓸 것만 남기고 버려요", "keeps a few, drops the rest"] },
  { id: "review", line: ["처음 보는 리뷰어에게 보여요", "shows it to fresh eyes"] },
  { id: "stop", line: ["멈춰서 보여 줘요", "and stops to show you"] },
];

const searches: { where: string; query: string; got: Pair; kept?: boolean }[] = [
  { where: "Cosmos", query: "contact sheet with selected frames marked", got: ["가입 창에 막혀서 못 봤어요", "A sign-up wall. Couldn’t see it"] },
  { where: "Dribbble", query: "contact sheet keep and reject marks", got: ["앱 목업뿐이라 버렸어요", "Only app mockups. Dropped"] },
  { where: "siteinspire", query: "type foundry", got: ["오래된 폰트 회사 사이트들이라 버렸어요", "Old foundry sites. Dropped"] },
  { where: "siteinspire", query: "korean", got: ["두 곳뿐이라 버렸어요", "Only two results. Dropped"] },
  { where: "siteinspire", query: "software", got: ["Making Software를 남겼어요", "Kept Making Software"], kept: true },
  { where: "siteinspire", query: "index", got: ["INDEX-STD를 남겼어요", "Kept INDEX-STD"], kept: true },
  { where: "Dribbble", query: "eye chart typography", got: ["활자 시력표 포스터를 남겼어요", "Kept a type eye-chart poster"], kept: true },
];

const kept: { name: string; job: Pair }[] = [
  { name: "INDEX-STD", job: ["시력표처럼 줄마다 글자가 작아져요. 맨 윗줄 하나가 화면을 가져요.", "Type set like an eye chart: every line smaller than the last, one line on top that owns the screen."] },
  { name: "Type Trends Eye Chart", job: ["줄 번호를 왼쪽 끝에 세워요. 글자는 왼쪽에 붙여요.", "Row numbers down the left edge, the type set flush left."] },
  { name: "Making Software", job: ["단계 하나에 그림 하나. 진짜 물건을 보여 주고 이름표만 작게 달아요.", "One step, one figure: show the real thing and label it small."] },
];

const faces = [
  "Bagel Fat One", "Diphylleia", "Dongle", "Galmuri11", "Galmuri9", "Gasoek One", "Gothic A1 Light", "Gothic A1 Thin", "Grandiflora One", "Gugi",
  "Moirai One", "Nanum Gothic Coding", "NeoDunggeunmo", "Orbit", "Paperlogy", "Song Myung", "Stylish", "Sunflower", "Yeon Sung",
];
const chosenFace = "Galmuri11";

const comps: { name: Pair; chosen?: boolean }[] = [
  { name: ["레퍼런스 14장을 띠처럼 늘어놓은 첫 화면", "A strip of 14 references across the first screen"] },
  { name: ["한 판을 기계 부품처럼 펼친 분해도", "One round drawn as an exploded diagram"] },
  { name: ["제목을 시력표처럼 줄마다 줄인 첫 화면", "The headline set as an eye chart"], chosen: true },
];

function Row({ n, children, href }: { n: number; children: ReactNode; href?: string }) {
  const body = (
    <>
      <span className="n" aria-hidden="true">
        {n}
      </span>
      <span className="t">{children}</span>
    </>
  );
  return href ? (
    <Link className={`row r${n}`} href={href}>
      {body}
    </Link>
  ) : (
    <span className={`row r${n}`}>{body}</span>
  );
}

function StepHead({ n, id, line }: { n: number; id: string; line: Pair }) {
  const L = useL();
  return (
    <h2 className="step-head" id={`${id}-title`}>
      <span className="n" aria-hidden="true">
        {n}
      </span>
      <span className="t">{L(line[0], line[1])}</span>
    </h2>
  );
}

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

  const step = (id: string) => steps.findIndex((s) => s.id === id) + 3;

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
          <div className="chart">
            <h1 id="hero-title">
              <Row n={1}>{L("사람처럼", "AI that designs")}</Row>
              <Row n={2}>{L("디자인하는 AI", "like a human")}</Row>
            </h1>
            <nav aria-label={L("하는 일", "What it does")}>
              <ol>
                {steps.map((s, i) => (
                  <li key={s.id}>
                    <Row n={i + 3} href={`/oh-my-design#${s.id}`}>
                      {L(s.line[0], s.line[1])}
                    </Row>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <div className="hero-side">
            <p className="lede">
              {L(
                "Claude Code, Codex, Pi에 붙여 쓰는 디자인 플러그인이에요. 하고 싶은 걸 한 줄로 적으면 돼요.",
                "A design plugin for Claude Code, Codex and Pi. Tell it what you want in one line.",
              )}
            </p>
            <p className="cmd">
              <code>
                /oh-my-design:ultradesign <span className="ph">{L("<하고 싶은 것>", "<what you want>")}</span>
              </code>
            </p>
            <p className="go">
              <Link href="/oh-my-design#install">{L("설치하기", "Install")}</Link>
              <span className="small">{L("무료 · MIT", "Free · MIT")}</span>
            </p>
          </div>
        </section>

        <section className="step wrap" id="find" aria-labelledby="find-title">
          <StepHead n={step("find")} id="find" line={steps[0].line} />
          <motion.div className="step-body" {...rise}>
            <p className="note">{L("이 페이지도 OMD가 만들었어요. 그때 실제로 찾아본 것들이에요.", "This page was made with OMD. These are the searches it actually ran.")}</p>
            <table className="log">
              <caption className="sr">{L("이 페이지를 만들며 찾아본 것", "Searches made for this page")}</caption>
              <thead>
                <tr>
                  <th scope="col">{L("어디서", "Where")}</th>
                  <th scope="col">{L("찾은 말", "Search")}</th>
                  <th scope="col">{L("어떻게 했나", "What happened")}</th>
                </tr>
              </thead>
              <tbody>
                {searches.map((s) => (
                  <tr key={s.query} data-kept={s.kept ? "" : undefined}>
                    <td className="where">{s.where}</td>
                    <td className="query" lang="en">
                      {s.query}
                    </td>
                    <td className="got">
                      {s.kept && <span className="dot" aria-hidden="true" />}
                      {L(s.got[0], s.got[1])}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </section>

        <section className="step wrap" id="look" aria-labelledby="look-title">
          <StepHead n={step("look")} id="look" line={steps[1].line} />
          <motion.div className="step-body" {...rise}>
            <p className="note">{L("열어 보고 남긴 세 장과, 각각에서 가져온 것. 남의 작품이라 그림은 싣지 않았어요.", "The three it kept, and what it took from each. They are other people’s work, so their pictures stay off this page.")}</p>
            <ol className="kept">
              {kept.map((k) => (
                <li key={k.name}>
                  <p className="name" lang="en">
                    {k.name}
                  </p>
                  <p>{L(k.job[0], k.job[1])}</p>
                </li>
              ))}
            </ol>
          </motion.div>
        </section>

        <section className="step wrap" id="keep" aria-labelledby="keep-title">
          <StepHead n={step("keep")} id="keep" line={steps[2].line} />
          <motion.div className="step-body" {...rise}>
            <p className="note">{L("제목 글꼴은 같은 문장을 무료 한글 글꼴 19개로 써 보고 하나만 남겼어요.", "For the headline it set one sentence in 19 free Korean typefaces and kept one.")}</p>
            <div className="picks">
              <ul className="faces" aria-label={L("써 본 글꼴 19개", "The 19 faces tried")}>
                {faces.map((f) => (
                  <li key={f} lang="en" data-chosen={f === chosenFace ? "" : undefined}>
                    {f === chosenFace && <span className="dot" aria-hidden="true" />}
                    {f}
                    {f === chosenFace && <span className="sr">{L(" (골랐어요)", " (chosen)")}</span>}
                  </li>
                ))}
              </ul>
              <div className="comps">
                <p className="small">{L("첫 화면은 세 가지로 그려 보고 하나를 골랐어요.", "The first screen was drawn three ways. One was kept.")}</p>
                <ul>
                  {comps.map((c) => (
                    <li key={c.name[1]} data-chosen={c.chosen ? "" : undefined}>
                      {c.chosen && <span className="dot" aria-hidden="true" />}
                      {L(c.name[0], c.name[1])}
                      {c.chosen && <span className="sr">{L(" (골랐어요)", " (chosen)")}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="step wrap" id="review" aria-labelledby="review-title">
          <StepHead n={step("review")} id="review" line={steps[3].line} />
          <motion.div className="step-body" {...rise}>
            <figure className="said">
              <blockquote>
                <p>
                  {L(
                    "“섹션마다 모양이 똑같아요. 굵은 제목, 아이콘 줄, 작은 목업이 계속 반복돼서 크게 보이는 게 하나도 없어요.”",
                    "“Every section is the same module: a heavy headline, icon rows and a toy mockup, over and over. Nothing gets to be big.”",
                  )}
                </p>
              </blockquote>
              <figcaption className="small">{L("아무 설명도 못 들은 AI가 화면 캡처만 보고 짚은 것이에요. Ondra 소개 페이지를 맡긴 첫 판에서요.", "A fresh AI, told nothing, looking only at screenshots. This was its note on the first try at Ondra’s page.")}</figcaption>
            </figure>
          </motion.div>
        </section>

        <section className="step wrap" id="stop" aria-labelledby="stop-title">
          <StepHead n={step("stop")} id="stop" line={steps[4].line} />
          <motion.div className="step-body" {...rise}>
            <p className="note">{L("한 판이 끝나면 결과와 리뷰어의 말을 보여 주고 멈춰요. 디자인은 OMD가 정하고, 계속할지만 답하면 돼요.", "After each round it shows you the result and the reviewer’s words, then waits. It makes the design calls; you only say whether to go on.")}</p>
            <dl className="replies">
              <div>
                <dt>
                  <code>one more</code>
                </dt>
                <dd>{L("한 판 더 하고 다시 멈춰요.", "One more round, then it stops again.")}</dd>
              </div>
              <div>
                <dt>
                  <code>continue</code>
                </dt>
                <dd>
                  {L(
                    "리뷰어가 짚을 게 없거나, 전보다 낫지 않거나, 세 판째가 되면 멈춰요.",
                    "It keeps going until the reviewer finds nothing, a round is no better than the last, or it reaches round three.",
                  )}
                </dd>
              </div>
            </dl>
          </motion.div>
        </section>

        <section className="step install wrap" id="install" aria-labelledby="install-title">
          <h2 className="step-head" id="install-title">
            <span className="t">{L("개발하실 때 이거 한번 써 보십쇼.", "Next time you build a screen, give this a go.")}</span>
          </h2>
          <motion.div className="step-body" {...rise}>
            <div className="install-body">
              <InstallTabs />
              <HostCommands />
              <p className="small">{L("AI가 만든 화면은 다 똑같다는 글에 제가 단 답이었어요.", "That was my reply to a post saying every AI-made screen looks the same.")}</p>
            </div>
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
