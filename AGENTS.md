# AGENTS.md

Guidance for coding agents working in **S-Toolbox** (`s-toolbox`), a privacy-first, offline-ready personal utility web app built with Preact, TypeScript, and Vite.

## Commands

```bash
npm run dev          # Start Vite dev server
npm run build        # Run `tsc -b` type-check and build production bundle to dist/
npm run preview      # Preview the production build locally
npm run demo:record  # Build and re-record demo GIFs in public/ via Playwright (requires ffmpeg + Edge/Chrome)
```

- Always run `npm run build` after code changes to verify both TypeScript (`tsc -b`) and the Vite production build succeed.
- There is currently no unit test suite configured in `package.json`.

## Architecture & Directory Layout

- `index.html` — App entry HTML with strict Content Security Policy (`<meta http-equiv="Content-Security-Policy">`) and PWA manifest link.
- `vite.config.ts` — Vite + `@preact/preset-vite` config and `strictBuildCsp()` plugin, which rewrites `connect-src` to `'none'` during `vite build`.
- `src/main.tsx` — Mounts `<App />` and registers `/sw.js` in production (`import.meta.env.PROD`).
- `src/App.tsx` — Top-level state (hash routing `#/<tool-id>`, favorites, theme, locale), tool registration imports, and shell rendering.
- `src/core/` — Shared infrastructure:
  - `registry.ts` — `ToolboxPlugin` interface and `registerTool` / `getTools` / `getToolById`.
  - `i18n.ts` — Bilingual UI strings (`'zh-Hant'` default and `'en'`), `Messages` interface, and `MESSAGES` dictionary.
  - `storage.ts` — `localStorage` helpers (`loadLocalJson`, `saveLocalJson`, theme preference, favorites).
  - `image-pipeline.ts`, `zip.ts` — Shared client-side image processing and ZIP export utilities.
- `src/shell/` — Shared UI components (`Layout.tsx`, `Home.tsx`, `Icons.tsx`, `DropZone.tsx`, `RangeControl.tsx`, `CropModal.tsx`, `SettingsModal.tsx`).
- `src/styles/theme.css` — Global styles and light/dark theme tokens (`data-theme` on `<html>` or system preference).
- `src/tools/<tool-id>/` — Self-contained tool modules (`watermark`, `compress`, `pdf-merge`, `tw-transfer`).
- `public/` — Static assets, PWA files (`manifest.webmanifest`, `sw.js`, `icon.svg`), and demo GIFs.
- `scripts/record-demo.mjs` — Playwright script for generating demo GIFs.

## Key Constraints & Conventions

1. **Privacy & Strict CSP (`connect-src 'none'`)**:
   - Everything must run 100% client-side in browser memory. Never add network calls (`fetch` to external URLs, analytics, telemetry, external fonts, or CDN scripts).
   - Keep `index.html` CSP compatible with production `connect-src 'none'` enforced by `strictBuildCsp()` in `vite.config.ts`.
   - When handling user images or files, avoid leaking metadata (e.g., canvas re-encoding strips EXIF) and revoke object URLs when done.
2. **Preact & TypeScript**:
   - `tsconfig.json` uses `"strict": true`, `"jsx": "react-jsx"`, and `"jsxImportSource": "preact"`.
   - Import hooks from `'preact/hooks'` and types from `'preact'` (not `'react'`).
3. **Adding a New Tool**:
   - Create `src/tools/<tool-id>/` with `<ToolName>Tool.tsx` and `index.ts`.
   - Call `registerTool({ id, getName, getDescription, category, icon, component })` in `index.ts`.
   - Add a side-effect import `import './tools/<tool-id>';` in `src/App.tsx`.
   - Add any new icon to `src/shell/Icons.tsx`.
4. **Bilingual i18n (`zh-Hant` & `en`)**:
   - Every user-facing string should go through `Messages` in `src/core/i18n.ts` (or a tool-local typed string map like `src/tools/tw-transfer/strings.ts`) and support both `'zh-Hant'` and `'en'`.
5. **Styling & Accessibility**:
   - Reuse existing CSS variables in `src/styles/theme.css` so light/dark themes work consistently.
   - Ensure controls are usable on both desktop and mobile viewports.
