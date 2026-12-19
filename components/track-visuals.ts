import type { TrackColor } from '@/lib/tracks';

/**
 * 轨道视觉 → 具体类名。
 *
 * DNDL 4.0 只保留一套语义色：轨道身份由序号、图标和文案承担，
 * 不再给十条轨道分配八种品牌色。Tailwind 只能看到字面类名，所以这里写全。
 */
export interface TrackVisual {
  /** 实色块：墨色底 + 反白文字 */
  field: string;
  /** 淡底区域 */
  tint: string;
  /** 浅底上的可读强调文字 */
  ink: string;
  /** 装饰条 / 进度条 */
  bar: string;
  /** 边框 */
  border: string;
}

const TRACK_VISUAL: TrackVisual = {
  field: 'bg-ink text-on-ink',
  tint: 'bg-surface-alt text-text-primary',
  ink: 'text-link',
  bar: 'bg-[var(--dndl-accent)]',
  border: 'border-edge-strong',
};

export const TRACK_VISUALS: Record<TrackColor, TrackVisual> = {
  teal: TRACK_VISUAL,
  cyan: TRACK_VISUAL,
  emerald: TRACK_VISUAL,
  violet: TRACK_VISUAL,
  amber: TRACK_VISUAL,
  orange: TRACK_VISUAL,
  steel: TRACK_VISUAL,
  crimson: TRACK_VISUAL,
};

export function trackVisual(_color: TrackColor): TrackVisual {
  return TRACK_VISUAL;
}
