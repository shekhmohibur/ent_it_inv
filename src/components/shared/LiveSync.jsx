// File: src/components/shared/LiveSync.jsx
// Description: Keeps Server Component data synchronized in real time via focus, visibility, and background polling.

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Component: LiveSync
export default function LiveSync({ intervalMs = 4000 }) {
  const router = useRouter();

  useEffect(() => {
    const syncNow = () => {
      if (document.visibilityState === 'visible') {
        router.refresh();
      }
    };

    // Refresh immediately when returning to the tab or window
    window.addEventListener('focus', syncNow);
    document.addEventListener('visibilitychange', syncNow);

    // Background polling while tab is active
    const timer = setInterval(syncNow, intervalMs);

    return () => {
      window.removeEventListener('focus', syncNow);
      document.removeEventListener('visibilitychange', syncNow);
      clearInterval(timer);
    };
  }, [router, intervalMs]);

  return null;
}