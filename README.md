# TimeAndWage.com

Free U.S. wage and hour calculators.

- `site/` – the live static website (Cloudflare Pages output directory, no build step)
- `design/` – page designs the site is generated from
- `tools/` – `build.js` regenerates `site/` from `design/`; `app.js` is the calculator runtime (also copied to `site/assets/app.js`)

Rebuild: `node tools/build.js` (fonts, images and icons in `site/` are kept as they are).
