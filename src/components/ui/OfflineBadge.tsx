import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

interface OfflineBadgeProps {
  compact?: boolean;
}

export const OfflineBadge: React.FC<OfflineBadgeProps> = ({ compact = false }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-sage/60 px-2.5 py-1 text-xs font-medium text-forest"
        title="Device is online. Farm records are stored locally on this device."
      >
        <Wifi className="h-3.5 w-3.5 text-status-success" aria-hidden="true" />
        {!compact && <span>Saved on device</span>}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border border-harvest bg-harvest/20 px-2.5 py-1 text-xs font-medium text-forest-deep"
      role="status"
      title="You are offline. Calculations and local record entry continue working."
    >
      <WifiOff className="h-3.5 w-3.5 text-status-warning" aria-hidden="true" />
      <span>{compact ? 'Offline' : 'Offline Mode — Working Locally'}</span>
    </span>
  );
};
