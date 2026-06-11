'use client';

import { useEffect, useState } from 'react';

export function InstallBanner() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!prompt || dismissed) return null;

  return (
    <div className="fixed bottom-24 inset-x-4 z-50 glass-card flex items-center gap-3 p-4 shadow-lg">
      <span className="text-2xl">📲</span>
      <div className="flex-1 text-sm">
        <p className="font-semibold">Install Jhilko</p>
        <p className="text-text-muted">Track deliveries from your home screen</p>
      </div>
      <button
        type="button"
        className="rounded-full bg-brand-primary px-4 py-2 text-sm text-white"
        onClick={async () => {
          await prompt.prompt();
          setPrompt(null);
        }}
      >
        Install
      </button>
      <button type="button" className="text-text-muted" onClick={() => setDismissed(true)}>
        ✕
      </button>
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}
