# S-Toolbox

A minimal, privacy-first, offline-ready utility web app built with **Preact**, **TypeScript**, and **Vite**. Everything runs 100% client-side in browser memory—zero uploads, zero telemetry, and production builds enforce `connect-src 'none'`.

**Live App:** https://stoolbox.setsal.dev/

- **Bilingual UI**: Traditional Chinese (`zh-Hant`) & English (`en`)
- **Theme & Favorites**: Light/dark mode (follows system preference) and sidebar favorites pinning
- **Offline PWA**: Installable via `/sw.js` with strict `connect-src 'none'` CSP in production builds

## Built-in Tools

### Custom Watermark (`watermark`)
Crop images in-browser, apply text or logo watermarks (9-point snap, freehand drag, full-canvas tiling), resize, strip EXIF metadata, manage local JSON presets, copy to clipboard, or batch export `.zip`.

![Custom Watermark Demo](./public/demo-watermark.webp)

### Compress & Resize (`compress`)
Downscale large photos (`2048px` / `1920px` / `1600px` / `1280px`), pick WebP/JPEG/PNG quality, strip EXIF metadata, compare before/after sizes, and download individually or as a `.zip`.

![Compress & Resize Demo](./public/demo-compress.webp)

### Merge PDF (`pdf-merge`)
Losslessly combine multiple PDFs locally using `pdf-lib`, reorder files, and download directly with zero server uploads.

![Merge PDF Demo](./public/demo-pdf-merge.webp)

### TW Transfer (`tw-transfer`)
Organize Taiwan bank accounts and TWQR codes locally (`qrcode` / `jsqr`), import TWQR screenshots, export PNG transfer cards, or generate compressed share links.

![TW Transfer Demo](./public/demo-tw-transfer.webp)

## Development

```bash
npm install
npm run dev          # Start Vite dev server
npm run build        # Type-check (tsc -b) and build production bundle to dist/
npm run preview      # Preview production build locally
npm run demo:record  # Build and re-record all demo WebPs in public/ via Playwright (requires ffmpeg + Edge/Chrome)
```

## Project Structure

```text
src/
├── App.tsx           # Hash routing (#/<tool-id>), favorites, theme, locale, tool imports
├── main.tsx          # App mount & production service worker registration
├── core/             # Tool registry, i18n (zh-Hant / en), localStorage helpers, image/zip utils
├── shell/            # Shared UI (Layout, Home, DropZone, CropModal, SettingsModal, Icons)
├── styles/theme.css  # Design tokens & light/dark theme variables
└── tools/<tool-id>/  # Self-contained tool modules
```

## Adding a Tool

1. Create `src/tools/<tool-id>/<ToolName>Tool.tsx` and `src/tools/<tool-id>/index.ts` calling `registerTool(...)` from `src/core/registry.ts`.
2. Add any new icon to `src/shell/Icons.tsx` and bilingual strings to `src/core/i18n.ts` (or tool-local strings).
3. Import the tool in `src/App.tsx` (`import './tools/<tool-id>';`).
4. Run `npm run build` to verify TypeScript and strict CSP (`strictBuildCsp()` in `vite.config.ts`) compatibility.
