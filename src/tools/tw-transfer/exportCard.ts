import { renderQrToCanvas } from './qr';
import type { TransferAccount } from './types';

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

export interface ExportCardOptions {
  title: string;
  note?: string;
  accounts: TransferAccount[];
  footerText: string;
  noQrText: string;
}

export async function exportTransferCardPng(opts: ExportCardOptions): Promise<void> {
  const { title, note, accounts, footerText, noQrText } = opts;
  if (accounts.length === 0) return;

  const cols = accounts.length === 1 ? 1 : 2;
  const width = cols === 1 ? 680 : 1080;
  const padX = 48;
  const gap = 28;
  const cardWidth = cols === 1 ? width - padX * 2 : (width - padX * 2 - gap) / 2;
  const hasAnyQr = accounts.some((a) => Boolean(a.qrPayload));
  const qrSize = cols === 1 ? 260 : 230;
  const cardHeight = hasAnyQr ? (cols === 1 ? 440 : 415) : 165;

  const headerHeight = note ? 132 : 98;
  const rows = Math.ceil(accounts.length / cols);
  const footerHeight = 64;
  const totalHeight = headerHeight + rows * cardHeight + Math.max(0, rows - 1) * gap + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Background
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, width, totalHeight);

  // Subtle top accent bar
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(0, 0, width, 8);

  const fontSans = '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
  const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 32px ${fontSans}`;
  ctx.textBaseline = 'top';
  ctx.fillText(truncateText(ctx, title || '收款帳號一覽', width - padX * 2), padX, 34);

  if (note) {
    ctx.fillStyle = '#475569';
    ctx.font = `400 18px ${fontSans}`;
    ctx.fillText(truncateText(ctx, note, width - padX * 2), padX, 78);
  }

  for (let i = 0; i < accounts.length; i++) {
    const acc = accounts[i];
    const row = Math.floor(i / cols);
    const col = i % cols;
    const x = padX + col * (cardWidth + gap);
    const y = headerHeight + row * (cardHeight + gap);

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#ffffff';
    drawRoundRect(ctx, x, y, cardWidth, cardHeight, 18);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, x, y, cardWidth, cardHeight, 18);
    ctx.stroke();

    const innerPad = 24;
    const cx = x + innerPad;
    let cy = y + innerPad;
    const innerW = cardWidth - innerPad * 2;

    // Bank code pill
    const codeText = acc.bankCode || '---';
    ctx.font = `700 17px ${fontMono}`;
    const codeW = Math.max(54, ctx.measureText(codeText).width + 20);
    ctx.fillStyle = '#e0f2fe';
    drawRoundRect(ctx, cx, cy, codeW, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#0369a1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(codeText, cx + codeW / 2, cy + 15);

    // Optional label on right
    let bankNameMaxW = innerW - codeW - 12;
    if (acc.label) {
      ctx.font = `600 14px ${fontSans}`;
      const labelText = truncateText(ctx, acc.label, 120);
      const labelW = ctx.measureText(labelText).width + 18;
      ctx.fillStyle = '#f1f5f9';
      drawRoundRect(ctx, cx + innerW - labelW, cy + 2, labelW, 26, 999);
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'center';
      ctx.fillText(labelText, cx + innerW - labelW / 2, cy + 15);
      bankNameMaxW -= labelW + 8;
    }

    // Bank name
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 20px ${fontSans}`;
    ctx.fillText(truncateText(ctx, acc.bankName || '銀行帳戶', bankNameMaxW), cx + codeW + 10, cy + 15);

    cy += 50;

    // Account number
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 26px ${fontMono}`;
    ctx.fillText(truncateText(ctx, acc.accountNumber, innerW), cx, cy);

    cy += 44;

    if (hasAnyQr) {
      const qrBoxX = x + (cardWidth - qrSize) / 2;
      const qrBoxY = cy + 4;
      if (acc.qrPayload) {
        const qrCanvas = document.createElement('canvas');
        await renderQrToCanvas(acc.qrPayload, qrCanvas, qrSize);
        ctx.drawImage(qrCanvas, qrBoxX, qrBoxY, qrSize, qrSize);
      } else {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        drawRoundRect(ctx, qrBoxX, qrBoxY, qrSize, qrSize, 14);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#94a3b8';
        ctx.font = `500 15px ${fontSans}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(noQrText, qrBoxX + qrSize / 2, qrBoxY + qrSize / 2);
        ctx.textAlign = 'left';
      }
    }
  }

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = `400 15px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(footerText, width / 2, totalHeight - footerHeight / 2);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Failed to generate PNG');

  const safeName = (title || 'tw-transfer-card')
    .replace(/[\\/:*?"<>|]/g, '-')
    .trim();
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName || 'tw-transfer-card'}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}
