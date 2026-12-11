import { cssVars, fonts } from "@axolotl/kit";

export const serif = `ui-serif, "New York", "Iowan Old Style", Georgia, "AppleMyungjo", "Noto Serif KR", "Nanum Myeongjo", serif`;

export const omdLight = {
  "page": "#f2ede2",
  "paper-2": "#ebe5d7",
  "ink": "#1b1915",
  "ink-2": "#4f4a40",
  "ink-3": "#8a8376",
  "rule": "#1b1915",
  "line": "rgb(27 25 21 / 0.16)",
  "line-2": "rgb(27 25 21 / 0.3)",
  "bar": "#ddd6c6",
  "bar-2": "#cfc7b4",
  "sheet": "#f7f3ea",
  "pen": "#d0361c",
  "pen-wash": "rgb(208 54 28 / 0.08)",
  "tmpl": "#6b5cf6",
};

export const omdDark: Partial<typeof omdLight> = {
  "page": "#15130f",
  "paper-2": "#1d1a15",
  "ink": "#e8e2d4",
  "ink-2": "#b2aa99",
  "ink-3": "#7a7365",
  "rule": "#e8e2d4",
  "line": "rgb(232 226 212 / 0.14)",
  "line-2": "rgb(232 226 212 / 0.28)",
  "bar": "#2c2820",
  "bar-2": "#3a3529",
  "sheet": "#1b1813",
  "pen": "#ff6a4c",
  "pen-wash": "rgb(255 106 76 / 0.1)",
  "tmpl": "#8b7fff",
};

export const omd = { light: omdLight, dark: { ...omdLight, ...omdDark } };

export const omdCss = `
${cssVars({ ...omdLight, font: fonts.text, serif, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(omdDark)}
}
`;
