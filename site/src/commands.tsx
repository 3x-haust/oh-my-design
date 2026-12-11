import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import styled from "styled-components";

import { ease } from "@axolotl/kit";

import { useL } from "./ui";

const hosts = [
  { id: "claude", name: "Claude Code", cmd: "/oh-my-design:ultradesign" },
  { id: "codex", name: "Codex", cmd: "$omd-ultradesign" },
  { id: "pi", name: "Pi", cmd: "/skill:omd-ultradesign" },
] as const;

type HostId = (typeof hosts)[number]["id"];

function useCopy() {
  const [done, setDone] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setDone(key);
      window.setTimeout(() => setDone((d) => (d === key ? null : d)), 1600);
    });
  };
  return { done, copy };
}

export function CommandPill() {
  const L = useL();
  const [host, setHost] = useState<HostId>("claude");
  const { done, copy } = useCopy();
  const current = hosts.find((h) => h.id === host)!;
  return (
    <Pill>
      <label className="host">
        <span className="sr">{L("쓰는 도구", "Your agent")}</span>
        <select value={host} onChange={(e) => setHost(e.target.value as HostId)}>
          {hosts.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </label>
      <span className="cmd">
        <AnimatePresence mode="wait" initial={false}>
          <motion.code
            key={host}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2, ease }}
          >
            {current.cmd} <span className="ph">{L("<요청>", "<request>")}</span>
          </motion.code>
        </AnimatePresence>
      </span>
      <button type="button" className="copy" onClick={() => copy(host, `${current.cmd} `)}>
        {done === host ? L("복사했어요", "Copied") : L("복사", "Copy")}
      </button>
    </Pill>
  );
}

const INSTALL = "npm i -g @3xhaust/oh-my-design && oh-my-design install";

export function InstallLine() {
  const L = useL();
  const { done, copy } = useCopy();
  return (
    <Pill className="solo">
      <span className="cmd">
        <code>
          <span className="ph" aria-hidden="true">$ </span>
          {INSTALL.split(" && ")[0]}
          <span className="then"> &amp;&amp; {INSTALL.split(" && ")[1]}</span>
        </code>
      </span>
      <button type="button" className="copy" onClick={() => copy("install", INSTALL)}>
        {done === "install" ? L("복사했어요", "Copied") : L("복사", "Copy")}
      </button>
    </Pill>
  );
}

const Pill = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  width: min(100%, 620px);
  margin: 0 auto;
  padding: 6px;
  border: 1px solid var(--line-2);
  border-radius: 999px;
  background: var(--panel);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
  text-align: left;

  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  .host { position: relative; flex: none; display: flex; align-items: center; }
  .host select {
    appearance: none;
    height: 44px;
    padding: 0 30px 0 18px;
    border: 0;
    border-radius: 999px;
    background: var(--sunk);
    color: var(--ink);
    font: 500 14px/1 var(--font);
    cursor: pointer;
  }
  .host svg { position: absolute; right: 12px; width: 12px; height: 12px; color: var(--ink-2); pointer-events: none; }

  .cmd { flex: 1; min-width: 0; padding: 0 10px; overflow: hidden; }
  &.solo .cmd { padding-left: 18px; }
  code { display: block; font: 500 15px/1.4 var(--mono); color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ph { color: var(--ink-3); }

  .copy {
    flex: none;
    height: 44px;
    min-width: 76px;
    padding: 0 20px;
    border: 0;
    border-radius: 999px;
    background: var(--btn);
    color: var(--btn-ink);
    font: 600 14.5px/1 var(--font);
    cursor: pointer;
    transition: opacity 0.15s;
  }
  .copy:hover { opacity: 0.86; }

  @media (max-width: 640px) {
    flex-wrap: wrap;
    border-radius: 24px;
    padding: 6px;
    .cmd, &.solo .cmd { order: -1; flex-basis: 100%; padding: 12px 12px 10px; }
    &.solo .copy { margin-left: auto; }
    code { font-size: 13.5px; white-space: normal; overflow-wrap: anywhere; }
    &.solo code { white-space: nowrap; }
    &.solo .then { display: block; padding-left: 1.2em; }
    .host { flex: 1; }
    .host select { width: 100%; }
  }
`;

type Install = { id: string; name: [string, string]; code: string };

const installs: Install[] = [
  { id: "npm", name: ["npm", "npm"], code: "npm install -g @3xhaust/oh-my-design\noh-my-design install\noh-my-design doctor" },
  { id: "claude", name: ["Claude Code 마켓플레이스", "Claude Code marketplace"], code: "/plugin marketplace add 3x-haust/oh-my-design\n/plugin install oh-my-design@omd" },
  { id: "pi", name: ["Pi", "Pi"], code: "pi install npm:@3xhaust/oh-my-design" },
];

export function InstallTabs() {
  const L = useL();
  const [tab, setTab] = useState("npm");
  const { done, copy } = useCopy();
  const current = installs.find((i) => i.id === tab)!;
  return (
    <Tabs>
      <div className="tabs" role="tablist" aria-label={L("설치 방법", "How to install")}>
        {installs.map((i) => (
          <button
            key={i.id}
            type="button"
            role="tab"
            id={`install-${i.id}`}
            aria-selected={i.id === tab}
            aria-controls="install-panel"
            onClick={() => setTab(i.id)}
          >
            {L(i.name[0], i.name[1])}
          </button>
        ))}
      </div>
      <div className="code" role="tabpanel" id="install-panel" aria-labelledby={`install-${tab}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.pre key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {current.code.split("\n").map((line) => (
              <span key={line}>
                <span className="prompt" aria-hidden="true">
                  {line.startsWith("/") ? "›" : "$"}
                </span>
                {line}
                {"\n"}
              </span>
            ))}
          </motion.pre>
        </AnimatePresence>
        <button type="button" className="copy" onClick={() => copy(tab, current.code)}>
          {done === tab ? L("복사했어요", "Copied") : L("복사", "Copy")}
        </button>
      </div>
    </Tabs>
  );
}

const Tabs = styled.div`
  .tabs { display: flex; flex-wrap: wrap; gap: 6px; }
  .tabs button {
    height: 34px;
    padding: 0 14px;
    border: 0;
    border-radius: 999px;
    background: none;
    color: var(--ink-2);
    font: 500 14px/1 var(--font);
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }
  .tabs button:hover { color: var(--ink); }
  .tabs button[aria-selected="true"] { background: var(--ink); color: var(--page); }

  .code { position: relative; margin-top: 14px; border-radius: 20px; background: var(--sunk); min-height: 132px; }
  pre { margin: 0; padding: 26px 100px 26px 26px; font: 500 14.5px/1.95 var(--mono); color: var(--ink); white-space: pre; overflow-x: auto; }
  .prompt { display: inline-block; width: 1.6em; color: var(--ink-3); user-select: none; }
  .copy {
    position: absolute;
    top: 18px;
    right: 18px;
    height: 32px;
    padding: 0 14px;
    border: 1px solid var(--line-2);
    border-radius: 999px;
    background: var(--page);
    color: var(--ink);
    font: 600 13px/1 var(--font);
    cursor: pointer;
  }
  .copy:hover { background: var(--panel); }

  @media (max-width: 640px) {
    pre { padding: 20px 18px 64px; font-size: 12.5px; }
    .copy { top: auto; bottom: 14px; right: 14px; }
  }
`;
