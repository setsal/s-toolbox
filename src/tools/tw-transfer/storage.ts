import { findBankByCode } from './banks';
import { buildTwqrPayload } from './qr';
import type { TransferAccount, TransferBookState } from './types';

const STORAGE_KEY = 's-toolbox:tw-transfer:v1';

export function createEmptyState(): TransferBookState {
  return {
    title: '',
    note: '',
    accounts: [],
  };
}

export function loadTransferBook(): TransferBookState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<TransferBookState>;
    const accounts: TransferAccount[] = Array.isArray(parsed.accounts)
      ? parsed.accounts
          .filter((a): a is TransferAccount => Boolean(a && typeof a.bankCode === 'string' && typeof a.accountNumber === 'string'))
          .map((a) => ({
            id: typeof a.id === 'string' && a.id ? a.id : crypto.randomUUID(),
            bankCode: a.bankCode.trim(),
            bankName: (a.bankName || findBankByCode(a.bankCode)?.name || '').trim(),
            accountNumber: a.accountNumber.trim(),
            label: a.label?.trim() || undefined,
            qrPayload: a.qrPayload !== undefined ? a.qrPayload.trim() || undefined : buildTwqrPayload(a.bankCode, a.accountNumber),
            selected: a.selected !== false,
          }))
      : [];

    return {
      title: typeof parsed.title === 'string' ? parsed.title : '',
      note: typeof parsed.note === 'string' ? parsed.note : '',
      accounts,
    };
  } catch {
    return createEmptyState();
  }
}

export function saveTransferBook(state: TransferBookState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
