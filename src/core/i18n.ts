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
      ? 'S-Toolbox — Minimal Privacy-First Personal Toolbox'
      : 'S-Toolbox — 個人極簡安全工具箱';
}

export interface Messages {
  brandSub: string;
  navHome: string;
  navTools: string;
  navAriaLabel: string;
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
  closeModal: string;
  homeFeature1Title: string;
  homeFeature1Desc: string;
  homeFeature2Title: string;
  homeFeature2Desc: string;
  homeFeature3Title: string;
  homeFeature3Desc: string;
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
}

const ZH_HANT: Messages = {
  brandSub: '個人極簡工具箱',
  navHome: '首頁總覽',
  navTools: '工具模組',
  navAriaLabel: '工具清單',
  homeTitle: '歡迎使用 S-Toolbox',
  homeDesc: '極簡、安全、100% 本地運算的個人工具箱',
  homeHeroTitle: '把常用小工具裝進你的安全百寶箱',
  homeHeroSubtitle:
    'S-Toolbox 是一個專注於個人隱私與極小體積的純本地工具箱。所有檔案處理皆在瀏覽器記憶體完成，絕不上傳伺服器，斷網也能離線使用。',
  homePrimaryCta: '開始使用：客製化浮水印',
  homeDemoTitle: '即時操作示範',
  homeDemoCaption: '拖放圖片 → 自訂文字與自由拖曳定位 → 一鍵複製或清除 EXIF 匯出',
  cmpDemoCaption: '拖放手機大圖 → 選擇最大邊長與 WebP 畫質 → 即時查看瘦身比例並下載',
  homeToolsHeading: '目前可用工具',
  homeAboutHeading: '關於 S-Toolbox',
  homeOpenTool: '開啟工具 →',
  homeDemoBtn: '操作示範',
  closeModal: '關閉',
  homeFeature1Title: '零上傳隱私防護',
  homeFeature1Desc: '正式版強制啟用 CSP connect-src none，圖片重繪自動清除 EXIF 拍攝與 GPS 資訊。',
  homeFeature2Title: '極小體積 · 離線 PWA',
  homeFeature2Desc: '核心壓縮不到 20 KB，支援安裝為桌面 Web App，無網路也能即時運作。',
  homeFeature3Title: '模組化可擴展',
  homeFeature3Desc: '採用統一 Tool Registry 架構，未來新增壓縮、轉檔或開發小工具皆可無縫擴充。',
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
  wmDesc: '本地即時加上個人文字或 Logo 浮水印，自動清除 EXIF 隱私資訊',
  presetsTitle: '個人範本 (僅存於本機)',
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
  wmLogoLabel: '個人 Logo / 簽名圖檔 (PNG / SVG)',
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
};

const EN: Messages = {
  brandSub: 'Minimal Personal Toolbox',
  navHome: 'Home',
  navTools: 'Tools',
  navAriaLabel: 'Tool List',
  homeTitle: 'Welcome to S-Toolbox',
  homeDesc: 'Minimal, secure, 100% local personal toolbox',
  homeHeroTitle: 'Your Privacy-First Personal Utility Box',
  homeHeroSubtitle:
    'S-Toolbox is a tiny, zero-upload toolbox built for personal privacy. Everything runs locally in your browser memory—no server uploads, no tracking, and offline-ready.',
  homePrimaryCta: 'Launch Custom Watermark',
  homeDemoTitle: 'Live Workflow Demo',
  homeDemoCaption: 'Drop image → Customize & drag watermark → Copy or export with EXIF stripped',
  cmpDemoCaption: 'Drop large photo → Pick max edge & WebP quality → Inspect savings & export',
  homeToolsHeading: 'Available Tools',
  homeAboutHeading: 'About S-Toolbox',
  homeOpenTool: 'Open Tool →',
  homeDemoBtn: 'Demo',
  closeModal: 'Close',
  homeFeature1Title: 'Zero-Upload Privacy',
  homeFeature1Desc: 'Strict CSP (connect-src none) in production plus automatic EXIF metadata stripping.',
  homeFeature2Title: 'Tiny & Offline PWA',
  homeFeature2Desc: 'Under 20 KB gzipped core bundle. Installable and ready to work completely offline.',
  homeFeature3Title: 'Extensible Registry',
  homeFeature3Desc: 'Plugin-ready architecture so new personal utilities can be added cleanly anytime.',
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
  wmDesc: 'Apply personal text or logo watermarks locally with automatic EXIF stripping',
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
  wmLogoLabel: 'Personal Logo / Signature (PNG / SVG)',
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
};

export const MESSAGES: Record<Locale, Messages> = {
  'zh-Hant': ZH_HANT,
  en: EN,
};
