import Link from 'next/link';
import { lessons } from '@/lib/lessons';

export default function SiteFooter() {
  return (
    <footer className="see-on-dark mt-[var(--see-section)] border-t-[1.5px] border-ink bg-ink text-[#fff9ec]">
      <div className="see-wrap grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[14px_14px_14px_4px] bg-[#fff9ec] text-[15px] font-black text-ink">
              见
            </span>
            <span className="font-display text-xl font-black">见 AI</span>
          </div>
          <p className="mt-3 max-w-[28ch] text-xs leading-relaxed text-[#d8d1c0]">
            面向非专业大学生的 AI 入门课。不讲模型原理，只讲怎么用，以及什么时候别用。
          </p>
        </div>

        <nav aria-label="课程" className="text-sm">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c6bfae]">课程</h2>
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
          <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c6bfae]">
            不联网也能用
          </h2>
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
          <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c6bfae]">
            这个项目
          </h2>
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
          <p className="mt-4 border-t border-[rgba(255,249,236,0.28)] pt-3 text-[11px] leading-relaxed text-[#c6bfae]">
            视觉遵循 DreamNight Design Language 2.0（实现 2.0.1，dreamnight-design @e5327c9）， 字体与材质 token
            原样引用。
          </p>
        </div>
      </div>
    </footer>
  );
}
