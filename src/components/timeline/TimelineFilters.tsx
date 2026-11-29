import React, { useMemo } from 'react';
import { Calendar, Filter, MapPin, X } from 'lucide-react';
import { cn, getUniqueDayLabels, getUniqueLocations } from '../../lib/utils';
import type { Memory } from '../../types';

interface TimelineFiltersProps {
  memories: Memory[];
  activeDay: string;
  activeLocation: string;
  onDayChange: (day: string) => void;
  onLocationChange: (location: string) => void;
}

const TimelineFilters: React.FC<TimelineFiltersProps> = ({
  memories,
  activeDay,
  activeLocation,
  onDayChange,
  onLocationChange,
}) => {
  const days = useMemo(() => getUniqueDayLabels(memories), [memories]);
  const locations = useMemo(() => getUniqueLocations(memories), [memories]);

  const isAllDays = !activeDay || activeDay === 'All';
  const isAllLocations = !activeLocation || activeLocation === 'All';
  const hasFilters = !isAllDays || !isAllLocations;

  if (days.length === 0 && locations.length === 0) {
    return null;
  }

  return (
    <div
      aria-label="Timeline filters"
      className="card-flat p-3.5 sm:p-5 space-y-3 sm:space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-wider text-charcoal/65 dark:text-cream/65">
          <Filter className="w-3.5 h-3.5 text-forest dark:text-mustard" />
          <span>Filter Story</span>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              onDayChange('All');
              onLocationChange('All');
            }}
            className="inline-flex items-center gap-1 text-xs font-sans font-medium text-terracotta dark:text-terracotta-light hover:underline"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Day Filter Row */}
      {days.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-charcoal/70 dark:text-cream/70 shrink-0 sm:w-20">
            <Calendar className="w-3.5 h-3.5 text-forest dark:text-forest-light" />
            <span>Days</span>
          </span>

          <div
            role="group"
            aria-label="Filter by day"
            className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1"
          >
            <button
              type="button"
              aria-pressed={isAllDays}
              onClick={() => onDayChange('All')}
              className={cn(
                'shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-sans font-medium',
                'motion-safe:transition-all motion-safe:duration-200',
                isAllDays
                  ? 'bg-forest text-cream shadow-md shadow-forest/20'
                  : 'bg-white/80 dark:bg-charcoal/70 text-charcoal/80 dark:text-cream/80 border border-charcoal/10 dark:border-cream/15 hover:border-forest/40 dark:hover:border-forest-light/50'
              )}
            >
              All
            </button>

            {days.map((day) => {
              const isSelected = activeDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onDayChange(isSelected ? 'All' : day)}
                  className={cn(
                    'shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-sans font-medium',
                    'motion-safe:transition-all motion-safe:duration-200',
                    isSelected
                      ? 'bg-forest text-cream shadow-md shadow-forest/20'
                      : 'bg-white/80 dark:bg-charcoal/70 text-charcoal/80 dark:text-cream/80 border border-charcoal/10 dark:border-cream/15 hover:border-forest/40 dark:hover:border-forest-light/50'
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Location Filter Row */}
      {locations.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-charcoal/70 dark:text-cream/70 shrink-0 sm:w-20">
            <MapPin className="w-3.5 h-3.5 text-terracotta dark:text-terracotta-light" />
            <span>Places</span>
          </span>

          <div
            role="group"
            aria-label="Filter by location"
            className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1"
          >
            <button
              type="button"
              aria-pressed={isAllLocations}
              onClick={() => onLocationChange('All')}
              className={cn(
                'shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-sans font-medium',
                'motion-safe:transition-all motion-safe:duration-200',
                isAllLocations
                  ? 'bg-terracotta text-cream shadow-md shadow-terracotta/20'
                  : 'bg-white/80 dark:bg-charcoal/70 text-charcoal/80 dark:text-cream/80 border border-charcoal/10 dark:border-cream/15 hover:border-terracotta/40 dark:hover:border-terracotta-light/50'
              )}
            >
              All
            </button>

            {locations.map((location) => {
              const isSelected = activeLocation === location;
              return (
                <button
                  key={location}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onLocationChange(isSelected ? 'All' : location)}
                  className={cn(
                    'shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-sans font-medium',
                    'motion-safe:transition-all motion-safe:duration-200',
                    isSelected
                      ? 'bg-terracotta text-cream shadow-md shadow-terracotta/20'
                      : 'bg-white/80 dark:bg-charcoal/70 text-charcoal/80 dark:text-cream/80 border border-charcoal/10 dark:border-cream/15 hover:border-terracotta/40 dark:hover:border-terracotta-light/50'
                  )}
                >
                  {location}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default TimelineFilters;
