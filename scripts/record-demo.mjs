import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUTPUT_GIF = path.join(PUBLIC_DIR, 'demo-watermark.gif');
const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;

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

async function createSamplePhoto(browser, outPath) {
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
  await page.setContent(`
    <body style="margin:0;background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 48%,#0ea5e9 100%);height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;color:#fff;">
      <div style="width:760px;height:420px;border-radius:24px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.25);padding:40px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="font-size:18px;opacity:0.85;letter-spacing:2px;">SAMPLE PHOTOGRAPHY</div>
        <div>
          <div style="font-size:44px;font-weight:700;margin-bottom:10px;">Mountain Horizon</div>
          <div style="font-size:20px;opacity:0.8;">100% Local Processing · Zero Upload</div>
        </div>
        <div style="display:flex;gap:16px;">
          <div style="width:90px;height:12px;border-radius:6px;background:rgba(255,255,255,0.45);"></div>
          <div style="width:50px;height:12px;border-radius:6px;background:rgba(255,255,255,0.25);"></div>
        </div>
      </div>
    </body>
  `);
  await page.screenshot({ path: outPath });
  await page.close();
}

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 's-toolbox-demo-'));
  const samplePng = path.join(tmpDir, 'sample-photo.png');
  const videoDir = path.join(tmpDir, 'video');
  fs.mkdirSync(videoDir, { recursive: true });

  const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const server = spawn(process.execPath, [viteBin, 'preview', '--port', String(PORT), '--host', '127.0.0.1'], {
    cwd: ROOT,
    stdio: 'ignore',
  });

  let browser;
  try {
    await waitForServer(BASE_URL);
    browser = await launchBrowser();
    await createSamplePhoto(browser, samplePng);

    const context = await browser.newContext({
      viewport: { width: 1200, height: 740 },
      permissions: ['clipboard-read', 'clipboard-write'],
      recordVideo: {
        dir: videoDir,
        size: { width: 1200, height: 740 },
      },
    });

    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    // Navigate from Home to Custom Watermark tool
    await page.locator('.home-tool-card button.btn-primary').first().click();
    await page.waitForTimeout(500);

    // Upload sample photo
    await page.locator('input[type="file"]').first().setInputFiles(samplePng);
    await page.waitForSelector('canvas.wm-preview-canvas');
    await page.waitForTimeout(600);

    // Update watermark text
    const textInput = page.locator('.wm-controls input[type="text"]').nth(1);
    await textInput.fill('© S-Toolbox 2026');
    await page.waitForTimeout(500);

    // Switch to Free Drag and drag watermark on canvas
    await page.locator('.segmented.cols-3 button').nth(1).click();
    await page.waitForTimeout(350);

    const canvas = page.locator('canvas.wm-preview-canvas');
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.28, box.y + box.height * 0.72, { steps: 14 });
      await page.mouse.up();
      await page.waitForTimeout(550);
    }

    // Preview Full Tile briefly
    await page.locator('.segmented.cols-3 button').nth(2).click();
    await page.waitForTimeout(650);

    // Switch back to 9-Point Anchor and copy to clipboard
    await page.locator('.segmented.cols-3 button').nth(0).click();
    await page.waitForTimeout(450);
    await page.locator('.wm-stage button', { hasText: /複製到剪貼簿|Copy/ }).click();
    await page.waitForTimeout(900);

    const video = page.video();
    await context.close();

    const rawVideoPath = await video?.path();
    if (!rawVideoPath || !fs.existsSync(rawVideoPath)) {
      throw new Error('Playwright did not produce a recorded video');
    }

    // Convert WebM -> optimized GIF using ffmpeg two-pass diff palette
    const palettePath = path.join(tmpDir, 'palette.png');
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
        OUTPUT_GIF,
      ],
      { stdio: 'ignore' }
    );

    const sizeKb = (fs.statSync(OUTPUT_GIF).size / 1024).toFixed(1);
    console.log(`Generated ${OUTPUT_GIF} (${sizeKb} KB)`);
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
