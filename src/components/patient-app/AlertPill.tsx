import { AppAlertLevel, alertLevelLabel } from '@/lib/patientAppAlerts';
import { cn } from '@/lib/utils';

const levelClasses: Record<AppAlertLevel, string> = {
  critical: 'border-status-critical/40 bg-status-critical/15 text-status-critical',
  attention: 'border-status-warning/40 bg-status-warning/15 text-status-warning',
  ok: 'border-status-ok/40 bg-status-ok/15 text-status-ok',
};

export function AlertPill({ level }: { level: AppAlertLevel }) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium',
        levelClasses[level]
      )}
    >
      {alertLevelLabel[level]}
    </span>
  );
}
