import Link from 'next/link';
import {
  lessons,
  totalLessons,
  totalMinutes,
  getLessonsGroupedByTrack,
  getLessonsByTrack,
} from '@/lib/lessons';
import { tracks, getTrack } from '@/lib/tracks';
import { glossaryTerms } from '@/lib/glossary';
import { promptTemplates } from '@/lib/prompt-library';
import { practiceScenarios } from '@/lib/practice-scenarios';
import { quizzes } from '@/lib/quiz-data';
import { BADGES } from '@/lib/achievements';
import { ArrowRight, Clock, WifiOff, Compass, BookOpen, Code } from 'lucide-react';
import TotalProgress from '@/components/TotalProgress';
import Recommendations from '@/components/learning/Recommendations';
import DailyTask from '@/components/DailyTask';
import { trackVisual } from '@/components/track-visuals';

const LEDGER = [
  {
    href: '#tracks',
    value: String(tracks.length),
    unit: '条轨道',
    label: '按你现在最头疼的事挑一条',
  },
  {
    href: '/prompts',
    value: String(promptTemplates.length),
    unit: '条提示词',
    label: '把【】换成你的情况，直接复制',
  },
  {
    href: '/practice',
    value: String(practiceScenarios.length),
    unit: '个练习场景',
    label: '写一遍，本地规则立刻指出漏项',
  },
  {
    href: '/glossary',
    value: String(glossaryTerms.length),
    unit: '个名词',
    label: '每个都配了生活里的比方和一处坑',
  },
] as const;

export default function Home() {
  const grouped = getLessonsGroupedByTrack();
  const hours = Math.round(totalMinutes / 60);
  const quizCount = Object.keys(quizzes).length;

  return (
    <div>
      <section className="relative overflow-hidden border-b-[1.5px] border-ink">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-6 select-none font-display text-[clamp(7rem,22vw,20rem)] font-black leading-none text-[color-mix(in_srgb,var(--sys-primary)_10%,transparent)]"
        >
          SEE AI
        </div>

        <div className="see-wrap relative grid gap-12 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-20">
          <div>
            <p className="see-kicker">AI 入门课 · 不配 API Key 也能学完</p>
            <h1 className="mt-6 max-w-[16ch] font-display text-[clamp(2.7rem,6.8vw,5.6rem)] font-black leading-[0.98] tracking-[-0.04em]">
              你手机里的豆包，
              <br />
              不该只用来聊天
            </h1>
            <p className="mt-7 max-w-[52ch] text-[16px] leading-[1.9] text-text-secondary">
              这套课不讲模型原理，也不要求你会编程。只解决一件事：让只会跟 AI
              闲聊的人，第一次真正用它把一件正事干完——作业、论文、汇报、简历、社团、四六级。
              后面还会讲到智能体，以及怎么分辨真技术和炒作。
            </p>

            <div className="mt-9 flex flex-wrap items-stretch gap-3">
              <Link href="/start" className="see-action">
                <Compass className="h-5 w-5" aria-hidden="true" />
                四道题，排个顺序
              </Link>
              <Link href={'/lesson/' + lessons[0].id} className="see-action see-action-ghost">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                直接从第一课开始
              </Link>
            </div>

            <dl className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-[13px]">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-text-secondary" aria-hidden="true" />
                <dt className="sr-only">总时长</dt>
                <dd className="tabular-nums text-text-secondary">全部学完约 {hours} 小时</dd>
              </div>
              <div className="flex items-center gap-2">
                <WifiOff className="h-4 w-4 text-text-secondary" aria-hidden="true" />
                <dt className="sr-only">离线可用性</dt>
                <dd className="text-text-secondary">课程、练习、名词表都不联网</dd>
              </div>
              <div className="flex items-center gap-2">
                <Code className="h-4 w-4 text-text-secondary" aria-hidden="true" />
                <dt className="sr-only">编程轨道</dt>
                <dd className="text-text-secondary">AI 编程只是其中一条轨道</dd>
              </div>
            </dl>
          </div>

          <aside className="self-end" aria-label="课程数据快照">
            <div className="flex items-end justify-between border-b-[1.5px] border-ink pb-3">
              <span className="see-kicker">COURSE LEDGER / 课程账本</span>
              <span className="font-mono text-[10px] text-text-secondary">2026 · 见 AI</span>
            </div>
            <Link
              href="#catalog"
              className="mt-5 flex items-end justify-between gap-4 no-underline"
            >
              <span>
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-text-secondary">
                  完整课程表
                </span>
                <span className="mt-1 block font-display text-[clamp(4.4rem,8vw,6.6rem)] font-black leading-[0.85] tabular-nums text-ink">
                  {totalLessons}
                </span>
              </span>
              <span className="pb-2 text-right text-xs leading-relaxed text-text-secondary">
                节课
                <br />
                {quizCount} 套测验
                <br />
                {BADGES.length} 个徽章
              </span>
            </Link>
            <ul
              aria-label="课程数据索引"
              className="mt-7 grid grid-cols-2 gap-x-6 gap-y-0 border-t-[1.5px] border-ink"
            >
              {LEDGER.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex h-full flex-col border-b border-edge py-4 no-underline"
                  >
                    <span className="flex items-baseline gap-1.5">
                      <span className="font-mono text-[2rem] leading-none tabular-nums text-ink">
                        {item.value}
                      </span>
                      <span className="text-xs font-bold text-text-secondary">{item.unit}</span>
                    </span>
                    <span className="mt-1 text-[11px] leading-snug text-text-secondary group-hover:text-ink">
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-text-secondary">
              以上数字全部来自仓库里的课程数据，不展示没有来源的实时统计。
            </p>
          </aside>
        </div>
      </section>

      <section className="see-wrap grid gap-5 pt-[var(--see-section)] lg:grid-cols-[0.82fr_1.18fr]">
        <div className="see-card p-6">
          <h2 className="see-kicker">你的进度 / PROGRESS</h2>
          <div className="mt-5">
            <TotalProgress total={totalLessons} />
          </div>
        </div>
        <DailyTask />
      </section>

      <section className="see-wrap pt-5">
        <div className="see-card p-6">
          <Recommendations limit={3} />
        </div>
      </section>

      <section id="tracks" className="see-wrap pt-[var(--see-section)]">
        <header className="max-w-[62ch]">
          <p className="see-kicker">十条轨道 / TEN TRACKS</p>
          <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.2rem)] font-black leading-[1.05]">
            不用从头学到尾，挑一条就行
          </h2>
          <p className="mt-4 text-[15px] leading-[1.85] text-text-secondary">
            哪条轨道像你现在最头疼的事，就从那条开始。先看推荐的三条，其余七条按顺序排在下面。
          </p>
        </header>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {tracks
            .filter((track) => track.featured)
            .map((track, i) => {
              const visual = trackVisual(track.color);
              const count = getLessonsByTrack(track.id).length;
              return (
                <Link
                  key={track.id}
                  href={'#track-' + track.id}
                  className="see-card group flex min-h-[240px] flex-col justify-between p-5 no-underline transition-transform hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={
                        'flex h-10 w-10 items-center justify-center font-mono text-sm ' +
                        visual.field
                      }
                    >
                      {String(tracks.indexOf(track) + 1).padStart(2, '0')}
                    </span>
                    <span className="see-chip">推荐</span>
                  </div>
                  <div className="mt-8">
                    <h3 className="font-display text-[1.55rem] font-black leading-tight text-ink">
                      {track.name}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">
                      {track.tagline}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-edge pt-3 text-xs">
                    <span className="text-text-secondary">{count} 节课</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
        </div>

        <ul className="mt-5 border-t-[1.5px] border-ink">
          {tracks
            .filter((track) => !track.featured)
            .map((track) => {
              const visual = trackVisual(track.color);
              const count = getLessonsByTrack(track.id).length;
              return (
                <li key={track.id} id={'track-' + track.id}>
                  <Link
                    href={'#catalog'}
                    className="group grid min-h-[74px] grid-cols-[44px_1fr_auto] items-center gap-4 border-b border-edge py-3 no-underline hover:bg-surface"
                  >
                    <span
                      className={
                        'flex h-10 w-10 items-center justify-center font-mono text-xs ' +
                        visual.field
                      }
                    >
                      {String(tracks.indexOf(track) + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <span className="block font-display text-[1.2rem] font-black leading-tight text-ink">
                        {track.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-text-secondary">
                        {track.tagline}
                      </span>
                    </span>
                    <span className="flex items-center gap-3 text-xs text-text-secondary">
                      {count} 节
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
        </ul>
      </section>

      <section id="catalog" className="see-wrap pt-[var(--see-section)]">
        <header className="max-w-[62ch]">
          <p className="see-kicker">完整课程表 / CATALOG</p>
          <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.2rem)] font-black leading-[1.05]">
            共 {totalLessons} 节课，点开一条轨道看里面讲什么
          </h2>
          <p className="mt-4 text-[15px] leading-[1.85] text-text-secondary">
            每条轨道按章节分组，标了预计分钟数和是否实战。学过的课会在这里留下记录。
          </p>
        </header>

        <div className="mt-8 border-t-[1.5px] border-ink">
          {grouped.map(({ trackId, modules }) => {
            const track = getTrack(trackId);
            if (!track) return null;
            const visual = trackVisual(track.color);
            const trackLessons = getLessonsByTrack(trackId);
            const minutes = trackLessons.reduce((s, l) => s + l.estimatedMinutes, 0);
            const order = tracks.indexOf(track) + 1;

            return (
              <details
                key={trackId}
                id={'track-' + track.id}
                className="group border-b border-edge"
              >
                <summary className="flex min-h-[78px] cursor-pointer list-none items-center gap-4 py-3 hover:bg-surface">
                  <span
                    className={
                      'flex h-11 w-11 shrink-0 items-center justify-center font-mono text-sm ' +
                      visual.field
                    }
                  >
                    {String(order).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl font-black leading-tight">
                      {track.name}
                    </span>
                    <span className="mt-1 block text-xs text-text-secondary">
                      {trackLessons.length} 节课 · 约 {minutes} 分钟 · {track.tagline}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-xs text-text-secondary sm:block">
                    <span className="group-open:hidden">展开</span>
                    <span className="hidden group-open:inline">收起</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={
                      'h-2.5 w-2.5 shrink-0 transition-transform group-open:rotate-45 ' + visual.bar
                    }
                  />
                </summary>

                <div className="pb-6">
                  {modules.map((group) => (
                    <div key={group.module} className="mt-4">
                      <h4 className="see-kicker">{group.module}</h4>
                      <ul className="mt-2 grid gap-x-8 md:grid-cols-2">
                        {group.lessons.map((lesson) => (
                          <li key={lesson.id}>
                            <Link
                              href={'/lesson/' + lesson.id}
                              className="flex min-h-[56px] items-baseline gap-3 border-b border-edge py-2.5 hover:bg-surface-alt"
                            >
                              <span
                                aria-hidden="true"
                                className={
                                  'mt-1.5 h-2 w-2 shrink-0 ' +
                                  (lesson.type === 'project' ? 'bg-amber' : visual.bar)
                                }
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-bold">{lesson.title}</span>
                                <span className="mt-0.5 block text-xs text-text-secondary">
                                  {lesson.description}
                                </span>
                              </span>
                              <span className="shrink-0 text-xs tabular-nums text-text-secondary">
                                {lesson.estimatedMinutes}′
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      </section>

      <section className="see-wrap pt-[var(--see-section)]">
        <div className="see-on-dark border-[1.5px] border-ink bg-ink px-6 py-10 text-[#fff9ec] sm:px-10 sm:py-12">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c6bfae]">
            从一件今天就要做的事开始
          </p>
          <h2 className="mt-4 max-w-[28ch] font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-black leading-[1.05]">
            学完一节就去用一次，比一口气看完十节有用得多
          </h2>
          <p className="mt-4 max-w-[54ch] text-sm leading-[1.8] text-[#d8d1c0]">
            作业、通知、简历、海报，随便哪一件。{tracks.length} 条轨道里有 {quizCount} 套测验和{' '}
            {lessons.length}
            节课，但真正让问法变了的，是你自己写的那几条提示词。
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/prompts" className="see-action see-action-ghost">
              去翻提示词库
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/practice" className="see-action">
              写一条试试
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
