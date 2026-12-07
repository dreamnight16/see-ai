'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import StatsGrid from '@/components/dashboard/StatsGrid';
import Heatmap from '@/components/dashboard/Heatmap';
import SkillRadar from '@/components/dashboard/SkillRadar';
import GamificationStatus from '@/components/gamification/GamificationStatus';

export default function DashboardClient() {
  return (
    <div>
      <section aria-label="等级概览">
        <GamificationStatus />
      </section>

      <section aria-label="学习统计" className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-edge-strong pb-3">
          <div>
            <h2 className="see-kicker text-text-secondary">统计 / LEDGER</h2>
            <p className="mt-2 font-display text-2xl">八项学习记录</p>
          </div>
          <p className="max-w-[42ch] text-xs leading-relaxed text-text-secondary">
            全部来自本机浏览器，没有账号、没有排行榜。换一台设备就是一张空白账本。
          </p>
        </div>
        <div className="mt-4">
          <StatsGrid />
        </div>
      </section>

      <section aria-label="学习图表" className="mt-12 grid gap-6 lg:grid-cols-2">
        <Heatmap />
        <SkillRadar />
      </section>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-edge-strong pt-6">
        <p className="max-w-[52ch] text-xs leading-relaxed text-text-secondary">
          作品库是这套课的另一半：把练习场里写顺的提问，变成能打开、能给别人看的东西。
        </p>
        <Link href="/showcase" className="see-action gap-2">
          查看我的作品
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
