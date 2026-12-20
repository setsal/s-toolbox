import { useCallback, useRef, useState } from 'preact/hooks';
import type { Messages } from '../../core/i18n';
import { downloadBlob, formatBytes } from '../../core/image-pipeline';
import { DropZone } from '../../shell/DropZone';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  DownloadIcon,
  TrashIcon,
} from '../../shell/Icons';
import { inspectPdfFile, mergePdfFiles } from './merge';

interface PdfItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
}

interface LastMerge {
  blob: Blob;
  filename: string;
  pageCount: number;
}

function normalizePdfFilename(raw: string): string {
  const trimmed = raw.trim() || 'merged';
  return trimmed.toLowerCase().endsWith('.pdf') ? trimmed : `${trimmed}.pdf`;
}

export function PdfMergeTool({ messages }: { messages: Messages }) {
  const [items, setItems] = useState<PdfItem[]>([]);
  const [outputName, setOutputName] = useState('merged.pdf');
  const [merging, setMerging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [lastMerge, setLastMerge] = useState<LastMerge | null>(null);

  const addInputRef = useRef<HTMLInputElement>(null);

  const showStatus = useCallback((msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => {
      setStatusMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const handleFiles = useCallback(
    async (files: File[]) => {
      setErrorMsg(null);
      const loaded: PdfItem[] = [];
      const failed: string[] = [];

      for (const file of files) {
        try {
          const pageCount = await inspectPdfFile(file);
          loaded.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            file,
            name: file.name,
            size: file.size,
            pageCount,
          });
        } catch {
          failed.push(file.name);
        }
      }

      if (loaded.length > 0) {
        setItems((prev) => [...prev, ...loaded]);
        setLastMerge(null);
      }
      if (failed.length > 0) {
        setErrorMsg(messages.pdfLoadError(failed[0]));
      }
    },
    [messages]
  );

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
    setLastMerge(null);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setLastMerge(null);
  };

  const clearAll = () => {
    setItems([]);
    setLastMerge(null);
    setErrorMsg(null);
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setErrorMsg(messages.pdfNeedTwoFiles);
      return;
    }
    setErrorMsg(null);
    setMerging(true);
    try {
      const result = await mergePdfFiles(items.map((i) => i.file));
      const filename = normalizePdfFilename(outputName);
      downloadBlob(result.blob, filename);
      setLastMerge({ blob: result.blob, filename, pageCount: result.pageCount });
      showStatus(messages.pdfMergedMsg(result.pageCount, formatBytes(result.blob.size)));
    } catch {
      setErrorMsg(messages.pdfLoadError(items[0]?.name ?? 'PDF'));
    } finally {
      setMerging(false);
    }
  };

  const totalSize = items.reduce((sum, i) => sum + i.size, 0);
  const totalPages = items.reduce((sum, i) => sum + i.pageCount, 0);

  if (items.length === 0) {
    return (
      <div class="cmp-stage">
        <DropZone
          accept="application/pdf,.pdf"
          multiple
          onFiles={handleFiles}
          title={messages.pdfDropTitle}
          hint={messages.pdfDropHint}
        />
        {errorMsg && <div class="status-pill error">{errorMsg}</div>}
      </div>
    );
  }

  return (
    <div class="cmp-layout">
      <div class="card cmp-controls">
        <div class="field">
          <label class="field-label" for="pdf-output-name">
            {messages.pdfOutputNameLabel}
          </label>
          <input
            id="pdf-output-name"
            type="text"
            class="input"
            value={outputName}
            onInput={(e) => setOutputName(e.currentTarget.value)}
          />
        </div>

        <button
          type="button"
          class="btn btn-primary"
          disabled={merging || items.length < 2}
          onClick={handleMerge}
        >
          <DownloadIcon size={15} />
          <span>{merging ? messages.pdfMerging : messages.pdfMergeBtn}</span>
        </button>

        {items.length < 2 && (
          <div class="cmp-meta">{messages.pdfNeedTwoFiles}</div>
        )}

        {lastMerge && (
          <button
            type="button"
            class="btn"
            onClick={() => downloadBlob(lastMerge.blob, lastMerge.filename)}
          >
            <DownloadIcon size={15} />
            <span>{messages.pdfDownloadAgain}</span>
          </button>
        )}

        {statusMsg && <div class="status-pill success">{statusMsg}</div>}
        {errorMsg && <div class="status-pill error">{errorMsg}</div>}
      </div>

      <div class="cmp-stage">
        <div class="card cmp-toolbar">
          <div class="cmp-meta">
            {messages.pdfSummary(items.length, totalPages, formatBytes(totalSize))}
          </div>
          <div class="cmp-actions">
            <input
              ref={addInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              hidden
              onChange={(e) => {
                const target = e.currentTarget;
                const files = Array.from(target.files ?? []);
                if (files.length > 0) handleFiles(files);
                target.value = '';
              }}
            />
            <button
              type="button"
              class="btn btn-sm"
              onClick={() => addInputRef.current?.click()}
            >
              {messages.pdfAddFiles}
            </button>
            <button type="button" class="btn btn-sm" onClick={clearAll}>
              {messages.clearAll}
            </button>
          </div>
        </div>

        <div class="cmp-list">
          {items.map((item, idx) => (
            <div key={item.id} class="card cmp-row">
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700,
                  fontSize: '13px',
                  flexShrink: 0,
                }}
              >
                {idx + 1}
              </div>
              <div class="cmp-info">
                <div class="cmp-name">{item.name}</div>
                <div class="cmp-meta">
                  {formatBytes(item.size)} · {messages.pdfPages(item.pageCount)}
                </div>
              </div>
              <div class="cmp-actions">
                <button
                  type="button"
                  class="btn btn-sm"
                  aria-label={messages.pdfMoveUp}
                  title={messages.pdfMoveUp}
                  disabled={idx === 0 || merging}
                  onClick={() => moveItem(idx, -1)}
                >
                  <ArrowUpIcon size={14} />
                </button>
                <button
                  type="button"
                  class="btn btn-sm"
                  aria-label={messages.pdfMoveDown}
                  title={messages.pdfMoveDown}
                  disabled={idx === items.length - 1 || merging}
                  onClick={() => moveItem(idx, 1)}
                >
                  <ArrowDownIcon size={14} />
                </button>
                <button
                  type="button"
                  class="btn btn-sm"
                  aria-label={messages.pdfRemoveFile}
                  title={messages.pdfRemoveFile}
                  disabled={merging}
                  onClick={() => removeItem(item.id)}
                >
                  <TrashIcon size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
