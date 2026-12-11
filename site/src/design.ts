import { cssVars, fonts } from "@axolotl/kit";

export const omdLight = {
  "page": "#f4f2ed",
  "panel": "#fbfaf7",
  "sunk": "#ebe8e1",
  "ink": "#171614",
  "ink-2": "#5d5952",
  "ink-3": "#8f8a81",
  "line": "rgb(23 22 20 / 0.1)",
  "line-2": "rgb(23 22 20 / 0.18)",
  "btn": "#171614",
  "btn-ink": "#f4f2ed",
  "mark": "#d63a1f",
  "shot-edge": "rgb(23 22 20 / 0.12)",
  "shot-shade": "0 1px 2px rgb(23 22 20 / 0.06), 0 24px 60px -28px rgb(23 22 20 / 0.28)",
  "shot-dim": "none",
};

export const omdDark: Partial<typeof omdLight> = {
  "page": "#121110",
  "panel": "#1b1a18",
  "sunk": "#22201d",
  "ink": "#efede8",
  "ink-2": "#aaa59c",
  "ink-3": "#78736b",
  "line": "rgb(239 237 232 / 0.1)",
  "line-2": "rgb(239 237 232 / 0.18)",
  "btn": "#efede8",
  "btn-ink": "#121110",
  "mark": "#ff6a4c",
  "shot-edge": "rgb(239 237 232 / 0.14)",
  "shot-shade": "0 24px 60px -30px rgb(0 0 0 / 0.7)",
  "shot-dim": "brightness(0.84)",
};

export const omd = { light: omdLight, dark: { ...omdLight, ...omdDark } };

export const omdCss = `
${cssVars({ ...omdLight, font: fonts.text, display: `"OMD Myeongjo", "AppleMyungjo", "Batang", serif`, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(omdDark)}
}
`;
