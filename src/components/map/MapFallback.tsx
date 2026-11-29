import React from 'react';
import { Compass, Globe, MapPin, RefreshCw } from 'lucide-react';
import type { Memory } from '../../types';
import { cn, truncate } from '../../lib/utils';

export interface MapFallbackProps {
  memories: Memory[];
  reason?: string;
  onRetry?: () => void;
  className?: string;
}

export default function MapFallback({
  memories,
  reason,
  onRetry,
  className,
}: MapFallbackProps) {
  const memoriesWithLocations = memories.filter(
    (memory) => memory.location.trim().length > 0 || memory.title.trim().length > 0
  );

  return (
    <div
      className={cn(
        'card p-6 sm:p-8 md:p-10 bg-cream/60 dark:bg-charcoal/80 border border-charcoal/10 dark:border-cream/15',
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-charcoal/10 dark:border-cream/10">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-forest/10 dark:bg-mustard/15 flex items-center justify-center shrink-0">
            <Globe className="w-6 h-6 text-forest dark:text-mustard" />
          </div>
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-terracotta dark:text-terracotta-light">
              Route Directory
            </p>
            <h2 className="font-serif text-subheading font-bold text-charcoal dark:text-cream mt-0.5">
              Interactive Map Unavailable
            </h2>
            <p className="text-sm font-sans text-charcoal/70 dark:text-cream/70 mt-1 max-w-xl">
              {reason ||
                'The interactive map could not be displayed right now, or no coordinates have been pinned to your memories yet.'}
            </p>
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="btn-secondary self-start sm:self-center text-sm px-4 py-2.5 shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Map</span>
          </button>
        )}
      </div>

      {/* Location list or empty state */}
      {memoriesWithLocations.length === 0 ? (
        <div className="py-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-3xl bg-terracotta/10 dark:bg-terracotta/20 flex items-center justify-center mb-4">
            <Compass className="w-8 h-8 text-terracotta dark:text-terracotta-light" />
          </div>
          <h3 className="font-serif text-xl font-semibold text-charcoal dark:text-cream">
            No Destinations Logged Yet
          </h3>
          <p className="mt-2 text-sm font-sans text-charcoal/65 dark:text-cream/65 max-w-md">
            Add memories with places and coordinates to your journeys to chart your route across the map.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <p className="text-xs font-sans font-semibold uppercase tracking-wider text-charcoal/55 dark:text-cream/55 mb-4">
            Recorded Stops ({memoriesWithLocations.length})
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {memoriesWithLocations.map((memory) => {
              const hasCoords =
                typeof memory.lat === 'number' &&
                typeof memory.lng === 'number' &&
                Number.isFinite(memory.lat) &&
                Number.isFinite(memory.lng);

              return (
                <article
                  key={memory.id}
                  className="card-flat p-5 bg-white/80 dark:bg-charcoal/60 hover:border-forest/30 dark:hover:border-mustard/30 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-9 h-9 rounded-xl bg-terracotta/10 dark:bg-terracotta/20 flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4 text-terracotta dark:text-terracotta-light" />
                      </div>
                      {memory.dayLabel && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-semibold bg-forest/10 text-forest dark:bg-mustard/15 dark:text-mustard">
                          {memory.dayLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3.5 font-serif text-lg font-bold text-charcoal dark:text-cream leading-snug">
                      {memory.title || 'Untitled Memory'}
                    </h3>

                    {memory.location && (
                      <p className="mt-1 text-xs font-sans font-medium text-forest dark:text-mustard-light flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{memory.location}</span>
                      </p>
                    )}

                    {memory.description && (
                      <p className="mt-2.5 text-sm font-sans text-charcoal/70 dark:text-cream/70 leading-relaxed">
                        {truncate(memory.description, 110)}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-charcoal/5 dark:border-cream/10 flex items-center justify-between text-xs font-sans text-charcoal/50 dark:text-cream/50">
                    <span>
                      {hasCoords
                        ? `${memory.lat!.toFixed(3)}, ${memory.lng!.toFixed(3)}`
                        : 'Coordinates not set'}
                    </span>
                    {memory.tags.length > 0 && (
                      <span className="truncate max-w-[120px] text-terracotta/80 dark:text-terracotta-light/80">
                        #{memory.tags[0]}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
