'use client';

import { apiPost } from '@/lib/api';
import { useState } from 'react';

function shouldOfferPush() {
  if (typeof window === 'undefined') return false;
  if (!('Notification' in window)) return false;
  if (Notification.permission !== 'default') return false;
  if (!sessionStorage.getItem('jhilko-first-order')) return false;
  if (localStorage.getItem('jhilko-push-dismissed')) return false;
  return true;
}

export function PushPrompt() {
  const [visible, setVisible] = useState(shouldOfferPush);

  if (!visible) return null;

  return (
    <div className="mx-4 mt-4 glass-card p-4 text-sm">
      <p className="font-medium">Get delivery updates</p>
      <p className="mt-1 text-text-muted">We will notify you when your gift is on the way.</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="rounded-full bg-brand-primary px-4 py-2 text-white"
          onClick={async () => {
            const perm = await Notification.requestPermission();
            if (perm === 'granted') {
              const token = `web-push-${crypto.randomUUID()}`;
              try {
                await apiPost('/auth/fcm-token', { token });
              } catch {
                /* guest checkout — skip */
              }
            }
            setVisible(false);
            localStorage.setItem('jhilko-push-dismissed', '1');
          }}
        >
          Enable
        </button>
        <button
          type="button"
          className="rounded-full border px-4 py-2"
          onClick={() => {
            setVisible(false);
            localStorage.setItem('jhilko-push-dismissed', '1');
          }}
        >
          Not now
        </button>
      </div>
    </div>
  );
}
