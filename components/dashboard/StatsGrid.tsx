'use client';

import { useMemo } from 'react';
import { loadProgress, emptyProgress } from '@/lib/progress';
import { calculateLevel } from '@/lib/gamification';
import { lessons } from '@/lib/lessons';
import AnimatedCounter from '@/components/ui/AnimatedCounter';
import { useHydrated } from '@/hooks/useHydrated';

interface StatRow {
  label: string;
  value: number;
  suffix: string;
}

/**
 * 八项统计排成一张账本，而不是八块彩色卡片：
 * 数字是主体，标签用等宽小字，空记录就是 0。
 */
export default function StatsGrid() {
  // 进度只存在浏览器里，服务端算出来全是 0。水合首帧按"空进度"算，
  // 与服务端渲染对上；水合完成后换成真实进度，否则这一页每次打开都报
  // hydration 失败（React #418），整棵树会被丢回客户端重渲染。
  const hydrated = useHydrated();
  const stats = useMemo<StatRow[]>(() => {
    const progress = hydrated ? loadProgress() : emptyProgress();
    const gs = progress.gamification;
    const lessonVals = Object.values(progress.lessons);
    const completed = lessonVals.filter((l) => l.completed).length;
    const quizPassed = lessonVals.filter((l) => l.quizCompleted && (l.quizScore || 0) >= 60).length;
    const totalMinutes = lessons
      .filter((l) => progress.lessons[l.id]?.completed)
      .reduce((s, l) => s + l.estimatedMinutes, 0);

    const daysActive = gs?.activityLog ? Object.keys(gs.activityLog).length : 0;

    return [
      { label: '完成课程', value: completed, suffix: ' / ' + lessons.length },
      { label: '学习等级', value: gs ? calculateLevel(gs.xp) : 1, suffix: '' },
      { label: '测验通过', value: quizPassed, suffix: '' },
      { label: '累计 XP', value: gs?.totalXpEarned || 0, suffix: '' },
      { label: '学习连胜', value: gs?.currentStreak || 0, suffix: ' 天' },
      { label: '活跃天数', value: daysActive, suffix: ' 天' },
      { label: '学习时长', value: totalMinutes, suffix: ' 分钟' },
      { label: '徽章', value: gs?.badges?.length || 0, suffix: '' },
    ];
  }, [hydrated]);

  return (
    <dl className="grid grid-cols-1 border-t border-edge-strong sm:grid-cols-2">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className="flex min-h-[98px] items-end justify-between gap-4 border-b border-edge px-1 py-4 sm:odd:pr-6 sm:even:border-l sm:even:pl-6"
        >
          <dt className="flex items-baseline gap-2 text-xs font-bold text-text-secondary">
            <span className="font-mono text-[10px]">{String(i + 1).padStart(2, '0')}</span>
            {stat.label}
          </dt>
          <dd className="font-display text-3xl leading-none tabular-nums">
            <AnimatedCounter value={stat.value} suffix={stat.suffix} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
