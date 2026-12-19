import Glyph from '../components/ui/Glyph';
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
      <section className="see-hero">
        <div className="see-wrap">
          <div className="see-hero__grid">
            <div>
              <p className="see-kicker">AI 素养课程</p>
              <h1 className="see-hero__title">
                你手机里的豆包，
                <br />
                不该只用来聊天
              </h1>
              <p className="see-hero__lead">
                这套课不讲模型原理，也不要求你会编程。只解决一件事：让只会跟 AI
                闲聊的人，第一次真正用它把一件正事干完——作业、论文、汇报、简历、社团、四六级。
                后面还会讲到智能体，以及怎么分辨真技术和炒作。
              </p>

              <div className="see-hero__actions">
                <Link href="/start" className="see-action">
                  四道题，排个顺序
                  <Glyph name="arrow-right" className="see-icon" />
                </Link>
                <Link href={'/lesson/' + lessons[0].id} className="see-action see-action-ghost">
                  <Glyph name="book" className="see-icon" />
                  直接从第一课开始
                </Link>
              </div>

              <dl className="see-hero__meta">
                <div className="flex items-center gap-2">
                  <Glyph name="clock" className="see-icon" />
                  <dt className="sr-only">总时长</dt>
                  <dd className="tabular-nums">全部学完约 {hours} 小时</dd>
                </div>
                <div className="flex items-center gap-2">
                  <Glyph name="terminal" className="see-icon" />
                  <dt className="sr-only">离线可用性</dt>
                  <dd>课程、练习、名词表都不联网</dd>
                </div>
                <div className="flex items-center gap-2">
                  <Glyph name="layers" className="see-icon" />
                  <dt className="sr-only">编程轨道</dt>
                  <dd>AI 编程只是其中一条轨道</dd>
                </div>
              </dl>
            </div>

            <aside className="see-ledger" aria-label="课程数据快照">
              <div className="see-ledger__head">
                <span>课程规模</span>
                <span>2026 · 见 AI</span>
              </div>
              <Link href="#catalog" className="see-ledger__total no-underline">
                <strong>{totalLessons}</strong>
                <span className="text-[13px] text-text-secondary">
                  节课
                  <br />
                  {quizCount} 套测验 · {BADGES.length} 个徽章
                </span>
              </Link>
              <div className="see-ledger__grid">
                {LEDGER.map((item) => (
                  <Link key={item.href} href={item.href} className="see-ledger__cell">
                    <b>{item.value}</b>
                    <span>
                      {item.unit} · {item.label}
                    </span>
                  </Link>
                ))}
              </div>
              <p className="see-meta mt-3">
                以上数字全部来自仓库里的课程数据，不展示没有来源的实时统计。
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section className="see-wrap see-section">
        <div className="grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
          <div className="see-card p-6">
            <h2 className="see-kicker">学习进度</h2>
            <div className="mt-5">
              <TotalProgress total={totalLessons} />
            </div>
          </div>
          <DailyTask />
        </div>
      </section>

      <section className="see-wrap see-section">
        <div className="see-card p-6">
          <Recommendations limit={3} />
        </div>
      </section>

      <section id="tracks" className="see-wrap see-section">
        <header className="max-w-[62ch]">
          <p className="see-kicker">十条轨道</p>
          <h2 className="mt-4 font-display text-[clamp(1.9rem,3.6vw,2.8rem)] font-black leading-[1.1]">
            不用从头学到尾，挑一条就行
          </h2>
          <p className="mt-4 text-[15px] leading-[1.85] text-text-secondary">
            哪条轨道像你现在最头疼的事，就从那条开始。先看推荐的三条，其余七条按顺序排在下面。
          </p>
        </header>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {tracks
            .filter((track) => track.featured)
            .map((track) => {
              const visual = trackVisual(track.color);
              const count = getLessonsByTrack(track.id).length;
              return (
                <Link
                  key={track.id}
                  href={'#track-' + track.id}
                  className="see-card group flex min-h-[240px] flex-col justify-between p-5 no-underline transition-colors hover:border-edge-strong"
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
                    <h3 className="font-display text-[1.5rem] font-black leading-tight text-ink">
                      {track.name}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">
                      {track.tagline}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-edge pt-3 text-xs">
                    <span className="text-text-secondary">{count} 节课</span>
                    <Glyph name="arrow-right" className="see-icon" />
                  </div>
                </Link>
              );
            })}
        </div>

        <ul className="mt-5 border-t border-edge-strong">
          {tracks
            .filter((track) => !track.featured)
            .map((track) => {
              const visual = trackVisual(track.color);
              const count = getLessonsByTrack(track.id).length;
              return (
                <li key={track.id} id={'track-' + track.id}>
                  <Link
                    href={'#catalog'}
                    className="group grid min-h-[72px] grid-cols-[44px_1fr_auto] items-center gap-4 border-b border-edge py-3 no-underline hover:bg-surface"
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
                      <span className="block font-display text-[1.15rem] font-black leading-tight text-ink">
                        {track.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-text-secondary">
                        {track.tagline}
                      </span>
                    </span>
                    <span className="flex items-center gap-3 text-xs text-text-secondary">
                      {count} 节
                      <Glyph
                        name="arrow-right"
                        className="see-icon transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
        </ul>
      </section>

      <section id="catalog" className="see-wrap see-section">
        <header className="max-w-[62ch]">
          <p className="see-kicker">完整课程表</p>
          <h2 className="mt-4 font-display text-[clamp(1.9rem,3.6vw,2.8rem)] font-black leading-[1.1]">
            共 {totalLessons} 节课，点开一条轨道看里面讲什么
          </h2>
          <p className="mt-4 text-[15px] leading-[1.85] text-text-secondary">
            每条轨道按章节分组，标了预计分钟数和是否实战。学过的课会在这里留下记录。
          </p>
        </header>

        <div className="mt-8 border-t border-edge-strong">
          {grouped.map(({ trackId, modules }) => {
            const track = getTrack(trackId);
            if (!track) return null;
            const visual = trackVisual(track.color);
            const trackLessons = getLessonsByTrack(trackId);
            const minutes = trackLessons.reduce((s, l) => s + l.estimatedMinutes, 0);
            const order = tracks.indexOf(track) + 1;

            return (
              <details key={trackId} id={'track-' + track.id} className="group border-b border-edge">
                <summary className="flex min-h-[76px] cursor-pointer list-none items-center gap-4 py-3 hover:bg-surface">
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
                      'h-2.5 w-2.5 shrink-0 transition-transform group-open:rotate-45 ' +
                      visual.bar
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

      <section className="see-wrap see-section">
        <div className="see-on-dark border border-ink bg-ink px-6 py-10 text-on-ink sm:px-10 sm:py-12">
          <p className="see-kicker see-kicker--on-dark">从一件今天就要做的事开始</p>
          <h2 className="mt-4 max-w-[28ch] font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-black leading-[1.05]">
            学完一节就去用一次，比一口气看完十节有用得多
          </h2>
          <p className="mt-4 max-w-[54ch] text-sm leading-[1.8]">
            作业、通知、简历、海报，随便哪一件。{tracks.length} 条轨道里有 {quizCount} 套测验和{' '}
            {lessons.length}
            节课，但真正让问法变了的，是你自己写的那几条提示词。
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/prompts" className="see-action see-action-ghost">
              去翻提示词库
              <Glyph name="arrow-right" className="see-icon" />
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
