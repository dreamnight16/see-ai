'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Coffee,
  Briefcase,
  Palette,
  ShieldCheck,
  GraduationCap,
  Table,
  Lock,
  Bot,
  CircleCheck,
  Circle,
  TriangleAlert,
  Sparkles,
  RotateCcw,
  Eye,
} from 'lucide-react';
import {
  practiceScenarios,
  missingMustHaves,
  type PracticeScenario,
} from '@/lib/practice-scenarios';
import { recordPromptCheck } from '@/lib/progress';
import { reviewPrompt, getChecklistLabel, type PromptReview } from '@/lib/prompt-coach';
import { getTrack } from '@/lib/tracks';
import { trackVisual } from '@/components/track-visuals';
import CopyButton from '@/components/CopyButton';
import type { ComponentType } from 'react';

const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  Coffee,
  Briefcase,
  Palette,
  ShieldCheck,
  GraduationCap,
  Table,
  Lock,
  Bot,
};

function ScoreBar({ score }: { score: number }) {
  const tone =
    score >= 85 ? 'bg-emerald' : score >= 70 ? 'bg-teal' : score >= 50 ? 'bg-amber' : 'bg-steel';
  return (
    <div
      className="h-3 w-full border border-edge-strong bg-surface-raised"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={score}
      aria-label="本段提示词的本地评分"
    >
      <div
        className={'h-full transition-[width] duration-[380ms] ease-[var(--motion-press)] ' + tone}
        style={{ width: score + '%' }}
      />
    </div>
  );
}

export default function PromptLab({ initialScenarioId }: { initialScenarioId?: string }) {
  const [scenarioId, setScenarioId] = useState<string>(
    initialScenarioId ?? practiceScenarios[0].id,
  );
  const [draft, setDraft] = useState('');
  const [review, setReview] = useState<PromptReview | null>(null);
  const [draftForReview, setDraftForReview] = useState('');
  const [showSample, setShowSample] = useState(false);

  const scenarioIndex = Math.max(
    0,
    practiceScenarios.findIndex((s) => s.id === scenarioId),
  );
  const scenario = useMemo(
    () => practiceScenarios.find((s) => s.id === scenarioId) ?? practiceScenarios[0],
    [scenarioId],
  );
  const track = getTrack(scenario.track);
  const visual = track ? trackVisual(track.color) : null;

  function pickScenario(next: PracticeScenario) {
    setScenarioId(next.id);
    setReview(null);
    setShowSample(false);
  }

  function check() {
    const result = reviewPrompt(draft);
    setDraftForReview(draft);
    setReview(result);
    setShowSample(false);
    recordPromptCheck(result.score);
  }

  const hitIds = review ? review.strengths.map((s) => s.id) : [];
  const missing = review ? missingMustHaves(scenario, hitIds) : [];
  const canCheck = draft.trim().length > 0;

  return (
    <div className="space-y-8">
      <section aria-labelledby="scenario-picker">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-edge-strong pb-3">
          <h2 id="scenario-picker" className="see-kicker text-text-secondary">
            挑一个场景 / SCENARIO
          </h2>
          <p className="font-mono text-[11px] text-text-secondary">
            {String(scenarioIndex + 1).padStart(2, '0')} /{' '}
            {String(practiceScenarios.length).padStart(2, '0')}
            <span className="ml-3">全部在本地评分</span>
          </p>
        </div>
        <div
          className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4"
          role="group"
          aria-label="选择练习场景"
        >
          {practiceScenarios.map((s) => {
            const Icon = ICONS[s.icon] ?? Sparkles;
            const active = s.id === scenario.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => pickScenario(s)}
                aria-pressed={active}
                className={
                  'see-chip h-auto min-h-[46px] justify-start gap-2 py-2 text-left leading-snug transition-colors ' +
                  (active
                    ? 'border-primary bg-primary text-on-color shadow-[3px_3px_0_var(--sys-ink)]'
                    : 'bg-surface hover:bg-surface-alt')
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {s.title}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <section className="see-card p-5 sm:p-7" aria-labelledby="scenario-title">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex min-h-[30px] items-center bg-orange px-2.5 text-xs font-bold text-on-color">
              {scenario.tag}
            </span>
            {track && visual && (
              <span className={'text-xs font-bold ' + visual.ink}>来自「{track.name}」轨道</span>
            )}
          </div>

          <h2 id="scenario-title" className="mt-4 font-display text-2xl leading-tight sm:text-3xl">
            {scenario.title}
          </h2>
          <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-text-primary">
            {scenario.situation}
          </p>

          <div className="mt-5 border-l-[5px] border-primary bg-teal-tint px-4 py-3.5">
            <p className="text-xs font-bold text-teal-ink">这次要它帮你做的事</p>
            <p className="mt-1.5 text-sm leading-relaxed text-text-primary">{scenario.goal}</p>
          </div>

          {scenario.warning && (
            <div className="mt-4 flex items-start gap-2.5 border-l-[5px] border-amber bg-amber-tint px-4 py-3.5">
              <TriangleAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-ink"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-text-primary">
                <span className="font-bold text-amber-ink">注意：</span>
                {scenario.warning}
              </p>
            </div>
          )}

          <div className="mt-6 border-t border-edge pt-4">
            <p className="see-kicker text-text-secondary">这张卡的规则</p>
            <p className="mt-2 text-xs leading-relaxed text-text-secondary">
              评分只看要素是否出现，不看文笔。写完点检查，系统会逐项对照下面的
              {scenario.mustHaves.length} 件事。
            </p>
          </div>
        </section>

        <section
          className="see-panel flex flex-col p-5 shadow-[var(--see-elev)] sm:p-7"
          aria-labelledby="prompt-draft-label"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="prompt-draft-label" className="font-display text-2xl">
              你的提问
            </h2>
            <span className="font-mono text-[11px] text-text-secondary">
              DRAFT / {String(draft.trim().length).padStart(3, '0')} 字
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            照着左侧场景，把你会发给 AI 的那段话原样写在这里。不用修饰，写多写少都行。
          </p>
          <label htmlFor="prompt-draft" className="sr-only">
            你的提问内容
          </label>
          <textarea
            id="prompt-draft"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={10}
            placeholder={scenario.starter}
            className="mt-4 w-full flex-1 resize-y border border-edge-strong bg-surface p-4 text-sm leading-relaxed text-text-primary placeholder:text-text-tertiary focus-visible:border-primary"
          />

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={check}
              disabled={!canCheck}
              className={
                'see-action min-h-[48px] gap-2 px-5 text-sm ' +
                (canCheck
                  ? ''
                  : 'cursor-not-allowed border-dashed bg-surface text-text-secondary shadow-none')
              }
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              检查这句话
            </button>
            <button
              type="button"
              onClick={() => setDraft(scenario.starter)}
              className="see-action see-action-ghost min-h-[48px] px-4 text-xs"
            >
              用它给的开头
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft('');
                setReview(null);
                setShowSample(false);
              }}
              className="see-action see-action-ghost min-h-[48px] gap-1.5 px-4 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              清空重写
            </button>
          </div>
        </section>
      </div>

      {review && (
        <section className="see-card p-5 sm:p-7" aria-labelledby="review-title">
          <div className="grid gap-6 border-b border-edge-strong pb-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-end">
            <div>
              <p className="see-kicker text-text-secondary">本地评分 / LOCAL SCORE</p>
              <p className="mt-1 font-display text-[4.2rem] leading-none tabular-nums">
                {review.score}
                <span className="ml-2 font-sans text-base font-normal text-text-secondary">
                  / 100
                </span>
              </p>
            </div>
            <div>
              <h2 id="review-title" className="text-lg font-bold">
                {review.grade}
              </h2>
              <div className="mt-3 max-w-[420px]">
                <ScoreBar score={review.score} />
              </div>
              <p className="mt-2 max-w-[62ch] text-xs leading-relaxed text-text-secondary">
                这个分由本地规则算出，不联网、不花钱，只看要素全不全。
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <h3 className="font-display text-lg">这个任务需要写到的几件事</h3>
              <ul className="mt-3 border-t border-edge">
                {scenario.mustHaves.map((id) => {
                  const done = hitIds.includes(id);
                  return (
                    <li
                      key={id}
                      className="flex min-h-[44px] items-center gap-3 border-b border-edge text-sm"
                    >
                      {done ? (
                        <CircleCheck
                          className="h-4 w-4 shrink-0 text-emerald-ink"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="h-4 w-4 shrink-0 text-text-tertiary"
                          aria-hidden="true"
                        />
                      )}
                      <span className={done ? '' : 'text-text-secondary'}>
                        {getChecklistLabel(id)}
                      </span>
                      <span className="ml-auto font-mono text-[11px] font-bold text-text-secondary">
                        {done ? '已写到' : '还没写'}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {missing.length === 0 && (
                <p className="mt-3 text-sm font-bold text-emerald-ink">
                  这几项都写到了，可以拿去用了。
                </p>
              )}
            </div>

            <div>
              {review.strengths.length > 0 && (
                <div>
                  <h3 className="font-display text-lg">写得好的地方</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {review.strengths.map((s) => (
                      <li
                        key={s.id}
                        className="inline-flex min-h-[36px] items-center gap-1.5 border border-emerald bg-emerald-tint px-3 text-xs font-bold text-text-primary"
                      >
                        <CircleCheck className="h-3.5 w-3.5 text-emerald-ink" aria-hidden="true" />
                        {s.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {review.issues.length > 0 && (
                <div className="mt-7">
                  <h3 className="font-display text-lg">还能改的地方</h3>
                  <ul className="mt-3 space-y-3">
                    {review.issues.map((issue) => (
                      <li
                        key={issue.id}
                        className="border-l-[5px] border-amber bg-amber-tint px-4 py-3.5"
                      >
                        <p className="flex items-center gap-2 text-sm font-bold text-amber-ink">
                          <TriangleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          {issue.label}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-text-primary">
                          {issue.hint}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="mt-7 border-t border-edge pt-5">
            <h3 className="font-display text-lg">下一步就改这一句</h3>
            <ol className="mt-3 space-y-2.5">
              {review.nextSteps.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-teal font-mono text-[11px] font-bold text-on-color tabular-nums">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed text-text-primary">{step}</span>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => {
                setDraft(draftForReview);
                setReview(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="see-link mt-4 inline-flex min-h-[44px] items-center text-xs font-bold"
            >
              回到上面按这几条改一遍
            </button>
          </div>
        </section>
      )}

      <section className="see-card p-5 sm:p-6" aria-labelledby="sample-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="sample-title" className="font-display text-xl">
            参考版本
          </h2>
          <button
            type="button"
            onClick={() => setShowSample((v) => !v)}
            aria-expanded={showSample}
            className="see-chip gap-1.5 hover:bg-surface-alt"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            {showSample ? '收起参考版本' : '看参考版本'}
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-text-secondary">
          建议先自己写一遍再点开。看别人写的版本容易，自己想出来才是你的。
        </p>

        {showSample && (
          <div className="mt-5 space-y-4">
            <div className="border border-edge-strong bg-surface">
              <div className="flex items-center justify-between gap-3 border-b border-edge bg-surface-alt px-3 py-2">
                <span className="see-kicker text-text-secondary">参考版本 / SAMPLE</span>
                <CopyButton text={scenario.samplePrompt} compact />
              </div>
              <pre className="whitespace-pre-wrap bg-canvas p-4 font-sans text-[13px] leading-relaxed text-text-primary">
                {scenario.samplePrompt}
              </pre>
            </div>
            <div className="border-l-[5px] border-cyan bg-cyan-tint px-4 py-3.5">
              <p className="text-xs font-bold text-cyan-ink">对照的时候看这几点</p>
              <p className="mt-1.5 text-xs leading-relaxed text-text-primary">
                {scenario.closeLook}
              </p>
            </div>
          </div>
        )}
      </section>

      {track && (
        <p className="border-t border-edge pt-4 text-xs text-text-secondary">
          想看讲这一块的课程？回{' '}
          <Link href="/" className="see-link font-bold">
            课程表
          </Link>{' '}
          找「{track.name}」轨道。
        </p>
      )}
    </div>
  );
}
