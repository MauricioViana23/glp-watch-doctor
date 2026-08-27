import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function CardLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground',
        className
      )}
    >
      {children}
    </p>
  );
}

interface SectionCardProps {
  label?: string;
  className?: string;
  children: ReactNode;
}

export function SectionCard({ label, className, children }: SectionCardProps) {
  return (
    <section className={cn('rounded-2xl border border-border bg-card p-3.5', className)}>
      {label && <CardLabel className="mb-2.5">{label}</CardLabel>}
      {children}
    </section>
  );
}

export function IconBadge({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-foreground/85">
      {children}
    </div>
  );
}
