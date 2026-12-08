'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass } from 'lucide-react';
import GamificationStatus from '@/components/gamification/GamificationStatus';
import { isCurrentPath } from '@/components/shell/SiteRail';

const NAV = [
  { href: '/', label: '课程表' },
  { href: '/prompts', label: '提示词库' },
  { href: '/practice', label: '练习场' },
  { href: '/glossary', label: '名词表' },
  { href: '/trends', label: '本周热词' },
  { href: '/showcase', label: '我的作品' },
  { href: '/dashboard', label: '学习数据' },
];

interface SiteHeaderProps {
  onBadgeUnlock?: (badgeId: string) => void;
}

export default function SiteHeader({ onBadgeUnlock }: SiteHeaderProps = {}) {
  const pathname = usePathname();

  return (
    <header className="d3-topbar">
      <Link href="/" className="d3-topbar__brand" aria-label="见 AI 课程首页">
        见 AI <span>SEE · 课程 / 实验 / 工具</span>
      </Link>

      <nav className="d3-topbar__nav" aria-label="主导航">
        {NAV.map((item, position) => (
          <Link
            key={item.href}
            href={item.href}
            className="d3-topbar__link"
            aria-current={isCurrentPath(pathname, item.href) ? 'page' : undefined}
          >
            <span aria-hidden="true">{String(position + 1).padStart(2, '0')}</span> {item.label}
          </Link>
        ))}
      </nav>

      <span className="d3-topbar__spacer" />
      <span className="d3-topbar__meta">课程 · 实验 · 工具</span>
      <GamificationStatus compact onBadgeUnlock={onBadgeUnlock} />
      <Link href="/start" className="d3-btn d3-btn--ghost d3-btn--sm">
        <Compass className="h-4 w-4" aria-hidden="true" />
        从哪开始
      </Link>
      <button
        type="button"
        className="d3-btn d3-btn--ghost d3-btn--sm d3-btn--icon"
        data-theme-toggle
        data-theme-label="主题"
        aria-label="切换主题"
        data-tooltip="纸面 / 终端"
      >
        ◐
      </button>
    </header>
  );
}
