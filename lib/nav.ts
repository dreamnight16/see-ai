export const SITE_NAV = [
  { href: '/', label: '课程表' },
  { href: '/prompts', label: '提示词库' },
  { href: '/practice', label: '练习场' },
  { href: '/glossary', label: '名词表' },
  { href: '/trends', label: '本周热词' },
  { href: '/showcase', label: '我的作品' },
  { href: '/dashboard', label: '学习数据' },
] as const;

export function isCurrentPath(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/' || pathname.startsWith('/lesson/');
  return pathname === href || pathname.startsWith(href + '/');
}
