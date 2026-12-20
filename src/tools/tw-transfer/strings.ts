import type { Locale } from '../../core/i18n';

export interface TwTransferStrings {
  pageTitle: string;
  pageSubtitle: string;
  sharedBadge: string;
  backToManage: string;
  invalidShareLink: string;
  cardTitleLabel: string;
  cardTitlePlaceholder: string;
  cardNoteLabel: string;
  cardNotePlaceholder: string;
  addAccount: string;
  editAccount: string;
  saveAccount: string;
  cancelEdit: string;
  bankCodeLabel: string;
  bankCodePlaceholder: string;
  bankNameLabel: string;
  bankNamePlaceholder: string;
  accountNumberLabel: string;
  accountNumberPlaceholder: string;
  tagLabel: string;
  tagPlaceholder: string;
  qrSectionLabel: string;
  qrDropTitle: string;
  qrDropHint: string;
  qrDecoding: string;
  qrDecodedOk: string;
  qrDecodedAutoFilled: string;
  qrDecodedNoExpiry: string;
  qrDecodeFail: string;
  noticeManageTitle: string;
  noticeManageBody: string;
  noticeShareTitle: string;
  noticeShareBody: string;
  autoQrToggle: string;
  qrPreviewLabel: string;
  qrClear: string;
  emptyTitle: string;
  emptyDesc: string;
  selectAll: string;
  deselectAll: string;
  selectedCount: (n: number, total: number) => string;
  copyCode: string;
  copyAccount: string;
  copied: string;
  zoomQr: string;
  noQr: string;
  exportPng: string;
  exportingPng: string;
  copyShareUrl: string;
  previewShare: string;
  shareCopied: (len: number) => string;
  exportBackup: string;
  importBackup: string;
  importSuccess: (n: number) => string;
  importFail: string;
  needSelected: string;
  needRequiredFields: string;
  footerCardText: string;
  close: string;
  edit: string;
  remove: string;
  moveUp: string;
  moveDown: string;
  qrModalHint: string;
  sharePrivacyHint: string;
}

const ZH: TwTransferStrings = {
  pageTitle: '台灣轉帳小卡',
  pageSubtitle: '整理常用銀行收款帳號與 TWQR，100% 儲存在本機瀏覽器，不上傳任何伺服器。',
  sharedBadge: '收款名片檢視模式',
  backToManage: '管理我的帳號',
  invalidShareLink: '分享連結格式無效或已損毀，無法解析收款資訊。',
  cardTitleLabel: '圖卡 / 分享頁標題',
  cardTitlePlaceholder: '例如：王小明的收款帳號',
  cardNoteLabel: '備註說明（選填）',
  cardNotePlaceholder: '例如：轉帳後請告知末五碼，謝謝！',
  addAccount: '+ 新增銀行帳號',
  editAccount: '編輯銀行帳號',
  saveAccount: '儲存帳號',
  cancelEdit: '取消',
  bankCodeLabel: '銀行（代號與名稱）*',
  bankCodePlaceholder: '請選擇銀行...',
  bankNameLabel: '銀行名稱',
  bankNamePlaceholder: '輸入代號將自動帶入，也可自訂',
  accountNumberLabel: '銀行帳號 *',
  accountNumberPlaceholder: '例如：00001234567890',
  tagLabel: '用途標籤（選填）',
  tagPlaceholder: '例如：常用收款 / 薪轉',
  qrSectionLabel: '匯入 TWQR 截圖（選填，或直接於下方手動輸入）',
  qrDropTitle: '拖放或點擊上傳銀行 App 的 QR Code 圖片',
  qrDropHint: '匯入後自動解析 TWQR 並帶入銀行代號與帳號；手動輸入也會自動產生 TWQR',
  qrDecoding: '正在解析 QR Code...',
  qrDecodedOk: '已成功解析 QR Code',
  qrDecodedAutoFilled: '已解析 TWQR，並自動帶入銀行代號與帳號',
  qrDecodedNoExpiry: '已解析 TWQR 並帶入帳號，同時已去除原圖時效參數，轉為無期限標準格式',
  qrDecodeFail: '未能辨識出 QR Code，請嘗試裁切圖片或直接手動輸入帳號',
  noticeManageTitle: '使用與轉帳注意事項',
  noticeManageBody: '本工具僅提供純前端本機整理與靜態 TWQR 格式產生，不經手任何金流或帳號驗證。匯出或分享前請務必核對銀行代號與帳號；各家銀行 App 對靜態 QR Code 的掃描支援度依其官方規範為準。',
  noticeShareTitle: '轉帳前請注意',
  noticeShareBody: '請務必於您的銀行 App 內再次核對受款銀行代號、帳號與戶名是否正確。本頁面僅供資訊展示與快速複製，不經手任何金流交易，亦不對帳號正確性或交易結果負責。',
  autoQrToggle: '自動產生 TWQR 轉帳 QR Code',
  qrPreviewLabel: 'QR Code 預覽',
  qrClear: '清除自訂 QR',
  emptyTitle: '尚未新增任何收款帳號',
  emptyDesc: '點擊上方「+ 新增銀行帳號」，可直接上傳 TWQR 截圖自動帶入，或手動輸入銀行代號與帳號。',
  selectAll: '全選',
  deselectAll: '取消全選',
  selectedCount: (n, total) => `已勾選 ${n} / ${total} 個帳號用於匯出與分享`,
  copyCode: '複製銀行代號',
  copyAccount: '複製帳號',
  copied: '已複製',
  zoomQr: '放大掃碼',
  noQr: '無 QR Code',
  exportPng: '下載整合圖卡 (PNG)',
  exportingPng: '產生圖卡中...',
  copyShareUrl: '複製分享連結',
  previewShare: '預覽分享頁',
  shareCopied: (len) => `已複製分享連結（長度 ${len} 字元，已壓縮編碼）`,
  exportBackup: '匯出備份 (JSON)',
  importBackup: '匯入備份',
  importSuccess: (n) => `已成功匯入 ${n} 筆帳號`,
  importFail: '備份檔格式不正確，無法匯入',
  needSelected: '請至少勾選 1 個帳號',
  needRequiredFields: '請填寫銀行代號與銀行帳號',
  footerCardText: '轉帳前請再次核對銀行代號與帳號是否正確',
  close: '關閉',
  edit: '編輯',
  remove: '刪除',
  moveUp: '上移',
  moveDown: '下移',
  qrModalHint: '請開啟銀行 App 掃描此 QR Code',
  sharePrivacyHint: '分享連結內含所勾選的帳號與備註資料，請僅傳送給信任的對象。',
};

const EN: TwTransferStrings = {
  pageTitle: 'TW Transfer',
  pageSubtitle: 'Organize Taiwan bank accounts & TWQR locally in your browser. Zero server uploads.',
  sharedBadge: 'Shared Card View',
  backToManage: 'Manage My Accounts',
  invalidShareLink: 'This share link is invalid or corrupted.',
  cardTitleLabel: 'Card / Page Title',
  cardTitlePlaceholder: 'e.g. Alex’s Bank Accounts',
  cardNoteLabel: 'Note (Optional)',
  cardNotePlaceholder: 'e.g. Please share the last 5 digits after transfer',
  addAccount: '+ Add Bank Account',
  editAccount: 'Edit Bank Account',
  saveAccount: 'Save Account',
  cancelEdit: 'Cancel',
  bankCodeLabel: 'Bank (Code & Name) *',
  bankCodePlaceholder: 'Select a bank...',
  bankNameLabel: 'Bank Name',
  bankNamePlaceholder: 'Auto-filled from code, or enter custom',
  accountNumberLabel: 'Account Number *',
  accountNumberPlaceholder: 'e.g. 00001234567890',
  tagLabel: 'Label (Optional)',
  tagPlaceholder: 'e.g. Primary / Split Bills',
  qrSectionLabel: 'Import TWQR Screenshot (Optional, or enter manually below)',
  qrDropTitle: 'Drop or click to upload a bank QR Code image',
  qrDropHint: 'Auto-fills bank code & account from TWQR; manual entry also generates TWQR',
  qrDecoding: 'Decoding QR Code...',
  qrDecodedOk: 'QR Code decoded',
  qrDecodedAutoFilled: 'TWQR decoded — bank code and account number auto-filled',
  qrDecodedNoExpiry: 'TWQR decoded & auto-filled (expiry parameter stripped into static TWQR)',
  qrDecodeFail: 'No QR Code detected. Try cropping closer or enter fields manually',
  noticeManageTitle: 'Important Notice & Disclaimer',
  noticeManageBody: 'This tool runs 100% locally for formatting and static TWQR generation. It does not process payments or verify accounts. Please double-check your bank code and account number before sharing; banking app support for static QR codes varies by bank.',
  noticeShareTitle: 'Verify Before Transferring',
  noticeShareBody: 'Always verify the bank code, account number, and recipient name inside your banking app before confirming any transfer. This page only displays shared text/QR data and does not process payments.',
  autoQrToggle: 'Auto-generate TWQR transfer QR Code',
  qrPreviewLabel: 'QR Code Preview',
  qrClear: 'Clear Custom QR',
  emptyTitle: 'No bank accounts yet',
  emptyDesc: 'Click "+ Add Bank Account" to import a TWQR screenshot or enter your bank code & account.',
  selectAll: 'Select All',
  deselectAll: 'Deselect All',
  selectedCount: (n, total) => `${n} / ${total} selected for export & share`,
  copyCode: 'Copy Bank Code',
  copyAccount: 'Copy Account',
  copied: 'Copied',
  zoomQr: 'Enlarge QR',
  noQr: 'No QR',
  exportPng: 'Download PNG Card',
  exportingPng: 'Generating PNG...',
  copyShareUrl: 'Copy Share Link',
  previewShare: 'Preview Share Page',
  shareCopied: (len) => `Share link copied (${len} chars, compressed)`,
  exportBackup: 'Export JSON',
  importBackup: 'Import JSON',
  importSuccess: (n) => `Imported ${n} account(s)`,
  importFail: 'Invalid backup JSON file',
  needSelected: 'Please select at least 1 account',
  needRequiredFields: 'Bank code and account number are required',
  footerCardText: 'Please verify the bank code and account number before transferring',
  close: 'Close',
  edit: 'Edit',
  remove: 'Delete',
  moveUp: 'Move up',
  moveDown: 'Move down',
  qrModalHint: 'Scan this QR Code with your banking app',
  sharePrivacyHint: 'Share links embed the selected account details in the URL—only send to trusted recipients.',
};

export function getTwTransferStrings(locale: Locale): TwTransferStrings {
  return locale === 'en' ? EN : ZH;
}
