import { useState, type ReactNode } from "react";
import styled from "styled-components";

import { useL } from "./ui";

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
    <Block>
      <p className="label">{L("먼저 깔고", "Install it")}</p>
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
        <pre>
          {current.code.split("\n").map((line) => (
            <span key={line}>
              <span className="prompt" aria-hidden="true">
                {line.startsWith("/") ? "›" : "$"}
              </span>
              {line}
              {"\n"}
            </span>
          ))}
        </pre>
        <button type="button" className="copy" onClick={() => copy(tab, current.code)}>
          {done === tab ? L("복사했어요", "Copied") : L("복사", "Copy")}
        </button>
      </div>
      <p className="note">
        {L<ReactNode>(
          "이름이 같은 다른 패키지가 있어요. 꼭 @3xhaust/가 붙은 걸로 깔아 주세요.",
          <>
            Install the one under @3xhaust/. The plain <span className="nw">oh-my-design</span> on npm is someone else’s.
          </>,
        )}
      </p>
    </Block>
  );
}

const hosts = [
  { id: "claude", name: "Claude Code", cmd: "/oh-my-design:ultradesign" },
  { id: "codex", name: "Codex", cmd: "$omd-ultradesign" },
  { id: "pi", name: "Pi", cmd: "/skill:omd-ultradesign" },
] as const;

export function HostCommands() {
  const L = useL();
  const { done, copy } = useCopy();
  return (
    <Block>
      <p className="label">{L("쓰는 AI에서 이렇게 맡겨요", "Then ask from your agent")}</p>
      <ul className="hosts">
        {hosts.map((h) => (
          <li key={h.id}>
            <span className="host">{h.name}</span>
            <code>
              {h.cmd} <span className="ph">{L("<하고 싶은 것>", "<what you want>")}</span>
            </code>
            <button type="button" className="copy" onClick={() => copy(h.id, `${h.cmd} `)} aria-label={L(`${h.name} 명령 복사`, `Copy the ${h.name} command`)}>
              {done === h.id ? L("복사했어요", "Copied") : L("복사", "Copy")}
            </button>
          </li>
        ))}
      </ul>
    </Block>
  );
}

const Block = styled.div`
  .label { margin-bottom: 14px; font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-3); }

  .tabs { display: flex; flex-wrap: wrap; gap: 24px; margin-bottom: 14px; }
  .tabs button {
    padding: 4px 0;
    border: 0;
    background: none;
    color: var(--ink-3);
    font: 400 14px/1.5 var(--font);
    letter-spacing: 0;
    cursor: pointer;
    transition: color 0.15s;
  }
  .tabs button:hover { color: var(--ink-2); }
  .tabs button[aria-selected="true"] { color: var(--ink); }

  .code { position: relative; border-radius: 8px; background: var(--sunk); }
  pre { margin: 0; padding: 22px 96px 22px 22px; font: 400 14px/1.9 var(--mono); color: var(--ink); white-space: pre; overflow-x: auto; }
  .note { margin-top: 12px; font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-3); }
  .prompt { display: inline-block; width: 1.6em; color: var(--ink-3); user-select: none; }

  .copy {
    padding: 4px 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 500 14px/1.5 var(--font);
    letter-spacing: 0;
    cursor: pointer;
    transition: color 0.15s;
  }
  .copy:hover { color: var(--ink); }
  .code .copy { position: absolute; top: 18px; right: 22px; }

  .hosts { border-top: 1px solid var(--line); }
  .hosts li { display: grid; grid-template-columns: 120px minmax(0, 1fr) auto; gap: 16px; align-items: baseline; padding: 14px 0; border-bottom: 1px solid var(--line); }
  .host { font-size: 14px; line-height: 1.5; letter-spacing: 0; color: var(--ink-2); }
  .hosts code { color: var(--ink); overflow-wrap: anywhere; }
  .ph { color: var(--ink-3); font-family: var(--font); }

  @media (max-width: 640px) {
    pre { padding: 18px 16px 52px; font-size: 12.5px; }
    .tabs button { padding: 12px; margin: -8px -12px; }
    .copy { padding: 12px; }
    .code .copy { top: auto; bottom: 4px; right: 4px; }
    .hosts li { grid-template-columns: minmax(0, 1fr) auto; gap: 2px 12px; }
    .host { grid-column: 1; }
    .hosts code { grid-column: 1; grid-row: 2; font-size: 12.5px; }
    .hosts .copy { grid-column: 2; grid-row: 1 / span 2; align-self: center; margin: -12px; }
  }
`;
