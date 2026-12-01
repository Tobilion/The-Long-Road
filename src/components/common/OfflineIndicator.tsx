import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 md:bottom-6 md:left-6 z-40 flex items-center gap-2 rounded-lg border border-[var(--status-warning)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] shadow-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-[var(--status-warning)] shrink-0" aria-hidden="true" />
      <span>Offline mode active — progress is saved locally</span>
    </div>
  );
};
