export interface TransferAccount {
  id: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  label?: string;
  qrPayload?: string;
  selected?: boolean;
}

export interface TransferBookState {
  title: string;
  note: string;
  accounts: TransferAccount[];
}

export interface CompactAccount {
  c: string; // bankCode
  n?: string; // bankName (optional if standard)
  a: string; // accountNumber
  l?: string; // label
  q?: string; // custom qrPayload (omitted if standard TWQRP)
  nq?: 1; // 1 if QR is explicitly disabled
}

export interface TransferSharePayload {
  v: 1;
  t?: string; // title
  m?: string; // note/memo
  k: CompactAccount[];
}
