import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { Messages } from '../../core/i18n';
import {
  canvasToBlob,
  copyCanvasToClipboard,
  downloadBlob,
  getExtensionForFormat,
  loadImageFromFile,
  renderResizedCanvas,
  stripFileExtension,
  type ExportFormat,
} from '../../core/image-pipeline';
import { loadLocalJson, saveLocalJson } from '../../core/storage';
import { createZipBlob } from '../../core/zip';
import { CropModal } from '../../shell/CropModal';
import { DropZone } from '../../shell/DropZone';
import { CopyIcon, CropIcon, DownloadIcon } from '../../shell/Icons';
import { RangeControl } from '../../shell/RangeControl';
import { renderWatermarkedCanvas } from './renderer';
import {
  DEFAULT_WATERMARK_CONFIG,
  type AnchorPosition,
  type WatermarkConfig,
  type WatermarkPreset,
} from './types';

interface QueuedImage {
  id: string;
  name: string;
  previewUrl: string;
  img: HTMLImageElement;
}

const PRESETS_KEY = 'toolbox:watermark:presets';
const LAST_CONFIG_KEY = 'toolbox:watermark:last-config';

const ANCHORS: AnchorPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'middle-left',
  'center',
  'middle-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

export function WatermarkTool({ messages }: { messages: Messages }) {
  const [images, setImages] = useState<QueuedImage[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [config, setConfig] = useState<WatermarkConfig>(() => ({
    ...DEFAULT_WATERMARK_CONFIG,
    ...loadLocalJson<Partial<WatermarkConfig>>(LAST_CONFIG_KEY, {}),
  }));
  const [draggingWm, setDraggingWm] = useState(false);
  const [presets, setPresets] = useState<WatermarkPreset[]>(() =>
    loadLocalJson<WatermarkPreset[]>(PRESETS_KEY, [])
  );
  const [presetName, setPresetName] = useState('');
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [busy, setBusy] = useState(false);
  const [cropping, setCropping] = useState(false);
  const [mobileTab, setMobileTab] = useState<'content' | 'layout' | 'export'>('content');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const presetImportRef = useRef<HTMLInputElement>(null);

  const activeImage = images.find((item) => item.id === activeId) ?? images[0] ?? null;

  useEffect(() => {
    saveLocalJson(LAST_CONFIG_KEY, config);
  }, [config]);

  useEffect(() => {
    if (!config.logoDataUrl) {
      setLogoImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => setLogoImg(img);
    img.src = config.logoDataUrl;
  }, [config.logoDataUrl]);

  useEffect(() => {
    if (!activeImage || !canvasRef.current) return;
    renderWatermarkedCanvas(activeImage.img, config, logoImg, canvasRef.current);
  }, [activeImage, config, logoImg]);

  const showStatus = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => {
      setStatusMsg((prev) => (prev?.text === text ? null : prev));
    }, 2600);
  }, []);

  const handleFiles = useCallback(async (files: File[]) => {
    const loaded: QueuedImage[] = [];
    for (const file of files) {
      try {
        const img = await loadImageFromFile(file);
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name || 'clipboard-image.png',
          previewUrl: URL.createObjectURL(file),
          img,
        });
      } catch {
        // skip unreadable files
      }
    }
    if (loaded.length === 0) return;
    setImages((prev) => [...prev, ...loaded]);
    setActiveId((prev) => prev ?? loaded[0].id);
  }, []);

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const next = prev.filter((i) => i.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const clearAllImages = () => {
    images.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setImages([]);
    setActiveId(null);
  };

  const updateConfig = <K extends keyof WatermarkConfig>(key: K, value: WatermarkConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const updateFreePositionFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    setConfig((prev) => ({
      ...prev,
      layout: 'free',
      freeX: Math.round(nx * 1000) / 1000,
      freeY: Math.round(ny * 1000) / 1000,
    }));
  };

  const handleCanvasPointerDown = (e: PointerEvent) => {
    if (config.layout === 'tile') return;
    e.preventDefault();
    (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
    setDraggingWm(true);
    updateFreePositionFromPointer(e.clientX, e.clientY);
  };

  const handleCanvasPointerMove = (e: PointerEvent) => {
    if (!draggingWm || config.layout === 'tile') return;
    updateFreePositionFromPointer(e.clientX, e.clientY);
  };

  const handleCanvasPointerUp = (e: PointerEvent) => {
    if (!draggingWm) return;
    if ((e.currentTarget as HTMLCanvasElement).hasPointerCapture(e.pointerId)) {
      (e.currentTarget as HTMLCanvasElement).releasePointerCapture(e.pointerId);
    }
    setDraggingWm(false);
  };

  const handleLogoUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateConfig('logoDataUrl', reader.result);
        updateConfig('kind', 'image');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePreset = () => {
    const name = presetName.trim();
    if (!name) return;
    const next: WatermarkPreset[] = [
      ...presets.filter((p) => p.name !== name),
      { id: `${Date.now()}`, name, config },
    ];
    setPresets(next);
    saveLocalJson(PRESETS_KEY, next);
    setPresetName('');
    showStatus(messages.presetSaved(name));
  };

  const handleDeletePreset = (id: string) => {
    const next = presets.filter((p) => p.id !== id);
    setPresets(next);
    saveLocalJson(PRESETS_KEY, next);
  };

  const handleExportPresets = () => {
    const payload = JSON.stringify(
      { version: 1, presets },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    downloadBlob(blob, 's-toolbox-watermark-presets.json');
    showStatus(messages.presetExported);
  };

  const handleImportPresets = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { presets?: unknown } | unknown[];
      const rawList = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && Array.isArray(parsed.presets)
          ? parsed.presets
          : null;

      if (!rawList) {
        showStatus(messages.presetImportError, 'error');
        return;
      }

      const valid: WatermarkPreset[] = rawList
        .filter(
          (item): item is WatermarkPreset =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as WatermarkPreset).name === 'string' &&
            Boolean((item as WatermarkPreset).config) &&
            typeof (item as WatermarkPreset).config === 'object'
        )
        .map((item, idx) => ({
          id: typeof item.id === 'string' ? item.id : `${Date.now()}-${idx}`,
          name: item.name.trim() || `Preset ${idx + 1}`,
          config: { ...DEFAULT_WATERMARK_CONFIG, ...item.config },
        }));

      if (valid.length === 0) {
        showStatus(messages.presetImportError, 'error');
        return;
      }

      const merged = [
        ...presets.filter((existing) => !valid.some((v) => v.name === existing.name)),
        ...valid,
      ];
      setPresets(merged);
      saveLocalJson(PRESETS_KEY, merged);
      showStatus(messages.presetImported(valid.length));
    } catch {
      showStatus(messages.presetImportError, 'error');
    }
  };

  const getExportCanvas = (sourceCanvas: HTMLCanvasElement): HTMLCanvasElement =>
    config.maxEdge > 0 ? renderResizedCanvas(sourceCanvas, config.maxEdge) : sourceCanvas;

  const handleCopyClipboard = async () => {
    if (!canvasRef.current) return;
    try {
      setBusy(true);
      await copyCanvasToClipboard(getExportCanvas(canvasRef.current));
      showStatus(messages.copiedMsg);
    } catch (err) {
      showStatus(err instanceof Error ? err.message : messages.copyFailedMsg, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadCurrent = async () => {
    if (!activeImage || !canvasRef.current) return;
    try {
      setBusy(true);
      const outCanvas = getExportCanvas(canvasRef.current);
      const blob = await canvasToBlob(outCanvas, config.exportFormat, config.exportQuality);
      const ext = getExtensionForFormat(config.exportFormat);
      const base = stripFileExtension(activeImage.name);
      downloadBlob(blob, `${base}-watermarked.${ext}`);
      showStatus(messages.downloadedMsg);
    } finally {
      setBusy(false);
    }
  };

  const handleBatchDownload = async () => {
    if (images.length < 2) return;
    try {
      setBusy(true);
      const ext = getExtensionForFormat(config.exportFormat);
      const entries = [];
      for (const item of images) {
        const offscreen = getExportCanvas(renderWatermarkedCanvas(item.img, config, logoImg));
        const blob = await canvasToBlob(offscreen, config.exportFormat, config.exportQuality);
        const data = new Uint8Array(await blob.arrayBuffer());
        entries.push({
          name: `${stripFileExtension(item.name)}-watermarked.${ext}`,
          data,
        });
      }
      const zipBlob = createZipBlob(entries);
      downloadBlob(zipBlob, `s-toolbox-watermarked-${images.length}.zip`);
      showStatus(messages.batchDownloadedMsg(images.length));
    } finally {
      setBusy(false);
    }
  };

  if (images.length === 0) {
    return (
      <div style={{ maxWidth: '720px', margin: '32px auto' }}>
        <DropZone
          onFiles={handleFiles}
          title={messages.dropTitle}
          hint={messages.dropHint}
        />
      </div>
    );
  }

  return (
    <div class="wm-layout">
      <div class="card wm-controls">
        <div class="wm-mobile-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'content'}
            class={mobileTab === 'content' ? 'active' : ''}
            onClick={() => setMobileTab('content')}
          >
            {messages.wmTabContent}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'layout'}
            class={mobileTab === 'layout' ? 'active' : ''}
            onClick={() => setMobileTab('layout')}
          >
            {messages.wmTabLayout}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'export'}
            class={mobileTab === 'export' ? 'active' : ''}
            onClick={() => setMobileTab('export')}
          >
            {messages.wmTabExport}
          </button>
        </div>

        {/* 1. Local Presets */}
        <div class="wm-section" data-mobile-hidden={mobileTab !== 'content'}>
          <div class="field">
            <div class="field-row">
              <label class="field-label" htmlFor="wm-preset-name">{messages.presetsTitle}</label>
              <button
                type="button"
                class={`btn btn-sm wm-collapse-btn ${presetsOpen ? 'active' : ''}`}
                aria-expanded={presetsOpen}
                onClick={() => setPresetsOpen((prev) => !prev)}
              >
                {messages.presetManage}
              </button>
            </div>
            {presets.length > 0 && (
              <div class="preset-list">
                {presets.map((p) => (
                  <div key={p.id} class="preset-chip">
                    <button
                      type="button"
                      class="preset-chip-apply"
                      onClick={() => {
                        setConfig(p.config);
                        showStatus(messages.presetApplied(p.name));
                      }}
                    >
                      {p.name}
                    </button>
                    {presetsOpen && (
                      <button
                        type="button"
                        class="preset-chip-del"
                        onClick={() => handleDeletePreset(p.id)}
                        title={messages.presetDeleteTitle}
                        aria-label={`${messages.presetDeleteTitle}: ${p.name}`}
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {presetsOpen && (
              <div class="wm-preset-manager">
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    id="wm-preset-name"
                    type="text"
                    class="input"
                    placeholder={messages.presetPlaceholder}
                    value={presetName}
                    onInput={(e) => setPresetName(e.currentTarget.value)}
                  />
                  <button type="button" class="btn btn-sm" onClick={handleSavePreset}>
                    {messages.presetSave}
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    ref={presetImportRef}
                    type="file"
                    accept="application/json,.json"
                    hidden
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0];
                      if (file) handleImportPresets(file);
                      e.currentTarget.value = '';
                    }}
                  />
                  <button
                    type="button"
                    class="btn btn-sm"
                    style={{ flex: 1 }}
                    disabled={presets.length === 0}
                    onClick={handleExportPresets}
                  >
                    {messages.presetExport}
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => presetImportRef.current?.click()}
                  >
                    {messages.presetImport}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2. Watermark Content */}
        <div class="wm-section" data-mobile-hidden={mobileTab !== 'content'}>
          <div class="field">
            <span class="field-label">{messages.wmTypeLabel}</span>
            <div class="segmented" role="group" aria-label={messages.wmTypeLabel}>
              <button
                type="button"
                class={config.kind === 'text' ? 'active' : ''}
                aria-pressed={config.kind === 'text'}
                onClick={() => updateConfig('kind', 'text')}
              >
                {messages.wmTypeText}
              </button>
              <button
                type="button"
                class={config.kind === 'image' ? 'active' : ''}
                aria-pressed={config.kind === 'image'}
                onClick={() => updateConfig('kind', 'image')}
              >
                {messages.wmTypeImage}
              </button>
            </div>
          </div>

          {config.kind === 'text' ? (
            <>
              <div class="field">
                <label class="field-label" htmlFor="wm-text-input">{messages.wmTextLabel}</label>
                <input
                  id="wm-text-input"
                  type="text"
                  class="input"
                  value={config.text}
                  onInput={(e) => updateConfig('text', e.currentTarget.value)}
                />
              </div>

              <div class="field-row">
                <div class="field" style={{ flex: 1 }}>
                  <label class="field-label" htmlFor="wm-color-input">{messages.wmColorLabel}</label>
                  <input
                    id="wm-color-input"
                    type="color"
                    value={config.color}
                    onInput={(e) => updateConfig('color', e.currentTarget.value)}
                    style={{ width: '100%', height: '32px', border: '1px solid var(--border)', borderRadius: '6px', background: 'var(--bg)', padding: '2px', cursor: 'pointer' }}
                  />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '18px', fontSize: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={config.shadow}
                    onChange={(e) => updateConfig('shadow', e.currentTarget.checked)}
                  />
                  {messages.wmShadowLabel}
                </label>
              </div>

              <RangeControl
                id="wm-fontsize-range"
                label={messages.wmFontSizeLabel}
                valueText={`${config.fontSizePct}%`}
                min={1.5}
                max={16}
                step={0.5}
                value={config.fontSizePct}
                onChange={(val) => updateConfig('fontSizePct', val)}
              />
            </>
          ) : (
            <>
              <div class="field">
                <span class="field-label">{messages.wmLogoLabel}</span>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/svg+xml,image/webp"
                  hidden
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    if (file) handleLogoUpload(file);
                    e.currentTarget.value = '';
                  }}
                />
                <button
                  type="button"
                  class="btn btn-sm"
                  onClick={() => logoInputRef.current?.click()}
                >
                  {config.logoDataUrl ? messages.wmLogoReplace : messages.wmLogoSelect}
                </button>
              </div>
              <RangeControl
                id="wm-logoscale-range"
                label={messages.wmLogoScaleLabel}
                valueText={`${config.logoScalePct}%`}
                min={5}
                max={60}
                step={1}
                value={config.logoScalePct}
                onChange={(val) => updateConfig('logoScalePct', val)}
              />
            </>
          )}
        </div>

        {/* 3. Appearance & Layout */}
        <div class="wm-section" data-mobile-hidden={mobileTab !== 'layout'}>
          <RangeControl
            id="wm-opacity-range"
            label={messages.wmOpacityLabel}
            valueText={`${Math.round(config.opacity * 100)}%`}
            min={0.05}
            max={1}
            step={0.05}
            value={config.opacity}
            onChange={(val) => updateConfig('opacity', val)}
          />

          <RangeControl
            id="wm-rotation-range"
            label={messages.wmRotationLabel}
            valueText={`${config.rotation}°`}
            min={-180}
            max={180}
            step={5}
            value={config.rotation}
            onChange={(val) => updateConfig('rotation', Math.round(val))}
          />

          <div class="field">
            <span class="field-label">{messages.wmLayoutLabel}</span>
            <div class="segmented cols-3" role="group" aria-label={messages.wmLayoutLabel}>
              <button
                type="button"
                class={config.layout === 'anchor' ? 'active' : ''}
                aria-pressed={config.layout === 'anchor'}
                onClick={() => updateConfig('layout', 'anchor')}
              >
                {messages.wmLayoutAnchor}
              </button>
              <button
                type="button"
                class={config.layout === 'free' ? 'active' : ''}
                aria-pressed={config.layout === 'free'}
                onClick={() => updateConfig('layout', 'free')}
              >
                {messages.wmLayoutFree}
              </button>
              <button
                type="button"
                class={config.layout === 'tile' ? 'active' : ''}
                aria-pressed={config.layout === 'tile'}
                onClick={() => updateConfig('layout', 'tile')}
              >
                {messages.wmLayoutTile}
              </button>
            </div>
          </div>

          {config.layout === 'anchor' && (
            <div class="field-row" style={{ alignItems: 'flex-start' }}>
              <div class="field">
                <span class="field-label">{messages.wmAnchorLabel}</span>
                <div class="anchor-grid" role="group" aria-label={messages.wmAnchorLabel}>
                  {ANCHORS.map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      class={`anchor-cell ${config.anchor === pos ? 'active' : ''}`}
                      onClick={() => updateConfig('anchor', pos)}
                      aria-label={pos}
                      aria-pressed={config.anchor === pos}
                    >
                      •
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <RangeControl
                  id="wm-margin-range"
                  label={messages.wmMarginLabel}
                  valueText={`${config.marginPct}%`}
                  min={0}
                  max={15}
                  step={1}
                  value={config.marginPct}
                  onChange={(val) => updateConfig('marginPct', Math.round(val))}
                />
              </div>
            </div>
          )}

          {config.layout === 'free' && (
            <div class="field" style={{ gap: '8px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {messages.wmFreeHint}
              </div>
              <div class="field-row">
                <span class="tabular-nums">
                  X: {Math.round(config.freeX * 100)}% · Y: {Math.round(config.freeY * 100)}%
                </span>
                <button
                  type="button"
                  class="btn btn-sm"
                  onClick={() =>
                    setConfig((prev) => ({ ...prev, freeX: 0.5, freeY: 0.5 }))
                  }
                >
                  {messages.wmCenterBtn}
                </button>
              </div>
            </div>
          )}

          {config.layout === 'tile' && (
            <RangeControl
              id="wm-tilespacing-range"
              label={messages.wmTileSpacingLabel}
              valueText={`${config.tileSpacingPct}%`}
              min={12}
              max={75}
              step={2}
              value={config.tileSpacingPct}
              onChange={(val) => updateConfig('tileSpacingPct', Math.round(val))}
            />
          )}
        </div>

        {/* 4. Export Settings */}
        <div class="wm-section" data-mobile-hidden={mobileTab !== 'export'}>
          <div class="field">
            <label class="field-label" htmlFor="wm-max-edge">{messages.wmMaxEdgeLabel}</label>
            <select
              id="wm-max-edge"
              class="select"
              value={config.maxEdge ?? 0}
              onChange={(e) => updateConfig('maxEdge', parseInt(e.currentTarget.value, 10))}
            >
              <option value={0}>{messages.maxEdgeOriginal}</option>
              <option value={2048}>2048 px</option>
              <option value={1920}>1920 px</option>
              <option value={1600}>1600 px</option>
              <option value={1280}>1280 px</option>
            </select>
          </div>
          <div class="field-row">
            <div class="field" style={{ flex: 1 }}>
              <label class="field-label" htmlFor="wm-export-format">{messages.wmExportFormatLabel}</label>
              <select
                id="wm-export-format"
                class="select"
                value={config.exportFormat}
                onChange={(e) => updateConfig('exportFormat', e.currentTarget.value as ExportFormat)}
              >
                <option value="image/png">{messages.wmFormatPng}</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
            {config.exportFormat !== 'image/png' && (
              <div style={{ flex: 1 }}>
                <RangeControl
                  id="wm-quality-range"
                  label={messages.wmQualityLabel}
                  valueText={`${Math.round(config.exportQuality * 100)}%`}
                  min={0.5}
                  max={1}
                  step={0.02}
                  value={config.exportQuality}
                  onChange={(val) => updateConfig('exportQuality', val)}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Stage */}
      <div class="wm-stage">
        <div class="card wm-toolbar">
          <div class="wm-toolbar-group">
            <input
              ref={addInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                const files = Array.from(e.currentTarget.files ?? []);
                if (files.length > 0) handleFiles(files);
                e.currentTarget.value = '';
              }}
            />
            <button type="button" class="btn btn-sm" onClick={() => addInputRef.current?.click()}>
              {messages.addImages}
            </button>
            <button type="button" class="btn btn-sm" onClick={() => setCropping(true)}>
              <CropIcon size={14} />
              {messages.cropImage}
            </button>
            <button type="button" class="btn btn-sm" onClick={clearAllImages}>
              {messages.clearAll}
            </button>
            {activeImage && (
              <span class="wm-meta-badge">
                {activeImage.img.naturalWidth} × {activeImage.img.naturalHeight}
              </span>
            )}
            {statusMsg && (
              <span
                role="status"
                aria-live="polite"
                class={`status-pill ${statusMsg.type}`}
              >
                {statusMsg.text}
              </span>
            )}
          </div>

          <div class="wm-toolbar-group">
            <button
              type="button"
              class="btn"
              disabled={busy}
              onClick={handleCopyClipboard}
            >
              <CopyIcon size={15} />
              {messages.copyClipboard}
            </button>
            <button
              type="button"
              class="btn btn-primary"
              disabled={busy}
              onClick={handleDownloadCurrent}
            >
              <DownloadIcon size={15} />
              {messages.downloadImage}
            </button>
            {images.length > 1 && (
              <button
                type="button"
                class="btn btn-primary"
                disabled={busy}
                onClick={handleBatchDownload}
              >
                <DownloadIcon size={15} />
                {messages.batchDownload(images.length)}
              </button>
            )}
          </div>
        </div>

        <div class="card wm-preview-wrap">
          <canvas
            ref={canvasRef}
            class={`wm-preview-canvas ${config.layout !== 'tile' ? 'draggable' : ''} ${draggingWm ? 'dragging' : ''}`}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
          />
        </div>

        {images.length > 1 && (
          <div class="card thumb-strip">
            {images.map((item) => (
              <div key={item.id} class="thumb-item-wrap">
                <button
                  type="button"
                  class={`thumb-item ${item.id === activeImage?.id ? 'active' : ''}`}
                  onClick={() => setActiveId(item.id)}
                  title={item.name}
                  aria-label={item.name}
                  aria-current={item.id === activeImage?.id ? 'true' : undefined}
                >
                  <img src={item.previewUrl} alt={item.name} />
                </button>
                <button
                  type="button"
                  class="thumb-remove"
                  aria-label={`${messages.clearAll}: ${item.name}`}
                  onClick={() => removeImage(item.id)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {cropping && activeImage && (
        <CropModal
          img={activeImage.img}
          previewUrl={activeImage.previewUrl}
          messages={messages}
          onCancel={() => setCropping(false)}
          onApply={(croppedImg, previewUrl) => {
            const targetId = activeImage.id;
            setImages((prev) =>
              prev.map((item) => {
                if (item.id !== targetId) return item;
                URL.revokeObjectURL(item.previewUrl);
                return { ...item, img: croppedImg, previewUrl };
              })
            );
            setCropping(false);
            showStatus(messages.cropAppliedMsg);
          }}
        />
      )}
    </div>
  );
}
