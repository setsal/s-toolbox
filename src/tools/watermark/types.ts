import type { ExportFormat } from '../../core/image-pipeline';

export type WatermarkKind = 'text' | 'image';
export type WatermarkLayout = 'anchor' | 'free' | 'tile';
export type AnchorPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface WatermarkConfig {
  kind: WatermarkKind;
  layout: WatermarkLayout;
  text: string;
  color: string;
  shadow: boolean;
  /** Percentage of the image shorter edge (1 - 20) */
  fontSizePct: number;
  /** Percentage of the image shorter edge for logo width (5 - 60) */
  logoScalePct: number;
  /** Data URL for custom logo image stored locally */
  logoDataUrl: string | null;
  opacity: number; // 0.05 - 1
  rotation: number; // -180 to 180 degrees
  anchor: AnchorPosition;
  /** Normalized X/Y (0 - 1) for free-drag mode */
  freeX: number;
  freeY: number;
  /** Margin from edge as percentage of shorter edge (0 - 20) */
  marginPct: number;
  /** Spacing between tiles as percentage of shorter edge (10 - 80) */
  tileSpacingPct: number;
  exportFormat: ExportFormat;
  exportQuality: number; // 0.5 - 1
  /** Max longest edge on export (0 = original size) */
  maxEdge: number;
}

export interface WatermarkPreset {
  id: string;
  name: string;
  config: WatermarkConfig;
}

export const DEFAULT_WATERMARK_CONFIG: WatermarkConfig = {
  kind: 'text',
  layout: 'anchor',
  text: '© Personal Toolbox',
  color: '#ffffff',
  shadow: true,
  fontSizePct: 4.5,
  logoScalePct: 18,
  logoDataUrl: null,
  opacity: 0.65,
  rotation: 0,
  anchor: 'bottom-right',
  freeX: 0.5,
  freeY: 0.5,
  marginPct: 4,
  tileSpacingPct: 28,
  exportFormat: 'image/png',
  exportQuality: 0.92,
  maxEdge: 0,
};
