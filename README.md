# S-Toolbox

A small, privacy-first personal utility box that runs completely in your browser.

![Custom Watermark Demo](./public/demo-watermark.gif)

## Why S-Toolbox?

Most quick online tools ask you to upload files to someone else's server, clutter the screen with ads, or track what you do. **S-Toolbox** takes the opposite approach:

- **Zero uploads**: Everything runs locally in your browser memory. Your images never leave your device.
- **Privacy by design**: Production builds enforce a strict `connect-src 'none'` Content Security Policy, and exported images automatically strip EXIF metadata (location, camera info, timestamps).
- **Tiny & offline-ready**: Built with Preact and TypeScript (~26 KB gzipped), installable as an offline PWA on desktop and mobile.

## What's Inside

- **Custom Watermark**: Drop, pick, or paste (`Ctrl+V`) images, crop right in the browser, and add custom text or logo watermarks. Supports 9-point snapping, freehand dragging on the preview, full-canvas tiling, max-edge resizing, local presets with JSON backup/restore, one-click clipboard copy, and batch `.zip` export.
- **Compress & Resize**: Quickly downscale large phone photos (`2048px` / `1920px` / `1600px` / `1280px`), pick WebP/JPEG/PNG quality, compare before-and-after file sizes, and download individually or as a batch `.zip`.

![Compress & Resize Demo](./public/demo-compress.gif)

- **Mobile-Friendly & Customizable**: Touch-safe slider steppers, mobile navigation drawer, English / Traditional Chinese (`zh-Hant`) switching, and light/dark themes that follow your system preference.

## Getting Started

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check and build to dist/
```

To re-record both demo GIFs automatically (requires `ffmpeg` and Edge/Chrome):

```bash
npm run demo:record
```
