import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { Messages } from '../../core/i18n';
import {
  canvasToBlob,
  copyCanvasToClipboard,
  downloadBlob,
  formatBytes,
  getExtensionForFormat,
  getResizedDimensions,
  loadImageFromFile,
  renderResizedCanvas,
  stripFileExtension,
  type ExportFormat,
} from '../../core/image-pipeline';
import { createZipBlob } from '../../core/zip';
import { DropZone } from '../../shell/DropZone';
import { CopyIcon, DownloadIcon } from '../../shell/Icons';
import { RangeControl } from '../../shell/RangeControl';
import { Toast } from '../../shell/Toast';

interface CompressItem {
  id: string;
  name: string;
  origSize: number;
  origWidth: number;
  origHeight: number;
  previewUrl: string;
  img: HTMLImageElement;
  outBlob: Blob | null;
  outWidth: number;
  outHeight: number;
}

const MAX_EDGE_OPTIONS = [0, 2048, 1920, 1600, 1280] as const;

export function CompressTool({ messages }: { messages: Messages }) {
  const [items, setItems] = useState<CompressItem[]>([]);
  const [maxEdge, setMaxEdge] = useState<number>(1920);
  const [format, setFormat] = useState<ExportFormat>('image/webp');
  const [quality, setQuality] = useState<number>(0.82);
  const [processing, setProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [previewModal, setPreviewModal] = useState<{ item: CompressItem; outUrl: string } | null>(null);

  const addInputRef = useRef<HTMLInputElement>(null);
  const previewCloseRef = useRef<HTMLButtonElement>(null);
  const runIdRef = useRef(0);

  useEffect(() => {
    if (!previewModal) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    previewCloseRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        URL.revokeObjectURL(previewModal.outUrl);
        setPreviewModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [previewModal]);

  const openPreview = (item: CompressItem) => {
    if (!item.outBlob) return;
    const outUrl = URL.createObjectURL(item.outBlob);
    setPreviewModal({ item, outUrl });
  };

  const closePreview = () => {
    if (previewModal) {
      URL.revokeObjectURL(previewModal.outUrl);
      setPreviewModal(null);
    }
  };

  const showStatus = useCallback((msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => {
      setStatusMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const handleFiles = useCallback(async (files: File[]) => {
    const loaded: CompressItem[] = [];
    for (const file of files) {
      try {
        const img = await loadImageFromFile(file);
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name || 'clipboard-image.png',
          origSize: file.size,
          origWidth: img.naturalWidth,
          origHeight: img.naturalHeight,
          previewUrl: URL.createObjectURL(file),
          img,
          outBlob: null,
          outWidth: img.naturalWidth,
          outHeight: img.naturalHeight,
        });
      } catch {
        // skip unreadable files
      }
    }
    if (loaded.length > 0) {
      setItems((prev) => [...prev, ...loaded]);
    }
  }, []);

  useEffect(() => {
    if (items.length === 0) return;
    const currentRun = ++runIdRef.current;
    let cancelled = false;

    const processAll = async () => {
      setProcessing(true);
      const updated = await Promise.all(
        items.map(async (item) => {
          const canvas = renderResizedCanvas(item.img, maxEdge);
          const blob = await canvasToBlob(canvas, format, quality);
          const dims = getResizedDimensions(item.origWidth, item.origHeight, maxEdge);
          return {
            ...item,
            outBlob: blob,
            outWidth: dims.width,
            outHeight: dims.height,
          };
        })
      );
      if (!cancelled && runIdRef.current === currentRun) {
        setItems(updated);
        setProcessing(false);
      }
    };

    processAll();
    return () => {
      cancelled = true;
    };
  }, [items.length, maxEdge, format, quality]);

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearAll = () => {
    items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setItems([]);
  };

  const handleCopyItem = async (item: CompressItem) => {
    try {
      const canvas = renderResizedCanvas(item.img, maxEdge);
      await copyCanvasToClipboard(canvas);
      showStatus(messages.copiedMsg);
    } catch (err) {
      showStatus(err instanceof Error ? err.message : messages.copyFailedMsg);
    }
  };

  const handleDownloadItem = (item: CompressItem) => {
    if (!item.outBlob) return;
    const ext = getExtensionForFormat(format);
    downloadBlob(item.outBlob, `${stripFileExtension(item.name)}-min.${ext}`);
    showStatus(messages.downloadedMsg);
  };

  const handleBatchZip = async () => {
    if (items.length < 2) return;
    const ext = getExtensionForFormat(format);
    const entries = [];
    for (const item of items) {
      const blob =
        item.outBlob ?? (await canvasToBlob(renderResizedCanvas(item.img, maxEdge), format, quality));
      entries.push({
        name: `${stripFileExtension(item.name)}-min.${ext}`,
        data: new Uint8Array(await blob.arrayBuffer()),
      });
    }
    const zip = createZipBlob(entries);
    downloadBlob(zip, `s-toolbox-compressed-${items.length}.zip`);
    showStatus(messages.batchDownloadedMsg(items.length));
  };

  if (items.length === 0) {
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

  const totalOrig = items.reduce((sum, i) => sum + i.origSize, 0);
  const totalOut = items.reduce((sum, i) => sum + (i.outBlob?.size ?? i.origSize), 0);

  return (
    <>
      <Toast message={statusMsg} />
      <div class="cmp-layout">
        <div class="card cmp-controls">
          <div class="field">
            <label class="field-label" htmlFor="cmp-max-edge">{messages.wmMaxEdgeLabel}</label>
            <select
              id="cmp-max-edge"
              class="select"
              value={maxEdge}
              onChange={(e) => setMaxEdge(parseInt(e.currentTarget.value, 10))}
            >
              {MAX_EDGE_OPTIONS.map((val) => (
                <option key={val} value={val}>
                  {val === 0 ? messages.maxEdgeOriginal : `${val} px`}
                </option>
              ))}
            </select>
          </div>

          <div class="field">
            <label class="field-label" htmlFor="cmp-format">{messages.wmExportFormatLabel}</label>
            <select
              id="cmp-format"
              class="select"
              value={format}
              onChange={(e) => setFormat(e.currentTarget.value as ExportFormat)}
            >
              <option value="image/webp">WebP</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/png">{messages.wmFormatPng}</option>
            </select>
          </div>

          {format !== 'image/png' ? (
            <RangeControl
              id="cmp-quality"
              label={messages.wmQualityLabel}
              valueText={`${Math.round(quality * 100)}%`}
              min={0.5}
              max={1}
              step={0.02}
              value={quality}
              onChange={(val) => setQuality(val)}
            />
          ) : (
            <div class="field-hint">{messages.cmpPngHint}</div>
          )}

          <div class="cmp-controls-cta">
            <button
              type="button"
              class="btn btn-primary"
              style={{ width: '100%' }}
              disabled={processing || items.some((i) => !i.outBlob)}
              onClick={() =>
                items.length === 1 ? handleDownloadItem(items[0]) : handleBatchZip()
              }
            >
              <DownloadIcon size={15} />
              <span>
                {items.length === 1
                  ? messages.downloadImage
                  : messages.batchDownload(items.length)}
              </span>
            </button>
          </div>
        </div>

      <div class="cmp-stage">
        <div class="card cmp-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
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
            <button type="button" class="btn btn-sm" onClick={clearAll}>
              {messages.clearAll}
            </button>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {processing
                ? messages.cmpProcessing
                : messages.cmpSummary(items.length, formatBytes(totalOrig), formatBytes(totalOut))}
            </span>
          </div>

          {items.length > 1 && (
            <button
              type="button"
              class="btn btn-primary btn-sm"
              disabled={processing}
              onClick={handleBatchZip}
            >
              <DownloadIcon size={14} />
              {messages.batchDownload(items.length)}
            </button>
          )}
        </div>

        <div class="cmp-list">
          {items.map((item) => {
            const outSize = item.outBlob?.size;
            const savedPct =
              outSize !== undefined && item.origSize > 0
                ? Math.round((1 - outSize / item.origSize) * 100)
                : null;
            return (
              <div key={item.id} class="card cmp-row">
                <button
                  type="button"
                  class="cmp-thumb-btn"
                  disabled={!item.outBlob}
                  onClick={() => openPreview(item)}
                  title={messages.cmpPreviewTitle}
                  aria-label={`${messages.cmpPreviewTitle}: ${item.name}`}
                >
                  <img src={item.previewUrl} alt={item.name} class="cmp-thumb" />
                </button>
                <div class="cmp-info">
                  <div class="cmp-name" title={item.name}>{item.name}</div>
                  <div class="cmp-meta tabular-nums">
                    {item.origWidth}×{item.origHeight} ({formatBytes(item.origSize)}) →{' '}
                    <strong>
                      {item.outWidth}×{item.outHeight}
                      {outSize !== undefined ? ` (${formatBytes(outSize)})` : ''}
                    </strong>
                    {savedPct !== null && (
                      <span
                        class="cmp-badge"
                        style={{
                          color: savedPct >= 0 ? 'var(--success)' : 'var(--text-muted)',
                        }}
                      >
                        {savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}
                      </span>
                    )}
                  </div>
                </div>
                <div class="cmp-actions">
                  <button
                    type="button"
                    class="btn btn-sm"
                    onClick={() => handleCopyItem(item)}
                    title={messages.copyClipboard}
                    aria-label={messages.copyClipboard}
                  >
                    <CopyIcon size={14} />
                  </button>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    disabled={!item.outBlob}
                    onClick={() => handleDownloadItem(item)}
                  >
                    <DownloadIcon size={14} />
                    {messages.downloadImage}
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm"
                    onClick={() => removeItem(item.id)}
                    title={messages.removeImage}
                    aria-label={`${messages.removeImage}: ${item.name}`}
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      </div>

      {previewModal && (
        <div
          class="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={messages.cmpPreviewTitle}
          onClick={(e) => {
            if (e.target === e.currentTarget) closePreview();
          }}
        >
          <div class="card modal-dialog" style={{ maxWidth: '820px' }}>
            <div class="modal-header">
              <div class="modal-title">
                {messages.cmpPreviewTitle} — {previewModal.item.name}
              </div>
              <button ref={previewCloseRef} type="button" class="btn btn-sm" onClick={closePreview}>
                {messages.closeModal}
              </button>
            </div>
            <div class="cmp-compare-grid">
              <div class="cmp-compare-pane">
                <div class="cmp-compare-label">
                  {messages.cmpOriginal} · {previewModal.item.origWidth}×{previewModal.item.origHeight} (
                  {formatBytes(previewModal.item.origSize)})
                </div>
                <img src={previewModal.item.previewUrl} alt={messages.cmpOriginal} class="cmp-compare-img" />
              </div>
              <div class="cmp-compare-pane">
                <div class="cmp-compare-label">
                  {messages.cmpCompressed} · {previewModal.item.outWidth}×{previewModal.item.outHeight} (
                  {formatBytes(previewModal.item.outBlob?.size ?? 0)})
                </div>
                <img src={previewModal.outUrl} alt={messages.cmpCompressed} class="cmp-compare-img" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
