import { cn } from '@/lib/utils';
import { AlertStatus } from '@/types/patient';

interface StatusBadgeProps {
  status: AlertStatus;
  className?: string;
}

const statusConfig = {
  critical: {
    label: 'Critical',
    className: 'bg-status-critical-bg text-status-critical border-status-critical/30',
  },
  warning: {
    label: 'Warning',
    className: 'bg-status-warning-bg text-status-warning-foreground border-status-warning/30',
  },
  ok: {
    label: 'OK',
    className: 'bg-status-ok-bg text-status-ok border-status-ok/30',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}