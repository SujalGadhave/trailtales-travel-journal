import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface EmptyStateAction {
  label: string;
  onClick: () => void;
}

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: EmptyStateAction;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        'px-6 py-14 sm:py-20 rounded-3xl',
        'bg-cream/60 dark:bg-charcoal/50 border border-charcoal/10 dark:border-cream/10',
        className
      )}
    >
      <div className="relative mb-6 flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full bg-mustard/20 dark:bg-mustard/15 blur-xl scale-125"
          aria-hidden="true"
        />
        <div
          className={cn(
            'relative flex h-20 w-20 items-center justify-center rounded-3xl',
            'bg-forest/10 dark:bg-forest/25 border border-forest/20 dark:border-mustard/30',
            'text-forest dark:text-mustard shadow-sm'
          )}
        >
          <Icon className="h-10 w-10 stroke-[1.5]" aria-hidden="true" />
        </div>
      </div>

      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal dark:text-cream tracking-tight mb-3 max-w-md">
        {title}
      </h3>

      <p className="font-sans text-sm sm:text-base text-charcoal/70 dark:text-cream/70 max-w-md leading-relaxed mb-8">
        {description}
      </p>

      {action && (
        <button type="button" onClick={action.onClick} className="btn-primary">
          {action.label}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
