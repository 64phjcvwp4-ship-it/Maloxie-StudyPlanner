import React from 'react';
import { WifiOff } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { CloudSyncStatus } from '../hooks/usePlannerStore';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  cloudSyncStatus: CloudSyncStatus;
  signedIn: boolean;
}

export function OfflineIndicator({ cloudSyncStatus, signedIn }: OfflineIndicatorProps) {
  const { isOnline } = useOnlineStatus();
  const { t } = useLanguage();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print glass-board rounded-xl px-4 py-2.5 border border-[#9A5B13]/30 bg-[#FBF6E8]/90 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1F1215]"
    >
      <div className="flex items-center gap-2 font-medium text-[#7F011F]">
        <WifiOff className="h-3.5 w-3.5 shrink-0" />
        <span>{t.offline.banner}</span>
      </div>
      {signedIn && (
        <span className="font-mono text-[11px] text-[#2D5F4E]">
          {cloudSyncStatus === 'syncing' || cloudSyncStatus === 'error'
            ? t.offline.queued
            : t.offline.autoSync}
        </span>
      )}
    </div>
  );
}
