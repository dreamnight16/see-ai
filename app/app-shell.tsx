'use client';

import { useState, useCallback } from 'react';
import BadgeUnlock from '@/components/gamification/BadgeUnlock';
import PWAPrompt from '@/components/ui/PWAPrompt';
import SiteHeader from '@/components/shell/SiteHeader';
import SiteFooter from '@/components/shell/SiteFooter';
import SiteRail from '@/components/shell/SiteRail';
import { usePWA } from '@/hooks/usePWA';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [queuedBadges, setQueuedBadges] = useState<string[]>([]);
  const { installPrompt, isInstalled, promptInstall, dismissPrompt } = usePWA();
  const [pwaDismissed, setPwaDismissed] = useState(false);

  const handleBadgeUnlock = useCallback((badgeId: string) => {
    setQueuedBadges((prev) => [...prev, badgeId]);
  }, []);

  const handleDismissBadge = useCallback(() => {
    setQueuedBadges((prev) => prev.slice(1));
  }, []);

  const currentBadge = queuedBadges[0] || null;

  return (
    <>
      <div className="d3-app">
        <a href="#main" className="d3-skip-link">
          跳到主内容
        </a>
        <SiteRail />
        <div className="d3-frame">
          <SiteHeader onBadgeUnlock={handleBadgeUnlock} />
          <main id="main" tabIndex={-1}>
            <div className="d3-page">{children}</div>
          </main>
          <SiteFooter />
        </div>
      </div>
      {currentBadge && <BadgeUnlock badgeId={currentBadge} onDismiss={handleDismissBadge} />}
      {installPrompt && !isInstalled && !pwaDismissed && (
        <PWAPrompt
          onInstall={() => {
            promptInstall();
            setPwaDismissed(true);
          }}
          onDismiss={() => {
            dismissPrompt();
            setPwaDismissed(true);
          }}
        />
      )}
    </>
  );
}
