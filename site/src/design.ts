import { cssVars, fonts } from "@axolotl/kit";

export const omdLight = {
  "page": "#f2d7d0",
  "paper": "#f8e9e4",
  "sunk": "#eac8bf",
  "ink": "#2b0f0d",
  "ink-2": "#5c2f29",
  "ink-3": "#8a5a51",
  "rule": "#2b0f0d",
  "line": "rgb(43 15 13 / 0.14)",
  "line-2": "rgb(43 15 13 / 0.34)",
  "mark": "#c2301a",
  "band": "#2b0f0d",
  "band-ink": "#f3d6d0",
  "band-ink-2": "#c79d94",
  "hover": "rgb(43 15 13 / 0.05)",
  "shot-edge": "rgb(43 15 13 / 0.18)",
};

export const omdDark: Partial<typeof omdLight> = {
  "page": "#1a0e0d",
  "paper": "#22130f",
  "sunk": "#2c1815",
  "ink": "#f3d6d0",
  "ink-2": "#d2aca4",
  "ink-3": "#a27c74",
  "rule": "#f3d6d0",
  "line": "rgb(243 214 208 / 0.13)",
  "line-2": "rgb(243 214 208 / 0.32)",
  "mark": "#ff6a4c",
  "band": "#f2d7d0",
  "band-ink": "#2b0f0d",
  "band-ink-2": "#7a4a42",
  "hover": "rgb(243 214 208 / 0.05)",
  "shot-edge": "rgb(243 214 208 / 0.16)",
};

export const omd = { light: omdLight, dark: { ...omdLight, ...omdDark } };

export const displayFamily = `"Galmuri11", ${fonts.mono}`;

export const omdCss = `
${cssVars({ ...omdLight, font: fonts.text, display: displayFamily, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(omdDark)}
}
`;
