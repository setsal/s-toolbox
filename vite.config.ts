import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';

const SITE_URL = 'https://stoolbox.setsal.dev';

interface PageSeoMeta {
  route: string;
  title: string;
  description: string;
  image: string;
}

const PAGES: PageSeoMeta[] = [
  {
    route: '/',
    title: 'S-Toolbox — 極簡安全工具箱',
    description:
      '極簡、安全、100% 本地運算的瀏覽器工具箱，提供圖片浮水印、圖片壓縮、PDF 合併與台灣轉帳小卡，所有檔案絕不上傳伺服器。',
    image: `${SITE_URL}/og/home.png`,
  },
  {
    route: '/watermark',
    title: '客製化浮水印 — S-Toolbox',
    description:
      '本地即時裁切圖片、加上自訂文字或 Logo 浮水印，並可縮圖與清除 EXIF 匯出，100% 瀏覽器本地處理。',
    image: `${SITE_URL}/og/watermark.png`,
  },
  {
    route: '/compress',
    title: '圖片壓縮與縮放 — S-Toolbox',
    description:
      '將手機大圖快速縮小尺寸並壓縮體積，自動清除 EXIF 隱私資訊，100% 本地運算零上傳。',
    image: `${SITE_URL}/og/compress.png`,
  },
  {
    route: '/pdf-merge',
    title: '合併 PDF — S-Toolbox',
    description:
      '純前端無損合併多個 PDF 檔案，支援調整順序後直接下載，絕不上傳伺服器。',
    image: `${SITE_URL}/og/pdf-merge.png`,
  },
  {
    route: '/tw-transfer',
    title: '台灣轉帳小卡 — S-Toolbox',
    description:
      '整理多組台灣銀行收款帳號與 TWQR，一鍵匯出收款圖卡或壓縮分享連結，全程本機處理。',
    image: `${SITE_URL}/og/tw-transfer.png`,
  },
];

function escapeAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function applyPageSeo(html: string, page: PageSeoMeta): string {
  const url = `${SITE_URL}${page.route}`;
  const title = escapeAttr(page.title);
  const desc = escapeAttr(page.description);
  const image = escapeAttr(page.image);

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${desc}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${url}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${title}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${desc}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${url}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image" content="${image}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${title}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${desc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image" content="${image}" />`
    );
}

function strictBuildCsp(): Plugin {
  return {
    name: 'strict-build-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        "connect-src 'self' ws: wss:;",
        "connect-src 'none';"
      );
    },
  };
}

function seoAndSwBuildPlugin(): Plugin {
  let outDir = 'dist';

  return {
    name: 'seo-and-sw-build',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      // 1. Stamp Service Worker cache version with unique build hash
      const swPath = path.join(outDir, 'sw.js');
      if (fs.existsSync(swPath)) {
        const buildHash = Date.now().toString(36);
        const swContent = fs.readFileSync(swPath, 'utf8');
        fs.writeFileSync(swPath, swContent.replaceAll('__BUILD_HASH__', buildHash), 'utf8');
      }

      // 2. Generate per-route static HTML files for SEO & social link previews
      const indexPath = path.join(outDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        const baseHtml = fs.readFileSync(indexPath, 'utf8');
        for (const page of PAGES) {
          const targetHtml = applyPageSeo(baseHtml, page);
          if (page.route === '/') {
            fs.writeFileSync(indexPath, targetHtml, 'utf8');
          } else {
            const routeDir = path.join(outDir, page.route.replace(/^\//, ''));
            fs.mkdirSync(routeDir, { recursive: true });
            fs.writeFileSync(path.join(routeDir, 'index.html'), targetHtml, 'utf8');
          }
        }
      }

      // 3. Generate sitemap.xml
      const today = new Date().toISOString().slice(0, 10);
      const urlsXml = PAGES.map(
        (p) =>
          `  <url>\n    <loc>${SITE_URL}${p.route}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`
      ).join('\n');
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [preact(), strictBuildCsp(), seoAndSwBuildPlugin()],
  build: {
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
  },
});
