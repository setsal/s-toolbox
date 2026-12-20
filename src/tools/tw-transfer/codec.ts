import { findBankByCode } from './banks';
import { buildTwqrPayload } from './qr';
import type { TransferAccount, TransferBookState, TransferSharePayload } from './types';

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressDeflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

async function decompressDeflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

export function buildSharePayload(
  title: string,
  note: string,
  accounts: TransferAccount[]
): TransferSharePayload {
  return {
    v: 1,
    t: title.trim() || undefined,
    m: note.trim() || undefined,
    k: accounts.map((acc) => {
      const code = acc.bankCode.trim();
      const num = acc.accountNumber.trim();
      const known = findBankByCode(code);
      const customName = acc.bankName.trim();
      const standardQr = buildTwqrPayload(code, num);
      const actualQr = acc.qrPayload?.trim();

      return {
        c: code,
        n: known && known.name === customName ? undefined : customName || undefined,
        a: num,
        l: acc.label?.trim() || undefined,
        q: actualQr && actualQr !== standardQr ? actualQr : undefined,
        nq: actualQr ? undefined : 1,
      };
    }),
  };
}

export function unpackSharePayload(payload: TransferSharePayload): TransferBookState {
  return {
    title: payload.t || '',
    note: payload.m || '',
    accounts: payload.k.map((item, idx) => ({
      id: `shared-${idx}`,
      bankCode: item.c,
      bankName: item.n || findBankByCode(item.c)?.name || '',
      accountNumber: item.a,
      label: item.l,
      qrPayload: item.nq === 1 ? undefined : item.q || buildTwqrPayload(item.c, item.a),
      selected: true,
    })),
  };
}

export async function encodeShareData(payload: TransferSharePayload): Promise<string> {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(payload));
  if (typeof CompressionStream !== 'undefined') {
    try {
      const compressed = await compressDeflateRaw(jsonBytes);
      return `z.${toBase64Url(compressed)}`;
    } catch {
      // fall through to uncompressed base64url
    }
  }
  return `u.${toBase64Url(jsonBytes)}`;
}

export async function decodeShareData(encoded: string): Promise<TransferSharePayload | null> {
  try {
    if (!encoded) return null;
    let rawBytes: Uint8Array;
    if (encoded.startsWith('z.')) {
      if (typeof DecompressionStream === 'undefined') return null;
      rawBytes = await decompressDeflateRaw(fromBase64Url(encoded.slice(2)));
    } else if (encoded.startsWith('u.')) {
      rawBytes = fromBase64Url(encoded.slice(2));
    } else {
      rawBytes = fromBase64Url(encoded);
    }
    const json = new TextDecoder().decode(rawBytes);
    const parsed = JSON.parse(json) as Partial<TransferSharePayload>;
    if (parsed.v !== 1 || !Array.isArray(parsed.k)) return null;
    const validAccounts = parsed.k.filter(
      (item) => item && typeof item.c === 'string' && typeof item.a === 'string'
    );
    if (validAccounts.length === 0) return null;
    return {
      v: 1,
      t: typeof parsed.t === 'string' ? parsed.t : undefined,
      m: typeof parsed.m === 'string' ? parsed.m : undefined,
      k: validAccounts,
    };
  } catch {
    return null;
  }
}
