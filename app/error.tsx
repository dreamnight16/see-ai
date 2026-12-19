'use client';
import Glyph from '../components/ui/Glyph';
import Link from 'next/link';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="see-wrap see-page">
      <p className="see-kicker">页面出错</p>
      <h1 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] font-black leading-[1.1]">
        出了点问题
      </h1>
      <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="see-card p-6 sm:p-8">
          <Glyph name="alert" className="h-8 w-8" />
          <p className="mt-5 max-w-[42ch] text-sm leading-relaxed">
            页面加载时发生了一点意外。你可以重试，或者回首页继续浏览。
            课程正文、练习和进度都存在本地，不会因为这个错误丢掉。
          </p>
        </section>

        <section className="see-card p-6 sm:p-8">
          <h2 className="see-kicker">错误信息</h2>
          <p className="mt-4 break-all font-mono text-sm leading-relaxed text-text-primary">
            {error.message || '未知错误'}
          </p>
          {error.digest && (
            <p className="mt-4 border-t border-edge pt-4 font-mono text-xs text-text-secondary">
              错误编号：{error.digest}
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => reset()} className="see-action">
              <Glyph name="refresh" className="h-4 w-4" />
              重试
            </button>
            <Link href="/" className="see-action see-action-ghost">
              <Glyph name="grid" className="h-4 w-4" />
              返回课程表
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
