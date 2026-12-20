import type { AnchorPosition, WatermarkConfig } from './types';

function getAnchorCoordinates(
  anchor: AnchorPosition,
  width: number,
  height: number,
  margin: number
): { x: number; y: number } {
  const col = anchor.includes('left') ? 0 : anchor.includes('right') ? 2 : 1;
  const row = anchor.startsWith('top') ? 0 : anchor.startsWith('bottom') ? 2 : 1;

  const x = col === 0 ? margin : col === 2 ? width - margin : width / 2;
  const y = row === 0 ? margin : row === 2 ? height - margin : height / 2;
  return { x, y };
}

function drawStamp(
  ctx: CanvasRenderingContext2D,
  config: WatermarkConfig,
  shortEdge: number,
  logoImg: HTMLImageElement | null,
  centerAlign: boolean
): void {
  if (config.kind === 'image' && logoImg && logoImg.naturalWidth > 0) {
    const targetW = Math.max(12, (shortEdge * config.logoScalePct) / 100);
    const ratio = logoImg.naturalHeight / logoImg.naturalWidth;
    const targetH = targetW * ratio;
    ctx.drawImage(logoImg, -targetW / 2, -targetH / 2, targetW, targetH);
    return;
  }

  const text = config.text.trim() || 'Watermark';
  const fontSize = Math.max(10, Math.round((shortEdge * config.fontSizePct) / 100));
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = centerAlign ? 'center' : 'center';

  if (config.shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = Math.max(2, fontSize * 0.14);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(1, fontSize * 0.05);
  } else {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  }

  ctx.fillStyle = config.color;
  ctx.fillText(text, 0, 0);
}

function measureStampSize(
  ctx: CanvasRenderingContext2D,
  config: WatermarkConfig,
  shortEdge: number,
  logoImg: HTMLImageElement | null
): { w: number; h: number } {
  if (config.kind === 'image' && logoImg && logoImg.naturalWidth > 0) {
    const targetW = Math.max(12, (shortEdge * config.logoScalePct) / 100);
    const targetH = targetW * (logoImg.naturalHeight / logoImg.naturalWidth);
    return { w: targetW, h: targetH };
  }

  const text = config.text.trim() || 'Watermark';
  const fontSize = Math.max(10, Math.round((shortEdge * config.fontSizePct) / 100));
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", sans-serif`;
  const metrics = ctx.measureText(text);
  return { w: metrics.width, h: fontSize };
}

/**
 * Renders the source image onto a fresh Canvas with the configured watermark.
 * Drawing onto a new Canvas also strips EXIF/metadata by design.
 */
export function renderWatermarkedCanvas(
  sourceImg: HTMLImageElement,
  config: WatermarkConfig,
  logoImg: HTMLImageElement | null,
  targetCanvas?: HTMLCanvasElement
): HTMLCanvasElement {
  const canvas = targetCanvas ?? document.createElement('canvas');
  const width = sourceImg.naturalWidth;
  const height = sourceImg.naturalHeight;

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(sourceImg, 0, 0, width, height);

  const shortEdge = Math.min(width, height);
  const rad = (config.rotation * Math.PI) / 180;

  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0.05, config.opacity));

  if (config.layout === 'tile') {
    const stamp = measureStampSize(ctx, config, shortEdge, logoImg);
    const gap = Math.max(24, (shortEdge * config.tileSpacingPct) / 100);
    const stepX = Math.max(stamp.w + gap, gap * 1.5);
    const stepY = Math.max(stamp.h + gap, gap * 1.5);
    const diag = Math.hypot(width, height);

    ctx.translate(width / 2, height / 2);
    ctx.rotate(rad);

    for (let y = -diag / 2; y <= diag / 2; y += stepY) {
      for (let x = -diag / 2; x <= diag / 2; x += stepX) {
        ctx.save();
        ctx.translate(x, y);
        drawStamp(ctx, config, shortEdge, logoImg, true);
        ctx.restore();
      }
    }
  } else if (config.layout === 'free') {
    const fx = Number.isFinite(config.freeX) ? config.freeX : 0.5;
    const fy = Number.isFinite(config.freeY) ? config.freeY : 0.5;
    ctx.translate(width * fx, height * fy);
    ctx.rotate(rad);
    drawStamp(ctx, config, shortEdge, logoImg, true);
  } else {
    const margin = (shortEdge * config.marginPct) / 100;
    const stamp = measureStampSize(ctx, config, shortEdge, logoImg);
    const anchorPt = getAnchorCoordinates(config.anchor, width, height, margin);

    // Offset inward from edges based on anchor alignment so stamps never clip outside
    let cx = anchorPt.x;
    let cy = anchorPt.y;
    if (config.anchor.includes('left')) cx += stamp.w / 2;
    else if (config.anchor.includes('right')) cx -= stamp.w / 2;

    if (config.anchor.startsWith('top')) cy += stamp.h / 2;
    else if (config.anchor.startsWith('bottom')) cy -= stamp.h / 2;

    ctx.translate(cx, cy);
    ctx.rotate(rad);
    drawStamp(ctx, config, shortEdge, logoImg, true);
  }

  ctx.restore();
  return canvas;
}
