import { cssVars, fonts } from "@axolotl/kit";

export const omdLight = {
  "page": "#f2d7d0",
  "sunk": "#eac8bf",
  "ink": "#2b0f0d",
  "ink-2": "#5c2f29",
  "ink-3": "#7d4c44",
  "rule": "#2b0f0d",
  "line": "rgb(43 15 13 / 0.16)",
  "line-2": "rgb(43 15 13 / 0.36)",
  "mark": "#c2301a",
  "hover": "rgb(43 15 13 / 0.05)",
};

export const omdDark: Partial<typeof omdLight> = {
  "page": "#1a0e0d",
  "sunk": "#281715",
  "ink": "#f3d6d0",
  "ink-2": "#d2aca4",
  "ink-3": "#a8827a",
  "rule": "#f3d6d0",
  "line": "rgb(243 214 208 / 0.14)",
  "line-2": "rgb(243 214 208 / 0.34)",
  "mark": "#ff6a4c",
  "hover": "rgb(243 214 208 / 0.05)",
};

export const omd = { light: omdLight, dark: { ...omdLight, ...omdDark } };

export const displayFamily = `"Galmuri11", ${fonts.mono}`;

export const omdCss = `
${cssVars({ ...omdLight, font: fonts.text, display: displayFamily, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(omdDark)}
}
`;
