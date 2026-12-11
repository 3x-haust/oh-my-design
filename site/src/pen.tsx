import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import styled from "styled-components";

import { ease, usePrefs } from "@axolotl/kit";

export const GITHUB = "https://github.com/3x-haust/oh-my-design";
export const NPM = "https://www.npmjs.com/package/@3xhaust/oh-my-design";

export function useL() {
  const lang = usePrefs((s) => s.lang);
  return <T,>(ko: T, en: T) => (lang === "ko" ? ko : en);
}

const shapes = {
  circle: "M78 6 C60 -2 18 0 6 14 C-4 26 10 42 44 44 C78 46 100 34 96 20 C93 9 74 3 50 4",
  strike: "M2 22 C30 21 62 19 98 15",
  cross: "M10 10 L90 40 M88 6 L12 44",
  scribble: "M2 30 C10 22 14 38 22 30 C30 22 34 38 42 30 C50 22 54 38 62 30 C70 22 74 38 82 30 C88 25 92 33 98 28",
};

export type PenShape = keyof typeof shapes;

export function PenStroke({ shape, delay = 0, className }: { shape: PenShape; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg className={className} viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true">
      <motion.path
        d={shapes[shape]}
        fill="none"
        stroke="var(--pen)"
        strokeWidth={shape === "scribble" ? 2 : 2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -60px 0px" }}
        transition={{ pathLength: { duration: shape === "circle" ? 0.9 : 0.5, delay, ease }, opacity: { duration: 0.01, delay } }}
      />
    </svg>
  );
}

export function Marked({
  shape,
  delay,
  note,
  children,
}: {
  shape: PenShape;
  delay?: number;
  note?: ReactNode;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <MarkBox data-shape={shape}>
      {children}
      <PenStroke shape={shape} delay={delay} className="pen" />
      {note && (
        <motion.span
          className="note"
          initial={reduce ? false : { opacity: 0, x: -6 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: (delay ?? 0) + 0.7, ease }}
        >
          {note}
        </motion.span>
      )}
    </MarkBox>
  );
}

const MarkBox = styled.span`
  position: relative;
  display: inline-block;

  .pen {
    position: absolute;
    pointer-events: none;
    overflow: visible;
  }
  &[data-shape="circle"] .pen { top: -0.6em; bottom: -0.65em; left: calc(-5% - 0.5em); right: calc(-5% - 0.5em); width: calc(110% + 1em); height: calc(100% + 1.25em); }
  &[data-shape="strike"] .pen { inset: 10% -6% 10% -6%; width: 112%; height: 80%; }
  &[data-shape="cross"] .pen { top: -10%; bottom: -10%; left: -25%; right: -25%; width: 150%; height: 120%; }
  &[data-shape="scribble"] .pen { left: -2%; right: -2%; bottom: -0.42em; width: 104%; height: 0.5em; }

  .note {
    position: absolute;
    left: calc(100% + 2.2em);
    top: 50%;
    translate: 0 -50%;
    white-space: nowrap;
    color: var(--pen);
    font-family: var(--font);
    font-weight: 600;
    letter-spacing: -0.01em;
    text-transform: none;
  }
  .note::before {
    content: "";
    position: absolute;
    right: calc(100% + 0.4em);
    top: 50%;
    width: 1.1em;
    height: 1.5px;
    background: var(--pen);
  }
`;

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="33" r="6.5" fill="currentColor" />
      <path
        d="M47 14 C36 7 15 10 9 24 C3 38 14 52 32 53 C50 54 60 43 57 29 C55 18 43 12 27 15"
        fill="none"
        stroke="var(--pen)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <Mark className="wordmark-mark" />
      <span>Oh My Design</span>
    </span>
  );
}
