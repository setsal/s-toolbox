import { useEffect, useRef, useState } from 'preact/hooks';
import type { Messages } from '../core/i18n';
import { canvasToBlob, loadImageFromFile } from '../core/image-pipeline';

interface CropBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

type DragMode = 'move' | 'nw' | 'ne' | 'sw' | 'se' | null;
type AspectPreset = 'free' | '1:1' | '4:3' | '16:9';

interface CropModalProps {
  img: HTMLImageElement;
  previewUrl: string;
  messages: Messages;
  onCancel: () => void;
  onApply: (croppedImg: HTMLImageElement, previewUrl: string) => void;
}

const MIN_SIZE = 0.06;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function getAspectRatioValue(preset: AspectPreset): number | null {
  switch (preset) {
    case '1:1':
      return 1;
    case '4:3':
      return 4 / 3;
    case '16:9':
      return 16 / 9;
    default:
      return null;
  }
}

export function CropModal({ img, previewUrl, messages, onCancel, onApply }: CropModalProps) {
  const [box, setBox] = useState<CropBox>({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
  const [aspect, setAspect] = useState<AspectPreset>('free');
  const [applying, setApplying] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const dragRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    startBox: CropBox;
  }>({
    mode: null,
    startX: 0,
    startY: 0,
    startBox: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 },
  });

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    cancelBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [onCancel]);

  const applyAspectPreset = (preset: AspectPreset) => {
    setAspect(preset);
    const ratio = getAspectRatioValue(preset);
    if (!ratio) return;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    // Normalized w/h ratio in [0..1] space = ratio / imgRatio
    const normRatio = ratio / imgRatio;

    let w = 0.8;
    let h = w / normRatio;
    if (h > 0.85) {
      h = 0.85;
      w = h * normRatio;
    }
    if (w > 0.9) {
      w = 0.9;
      h = w / normRatio;
    }
    setBox({
      x: (1 - w) / 2,
      y: (1 - h) / 2,
      w,
      h,
    });
  };

  const startDrag = (mode: DragMode, e: PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startBox: { ...box },
    };
  };

  const handlePointerMove = (e: PointerEvent) => {
    const { mode, startX, startY, startBox } = dragRef.current;
    if (!mode || !stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = (e.clientX - startX) / rect.width;
    const dy = (e.clientY - startY) / rect.height;

    if (mode === 'move') {
      setBox({
        x: clamp(startBox.x + dx, 0, 1 - startBox.w),
        y: clamp(startBox.y + dy, 0, 1 - startBox.h),
        w: startBox.w,
        h: startBox.h,
      });
      return;
    }

    let left = startBox.x;
    let top = startBox.y;
    let right = startBox.x + startBox.w;
    let bottom = startBox.y + startBox.h;

    if (mode === 'nw' || mode === 'sw') {
      left = clamp(startBox.x + dx, 0, right - MIN_SIZE);
    }
    if (mode === 'ne' || mode === 'se') {
      right = clamp(startBox.x + startBox.w + dx, left + MIN_SIZE, 1);
    }
    if (mode === 'nw' || mode === 'ne') {
      top = clamp(startBox.y + dy, 0, bottom - MIN_SIZE);
    }
    if (mode === 'sw' || mode === 'se') {
      bottom = clamp(startBox.y + startBox.h + dy, top + MIN_SIZE, 1);
    }

    let w = right - left;
    let h = bottom - top;

    const ratio = getAspectRatioValue(aspect);
    if (ratio) {
      const normRatio = ratio / (img.naturalWidth / img.naturalHeight);
      h = w / normRatio;
      if (mode === 'nw' || mode === 'ne') {
        top = bottom - h;
        if (top < 0) {
          top = 0;
          h = bottom;
          w = h * normRatio;
          if (mode === 'nw') left = right - w;
          else right = left + w;
        }
      } else {
        bottom = top + h;
        if (bottom > 1) {
          bottom = 1;
          h = 1 - top;
          w = h * normRatio;
          if (mode === 'sw') left = right - w;
          else right = left + w;
        }
      }
      left = clamp(left, 0, 1 - MIN_SIZE);
    }

    setBox({ x: left, y: top, w: right - left, h: bottom - top });
  };

  const endDrag = (e: PointerEvent) => {
    if (!dragRef.current.mode) return;
    if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    }
    dragRef.current.mode = null;
  };

  const handleApply = async () => {
    try {
      setApplying(true);
      const sx = Math.round(box.x * img.naturalWidth);
      const sy = Math.round(box.y * img.naturalHeight);
      const sw = Math.max(1, Math.round(box.w * img.naturalWidth));
      const sh = Math.max(1, Math.round(box.h * img.naturalHeight));

      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      const blob = await canvasToBlob(canvas, 'image/png', 1);
      const croppedImg = await loadImageFromFile(blob);
      const previewUrl = URL.createObjectURL(blob);
      onApply(croppedImg, previewUrl);
    } finally {
      setApplying(false);
    }
  };

  const outW = Math.max(1, Math.round(box.w * img.naturalWidth));
  const outH = Math.max(1, Math.round(box.h * img.naturalHeight));

  return (
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={messages.cropTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div class="card modal-dialog" style={{ maxWidth: '760px' }}>
        <div class="modal-header">
          <div class="modal-title">{messages.cropTitle}</div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {outW} × {outH} px
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          {(['free', '1:1', '4:3', '16:9'] as AspectPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              class={`btn btn-sm ${aspect === preset ? 'btn-primary' : ''}`}
              onClick={() => applyAspectPreset(preset)}
            >
              {preset === 'free' ? messages.cropFree : preset}
            </button>
          ))}
          <button
            type="button"
            class="btn btn-sm"
            style={{ marginLeft: 'auto' }}
            onClick={() => {
              setAspect('free');
              setBox({ x: 0, y: 0, w: 1, h: 1 });
            }}
          >
            {messages.cropReset}
          </button>
        </div>

        <div class="crop-viewport">
          <div
            ref={stageRef}
            class="crop-stage"
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <img src={previewUrl} alt="" class="crop-img" draggable={false} />
            <div
              class="crop-selection"
              style={{
                left: `${box.x * 100}%`,
                top: `${box.y * 100}%`,
                width: `${box.w * 100}%`,
                height: `${box.h * 100}%`,
              }}
              onPointerDown={(e) => startDrag('move', e)}
            >
              <span class="crop-handle nw" onPointerDown={(e) => startDrag('nw', e)} />
              <span class="crop-handle ne" onPointerDown={(e) => startDrag('ne', e)} />
              <span class="crop-handle sw" onPointerDown={(e) => startDrag('sw', e)} />
              <span class="crop-handle se" onPointerDown={(e) => startDrag('se', e)} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button ref={cancelBtnRef} type="button" class="btn btn-sm" onClick={onCancel} disabled={applying}>
            {messages.closeModal}
          </button>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            onClick={handleApply}
            disabled={applying}
          >
            {messages.cropApply}
          </button>
        </div>
      </div>
    </div>
  );
}
