export type Locale = 'zh-Hant' | 'en';

const LOCALE_KEY = 's-toolbox:locale';

export function loadLocale(): Locale {
  try {
    const val = localStorage.getItem(LOCALE_KEY);
    if (val === 'en' || val === 'zh-Hant') return val;
  } catch {
    // ignore storage errors
  }
  return 'zh-Hant';
}

export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // ignore storage errors
  }
}

export function applyLocale(locale: Locale): void {
  document.documentElement.lang = locale;
  document.title =
    locale === 'en'
      ? 'S-Toolbox — Minimal Privacy-First Toolbox'
      : 'S-Toolbox — 極簡安全工具箱';
}

export interface Messages {
  locale: Locale;
  brandSub: string;
  navHome: string;
  navFavorites: string;
  navFavoritesSection: string;
  navTools: string;
  navAriaLabel: string;
  favTitle: string;
  favDesc: string;
  favPinnedHeading: string;
  favAllHeading: string;
  favEmptyTitle: string;
  favEmptyDesc: string;
  favPin: string;
  favPinned: string;
  favUnpin: string;
  favMoveUp: string;
  favMoveDown: string;
  favManage: string;
  homeTitle: string;
  homeDesc: string;
  homeHeroTitle: string;
  homeHeroSubtitle: string;
  homePrimaryCta: string;
  homeDemoTitle: string;
  homeDemoCaption: string;
  cmpDemoCaption: string;
  homeToolsHeading: string;
  homeAboutHeading: string;
  homeOpenTool: string;
  homeDemoBtn: string;
  catAll: string;
  catImage: string;
  catUtility: string;
  closeModal: string;
  homeFeature1Title: string;
  homeFeature1Desc: string;
  homeFeature2Title: string;
  homeFeature2Desc: string;
  privacyBadge: string;
  privacyBadgeTitle: string;
  themeLabel: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  langLabel: string;
  settingsLabel: string;
  settingsTitle: string;
  settingsPrivacyNote: string;
  noTools: string;
  dropTitle: string;
  dropHint: string;
  wmName: string;
  wmDesc: string;
  presetsTitle: string;
  presetPlaceholder: string;
  presetSave: string;
  presetExport: string;
  presetImport: string;
  presetExported: string;
  presetImported: (count: number) => string;
  presetImportError: string;
  presetSaved: (name: string) => string;
  presetApplied: (name: string) => string;
  presetDeleteTitle: string;
  presetManage: string;
  wmTabContent: string;
  wmTabLayout: string;
  wmTabExport: string;
  wmTypeLabel: string;
  wmTypeText: string;
  wmTypeImage: string;
  wmTextLabel: string;
  wmColorLabel: string;
  wmShadowLabel: string;
  wmFontSizeLabel: string;
  wmLogoLabel: string;
  wmLogoReplace: string;
  wmLogoSelect: string;
  wmLogoScaleLabel: string;
  wmOpacityLabel: string;
  wmRotationLabel: string;
  wmLayoutLabel: string;
  wmLayoutAnchor: string;
  wmLayoutFree: string;
  wmLayoutTile: string;
  wmFreeHint: string;
  wmCenterBtn: string;
  wmAnchorLabel: string;
  wmMarginLabel: string;
  wmTileSpacingLabel: string;
  wmExportFormatLabel: string;
  wmMaxEdgeLabel: string;
  maxEdgeOriginal: string;
  wmFormatPng: string;
  wmQualityLabel: string;
  addImages: string;
  clearAll: string;
  removeImage: string;
  cropImage: string;
  cropTitle: string;
  cropFree: string;
  cropReset: string;
  cropApply: string;
  cropAppliedMsg: string;
  copyClipboard: string;
  copiedMsg: string;
  copyFailedMsg: string;
  downloadImage: string;
  downloadedMsg: string;
  batchDownload: (count: number) => string;
  batchDownloadedMsg: (count: number) => string;
  cmpName: string;
  cmpDesc: string;
  cmpSummary: (count: number, before: string, after: string) => string;
  cmpProcessing: string;
  cmpPngHint: string;
  cmpPreviewTitle: string;
  cmpOriginal: string;
  cmpCompressed: string;
  pdfMergeName: string;
  pdfMergeDesc: string;
  pdfMergeDemoCaption: string;
  pdfDropTitle: string;
  pdfDropHint: string;
  pdfAddFiles: string;
  pdfPages: (count: number) => string;
  pdfSummary: (files: number, pages: number, size: string) => string;
  pdfOutputNameLabel: string;
  pdfMergeBtn: string;
  pdfMerging: string;
  pdfMergedMsg: (pages: number, size: string) => string;
  pdfDownloadAgain: string;
  pdfLoadError: (name: string) => string;
  pdfNeedTwoFiles: string;
  pdfMoveUp: string;
  pdfMoveDown: string;
  pdfRemoveFile: string;
  twTransferName: string;
  twTransferDesc: string;
  twTransferDemoCaption: string;
}

const ZH_HANT: Messages = {
  locale: 'zh-Hant',
  brandSub: '極簡工具箱',
  navHome: '首頁總覽',
  navFavorites: '我的最愛',
  navFavoritesSection: '已釘選捷徑',
  navTools: '全部工具',
  navAriaLabel: '工具清單',
  favTitle: '我的最愛',
  favDesc: '自由拼裝常用小工具，釘選後即可在左側邊欄第一時間快速開啟',
  favPinnedHeading: '已釘選到側邊欄',
  favAllHeading: '挑選並拼裝工具',
  favEmptyTitle: '尚未釘選任何工具',
  favEmptyDesc: '點擊下方任一工具的「釘選」按鈕，即可將它固定在側邊欄最上方。',
  favPin: '釘選',
  favPinned: '已釘選',
  favUnpin: '取消釘選',
  favMoveUp: '上移',
  favMoveDown: '下移',
  favManage: '管理最愛',
  homeTitle: '歡迎使用 S-Toolbox',
  homeDesc: '極簡、安全、100% 本地運算的瀏覽器工具箱',
  homeHeroTitle: '把常用小工具裝進你的安全百寶箱',
  homeHeroSubtitle:
    'S-Toolbox 是一個重視隱私與輕量體驗的純本地工具箱。所有檔案處理都在你的瀏覽器記憶體完成，絕不上傳伺服器，斷網也能離線使用。',
  homePrimaryCta: '開始使用：客製化浮水印',
  homeDemoTitle: '即時操作示範',
  homeDemoCaption: '拖放圖片 → 自訂文字與自由拖曳定位 → 一鍵複製或清除 EXIF 匯出',
  cmpDemoCaption: '拖放手機大圖 → 選擇最大邊長與 WebP 畫質 → 即時查看瘦身比例並下載',
  homeToolsHeading: '目前可用工具',
  homeAboutHeading: '關於 S-Toolbox',
  homeOpenTool: '開啟工具 →',
  homeDemoBtn: '操作示範',
  catAll: '全部',
  catImage: '圖片處理',
  catUtility: '實用工具',
  closeModal: '關閉',
  homeFeature1Title: '零上傳隱私防護',
  homeFeature1Desc: '所有檔案僅於本機處理、零上傳延遲，圖片輸出自動清除 EXIF 拍攝與 GPS 資訊。',
  homeFeature2Title: '極小體積 · 離線 PWA',
  homeFeature2Desc: '可安裝為桌面或手機 Web App，無網路也能即時開啟使用。',
  privacyBadge: '100% 本機運算 · 零上傳',
  privacyBadgeTitle: '所有運算皆於本機瀏覽器執行，無任何網路上傳',
  themeLabel: '外觀主題',
  themeSystem: '跟隨系統',
  themeLight: '淺色模式',
  themeDark: '深色模式',
  langLabel: '顯示語言',
  settingsLabel: '偏好設定',
  settingsTitle: '偏好設定',
  settingsPrivacyNote: '所有偏好設定僅儲存於您的本機瀏覽器，絕不會傳送至任何伺服器。',
  noTools: '尚無可用工具',
  dropTitle: '拖放圖片至此、點擊選擇，或按 Ctrl+V 貼上',
  dropHint: '支援 PNG / JPEG / WebP，100% 本地處理不上傳',
  wmName: '客製化浮水印',
  wmDesc: '本地即時裁切圖片、加上自訂文字或 Logo 浮水印，並可縮圖與清除 EXIF 匯出',
  presetsTitle: '常用範本 (僅存於本機)',
  presetPlaceholder: '輸入範本名稱...',
  presetSave: '儲存',
  presetExport: '匯出 JSON',
  presetImport: '匯入 JSON',
  presetExported: '已匯出範本備份 JSON',
  presetImported: (count) => `已匯入 ${count} 筆範本`,
  presetImportError: '範本檔案格式不正確',
  presetSaved: (name) => `已儲存範本「${name}」`,
  presetApplied: (name) => `已套用「${name}」`,
  presetDeleteTitle: '刪除範本',
  presetManage: '管理範本',
  wmTabContent: '範本與內容',
  wmTabLayout: '排版位置',
  wmTabExport: '匯出設定',
  wmTypeLabel: '浮水印類型',
  wmTypeText: '文字浮水印',
  wmTypeImage: '圖片 / Logo',
  wmTextLabel: '浮水印文字',
  wmColorLabel: '文字顏色',
  wmShadowLabel: '文字陰影',
  wmFontSizeLabel: '字體大小',
  wmLogoLabel: 'Logo / 簽名圖檔 (PNG / SVG)',
  wmLogoReplace: '更換 Logo 圖片',
  wmLogoSelect: '選擇 Logo 圖片',
  wmLogoScaleLabel: 'Logo 縮放',
  wmOpacityLabel: '透明度',
  wmRotationLabel: '旋轉角度',
  wmLayoutLabel: '排版模式',
  wmLayoutAnchor: '九宮格定位',
  wmLayoutFree: '自由拖曳',
  wmLayoutTile: '滿版平鋪',
  wmFreeHint: '可直接在右側預覽圖上拖曳或點擊調整位置',
  wmCenterBtn: '置中',
  wmAnchorLabel: '對齊位置',
  wmMarginLabel: '邊距',
  wmTileSpacingLabel: '平鋪間距',
  wmExportFormatLabel: '匯出格式',
  wmMaxEdgeLabel: '最大邊長',
  maxEdgeOriginal: '原圖尺寸',
  wmFormatPng: 'PNG (無損)',
  wmQualityLabel: '畫質',
  addImages: '+ 新增圖片',
  clearAll: '清空',
  removeImage: '移除此圖片',
  cropImage: '裁切圖片',
  cropTitle: '裁切圖片範圍',
  cropFree: '自由比例',
  cropReset: '重設',
  cropApply: '套用裁切',
  cropAppliedMsg: '已套用裁切',
  copyClipboard: '複製到剪貼簿',
  copiedMsg: '已複製到剪貼簿',
  copyFailedMsg: '複製失敗',
  downloadImage: '下載圖片',
  downloadedMsg: '已下載圖片（已清除 EXIF）',
  batchDownload: (count) => `批次打包 (${count})`,
  batchDownloadedMsg: (count) => `已打包下載 ${count} 張圖片`,
  cmpName: '圖片壓縮與縮放',
  cmpDesc: '將手機大圖快速縮小尺寸並壓縮體積，自動清除 EXIF 隱私資訊',
  cmpSummary: (count, before, after) => `共 ${count} 張 · ${before} → ${after}`,
  cmpProcessing: '處理中...',
  cmpPngHint: 'PNG 為無損格式，若需縮小檔案體積請調整上方「最大邊長」或改用 WebP / JPEG。',
  cmpPreviewTitle: '壓縮前後對比',
  cmpOriginal: '原圖',
  cmpCompressed: '壓縮後',
  pdfMergeName: '合併 PDF',
  pdfMergeDesc: '純前端無損合併多個 PDF 檔案，支援調整順序後直接下載，絕不上傳伺服器',
  pdfMergeDemoCaption: '拖放多個 PDF → 上下調整合併順序 → 一鍵在本地無損合併並下載',
  pdfDropTitle: '拖放 PDF 檔案至此，或點擊選擇檔案',
  pdfDropHint: '支援多個 PDF 檔案，100% 本機記憶體處理不上傳',
  pdfAddFiles: '+ 新增 PDF',
  pdfPages: (count) => `${count} 頁`,
  pdfSummary: (files, pages, size) => `共 ${files} 個檔案 · ${pages} 頁 · ${size}`,
  pdfOutputNameLabel: '輸出檔名',
  pdfMergeBtn: '合併並下載 PDF',
  pdfMerging: '合併中...',
  pdfMergedMsg: (pages, size) => `已完成合併（共 ${pages} 頁，${size}）`,
  pdfDownloadAgain: '再次下載',
  pdfLoadError: (name) => `無法讀取「${name}」：檔案可能受密碼保護或格式損毀`,
  pdfNeedTwoFiles: '請至少加入 2 個有效的 PDF 檔案',
  pdfMoveUp: '上移',
  pdfMoveDown: '下移',
  pdfRemoveFile: '移除',
  twTransferName: '台灣轉帳小卡',
  twTransferDesc: '整理多組台灣銀行收款帳號與 TWQR，一鍵匯出收款圖卡或壓縮分享連結，全程本機處理',
  twTransferDemoCaption: '選擇銀行與帳號（或匯入 TWQR 截圖）→ 自動產生轉帳 QR Code → 匯出圖卡或分享收款連結',
};

const EN: Messages = {
  locale: 'en',
  brandSub: 'Minimal Toolbox',
  navHome: 'Home',
  navFavorites: 'Favorites',
  navFavoritesSection: 'Pinned Shortcuts',
  navTools: 'All Tools',
  navAriaLabel: 'Tool List',
  favTitle: 'My Favorites',
  favDesc: 'Pin your favorite tools so they appear right at the top of the sidebar for instant access',
  favPinnedHeading: 'Pinned to Sidebar',
  favAllHeading: 'Available Tools to Pin',
  favEmptyTitle: 'No pinned tools yet',
  favEmptyDesc: 'Click "Pin" on any tool below to add it to your quick-access sidebar.',
  favPin: 'Pin',
  favPinned: 'Pinned',
  favUnpin: 'Unpin',
  favMoveUp: 'Move up',
  favMoveDown: 'Move down',
  favManage: 'Manage favorites',
  homeTitle: 'Welcome to S-Toolbox',
  homeDesc: 'Minimal, secure, 100% local browser toolbox',
  homeHeroTitle: 'A Privacy-First Utility Box',
  homeHeroSubtitle:
    'S-Toolbox is a tiny, zero-upload toolbox built with privacy in mind. Everything runs locally in your browser memory—no server uploads, no tracking, and offline-ready.',
  homePrimaryCta: 'Launch Custom Watermark',
  homeDemoTitle: 'Live Workflow Demo',
  homeDemoCaption: 'Drop image → Customize & drag watermark → Copy or export with EXIF stripped',
  cmpDemoCaption: 'Drop large photo → Pick max edge & WebP quality → Inspect savings & export',
  homeToolsHeading: 'Available Tools',
  homeAboutHeading: 'About S-Toolbox',
  homeOpenTool: 'Open Tool →',
  homeDemoBtn: 'Demo',
  catAll: 'All',
  catImage: 'Images',
  catUtility: 'Utilities',
  closeModal: 'Close',
  homeFeature1Title: 'Zero-Upload Privacy',
  homeFeature1Desc: 'Instant local processing with zero upload delay and automatic EXIF metadata stripping.',
  homeFeature2Title: 'Tiny & Offline PWA',
  homeFeature2Desc: 'Installable as a lightweight web app and ready to work completely offline.',
  privacyBadge: '100% Local · Zero Upload',
  privacyBadgeTitle: 'All processing runs locally in your browser with zero network uploads',
  themeLabel: 'Theme',
  themeSystem: 'System',
  themeLight: 'Light',
  themeDark: 'Dark',
  langLabel: 'Language',
  settingsLabel: 'Settings',
  settingsTitle: 'Preferences',
  settingsPrivacyNote: 'Preferences are stored only in your local browser and never leave your device.',
  noTools: 'No tools available',
  dropTitle: 'Drop images here, click to browse, or press Ctrl+V',
  dropHint: 'Supports PNG / JPEG / WebP — 100% local processing',
  wmName: 'Custom Watermark',
  wmDesc: 'Crop images, apply text or logo watermarks, resize, and strip EXIF locally',
  presetsTitle: 'Presets (Stored Locally)',
  presetPlaceholder: 'Preset name...',
  presetSave: 'Save',
  presetExport: 'Export JSON',
  presetImport: 'Import JSON',
  presetExported: 'Exported presets JSON',
  presetImported: (count) => `Imported ${count} preset(s)`,
  presetImportError: 'Invalid preset JSON file',
  presetSaved: (name) => `Saved preset "${name}"`,
  presetApplied: (name) => `Applied "${name}"`,
  presetDeleteTitle: 'Delete preset',
  presetManage: 'Manage Presets',
  wmTabContent: 'Content',
  wmTabLayout: 'Layout',
  wmTabExport: 'Export',
  wmTypeLabel: 'Watermark Type',
  wmTypeText: 'Text',
  wmTypeImage: 'Image / Logo',
  wmTextLabel: 'Watermark Text',
  wmColorLabel: 'Text Color',
  wmShadowLabel: 'Text Shadow',
  wmFontSizeLabel: 'Font Size',
  wmLogoLabel: 'Logo / Signature (PNG / SVG)',
  wmLogoReplace: 'Replace Logo',
  wmLogoSelect: 'Select Logo',
  wmLogoScaleLabel: 'Logo Scale',
  wmOpacityLabel: 'Opacity',
  wmRotationLabel: 'Rotation',
  wmLayoutLabel: 'Layout Mode',
  wmLayoutAnchor: '9-Point',
  wmLayoutFree: 'Free Drag',
  wmLayoutTile: 'Full Tile',
  wmFreeHint: 'Drag or click directly on the preview image to position',
  wmCenterBtn: 'Center',
  wmAnchorLabel: 'Alignment',
  wmMarginLabel: 'Margin',
  wmTileSpacingLabel: 'Tile Spacing',
  wmExportFormatLabel: 'Export Format',
  wmMaxEdgeLabel: 'Max Edge',
  maxEdgeOriginal: 'Original',
  wmFormatPng: 'PNG (Lossless)',
  wmQualityLabel: 'Quality',
  addImages: '+ Add Images',
  clearAll: 'Clear',
  removeImage: 'Remove image',
  cropImage: 'Crop',
  cropTitle: 'Crop Image',
  cropFree: 'Free',
  cropReset: 'Reset',
  cropApply: 'Apply Crop',
  cropAppliedMsg: 'Crop applied',
  copyClipboard: 'Copy to Clipboard',
  copiedMsg: 'Copied to clipboard',
  copyFailedMsg: 'Copy failed',
  downloadImage: 'Download',
  downloadedMsg: 'Downloaded (EXIF stripped)',
  batchDownload: (count) => `Batch ZIP (${count})`,
  batchDownloadedMsg: (count) => `Downloaded ${count} images as ZIP`,
  cmpName: 'Compress & Resize',
  cmpDesc: 'Quickly downscale large photos and shrink file size locally with EXIF stripped',
  cmpSummary: (count, before, after) => `${count} file(s) · ${before} → ${after}`,
  cmpProcessing: 'Processing...',
  cmpPngHint: 'PNG is lossless. To reduce file size, adjust "Max Edge" above or switch to WebP / JPEG.',
  cmpPreviewTitle: 'Before & After Comparison',
  cmpOriginal: 'Original',
  cmpCompressed: 'Compressed',
  pdfMergeName: 'Merge PDF',
  pdfMergeDesc: 'Losslessly merge multiple PDFs locally in your browser with zero uploads',
  pdfMergeDemoCaption: 'Drop multiple PDFs → Reorder files → Merge & download locally in one click',
  pdfDropTitle: 'Drop PDF files here, or click to browse',
  pdfDropHint: 'Supports multiple PDFs — 100% local processing in browser memory',
  pdfAddFiles: '+ Add PDFs',
  pdfPages: (count) => `${count} pg`,
  pdfSummary: (files, pages, size) => `${files} file(s) · ${pages} page(s) · ${size}`,
  pdfOutputNameLabel: 'Output Filename',
  pdfMergeBtn: 'Merge & Download PDF',
  pdfMerging: 'Merging...',
  pdfMergedMsg: (pages, size) => `Merged ${pages} page(s) (${size})`,
  pdfDownloadAgain: 'Download Again',
  pdfLoadError: (name) => `Could not read "${name}": file may be password-protected or corrupted`,
  pdfNeedTwoFiles: 'Please add at least 2 valid PDF files',
  pdfMoveUp: 'Move up',
  pdfMoveDown: 'Move down',
  pdfRemoveFile: 'Remove',
  twTransferName: 'TW Transfer',
  twTransferDesc: 'Organize Taiwan bank accounts & TWQR locally, export a PNG card or compressed share link',
  twTransferDemoCaption: 'Select bank & account (or import TWQR screenshot) → Auto-generate TWQR → Export PNG card or share link',
};

export const MESSAGES: Record<Locale, Messages> = {
  'zh-Hant': ZH_HANT,
  en: EN,
};
