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
  strike: "M1 25 C30 23 62 22 99 19",
  cross: "M10 10 L90 40 M88 6 L12 44",
  scribble: "M2 30 C10 22 14 38 22 30 C30 22 34 38 42 30 C50 22 54 38 62 30 C70 22 74 38 82 30 C88 25 92 33 98 28",
  stet: "M1 24 L99 24",
  bracket: "M60 2 C40 3 38 6 38 24 C38 42 40 45 60 46",
};

export type PenShape = keyof typeof shapes;

export function PenStroke({ shape, delay = 0, className }: { shape: PenShape; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg className={`pen ${className ?? ""}`} viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true">
      <motion.path
        d={shapes[shape]}
        fill="none"
        stroke="var(--pen)"
        strokeWidth={shape === "scribble" || shape === "stet" ? 2 : 2.4}
        strokeDasharray={shape === "stet" ? "1 7" : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -40px 0px" }}
        transition={{ pathLength: { duration: shape === "circle" ? 0.9 : 0.55, delay, ease }, opacity: { duration: 0.01, delay } }}
      />
    </svg>
  );
}

export function PenNote({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={`pen-note ${className ?? ""}`}
      aria-hidden="true"
      initial={reduce ? false : { opacity: 0, y: 4 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay, ease }}
    >
      {children}
    </motion.span>
  );
}

export function Marked({ shape, delay, children, className }: { shape: PenShape; delay?: number; children: ReactNode; className?: string }) {
  return (
    <MarkBox data-shape={shape} className={className}>
      {children}
      <PenStroke shape={shape} delay={delay} />
    </MarkBox>
  );
}

const MarkBox = styled.span`
  position: relative;
  display: inline-block;

  .pen { position: absolute; pointer-events: none; overflow: visible; }
  &[data-shape="circle"] .pen { top: -0.45em; bottom: -0.5em; left: calc(-5% - 0.45em); right: calc(-5% - 0.45em); width: calc(110% + 0.9em); height: calc(100% + 0.95em); }
  &[data-shape="strike"] .pen { top: 0; left: -3%; width: 106%; height: 100%; }
  &[data-shape="cross"] .pen { top: -10%; left: -25%; width: 150%; height: 120%; }
  &[data-shape="scribble"] .pen { left: -2%; bottom: -0.42em; width: 104%; height: 0.5em; }
  &[data-shape="stet"] .pen { left: 0; bottom: -0.12em; width: 100%; height: 0.3em; }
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
