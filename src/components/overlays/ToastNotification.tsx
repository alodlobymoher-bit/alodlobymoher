'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export function ToastNotification() {
  const { toastMessage } = useStore();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 max-w-sm bg-[var(--bg-obsidian)] text-white px-5 py-3.5 border-l-4 border-[var(--brand-magenta)] shadow-2xl flex items-center gap-3 animate-fade-up"
    >
      <Sparkles className="w-4 h-4 text-[var(--brand-magenta-soft)] shrink-0" />
      <span className="text-xs tracking-[0.06em]">{toastMessage}</span>
    </div>
  );
}
