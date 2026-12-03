'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/owner')) return;
    try {
      const visitKey = `nearme_seen_${pathname}`;
      if (sessionStorage.getItem(visitKey)) return;
      sessionStorage.setItem(visitKey, '1');

      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref') || '';
      const utmSource = params.get('utm_source') || '';
      const referrer = document.referrer || '';

      void fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathname, referrer, ref, utmSource }),
        keepalive: true,
      });
    } catch {
      // Non-blocking analytics
    }
  }, [pathname]);

  return null;
}
