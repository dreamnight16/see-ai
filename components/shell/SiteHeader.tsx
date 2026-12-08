'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Compass } from 'lucide-react';
import GamificationStatus from '@/components/gamification/GamificationStatus';

const NAV = [
  { href: '/', label: '课程表' },
  { href: '/prompts', label: '提示词库' },
  { href: '/practice', label: '练习场' },
  { href: '/glossary', label: '名词表' },
  { href: '/trends', label: '本周热词' },
  { href: '/showcase', label: '我的作品' },
  { href: '/dashboard', label: '学习数据' },
];

function isCurrent(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/' || pathname.startsWith('/lesson/');
  return pathname === href || pathname.startsWith(href + '/');
}

interface SiteHeaderProps {
  onBadgeUnlock?: (badgeId: string) => void;
}

export default function SiteHeader({ onBadgeUnlock }: SiteHeaderProps = {}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        close();
        return;
      }
      // aria-modal 声明了模态，Tab 就不能把焦点送回遮罩后的页面。
      if (event.key === 'Tab') {
        const root = drawerRef.current;
        if (!root) return;
        const focusable = Array.from(
          root.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (
          event.shiftKey &&
          (document.activeElement === first || document.activeElement === root)
        ) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawerRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, close]);

  return (
    <>
      <header className="see-header">
        <div className="see-header-in">
          <Link href="/" className="see-mark" aria-label="见 AI 课程首页">
            <span className="see-mark-glyph" aria-hidden="true">
              见
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[15px] font-black leading-none sm:text-[18px]">
                见 AI
              </span>
              <span className="mt-1 hidden font-mono text-[10px] uppercase tracking-[0.22em] text-muted sm:block">
                AI Literacy
              </span>
            </span>
          </Link>

          <nav aria-label="主导航" className="hidden lg:flex lg:items-center lg:gap-0.5">
            {NAV.map((item) => {
              const current = isCurrent(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current ? 'page' : undefined}
                  className="see-nav-link"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <GamificationStatus compact onBadgeUnlock={onBadgeUnlock} />
            <Link href="/start" className="see-action see-action-ghost hidden sm:inline-flex">
              <Compass className="h-4 w-4" aria-hidden="true" />
              从哪开始
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="打开导航菜单"
              aria-expanded={open}
              className="flex h-11 w-11 items-center justify-center rounded-[14px_14px_14px_4px] border-[1.5px] border-edge-strong bg-surface text-text-primary lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="关闭导航菜单"
            onClick={close}
            className="absolute inset-0 h-full w-full cursor-default bg-[rgba(25,26,22,0.55)]"
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="导航菜单"
            tabIndex={-1}
            className="absolute inset-y-0 right-0 flex w-[88%] max-w-[350px] flex-col border-l-[1.5px] border-ink bg-surface outline-none"
          >
            <div className="flex items-center justify-between border-b-[1.5px] border-edge px-4 py-3">
              <span className="see-kicker">导航 / NAV</span>
              <button
                type="button"
                onClick={close}
                aria-label="关闭导航菜单"
                className="flex h-11 w-11 items-center justify-center rounded-[14px_14px_14px_4px] border-[1.5px] border-edge-strong"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="移动端主导航" className="flex-1 overflow-y-auto py-2">
              {NAV.map((item) => {
                const current = isCurrent(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={current ? 'page' : undefined}
                    className={
                      'flex min-h-[50px] items-center gap-3 border-b border-edge px-4 text-[15px] font-bold ' +
                      (current
                        ? 'bg-primary text-on-color'
                        : 'text-text-primary hover:bg-surface-alt')
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/start"
                onClick={() => setOpen(false)}
                className="flex min-h-[50px] items-center gap-3 border-b border-edge px-4 text-[15px] font-bold text-text-primary hover:bg-surface-alt"
              >
                我该从哪开始
              </Link>
              <Link
                href="/visualizations"
                onClick={() => setOpen(false)}
                className="flex min-h-[50px] items-center gap-3 border-b border-edge px-4 text-[15px] font-bold text-text-primary hover:bg-surface-alt"
              >
                可视化演示
              </Link>
            </nav>
            <div className="border-t-[1.5px] border-edge px-4 py-3">
              <a
                href="https://dreamnight.net.cn"
                className="see-link inline-flex min-h-[44px] items-center text-xs"
              >
                返回 DreamNight 博客
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
