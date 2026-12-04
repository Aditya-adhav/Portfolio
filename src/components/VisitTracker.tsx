'use client';

import { useEffect } from 'react';

const SESSION_FLAG_KEY = 'portfolio_visit_alert_sent';

export default function VisitTracker() {
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_FLAG_KEY) === '1') {
        return;
      }
      window.sessionStorage.setItem(SESSION_FLAG_KEY, '1');
    } catch {
      // Ignore storage access errors in restricted privacy contexts
    }

    const timezone =
      typeof Intl !== 'undefined'
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : '';

    const payload = {
      path: window.location.pathname || '/',
      referrer: document.referrer || 'Direct',
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      timezone,
    };

    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  }, []);

  return null;
}
