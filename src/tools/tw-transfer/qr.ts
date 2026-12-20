import jsQR from 'jsqr';
import QRCode from 'qrcode';

export interface ParsedTwqr {
  bankCode: string;
  accountNumber: string;
  rawPayload: string;
  hasExpiryParam: boolean;
}

/**
 * Parse a TWQR / TWQRP transfer payload.
 * Handles both full-string URL-encoded (`TWQRP%3A%2F%2F...`) and raw (`TWQRP://...`) formats.
 */
export function parseTwqrPayload(payload: string): ParsedTwqr | null {
  const trimmed = payload.trim();
  let decoded = trimmed;
  if (decoded.includes('%')) {
    try {
      decoded = decodeURIComponent(decoded);
    } catch {
      // keep original if not valid percent-encoding
    }
  }

  const qIndex = decoded.indexOf('?');
  if (qIndex === -1) return null;

  const prefix = decoded.slice(0, qIndex).toUpperCase();
  if (!prefix.startsWith('TWQRP://')) return null;

  const params = new URLSearchParams(decoded.slice(qIndex + 1));
  const d5 = params.get('D5')?.trim();
  const d6 = params.get('D6')?.trim();
  if (!d5 || !d6) return null;

  const bankCode = d5.padStart(3, '0');
  // D6 in TWQR is 16-digit zero-padded; strip leading padding zeros for display
  const accountNumber = d6.replace(/^0+/, '') || d6;
  const hasExpiryParam = Boolean(params.get('D14') || params.get('D12') || params.get('D13'));

  return {
    bankCode,
    accountNumber,
    rawPayload: trimmed,
    hasExpiryParam,
  };
}

/**
 * Build a standard TWQRP P2P transfer payload (URL-encoded, matching Taiwan banking app expectations).
 */
export function buildTwqrPayload(bankCode: string, accountNumber: string): string {
  const code = bankCode.trim().padStart(3, '0');
  const digits = accountNumber.replace(/\D/g, '');
  const paddedAccount = digits.length > 0 && digits.length <= 16 ? digits.padStart(16, '0') : accountNumber.trim();
  const rawUri = `TWQRP://個人轉帳/158/02/V1?D5=${code}&D6=${paddedAccount}&D10=901`;
  return encodeURIComponent(rawUri);
}

async function loadImageSource(file: File): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      cleanup: () => bitmap.close(),
    };
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image'));
      el.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

export async function decodeQrFromFile(file: File): Promise<string | null> {
  const { source, width, height, cleanup } = await loadImageSource(file);
  try {
    const maxEdge = 2000;
    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.drawImage(source, 0, 0, targetW, targetH);
    const imageData = ctx.getImageData(0, 0, targetW, targetH);
    const result = jsQR(imageData.data, targetW, targetH, {
      inversionAttempts: 'attemptBoth',
    });
    return result?.data?.trim() || null;
  } finally {
    cleanup();
  }
}

export async function renderQrToCanvas(
  payload: string,
  canvas: HTMLCanvasElement,
  size = 220
): Promise<void> {
  await QRCode.toCanvas(canvas, payload, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
}

export async function renderQrToDataUrl(payload: string, size = 240): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
}
