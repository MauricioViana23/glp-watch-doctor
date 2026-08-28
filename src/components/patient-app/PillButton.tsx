import { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type PillVariant = 'outline' | 'solid' | 'ghost';

const variantClasses: Record<PillVariant, string> = {
  outline: 'border-primary/55 text-primary active:bg-primary/10',
  solid: 'border-primary bg-primary text-primary-foreground active:bg-primary/90',
  ghost: 'border-border text-muted-foreground active:bg-accent',
};

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PillVariant;
}

export function PillButton({ variant = 'outline', className, ...props }: PillButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'shrink-0 rounded-lg border px-3 py-2 text-[12.5px] font-medium transition-colors',
        'disabled:pointer-events-none disabled:opacity-50',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
