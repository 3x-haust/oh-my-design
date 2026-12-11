import { cssVars, fonts } from "@axolotl/kit";

export const omdLight = {
  "page": "#f5f3ee",
  "sunk": "#ebe8e1",
  "ink": "#191813",
  "ink-2": "#5c5850",
  "ink-3": "#8c877e",
  "line": "rgb(25 24 19 / 0.12)",
  "line-2": "rgb(25 24 19 / 0.22)",
  "mark": "#d63a1f",
  "shot-edge": "rgb(25 24 19 / 0.1)",
  "shot-dim": "none",
};

export const omdDark: Partial<typeof omdLight> = {
  "page": "#121110",
  "sunk": "#1d1b19",
  "ink": "#eeece6",
  "ink-2": "#a9a49a",
  "ink-3": "#7a756c",
  "line": "rgb(238 236 230 / 0.12)",
  "line-2": "rgb(238 236 230 / 0.22)",
  "mark": "#ff6a4c",
  "shot-edge": "rgb(238 236 230 / 0.12)",
  "shot-dim": "brightness(0.9)",
};

export const omd = { light: omdLight, dark: { ...omdLight, ...omdDark } };

export const displayFamily = `"Gowun Batang", "AppleMyungjo", "Batang", serif`;

export const omdCss = `
${cssVars({ ...omdLight, font: fonts.text, display: displayFamily, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(omdDark)}
}
`;
