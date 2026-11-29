import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Camera, RotateCcw } from 'lucide-react';
import type { Memory } from '../../types';
import TimelineEntry from './TimelineEntry';
import TimelineFilters from './TimelineFilters';

interface TimelineProps {
  memories: Memory[];
  journeyId: string;
  highlightedMemoryId?: string | null;
}

interface EmptyStateProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}

function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="card-flat px-6 py-14 sm:py-20 text-center max-w-2xl mx-auto">
      <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-forest/10 dark:bg-forest/25 flex items-center justify-center text-forest dark:text-mustard">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal dark:text-cream mb-3">
        {title}
      </h3>
      <p className="font-sans text-sm sm:text-base text-charcoal/70 dark:text-cream/70 max-w-md mx-auto leading-relaxed mb-6">
        {description}
      </p>
      {action}
    </div>
  );
}

const Timeline: React.FC<TimelineProps> = ({
  memories,
  journeyId,
  highlightedMemoryId,
}) => {
  const [activeDay, setActiveDay] = useState<string>('All');
  const [activeLocation, setActiveLocation] = useState<string>('All');

  // If a memory is highlighted externally (e.g. from map marker click), ensure filters don't hide it
  useEffect(() => {
    if (!highlightedMemoryId) return;
    setActiveDay('All');
    setActiveLocation('All');
  }, [highlightedMemoryId]);

  // Reset stale filters if the underlying memories change
  useEffect(() => {
    if (
      activeDay !== 'All' &&
      !memories.some((m) => m.dayLabel.trim() === activeDay)
    ) {
      setActiveDay('All');
    }
    if (
      activeLocation !== 'All' &&
      !memories.some((m) => m.location.trim() === activeLocation)
    ) {
      setActiveLocation('All');
    }
  }, [memories, activeDay, activeLocation]);

  const filteredMemories = useMemo(() => {
    return memories.filter((memory) => {
      const matchesDay =
        activeDay === 'All' || memory.dayLabel.trim() === activeDay;
      const matchesLocation =
        activeLocation === 'All' || memory.location.trim() === activeLocation;
      return matchesDay && matchesLocation;
    });
  }, [memories, activeDay, activeLocation]);

  const hasActiveFilters = activeDay !== 'All' || activeLocation !== 'All';

  const handleResetFilters = () => {
    setActiveDay('All');
    setActiveLocation('All');
  };

  if (memories.length === 0) {
    return (
      <section aria-label="Journey timeline" className="py-6 sm:py-10">
        <EmptyState
          icon={Camera}
          title="No memories captured yet"
          description="Every great expedition begins with a single chapter. Add your first memory, photo, and trail note to bring this journey to life."
          action={
            <Link
              to={`/journey/${encodeURIComponent(journeyId)}/edit?addMemory=true`}
              className="btn-primary"
            >
              <BookOpen className="w-4 h-4" />
              <span>Add First Memory</span>
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <section aria-label="Journey timeline" className="space-y-8 sm:space-y-12">
      <div className="space-y-3">
        <TimelineFilters
          memories={memories}
          activeDay={activeDay}
          activeLocation={activeLocation}
          onDayChange={setActiveDay}
          onLocationChange={setActiveLocation}
        />

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs sm:text-sm text-charcoal/70 dark:text-cream/70">
            <span>
              Showing <strong className="text-charcoal dark:text-cream">{filteredMemories.length}</strong> of{' '}
              <strong className="text-charcoal dark:text-cream">{memories.length}</strong>{' '}
              {memories.length === 1 ? 'memory' : 'memories'}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-terracotta dark:text-terracotta-light font-medium hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </div>

      {filteredMemories.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="No matching memories"
          description="No moments match the selected day and location filters. Clear your filters to view the full chronological story."
          action={
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-secondary"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Show All Memories</span>
            </button>
          }
        />
      ) : (
        <div className="relative py-2 sm:py-4">
          {/* Vertical timeline connector: left-aligned on mobile, centered on desktop */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-4 sm:left-5 md:left-1/2 md:-translate-x-1/2 w-[2px] bg-forest/70 dark:bg-forest-light/60 rounded-full"
          />

          {/* Top terminal cap */}
          <div
            aria-hidden="true"
            className="absolute -top-1 left-[11px] sm:left-[15px] md:left-1/2 md:-translate-x-1/2 w-3 h-3 rounded-full bg-forest dark:bg-forest-light ring-4 ring-cream dark:ring-charcoal"
          />

          <div className="space-y-8 sm:space-y-12 md:space-y-14">
            {filteredMemories.map((memory, index) => (
              <TimelineEntry
                key={memory.id}
                memory={memory}
                index={index}
                side={index % 2 === 0 ? 'left' : 'right'}
                isHighlighted={highlightedMemoryId === memory.id}
              />
            ))}
          </div>

          {/* Bottom terminal cap */}
          <div
            aria-hidden="true"
            className="mt-8 sm:mt-12 relative flex items-center md:justify-center pl-4 sm:pl-5 md:pl-0"
          >
            <div className="-translate-x-[5px] md:translate-x-0 w-3 h-3 rounded-full bg-forest/50 dark:bg-forest-light/50 ring-4 ring-cream dark:ring-charcoal" />
          </div>
        </div>
      )}
    </section>
  );
};

export default Timeline;
