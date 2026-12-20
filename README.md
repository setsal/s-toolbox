# S-Toolbox

A small, privacy-first personal utility box that runs completely in your browser.

![S-Toolbox Demo](./public/demo-watermark.gif)

## Why S-Toolbox?

Most quick online tools ask you to upload files to someone else's server, clutter the screen with ads, or track what you do. **S-Toolbox** takes the opposite approach:

- **Zero uploads**: Everything runs locally in your browser memory. Your images never leave your device.
- **Privacy by design**: Production builds enforce a strict `connect-src 'none'` Content Security Policy, and exported images automatically strip EXIF metadata (location, camera info, timestamps).
- **Tiny & offline-ready**: Built with Preact and TypeScript (~20 KB gzipped), installable as an offline PWA.
- **Built to grow**: New tools plug into a simple registry, so adding utilities later stays clean and modular.

## What's Inside

- **Custom Watermark**: Drop, pick, or paste (`Ctrl+V`) images and add custom text or logo watermarks. Supports 9-point snapping, freehand dragging on the preview, full-canvas tiling, local presets with JSON backup/restore, one-click clipboard copy, and batch `.zip` export.
- **Bilingual & Theme-Aware**: Switch between English and Traditional Chinese (`zh-Hant`), with light and dark modes that follow your system preference.

## Getting Started

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check and build to dist/
```

To re-record the demo GIF automatically (requires `ffmpeg` and Edge/Chrome):

```bash
npm run demo:record
```
