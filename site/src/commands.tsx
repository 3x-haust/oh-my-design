import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import styled from "styled-components";

import { ease } from "@axolotl/kit";

import { useL } from "./pen";

const hosts = [
  { id: "claude", name: "Claude Code", cmd: "/oh-my-design:ultradesign" },
  { id: "codex", name: "Codex", cmd: "$omd-ultradesign" },
  { id: "pi", name: "Pi", cmd: "/skill:omd-ultradesign" },
] as const;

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

export function CommandBox({ id }: { id: string }) {
  const L = useL();
  const [host, setHost] = useState<(typeof hosts)[number]["id"]>("claude");
  const { done, copy } = useCopy();
  const current = hosts.find((h) => h.id === host)!;
  return (
    <Box>
      <div className="hosts" role="tablist" aria-label={L("쓰는 도구", "Your agent")}>
        {hosts.map((h) => (
          <button
            key={h.id}
            type="button"
            role="tab"
            id={`${id}-${h.id}`}
            aria-selected={h.id === host}
            aria-controls={`${id}-panel`}
            onClick={() => setHost(h.id)}
          >
            {h.id === host && <motion.span layoutId={`${id}-on`} className="on" transition={{ duration: 0.35, ease }} />}
            <span className="label">{h.name}</span>
          </button>
        ))}
      </div>
      <div className="line" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${host}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.code
            key={host}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease }}
          >
            {current.cmd} <span className="ph">{L("<요청>", "<request>")}</span>
          </motion.code>
        </AnimatePresence>
        <button type="button" className="copy" onClick={() => copy(host, `${current.cmd} `)}>
          {done === host ? L("복사했어요", "Copied") : L("복사", "Copy")}
        </button>
      </div>
    </Box>
  );
}

const Box = styled.div`
  width: 100%;
  max-width: 560px;
  text-align: left;
  border-radius: 16px;
  background: var(--code);
  color: var(--code-ink);
  padding: 6px;

  .hosts { display: flex; gap: 2px; padding: 2px; }
  .hosts button { position: relative; border: 0; background: none; color: var(--code-ink-2); font: 500 13.5px/1 var(--font); padding: 9px 13px; border-radius: 10px; cursor: pointer; transition: color 0.15s; }
  .hosts button:hover, .hosts button[aria-selected="true"] { color: var(--code-ink); }
  .hosts .on { position: absolute; inset: 0; border-radius: 10px; background: rgb(255 255 255 / 0.09); }
  .hosts .label { position: relative; }

  .line { display: flex; align-items: center; gap: 12px; margin-top: 4px; padding: 16px 10px 16px 16px; border-radius: 11px; background: rgb(255 255 255 / 0.04); min-height: 62px; }
  code { flex: 1; min-width: 0; font: 500 16px/1.4 var(--mono); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ph { color: var(--code-ink-2); white-space: nowrap; }
  .copy { flex: none; border: 0; border-radius: 9px; padding: 0 14px; height: 32px; background: rgb(255 255 255 / 0.1); color: var(--code-ink); font: 600 13px/1 var(--font); cursor: pointer; transition: background 0.15s; }
  .copy:hover { background: rgb(255 255 255 / 0.16); }

  @media (max-width: 640px) {
    .line { padding: 14px 8px 14px 12px; gap: 8px; }
    code { font-size: 13px; white-space: normal; }
    .copy { padding: 0 11px; }
    .hosts button { padding: 9px 10px; font-size: 13px; }
  }
`;

type Install = { id: string; name: [string, string]; code: string };

const installs: Install[] = [
  { id: "npm", name: ["npm", "npm"], code: "npm install -g @3xhaust/oh-my-design\noh-my-design install\noh-my-design doctor" },
  { id: "pi", name: ["Pi 호환 호스트", "Pi-compatible hosts"], code: "pi install npm:@3xhaust/oh-my-design" },
  { id: "claude", name: ["Claude Code 마켓플레이스", "Claude Code marketplace"], code: "/plugin marketplace add 3x-haust/oh-my-design\n/plugin install oh-my-design@omd" },
  {
    id: "source",
    name: ["소스에서", "From source"],
    code: "git clone https://github.com/3x-haust/oh-my-design\ncd oh-my-design\nnpm install\nnode bin/omd-install.ts install",
  },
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
          <motion.pre
            key={tab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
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
  .tabs { display: flex; flex-wrap: wrap; gap: 4px 22px; border-bottom: 1px solid var(--line); }
  .tabs button { position: relative; border: 0; background: none; padding: 0 0 13px; color: var(--ink-3); font: 500 15px/1.3 var(--font); cursor: pointer; transition: color 0.15s; }
  .tabs button:hover { color: var(--ink-2); }
  .tabs button[aria-selected="true"] { color: var(--ink); }
  .tabs button[aria-selected="true"]::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 1.5px; background: var(--ink); }

  .code { position: relative; margin-top: 22px; border-radius: 16px; background: var(--code); color: var(--code-ink); min-height: 150px; }
  pre { margin: 0; padding: 26px 96px 26px 26px; font: 500 15px/1.9 var(--mono); white-space: pre; overflow-x: auto; }
  .prompt { display: inline-block; width: 1.6em; color: var(--code-ink-2); user-select: none; }
  .copy { position: absolute; top: 18px; right: 18px; border: 0; border-radius: 9px; padding: 0 14px; height: 32px; background: rgb(255 255 255 / 0.1); color: var(--code-ink); font: 600 13px/1 var(--font); cursor: pointer; }
  .copy:hover { background: rgb(255 255 255 / 0.16); }

  @media (max-width: 640px) {
    pre { padding: 20px 18px 64px; font-size: 12.5px; }
    .copy { top: auto; bottom: 14px; right: 14px; }
  }
`;
