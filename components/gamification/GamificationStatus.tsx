'use client';
import Glyph from '../../components/ui/Glyph';


import { useState, useEffect, useCallback, useRef } from 'react';
import { loadProgress, saveProgress } from '@/lib/progress';
import { loadProjects } from '@/lib/projects';
import type { GamificationState } from '@/lib/gamification';
import {
  calculateLevel,
  xpForNextLevel,
  emptyGamification,
  updateStreak,
  awardXp,
} from '@/lib/gamification';
import { checkNewBadges } from '@/lib/achievements';
import { useHydrated } from '@/hooks/useHydrated';
import Link from 'next/link';

/**
 * 服务端（以及水合首帧）一律按空进度渲染。
 *
 * 顶栏在每一页上，等级 / EXP / 连胜都来自 localStorage：服务端渲染出来是
 * Lv.1 / 0 XP，客户端首帧却带着真实进度，两边文本对不上——React 报 #418，
 * 整棵树被丢回客户端重新渲染。实测只要有本地进度，11 条路由页页报错。
 * 所以首帧渲染这份固定的空值，水合完成后再切到真实进度（见 useHydrated）。
 * 这里必须是稳定引用，否则 useSyncExternalStore 之外的地方会误判成「变了」。
 */
const SERVER_GAMIFICATION = emptyGamification();

interface GamificationStatusProps {
  compact?: boolean;
  onBadgeUnlock?: (badgeId: string) => void;
}

/**
 * 每次经验值变化后重算一遍徽章。
 * 判定用的数据全部来自本地进度，不联网。
 */
function syncBadges(state: GamificationState): GamificationState {
  const progress = loadProgress();
  const entries = Object.entries(progress.lessons);

  let projectCount = 0;
  try {
    projectCount = loadProjects().length;
  } catch {
    projectCount = 0;
  }

  const fresh = checkNewBadges(
    {
      completedLessons: entries.filter(([, v]) => v.completed).map(([k]) => k),
      passedQuizIds: entries
        .filter(([, v]) => v.quizCompleted && (v.quizScore ?? 0) >= 60)
        .map(([k]) => k),
      perfectQuizIds: entries.filter(([, v]) => v.quizScore === 100).map(([k]) => k),
      projectCount,
      currentStreak: state.currentStreak,
      exercisesCompleted: progress.exercisesCompleted ?? [],
      promptChecks: progress.promptChecks ?? 0,
    },
    state.badges,
  );

  if (fresh.length === 0) return state;

  const reward = fresh.reduce((sum, b) => sum + b.xpReward, 0);
  return {
    ...state,
    badges: [...state.badges, ...fresh.map((b) => b.id)],
    pendingBadgeUnlocks: [...state.pendingBadgeUnlocks, ...fresh.map((b) => b.id)],
    xp: state.xp + reward,
    totalXpEarned: state.totalXpEarned + reward,
  };
}

export default function GamificationStatus({
  compact = false,
  onBadgeUnlock,
}: GamificationStatusProps) {
  // 惰性初始化补算徽章，避免挂载后立即再触发一轮渲染。
  const [gamification, setGamification] = useState<GamificationState>(() =>
    syncBadges(loadProgress().gamification || emptyGamification()),
  );
  // 渲染用的是 view：水合首帧等于服务端那份空进度，水合完成后才是真实进度
  const hydrated = useHydrated();
  const view = hydrated ? gamification : SERVER_GAMIFICATION;
  const level = calculateLevel(view.xp);
  const xpProgress = xpForNextLevel(view.xp);
  const xpPct =
    xpProgress.next > 0 ? Math.round((xpProgress.current / xpProgress.next) * 100) : 100;

  const handleEvent = useCallback((xpAmount: number) => {
    setGamification((prev) => syncBadges(updateStreak(awardXp(prev, xpAmount))));
  }, []);

  // 订阅游戏事件
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    import('@/lib/events').then(({ onGameEvent }) => {
      cleanups.push(onGameEvent('lesson:completed', () => handleEvent(50)));
      cleanups.push(
        onGameEvent('quiz:completed', (evt) => {
          const score = (evt as { score: number }).score;
          handleEvent(score >= 60 ? 30 : 10);
        }),
      );
      cleanups.push(onGameEvent('playground:generated', () => handleEvent(20)));
      cleanups.push(onGameEvent('exercise:completed', () => handleEvent(15)));
      cleanups.push(onGameEvent('prompt:reviewed', () => handleEvent(15)));
      cleanups.push(
        onGameEvent('daily:visit', () => {
          setGamification((prev) => syncBadges(updateStreak(prev)));
        }),
      );
    });
    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [handleEvent]);

  // 徽章解锁后通知外层弹窗。
  // 这里只调用外部的回调，不动自己的 state——弹窗队列由 AppShell 自己管，
  // 在 effect 里 setState 会引发级联渲染。
  const notified = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!onBadgeUnlock) return;
    for (const badgeId of gamification.badges) {
      if (notified.current.has(badgeId)) continue;
      notified.current.add(badgeId);
      onBadgeUnlock(badgeId);
    }
  }, [gamification.badges, onBadgeUnlock]);

  // 变化后写回进度
  useEffect(() => {
    if (gamification.xp === 0 && gamification.lastActiveDate === '') return;
    const progress = loadProgress();
    progress.gamification = gamification;
    saveProgress(progress);
  }, [gamification]);

  if (compact) {
    return (
      <Link
        href="/dashboard"
        aria-label={`等级 ${level}，已获得 ${view.totalXpEarned} 点经验，去学习数据页`}
        className="see-topbar-stat"
      >
        <span className="see-topbar-stat__level">Lv.{level}</span>
        <span className="see-topbar-stat__label">{view.totalXpEarned} XP</span>
        {view.currentStreak > 0 && (
          <span className="flex items-center gap-1 tabular-nums text-[var(--dndl-header-ink)]">
            <Glyph name="activity" className="h-3.5 w-3.5" />
            {view.currentStreak}
            <span className="sr-only">天连续学习</span>
          </span>
        )}
      </Link>
    );
  }

  // 完整版：一张等级凭证 + 两行记录，数字是主体
  return (
    <div className="grid border border-edge-strong bg-surface sm:grid-cols-[1.15fr_0.85fr]">
      <div className="bg-[var(--dndl-header-bg)] p-5 text-[var(--dndl-header-ink)]">
        <p className="font-mono text-[12px] font-bold tracking-[0.02em] text-[var(--dndl-header-muted)]">
          等级 · 仅存本地
        </p>
        <p className="mt-2 font-display text-5xl leading-none tabular-nums">Lv.{level}</p>
        <p className="mt-2 text-xs tabular-nums text-[var(--dndl-header-muted)]">
          累计 {view.totalXpEarned} XP
        </p>
        <div
          className="mt-5 h-2 w-full border border-[var(--dndl-header-line)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={xpPct}
          aria-label="距离下一级的进度"
        >
          <span
            className="block h-full bg-[var(--dndl-header-blue)]"
            style={{ width: xpPct + '%' }}
          />
        </div>
        <p className="mt-2 text-[12px] tabular-nums text-[var(--dndl-header-muted)]">
          本级已得 {xpProgress.current} / {xpProgress.next}，还差{' '}
          {Math.max(0, xpProgress.next - xpProgress.current)} XP
        </p>
      </div>

      <div className="grid grid-rows-2">
        <div className="flex items-center gap-3 border-b border-edge p-4">
          <Glyph name="activity" className="h-5 w-5 shrink-0 text-link" />
          <span className="font-display text-3xl leading-none tabular-nums">
            {view.currentStreak}
          </span>
          <span className="text-xs font-bold text-text-secondary">天连续学习</span>
        </div>
        <div className="flex items-center gap-3 p-4">
          <Glyph name="shield" className="h-5 w-5 shrink-0 text-text-secondary" />
          <span className="font-display text-3xl leading-none tabular-nums">
            {view.badges.length}
          </span>
          <span className="text-xs font-bold text-text-secondary">个徽章</span>
        </div>
      </div>
    </div>
  );
}
