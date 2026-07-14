<div align="center">

# ✦ Preact WASM Font Inspector

**A browser font engineering workbench for OpenType metadata, Unicode coverage, glyph outlines, variation axes, and real HarfBuzz shaping.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=ffffff)
![HarfBuzz WASM](https://img.shields.io/badge/HarfBuzz-WASM-a43e59?style=for-the-badge&logo=webassembly&logoColor=ffffff)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## ✨ Highlights

- **Local Font Loading:** Opens TTF, OTF, and WOFF files directly in the browser without uploading font data.
- **OpenType Metadata:** Reads family, style, version, file size, units per em, ascender, descender, glyph count, Unicode mappings, and table inventory.
- **Real HarfBuzz WASM:** Shapes preview text with the bundled HarfBuzz WebAssembly runtime rather than approximating glyph placement.
- **Unicode Coverage:** Groups mapped code points into Basic Latin, Latin Extended, Greek, Cyrillic, Hebrew, Arabic, Symbols, CJK, and other coverage ranges.
- **Complete Mapping Search:** Searches all collected Unicode mappings by character, glyph name, and `U+` code.
- **Incremental Glyph Grid:** Renders mappings in batches of 320 to avoid placing thousands of glyph buttons in the DOM at once.
- **Glyph Inspector:** Displays the selected outline, character, glyph name, glyph ID, Unicode value, and horizontal advance.
- **Shaping Controls:** Supports automatic or explicit direction, language, script, preview size, and available OpenType feature tags.
- **Positioned Glyph Output:** Reports shaped glyph IDs, names, clusters, advances, and offsets in an exportable table.
- **Variable Font Axes:** Reads HarfBuzz axis metadata and applies selected variations to both shaping and browser font previews.
- **OpenType Feature Inventory:** Lists GSUB and GPOS features, supported scripts, and parsed font tables.
- **CSS Export:** Copies a ready-to-use `font-family` and `font-variation-settings` declaration.
- **Local Preview Persistence:** Saves the latest shaping text in IndexedDB through `idb-keyval`.
- **Responsive Engineering UI:** Keeps the profile, glyph surface, shaping controls, tables, and inspector contained on mobile and dense on desktop.

## 🧱 Project Structure

```text
public/
|-- favicon.svg
|-- sample-font.ttf
`-- sample-font-license.txt
src/
|-- app.tsx                       # font loading, workspace tabs, selection, axes, and CSS export
|-- main.tsx
|-- index.css
|-- components/
|   |-- glyph-grid.tsx            # searchable incremental Unicode mapping grid
|   `-- shaping-panel.tsx         # HarfBuzz controls, result table, and JSON export
`-- domain/
    |-- font-engine.ts            # OpenType parsing, HarfBuzz shaping, coverage, and outlines
    `-- types.ts
```

## 🛠️ Tech Stack

- Preact 10 with Vite 8
- TypeScript 6
- Tailwind CSS 4
- `harfbuzzjs`
- `opentype.js`
- Browser `FontFace` API
- `idb-keyval`
- `lucide-preact`

## 📦 Included Sample Data

- `public/sample-font.ttf` is DejaVu Sans and allows metadata, coverage, glyph, outline, table, and shaping workflows to run immediately.
- `public/sample-font-license.txt` preserves the sample font's separate copyright and license notice.
- The sample is a static font and intentionally has no variable axes; load a variable TTF or OTF to exercise axis controls.
- The sample contains thousands of Unicode mappings, making it useful for testing incremental glyph rendering and multiscript coverage.

## 🔤 Shaping Output

The browser preview uses the loaded font through the `FontFace` API. The result table is produced independently by HarfBuzz and exposes:

- Glyph ID and available glyph name
- Input cluster index
- Horizontal and vertical advances
- Horizontal and vertical offsets
- Direction, language, script, and active feature context in the exported JSON

This makes ligatures, kerning, script behavior, and directionality directly inspectable without a backend.

## 🚀 Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## 🔌 Extension Notes & Nuances

- Imported font bytes and all inspection results remain inside the browser.
- opentype.js parses metadata, glyph names, and vector outlines while HarfBuzz owns shaping and positioned-glyph output.
- Glyph count and Unicode mapping count are different: one glyph can be unmapped or reached through shaping rather than a direct code point.
- The glyph map contains Unicode-mapped characters and initially renders 320 items; **Load more** reveals additional batches without losing search coverage.
- Searching operates on the complete collected mapping list, not only the currently rendered batch.
- Variation values are applied to HarfBuzz and reflected in the CSS preview through `font-variation-settings`.
- WOFF2 is intentionally not accepted because the current opentype.js workflow does not decode WOFF2 containers.
- Some fonts do not expose friendly glyph names; those entries fall back to stable `gid` labels.
- Browser CSS shaping and HarfBuzz table output are shown as complementary views and may differ when browser-specific font fallback is involved.
- Clipboard access for CSS export depends on the browser's secure-context and permission behavior.
- The UI is responsive, with a fixed-height internally scrolling glyph workspace to prevent very large fonts from creating enormous mobile pages.

## 🧪 Build & Checks

```bash
npm run build
npm run preview
```

The production build validates TypeScript and emits HarfBuzz as a separate WebAssembly asset. Keep the bundled sample font license alongside the font file when redistributing the repository.

## 🌐 Vercel Deployment

The repository includes a Vite-ready `vercel.json` with SPA rewrites.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 📄 License

MIT License. See [LICENSE](./LICENSE). The bundled DejaVu Sans sample retains the separate terms in [public/sample-font-license.txt](./public/sample-font-license.txt).
