'use client';

import { useState, useCallback } from 'react';
import BadgeUnlock from '@/components/gamification/BadgeUnlock';
import PWAPrompt from '@/components/ui/PWAPrompt';
import SiteHeader from '@/components/shell/SiteHeader';
import SiteFooter from '@/components/shell/SiteFooter';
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
      <a href="#main" className="see-skip">
        跳到主要内容
      </a>
      <SiteHeader onBadgeUnlock={handleBadgeUnlock} />
      <main id="main" tabIndex={-1} className="see-main">
        {children}
      </main>
      <SiteFooter />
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
