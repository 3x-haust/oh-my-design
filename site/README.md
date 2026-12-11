# Oh My Design web

The Oh My Design page at https://axolotl.zip/oh-my-design. It is not a site of its own: the [axolotl](https://github.com/3x-haust/axolotl) site pulls this folder at build time and mounts it at `mount`.

## Contract

- `project.json`: name, mount path, colours, icons, the card on the company page, and the page's title, description and share image (ko, en).
- `src/index.tsx`: exports `routes`, a map from the path under the mount (`""` for the first page) to a React component.
- `public/`: files served at `/projects/oh-my-design/` (icons, share image, card shots).
- Code imports shared pieces only from `@axolotl/kit`. React, styled-components and motion come from the axolotl site.
- The page's own design tokens are in `src/design.ts`.

## Working on it

Keep `oh-my-design` and `axolotl` side by side (`~/Personal/oh-my-design`, `~/Personal/axolotl`). `npm run dev` in axolotl links this folder, so edits here show up live at http://localhost:4180/oh-my-design.

- Headline face: Galmuri11 (OFL, `public/fonts/OFL.txt`). `bash site/scripts/font.sh` (settings in `site/scripts/font.env`) rebuilds it with every character used in `src/` and `project.json`. Rerun it after changing copy.
- Type specimens on the page (Gothic A1, Gowun Batang, Song Myung, Dongle, Nanum Pen Script; OFL, licences beside each file): `bash site/scripts/specimens.sh` subsets them to the specimen words in `public/fonts/specimen/`.
- `node site/scripts/share-images.mjs`: redraws `public/og/home.png` and the PNG icons, and shoots the company-page card from the running dev server (`SITE_URL`, default http://localhost:4180).

A push to `main` that touches `site/` runs `.github/workflows/site.yml`. It writes this commit into axolotl's `projects.json`, and that commit deploys axolotl.zip.
