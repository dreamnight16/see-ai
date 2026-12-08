'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const INDEX = [
  { href: '/', index: '01', label: '课程表' },
  { href: '/prompts', index: '02', label: '提示词库' },
  { href: '/practice', index: '03', label: '练习场' },
  { href: '/glossary', index: '04', label: '名词表' },
  { href: '/trends', index: '05', label: '本周热词' },
  { href: '/showcase', index: '06', label: '我的作品' },
  { href: '/dashboard', index: '07', label: '学习数据' },
];

export function isCurrentPath(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/' || pathname.startsWith('/lesson/');
  return pathname === href || pathname.startsWith(href + '/');
}

export default function SiteRail() {
  const pathname = usePathname();

  return (
    <aside className="d3-rail" aria-label="品牌脊">
      <span className="d3-rail__mark" aria-hidden="true">
        见
      </span>
      <span className="d3-rail__label">SEE AI · AI LITERACY</span>
      <nav className="d3-rail__index" aria-label="页面索引">
        {INDEX.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-label={item.label}
            aria-current={isCurrentPath(pathname, item.href) ? 'page' : undefined}
            className="grid min-h-[28px] place-items-center"
          >
            {item.index}
          </Link>
        ))}
      </nav>
      <span className="d3-rail__status" aria-hidden="true" />
    </aside>
  );
}
