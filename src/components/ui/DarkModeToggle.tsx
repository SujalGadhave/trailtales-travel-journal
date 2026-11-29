import { Sun, Moon } from 'lucide-react';
import { useDarkMode } from '../../hooks/useDarkMode';
import { cn } from '../../lib/utils';

interface DarkModeToggleProps {
  className?: string;
  compact?: boolean;
  tabIndex?: number;
}

export function DarkModeToggle({
  className,
  compact = false,
  tabIndex,
}: DarkModeToggleProps) {
  const [isDark, toggleDarkMode] = useDarkMode();

  return (
    <button
      type="button"
      onClick={toggleDarkMode}
      tabIndex={tabIndex}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'relative inline-flex items-center justify-center',
        compact ? 'w-10 h-10 rounded-2xl' : 'gap-2 px-3 py-1.5 rounded-full',
        compact
          ? 'border border-charcoal/10 dark:border-cream/15 bg-cream/60 dark:bg-charcoal/60 text-charcoal dark:text-cream hover:bg-forest/10 dark:hover:bg-cream/10 hover:border-forest/30 dark:hover:border-mustard/40'
          : 'bg-forest text-cream dark:bg-forest/90 dark:text-cream border border-forest-light/30 dark:border-mustard/30 shadow-sm hover:shadow-md hover:bg-forest-light dark:hover:bg-forest',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard/60',
        'motion-safe:transition-all motion-safe:duration-300 active:scale-95',
        className
      )}
    >
      <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden">
        <Sun
          className={cn(
            'h-4 w-4 text-mustard motion-safe:transition-all motion-safe:duration-300',
            isDark
              ? compact
                ? 'opacity-100 rotate-0 scale-100'
                : 'opacity-0 rotate-90 scale-50 absolute'
              : compact
                ? 'opacity-0 rotate-90 scale-50 absolute'
                : 'opacity-100 rotate-0 scale-100'
          )}
          aria-hidden="true"
        />
        <Moon
          className={cn(
            'h-4 w-4 motion-safe:transition-all motion-safe:duration-300',
            compact ? 'text-forest' : 'text-mustard-light',
            isDark
              ? compact
                ? 'opacity-0 -rotate-90 scale-50 absolute'
                : 'opacity-100 rotate-0 scale-100'
              : compact
                ? 'opacity-100 rotate-0 scale-100'
                : 'opacity-0 -rotate-90 scale-50 absolute'
          )}
          aria-hidden="true"
        />
      </span>
      {!compact && (
        <span className="text-xs font-sans font-medium tracking-wide uppercase select-none">
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  );
}

export default DarkModeToggle;
