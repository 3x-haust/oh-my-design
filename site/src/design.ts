import { cssVars, fonts } from "@axolotl/kit";

const flame = "linear-gradient(135deg, #ffb347 0%, #ff8a1f 30%, #ff4a1c 65%, #e0263f 100%)";

export const omdLight = {
  "page": "#fff4ec",
  "paper": "#fffaf6",
  "sunk": "#ffe3d0",
  "ink": "#0a0a0a",
  "ink-2": "#3b302b",
  "ink-3": "#7d6b61",
  "rule": "#0a0a0a",
  "line": "rgb(10 10 10 / 0.12)",
  "line-2": "rgb(10 10 10 / 0.32)",
  "mark": "#ff4a1c",
  "band": flame,
  "band-ink": "#0a0a0a",
  "band-ink-2": "rgb(10 10 10 / 0.68)",
  "hover": "rgb(10 10 10 / 0.05)",
  "shot-edge": "rgb(10 10 10 / 0.16)",
};

export const omdDark: Partial<typeof omdLight> = {
  "page": "#0d0a09",
  "paper": "#17120f",
  "sunk": "#221a15",
  "ink": "#fff4ec",
  "ink-2": "#dccbbf",
  "ink-3": "#9e8a7e",
  "rule": "#fff4ec",
  "line": "rgb(255 244 236 / 0.12)",
  "line-2": "rgb(255 244 236 / 0.3)",
  "mark": "#ff8a1f",
  "band": flame,
  "band-ink": "#0a0a0a",
  "band-ink-2": "rgb(10 10 10 / 0.68)",
  "hover": "rgb(255 244 236 / 0.05)",
  "shot-edge": "rgb(255 244 236 / 0.14)",
};

export const omd = { light: omdLight, dark: { ...omdLight, ...omdDark } };

export const displayFamily = `"Galmuri11", ${fonts.mono}`;

export const omdCss = `
${cssVars({ ...omdLight, font: fonts.text, display: displayFamily, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(omdDark)}
}
`;
