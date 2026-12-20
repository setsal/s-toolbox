import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const PAUSE = {
  TOOL_OPEN: 1000,
  QUICK: 850,
  STEP: 1150,
  READ: 1400,
  END: 1800,
};

async function installClickVisualizer(context) {
  await context.addInitScript(() => {
    const showClickIndicator = (x, y) => {
      if (!document.body) return;
      const ring = document.createElement('div');
      ring.style.cssText = [
        'position:fixed',
        `left:${x}px`,
        `top:${y}px`,
        'width:44px',
        'height:44px',
        'margin-left:-22px',
        'margin-top:-22px',
        'border-radius:9999px',
        'border:3px solid #facc15',
        'background:rgba(250,204,21,0.3)',
        'box-shadow:0 0 14px rgba(250,204,21,0.75)',
        'pointer-events:none',
        'z-index:2147483647',
      ].join(';');

      const dot = document.createElement('div');
      dot.style.cssText = [
        'position:fixed',
        `left:${x}px`,
        `top:${y}px`,
        'width:14px',
        'height:14px',
        'margin-left:-7px',
        'margin-top:-7px',
        'border-radius:9999px',
        'background:#facc15',
        'box-shadow:0 0 8px rgba(234,179,8,0.95)',
        'pointer-events:none',
        'z-index:2147483647',
      ].join(';');

      document.body.appendChild(ring);
      document.body.appendChild(dot);

      const cleanup = () => {
        ring.remove();
        dot.remove();
      };

      const anim = ring.animate(
        [
          { transform: 'scale(0.45)', opacity: 1 },
          { transform: 'scale(1.45)', opacity: 0 },
        ],
        { duration: 550, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
      );
      dot.animate(
        [
          { transform: 'scale(1)', opacity: 0.95 },
          { transform: 'scale(0.55)', opacity: 0 },
        ],
        { duration: 480, easing: 'ease-out', fill: 'forwards' }
      );

      anim.onfinish = cleanup;
      setTimeout(cleanup, 650);
    };

    window.addEventListener(
      'pointerdown',
      (e) => {
        if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
          showClickIndicator(e.clientX, e.clientY);
        }
      },
      { capture: true, passive: true }
    );

    window.addEventListener(
      'change',
      (e) => {
        const target = e.target;
        if (target instanceof HTMLSelectElement) {
          const rect = target.getBoundingClientRect();
          showClickIndicator(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
      },
      { capture: true, passive: true }
    );
  });
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function launchBrowser() {
  for (const channel of ['msedge', 'chrome', undefined]) {
    try {
      return await chromium.launch({
        headless: true,
        ...(channel ? { channel } : {}),
      });
    } catch {
      // try next channel
    }
  }
  throw new Error('No Chromium/Edge/Chrome browser available for Playwright');
}

async function createSamplePhoto(browser, outPath, width = 960, height = 600) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`
    <body style="margin:0;background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 48%,#0ea5e9 100%);height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;color:#fff;">
      <div style="width:78%;height:70%;border-radius:24px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.25);padding:48px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="font-size:24px;opacity:0.85;letter-spacing:2px;">SAMPLE PHOTOGRAPHY · ${width}×${height}</div>
        <div>
          <div style="font-size:56px;font-weight:700;margin-bottom:12px;">Mountain Horizon</div>
          <div style="font-size:24px;opacity:0.8;">100% Local Processing · Zero Upload</div>
        </div>
        <div style="display:flex;gap:16px;">
          <div style="width:110px;height:14px;border-radius:7px;background:rgba(255,255,255,0.45);"></div>
          <div style="width:60px;height:14px;border-radius:7px;background:rgba(255,255,255,0.25);"></div>
        </div>
      </div>
    </body>
  `);
  await page.screenshot({ path: outPath });
  await page.close();
}

function convertWebmToGif(rawVideoPath, outputGifPath, tmpDir) {
  const palettePath = path.join(tmpDir, `palette-${path.basename(outputGifPath, '.gif')}.png`);
  execFileSync(
    'ffmpeg',
    ['-y', '-i', rawVideoPath, '-vf', 'fps=10,scale=760:-1:flags=lanczos,palettegen=stats_mode=diff', palettePath],
    { stdio: 'ignore' }
  );
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      rawVideoPath,
      '-i',
      palettePath,
      '-lavfi',
      'fps=10,scale=760:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
      outputGifPath,
    ],
    { stdio: 'ignore' }
  );
  const sizeKb = (fs.statSync(outputGifPath).size / 1024).toFixed(1);
  console.log(`Generated ${outputGifPath} (${sizeKb} KB)`);
}

async function recordWatermarkDemo(browser, tmpDir) {
  const samplePng = path.join(tmpDir, 'sample-watermark.png');
  const videoDir = path.join(tmpDir, 'video-watermark');
  fs.mkdirSync(videoDir, { recursive: true });
  await createSamplePhoto(browser, samplePng, 960, 600);

  const context = await browser.newContext({
    viewport: { width: 1200, height: 740 },
    permissions: ['clipboard-read', 'clipboard-write'],
    recordVideo: { dir: videoDir, size: { width: 1200, height: 740 } },
  });
  await installClickVisualizer(context);

  const page = await context.newPage();
  await page.goto(`${BASE_URL}/#/watermark`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(PAUSE.TOOL_OPEN);

  await page.locator('input[type="file"]').first().setInputFiles(samplePng);
  await page.waitForSelector('canvas.wm-preview-canvas');
  await page.waitForTimeout(PAUSE.READ);

  const textInput = page.locator('#wm-text-input');
  await textInput.fill('© S-Toolbox 2026');
  await page.waitForTimeout(PAUSE.STEP);

  await page.locator('.segmented.cols-3 button').nth(1).click();
  await page.waitForTimeout(PAUSE.QUICK);

  const canvas = page.locator('canvas.wm-preview-canvas');
  const box = await canvas.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.28, box.y + box.height * 0.72, { steps: 24 });
    await page.mouse.up();
    await page.waitForTimeout(PAUSE.STEP);
  }

  await page.locator('.segmented.cols-3 button').nth(2).click();
  await page.waitForTimeout(PAUSE.READ);

  await page.locator('.segmented.cols-3 button').nth(0).click();
  await page.waitForTimeout(PAUSE.QUICK);
  await page.locator('.wm-stage button', { hasText: /複製到剪貼簿|Copy/ }).click();
  await page.waitForTimeout(PAUSE.END);

  const video = page.video();
  await context.close();

  const rawVideoPath = await video?.path();
  if (!rawVideoPath || !fs.existsSync(rawVideoPath)) {
    throw new Error('Playwright did not produce a watermark demo video');
  }
  convertWebmToGif(rawVideoPath, path.join(PUBLIC_DIR, 'demo-watermark.gif'), tmpDir);
}

async function recordCompressDemo(browser, tmpDir) {
  const samplePng = path.join(tmpDir, 'sample-large.png');
  const videoDir = path.join(tmpDir, 'video-compress');
  fs.mkdirSync(videoDir, { recursive: true });
  await createSamplePhoto(browser, samplePng, 2400, 1500);

  const context = await browser.newContext({
    viewport: { width: 1200, height: 740 },
    acceptDownloads: true,
    recordVideo: { dir: videoDir, size: { width: 1200, height: 740 } },
  });
  await installClickVisualizer(context);

  const page = await context.newPage();
  await page.goto(`${BASE_URL}/#/compress`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(PAUSE.TOOL_OPEN);

  // Upload large 2400x1500 photo
  await page.locator('input[type="file"]').first().setInputFiles(samplePng);
  await page.waitForSelector('.cmp-row');
  await page.waitForTimeout(PAUSE.READ);

  // Change max edge from 1920 to 1280 px
  await page.locator('#cmp-max-edge').selectOption('1280');
  await page.waitForTimeout(PAUSE.READ);

  // Switch format to JPEG then back to WebP
  await page.locator('#cmp-format').selectOption('image/jpeg');
  await page.waitForTimeout(PAUSE.STEP);
  await page.locator('#cmp-format').selectOption('image/webp');
  await page.waitForTimeout(PAUSE.STEP);

  // Click Download on the row
  await page.locator('.cmp-actions button.btn-primary').first().click();
  await page.waitForTimeout(PAUSE.END);

  const video = page.video();
  await context.close();

  const rawVideoPath = await video?.path();
  if (!rawVideoPath || !fs.existsSync(rawVideoPath)) {
    throw new Error('Playwright did not produce a compress demo video');
  }
  convertWebmToGif(rawVideoPath, path.join(PUBLIC_DIR, 'demo-compress.gif'), tmpDir);
}

async function createSamplePdf(outPath, title, pageCount) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for (let i = 1; i <= pageCount; i += 1) {
    const page = doc.addPage([595, 842]);
    page.drawText(`${title} - Page ${i}/${pageCount}`, {
      x: 60,
      y: 760,
      size: 20,
      font,
    });
  }
  const bytes = await doc.save();
  fs.writeFileSync(outPath, bytes);
}

async function recordPdfMergeDemo(browser, tmpDir) {
  const pdf1 = path.join(tmpDir, 'contract-part1.pdf');
  const pdf2 = path.join(tmpDir, 'appendix-part2.pdf');
  const videoDir = path.join(tmpDir, 'video-pdf-merge');
  fs.mkdirSync(videoDir, { recursive: true });
  await createSamplePdf(pdf1, 'Contract Part 1', 2);
  await createSamplePdf(pdf2, 'Appendix Part 2', 3);

  const context = await browser.newContext({
    viewport: { width: 1200, height: 740 },
    acceptDownloads: true,
    recordVideo: { dir: videoDir, size: { width: 1200, height: 740 } },
  });
  await installClickVisualizer(context);

  const page = await context.newPage();
  await page.goto(`${BASE_URL}/#/pdf-merge`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(PAUSE.TOOL_OPEN);

  // Upload two sample PDFs
  await page.locator('input[type="file"]').first().setInputFiles([pdf1, pdf2]);
  await page.waitForSelector('.cmp-row');
  await page.waitForTimeout(PAUSE.READ);

  // Move second file up to demonstrate reordering
  await page.locator('.cmp-row').nth(1).locator('button').first().click();
  await page.waitForTimeout(PAUSE.STEP);

  // Customize output filename
  const nameInput = page.locator('#pdf-output-name');
  await nameInput.fill('merged-report.pdf');
  await page.waitForTimeout(PAUSE.STEP);

  // Click Merge & Download
  await page.locator('.cmp-controls button.btn-primary').click();
  await page.waitForSelector('.status-pill.success');
  await page.waitForTimeout(PAUSE.END);

  const video = page.video();
  await context.close();

  const rawVideoPath = await video?.path();
  if (!rawVideoPath || !fs.existsSync(rawVideoPath)) {
    throw new Error('Playwright did not produce a pdf-merge demo video');
  }
  convertWebmToGif(rawVideoPath, path.join(PUBLIC_DIR, 'demo-pdf-merge.gif'), tmpDir);
}

async function recordTwTransferDemo(browser, tmpDir) {
  const videoDir = path.join(tmpDir, 'video-tw-transfer');
  fs.mkdirSync(videoDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1200, height: 740 },
    permissions: ['clipboard-read', 'clipboard-write'],
    acceptDownloads: true,
    recordVideo: { dir: videoDir, size: { width: 1200, height: 740 } },
  });
  await installClickVisualizer(context);

  const page = await context.newPage();
  await page.goto(`${BASE_URL}/#/tw-transfer`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(PAUSE.TOOL_OPEN);

  // Fill card title & note
  const metaInputs = page.locator('.twt-meta-card input');
  await metaInputs.nth(0).fill('王小明的收款帳號');
  await metaInputs.nth(1).fill('轉帳後請告知末五碼');
  await page.waitForTimeout(PAUSE.STEP);

  // Add first account (822 - fake account)
  await page.locator('.twt-toolbar-actions button.btn-primary').click();
  await page.waitForSelector('.twt-form-card');
  await page.locator('.twt-form-card select').selectOption('822');
  const formInputs = page.locator('.twt-form-grid input[type="text"]');
  await formInputs.nth(0).fill('00001234567890');
  await formInputs.nth(1).fill('常用收款');
  await page.waitForTimeout(PAUSE.STEP);
  await page.locator('.twt-form-actions button[type="submit"]').click();
  await page.waitForTimeout(PAUSE.STEP);

  // Add second account (808 - fake account)
  await page.locator('.twt-toolbar-actions button.btn-primary').click();
  await page.waitForSelector('.twt-form-card');
  await page.locator('.twt-form-card select').selectOption('808');
  const formInputs2 = page.locator('.twt-form-grid input[type="text"]');
  await formInputs2.nth(0).fill('00009876543210');
  await formInputs2.nth(1).fill('分帳專用');
  await page.waitForTimeout(PAUSE.STEP);
  await page.locator('.twt-form-actions button[type="submit"]').click();
  await page.waitForTimeout(PAUSE.READ);

  // Preview shared card view
  await page.locator('.twt-share-bar button').nth(2).click();
  await page.waitForSelector('.twt-shared-topbar');
  await page.waitForTimeout(PAUSE.READ);

  // Click Copy Account on first shared card
  await page.locator('.twt-card .twt-copy-row button').nth(1).click();
  await page.waitForTimeout(PAUSE.END);

  const video = page.video();
  await context.close();

  const rawVideoPath = await video?.path();
  if (!rawVideoPath || !fs.existsSync(rawVideoPath)) {
    throw new Error('Playwright did not produce a tw-transfer demo video');
  }
  convertWebmToGif(rawVideoPath, path.join(PUBLIC_DIR, 'demo-tw-transfer.gif'), tmpDir);
}

async function main() {
  const target = process.argv[2] ?? 'all';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 's-toolbox-demo-'));
  const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const server = spawn(process.execPath, [viteBin, 'preview', '--port', String(PORT), '--host', '127.0.0.1'], {
    cwd: ROOT,
    stdio: 'ignore',
  });

  let browser;
  try {
    await waitForServer(BASE_URL);
    browser = await launchBrowser();

    if (target === 'all' || target === 'watermark') {
      await recordWatermarkDemo(browser, tmpDir);
    }
    if (target === 'all' || target === 'compress') {
      await recordCompressDemo(browser, tmpDir);
    }
    if (target === 'all' || target === 'pdf-merge') {
      await recordPdfMergeDemo(browser, tmpDir);
    }
    if (target === 'all' || target === 'tw-transfer') {
      await recordTwTransferDemo(browser, tmpDir);
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.kill();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
