'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import GamificationStatus from '@/components/gamification/GamificationStatus';
import Glyph from '@/components/ui/Glyph';
import { SITE_NAV, isCurrentPath } from '@/lib/nav';

interface SiteHeaderProps {
  onBadgeUnlock?: (badgeId: string) => void;
}

export default function SiteHeader({ onBadgeUnlock }: SiteHeaderProps = {}) {
  const pathname = usePathname();

  return (
    <>
      <header className="dndl-topbar" data-surface="ink">
        <div className="dndl-container dndl-container--wide dndl-topbar__inner">
          <Link href="/" className="dndl-brand" aria-label="见 AI 首页">
            <svg
              className="dndl-brand__mark"
              viewBox="0 0 32 32"
              aria-hidden="true"
              focusable="false"
            >
              <rect x="1" y="1" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" />
              <rect x="6" y="6" width="5" height="20" fill="var(--dndl-header-blue)" />
              <rect x="15" y="6" width="11" height="5" fill="currentColor" />
              <rect x="15" y="15" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span className="dndl-brand__name">见 AI</span>
            <span className="dndl-brand__sub">AI 素养课程</span>
          </Link>

          <nav className="dndl-nav" aria-label="主导航">
            {SITE_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="dndl-nav__link"
                aria-current={isCurrentPath(pathname, item.href) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="dndl-topbar__tools">
            <GamificationStatus compact onBadgeUnlock={onBadgeUnlock} />
            <Link href="/start" className="dndl-btn dndl-btn--sm see-topbar-start">
              从哪开始
            </Link>
            <button
              type="button"
              className="dndl-btn dndl-btn--icon dndl-btn--sm dndl-nav-toggle"
              data-dndl-drawer-open="#site-menu"
              aria-label="打开导航菜单"
            >
              <Glyph name="menu" />
            </button>
          </div>
        </div>
      </header>

      <dialog className="dndl-drawer" id="site-menu" aria-label="导航菜单">
        <div className="dndl-drawer__head">
          <span className="dndl-brand__name">见 AI</span>
          <button
            type="button"
            className="dndl-btn dndl-btn--icon dndl-btn--sm"
            data-dndl-dialog-close
            aria-label="关闭导航菜单"
          >
            <Glyph name="close" />
          </button>
        </div>
        <nav className="dndl-drawer__nav" aria-label="移动端导航">
          {SITE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrentPath(pathname, item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/start">从哪开始</Link>
          <Link href="/visualizations">可视化演示</Link>
        </nav>
        <div className="dndl-drawer__foot">AI 素养课程 · 不联网也能学</div>
      </dialog>
    </>
  );
}
