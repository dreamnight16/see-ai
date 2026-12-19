import Glyph from '../components/ui/Glyph';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="see-wrap see-page">
      <p className="see-kicker">404 · 页面不存在</p>
      <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-black leading-[1.05]">
        这个页面不存在
      </h1>
      <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.85] text-text-secondary">
        地址可能拼错了，也可能是课程调整过编号。课程表里所有课都还在。
      </p>

      <div className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link href="/" className="see-action">
          <Glyph name="grid" className="h-4 w-4" />
          回课程表
        </Link>
        <Link href="/start" className="see-action see-action-ghost">
          <Glyph name="arrow-right" className="h-4 w-4" />
          我该从哪开始
        </Link>
        <Link href="/lesson/ai-1-1" className="see-action see-action-ghost">
          <Glyph name="book" className="h-4 w-4" />
          从第一课开始
        </Link>
      </div>
    </div>
  );
}
