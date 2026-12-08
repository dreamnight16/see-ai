import Link from 'next/link';
import { lessons } from '@/lib/lessons';

export default function SiteFooter() {
  return (
    <footer className="see-footer see-on-dark mt-[var(--see-section)]">
      <div className="see-wrap grid gap-8 px-[var(--d3-gutter)] py-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:px-[var(--d3-gutter-lg)]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center bg-on-ink text-[15px] font-black text-ink">
              见
            </span>
            <span className="font-display text-xl font-black">见 AI</span>
          </div>
          <p className="mt-3 max-w-[28ch] text-xs leading-relaxed text-on-ink/80">
            面向非专业大学生的 AI 入门课。不讲模型原理，只讲怎么用，以及什么时候别用。
          </p>
        </div>

        <nav aria-label="课程" className="text-sm">
          <h2 className="see-footer-title">课程</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <Link className="see-footer-link" href="/">
                十条轨道，{lessons.length} 节课
              </Link>
            </li>
            <li>
              <Link className="see-footer-link" href="/start">
                四道题排顺序
              </Link>
            </li>
            <li>
              <Link className="see-footer-link" href="/visualizations">
                可视化演示
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="工具" className="text-sm">
          <h2 className="see-footer-title">不联网也能用</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <Link className="see-footer-link" href="/prompts">
                提示词库
              </Link>
            </li>
            <li>
              <Link className="see-footer-link" href="/practice">
                提示词练习场
              </Link>
            </li>
            <li>
              <Link className="see-footer-link" href="/glossary">
                AI 名词表
              </Link>
            </li>
            <li>
              <Link className="see-footer-link" href="/trends">
                本周热词
              </Link>
            </li>
          </ul>
        </nav>

        <div className="text-sm">
          <h2 className="see-footer-title">这个项目</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <a className="see-footer-link" href="https://dreamnight.net.cn">
                返回 DreamNight 博客
              </a>
            </li>
            <li>
              <a className="see-footer-link" href="https://github.com/dreamnight16/see-ai">
                源代码（MIT）
              </a>
            </li>
          </ul>
          <p className="see-footer-meta mt-4 border-t border-on-ink/25 pt-3">
            视觉遵循 DreamNight Design Language 3.0（Precision Paper）。tokens.css、dndl.css、js/dndl.js
            与字体按固定层原样引用，产品侧只消费语义 token，差异记录在 docs/DNDL-DECISIONS.md。
          </p>
        </div>
      </div>
    </footer>
  );
}
