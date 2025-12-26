import { cn } from '@/lib/utils';
import { AlertStatus, AlertCategory } from '@/types/patient';
import { AlertCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface StatusBadgeProps {
  status: AlertStatus;
  showLabel?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

const statusConfig: Record<AlertStatus, { label: string; icon: typeof AlertCircle; className: string }> = {
  critical: {
    label: 'Critical',
    icon: AlertCircle,
    className: 'bg-status-critical-bg text-status-critical border-status-critical/30',
  },
  warning: {
    label: 'Attention',
    icon: AlertTriangle,
    className: 'bg-status-attention-bg text-status-attention border-status-attention/30',
  },
  ok: {
    label: 'OK',
    icon: CheckCircle,
    className: 'bg-status-ok-bg text-status-ok border-status-ok/30',
  },
};

export function StatusBadge({ status, showLabel = true, size = 'md', className }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium',
        config.className,
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
        className
      )}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
      {showLabel && config.label}
    </span>
  );
}

interface CategoryBadgeProps {
  category: AlertCategory;
  size?: 'sm' | 'md';
}

const categoryConfig: Record<AlertCategory, { label: string; icon: typeof AlertCircle; className: string }> = {
  critical: {
    label: 'Critical',
    icon: AlertCircle,
    className: 'bg-status-critical text-status-critical-foreground',
  },
  attention: {
    label: 'Attention',
    icon: AlertTriangle,
    className: 'bg-status-attention text-status-attention-foreground',
  },
  informational: {
    label: 'Info',
    icon: Info,
    className: 'bg-status-informational text-status-informational-foreground',
  },
};

export function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  const config = categoryConfig[category];
  const Icon = config.icon;
  
  return (
    <span className={cn(
      'inline-flex items-center gap-1 rounded-full font-medium',
      config.className,
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'
    )}>
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
      {config.label}
    </span>
  );
}