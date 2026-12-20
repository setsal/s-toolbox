import { useEffect, useRef, useState } from 'preact/hooks';
import { UploadIcon } from './Icons';

interface DropZoneProps {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title?: string;
  hint?: string;
}

function matchesAccept(file: File, accept: string): boolean {
  const tokens = accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0 || tokens.includes('*/*')) return true;
  const fileType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith('.')) return fileName.endsWith(token);
    if (token.endsWith('/*')) return fileType.startsWith(token.slice(0, -1));
    return fileType === token;
  });
}

export function DropZone({
  accept = 'image/*',
  multiple = true,
  onFiles,
  title = '拖放圖片至此、點擊選擇，或按 Ctrl+V 貼上',
  hint = '支援 PNG / JPEG / WebP，100% 本地處理不上傳',
}: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!accept.toLowerCase().includes('image') && !accept.includes('*/*')) {
      return;
    }
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (const item of items) {
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file && matchesAccept(file, accept)) files.push(file);
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        onFiles(files);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [accept, onFiles]);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer?.files ?? []).filter((f) =>
      matchesAccept(f, accept)
    );
    if (files.length > 0) onFiles(files);
  };

  return (
    <div
      class={`dropzone ${dragging ? 'dragging' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={title}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => {
          const target = e.currentTarget;
          const files = Array.from(target.files ?? []);
          if (files.length > 0) onFiles(files);
          target.value = '';
        }}
      />
      <div class="dropzone-icon">
        <UploadIcon size={26} />
      </div>
      <div class="dropzone-title">{title}</div>
      <div class="dropzone-hint">{hint}</div>
    </div>
  );
}
