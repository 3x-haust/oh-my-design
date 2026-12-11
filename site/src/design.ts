import { cssVars, fonts } from "@axolotl/kit";

export const omdLight = {
  "page": "#f4f2ed",
  "panel": "#ebe8e1",
  "sheet": "#fdfcf9",
  "sheet-edge": "rgb(23 22 20 / 0.08)",
  "ink": "#171614",
  "ink-2": "#5f5c56",
  "ink-3": "#99958d",
  "line": "rgb(23 22 20 / 0.11)",
  "line-2": "rgb(23 22 20 / 0.2)",
  "bar": "#e4e1d9",
  "bar-2": "#d6d2c8",
  "pen": "#d63a1f",
  "pen-wash": "rgb(214 58 31 / 0.08)",
  "code": "#1c1b19",
  "code-ink": "#eeece6",
  "code-ink-2": "#8f8b83",
  "btn": "#e3e0d8",
  "btn-hover": "#d9d5cc",
  "shadow": "0 1px 0 rgb(255 255 255 / 0.7) inset, 0 0 0 1px rgb(23 22 20 / 0.07), 0 24px 48px -28px rgb(40 30 20 / 0.28)",
};

export const omdDark: Partial<typeof omdLight> = {
  "page": "#121110",
  "panel": "#1a1917",
  "sheet": "#1e1d1a",
  "sheet-edge": "rgb(255 255 255 / 0.07)",
  "ink": "#efede8",
  "ink-2": "#a29e96",
  "ink-3": "#6e6b65",
  "line": "rgb(255 255 255 / 0.09)",
  "line-2": "rgb(255 255 255 / 0.18)",
  "bar": "#2a2926",
  "bar-2": "#36342f",
  "pen": "#ff6a4c",
  "pen-wash": "rgb(255 106 76 / 0.1)",
  "code": "#0a0a09",
  "code-ink": "#eeece6",
  "code-ink-2": "#77736b",
  "btn": "#25241f",
  "btn-hover": "#2f2d28",
  "shadow": "0 0 0 1px rgb(255 255 255 / 0.06), 0 24px 48px -28px rgb(0 0 0 / 0.7)",
};

export const omd = { light: omdLight, dark: { ...omdLight, ...omdDark } };

export const omdCss = `
${cssVars({ ...omdLight, font: fonts.text, display: fonts.display, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(omdDark)}
}
`;
