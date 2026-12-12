import { useId } from "react";
import { usePrefs } from "@axolotl/kit";

export const GITHUB = "https://github.com/3x-haust/oh-my-design";
export const NPM = "https://www.npmjs.com/package/@3xhaust/oh-my-design";

export function useL() {
  const lang = usePrefs((s) => s.lang);
  return <T,>(ko: T, en: T) => (lang === "ko" ? ko : en);
}

export function Mark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const handles = [18.25, 92.25].flatMap((x) => [18.25, 92.25].map((y) => [x, y]));
  return (
    <svg className={className} viewBox="16 16 96 96" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}b`} x1="27" y1="27" x2="101" y2="101" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff8a1f" />
          <stop offset="1" stopColor="#ff4a1c" />
        </linearGradient>
        <radialGradient id={`${id}a`} cx="47.72" cy="46.24" r="42.92" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffd36a" />
          <stop offset="1" stopColor="#ffd36a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}r`} cx="86.2" cy="86.2" r="45.88" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e0263f" />
          <stop offset="1" stopColor="#e0263f" stopOpacity="0" />
        </radialGradient>
      </defs>
      {["b", "a", "r"].map((g) => (
        <rect key={g} x="27" y="27" width="74" height="74" fill={`url(#${id}${g})`} />
      ))}
      {handles.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="17.5" height="17.5" rx="3.15" fill="#0a0a0a" />
          <rect x={x + 3.3} y={y + 3.3} width="10.9" height="10.9" fill="#fff" />
        </g>
      ))}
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
