import Glyph, { type GlyphName } from '../components/ui/Glyph';
import Link from 'next/link';
import type { Track } from '@/lib/tracks';
import { lessons } from '@/lib/lessons';

const ICONS: Record<string, GlyphName> = {
  Sprout: 'book',
  GraduationCap: 'book',
  ShieldCheck: 'shield',
  Target: 'activity',
  Bot: 'package',
  Rocket: 'arrow-up-right',
  Palette: 'edit',
  Briefcase: 'package',
  Coffee: 'clock',
  Code: 'terminal',
};

interface TrackCardProps {
  track: Track;
  /** 在整张课程表里的序号，显示成 01 / 02 … */
  index: number;
  /** 卡片上第一节课的链接锚点 */
  startLessonId?: string;
}

export default function TrackCard({ track, index, startLessonId }: TrackCardProps) {
  const trackLessons = lessons.filter((l) => l.track === track.id);
  const minutes = trackLessons.reduce((sum, l) => sum + l.estimatedMinutes, 0);
  const icon = ICONS[track.icon] ?? 'book';
  const first = startLessonId ?? trackLessons[0]?.id;
  const projectCount = trackLessons.filter((l) => l.type === 'project').length;

  const body = (
    <article className="see-card flex h-full flex-col p-5 transition-colors hover:border-edge-strong sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <span className="font-mono text-[13px] tabular-nums text-text-secondary">
          {String(index + 1).padStart(2, '0')}
        </span>
        <Glyph name={icon} className="see-icon h-5 w-5 text-link" />
      </div>

      <h3 className="mt-8 font-display text-2xl font-black leading-[1.15]">{track.name}</h3>
      <p className="mt-2.5 text-sm font-semibold">{track.tagline}</p>
      <p className="mt-3 text-[13px] leading-relaxed text-text-secondary">{track.description}</p>

      <div className="mt-auto border-t border-edge pt-4 text-xs text-text-secondary">
        <p>写给：{track.audience}</p>
        <p className="mt-1.5 tabular-nums">
          {trackLessons.length} 节课 · 约 {minutes} 分钟
          {projectCount > 0 ? ` · ${projectCount} 个实战` : ''}
        </p>
      </div>
    </article>
  );

  if (!first) return body;

  return (
    <Link href={'/lesson/' + first} className="block h-full" aria-label={`进入「${track.name}」轨道`}>
      {body}
    </Link>
  );
}

/** 紧凑索引行：不展开内容，只作为课程表里的入口 */
export function TrackRow({ track }: { track: Track }) {
  const trackLessons = lessons.filter((l) => l.track === track.id);
  const icon = ICONS[track.icon] ?? 'book';
  const first = trackLessons[0]?.id;

  return (
    <li className="border-b border-edge last:border-b-0">
      <Link
        href={first ? '/lesson/' + first : '/'}
        className="group flex min-h-[64px] items-center gap-4 px-4 py-3 hover:bg-surface-alt"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-ink text-on-ink">
          <Glyph name={icon} className="see-icon h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{track.name}</span>
          <span className="mt-0.5 block truncate text-xs text-text-secondary">{track.tagline}</span>
        </span>
        <span className="hidden shrink-0 text-xs tabular-nums text-text-secondary sm:block">
          {trackLessons.length} 节
        </span>
        <Glyph name="arrow-right" className="h-4 w-4 shrink-0 text-text-secondary group-hover:text-text-primary" />
      </Link>
    </li>
  );
}
