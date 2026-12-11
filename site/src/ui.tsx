import { usePrefs } from "@axolotl/kit";

export const GITHUB = "https://github.com/3x-haust/oh-my-design";
export const NPM = "https://www.npmjs.com/package/@3xhaust/oh-my-design";

export function useL() {
  const lang = usePrefs((s) => s.lang);
  return <T,>(ko: T, en: T) => (lang === "ko" ? ko : en);
}

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="33" r="6.5" fill="currentColor" />
      <path
        d="M47 14 C36 7 15 10 9 24 C3 38 14 52 32 53 C50 54 60 43 57 29 C55 18 43 12 27 15"
        fill="none"
        stroke="var(--mark)"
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
