import Link from 'next/link';
import { lessons } from '@/lib/lessons';

export default function SiteFooter() {
  return (
    <footer className="dndl-footer">
      <div className="dndl-container see-footer-grid">
        <div>
          <div className="flex items-center gap-2.5">
            <svg className="dndl-brand__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <rect x="1" y="1" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" />
              <rect x="6" y="6" width="5" height="20" fill="var(--dndl-header-blue)" />
              <rect x="15" y="6" width="11" height="5" fill="currentColor" />
              <rect x="15" y="15" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span className="dndl-brand__name">见 AI</span>
          </div>
          <p className="dndl-footer__desc mt-3">
            面向非专业大学生的 AI 入门课。讲怎么用，也讲什么时候别用。
          </p>
        </div>

        <nav aria-label="课程">
          <h2 className="dndl-footer__title">课程</h2>
          <div className="dndl-footer__links">
            <Link href="/">十条轨道，{lessons.length} 节课</Link>
            <Link href="/start">四道题排学习顺序</Link>
            <Link href="/visualizations">可视化演示</Link>
          </div>
        </nav>

        <nav aria-label="工具">
          <h2 className="dndl-footer__title">不联网也能用</h2>
          <div className="dndl-footer__links">
            <Link href="/prompts">提示词库</Link>
            <Link href="/practice">提示词练习场</Link>
            <Link href="/glossary">AI 名词表</Link>
            <Link href="/trends">本周热词</Link>
          </div>
        </nav>

        <div>
          <h2 className="dndl-footer__title">项目</h2>
          <div className="dndl-footer__links">
            <a href="https://dreamnight.net.cn">DreamNight 博客</a>
            <a href="https://github.com/dreamnight16/see-ai">源代码（MIT）</a>
            <a href="https://github.com/dreamnight16/see-ai/blob/dndl-4.0/docs/DNDL-DECISIONS.md">DNDL 决策记录</a>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[var(--dndl-header-muted)]">
            界面语言为 DNDL 4.0。固定层 tokens.css、dndl.css、js/dndl.js 与字体原样引用，产品侧只消费语义
            Token。设计取舍记录在仓库 docs/DNDL-DECISIONS.md。
          </p>
        </div>
      </div>
      <div className="dndl-container see-footer-bar">
        <span>见 AI · MIT · 2026</span>
        <span>界面：DNDL 4.0（纸面）</span>
      </div>
    </footer>
  );
}
