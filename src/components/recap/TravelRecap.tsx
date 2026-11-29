import { Calendar, Camera, Clock, Compass, Heart, MapPin, Tag } from 'lucide-react';
import type { Journey } from '../../types';
import { formatDate, getDaysBetween, getUniqueLocations } from '../../lib/utils';

interface TravelRecapProps {
  journey: Journey;
}

export default function TravelRecap({ journey }: TravelRecapProps) {
  const totalMemories = journey.memories.length;
  const uniqueLocations = getUniqueLocations(journey.memories);
  const totalPhotos = journey.memories.reduce(
    (sum, memory) => sum + memory.photoIds.length,
    0
  );

  // Deduplicate tags while preserving first-seen casing
  const tagMap = new Map<string, string>();
  for (const memory of journey.memories) {
    for (const rawTag of memory.tags) {
      const trimmed = rawTag.trim();
      if (trimmed) {
        const key = trimmed.toLowerCase();
        if (!tagMap.has(key)) {
          tagMap.set(key, trimmed);
        }
      }
    }
  }
  const uniqueTags = Array.from(tagMap.values());

  const daysBetween = getDaysBetween(journey.startDate, journey.endDate);
  const hasFullDateRange = Boolean(
    journey.startDate && journey.endDate && daysBetween !== null
  );
  const hasSingleDate = Boolean(
    !hasFullDateRange && (journey.startDate || journey.endDate)
  );
  const tripDays =
    hasFullDateRange && daysBetween !== null ? (daysBetween === 0 ? 1 : daysBetween) : null;

  const dateBadgeText = hasFullDateRange
    ? `${formatDate(journey.startDate)} – ${formatDate(journey.endDate)}`
    : hasSingleDate
      ? formatDate(journey.startDate || journey.endDate)
      : 'Undated adventure';

  return (
    <section
      aria-label={`Travel recap for ${journey.title}`}
      className="card relative p-6 sm:p-8 lg:p-10"
    >
      {/* Subtle editorial background texture and accent */}
      <div
        className="absolute inset-0 texture-overlay opacity-60 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-mustard/10 dark:bg-mustard/5 blur-2xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.18em] font-semibold text-terracotta dark:text-mustard-light">
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Journey Recap</span>
            </div>
            <h2 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
              {journey.title}
            </h2>
            {journey.destination && (
              <p className="inline-flex items-center gap-1.5 text-sm font-sans text-charcoal/70 dark:text-cream/70">
                <MapPin className="w-4 h-4 text-forest dark:text-forest-light" aria-hidden="true" />
                <span>{journey.destination}</span>
              </p>
            )}
          </div>

          <div className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2 rounded-2xl bg-cream/80 dark:bg-cream/10 border border-charcoal/10 dark:border-cream/15 text-xs sm:text-sm font-sans font-medium text-charcoal/80 dark:text-cream/85">
            <Calendar className="w-4 h-4 text-terracotta shrink-0" aria-hidden="true" />
            <span>{dateBadgeText}</span>
          </div>
        </div>

        {/* 4-Column Stat Grid (2 cols on mobile, 4 on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Stat 1: Total Memories */}
          <div className="card-flat p-5 sm:p-6 flex flex-col justify-between gap-4 bg-cream/70 dark:bg-cream/5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans uppercase tracking-wider font-semibold text-charcoal/60 dark:text-cream/60">
                Memories
              </span>
              <span className="w-9 h-9 rounded-xl bg-terracotta/15 text-terracotta dark:text-terracotta-light flex items-center justify-center">
                <Heart className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div>
              <p className="font-serif text-3xl sm:text-4xl font-bold text-charcoal dark:text-cream leading-none">
                {totalMemories}
              </p>
              <p className="mt-2 text-xs sm:text-sm font-sans text-charcoal/65 dark:text-cream/65">
                {totalMemories === 1 ? 'Story recorded' : 'Stories recorded'}
              </p>
            </div>
          </div>

          {/* Stat 2: Unique Locations */}
          <div className="card-flat p-5 sm:p-6 flex flex-col justify-between gap-4 bg-cream/70 dark:bg-cream/5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans uppercase tracking-wider font-semibold text-charcoal/60 dark:text-cream/60">
                Locations
              </span>
              <span className="w-9 h-9 rounded-xl bg-forest/15 text-forest dark:text-forest-light flex items-center justify-center">
                <MapPin className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div>
              <p className="font-serif text-3xl sm:text-4xl font-bold text-charcoal dark:text-cream leading-none">
                {uniqueLocations.length}
              </p>
              <p className="mt-2 text-xs sm:text-sm font-sans text-charcoal/65 dark:text-cream/65">
                {uniqueLocations.length === 1 ? 'Unique place' : 'Unique places'}
              </p>
            </div>
          </div>

          {/* Stat 3: Trip Duration (or graceful Undated adventure state) */}
          <div className="card-flat p-5 sm:p-6 flex flex-col justify-between gap-4 bg-cream/70 dark:bg-cream/5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans uppercase tracking-wider font-semibold text-charcoal/60 dark:text-cream/60">
                Duration
              </span>
              <span className="w-9 h-9 rounded-xl bg-mustard/20 text-terracotta dark:text-mustard-light flex items-center justify-center">
                <Clock className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div>
              {tripDays !== null ? (
                <>
                  <p className="font-serif text-3xl sm:text-4xl font-bold text-charcoal dark:text-cream leading-none">
                    {tripDays}
                  </p>
                  <p className="mt-2 text-xs sm:text-sm font-sans text-charcoal/65 dark:text-cream/65">
                    {tripDays === 1 ? 'Day journey' : 'Days on the road'}
                  </p>
                </>
              ) : hasSingleDate ? (
                <>
                  <p className="font-serif text-xl sm:text-2xl font-bold text-charcoal dark:text-cream leading-tight">
                    {formatDate(journey.startDate || journey.endDate)}
                  </p>
                  <p className="mt-2 text-xs sm:text-sm font-sans text-charcoal/65 dark:text-cream/65">
                    {journey.startDate ? 'Departure logged' : 'Return logged'}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-serif text-xl sm:text-2xl font-bold text-charcoal dark:text-cream leading-tight">
                    Undated
                  </p>
                  <p className="mt-2 text-xs sm:text-sm font-sans text-charcoal/65 dark:text-cream/65">
                    Undated adventure
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Stat 4: Photos / Captured Moments */}
          <div className="card-flat p-5 sm:p-6 flex flex-col justify-between gap-4 bg-cream/70 dark:bg-cream/5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans uppercase tracking-wider font-semibold text-charcoal/60 dark:text-cream/60">
                Snapshots
              </span>
              <span className="w-9 h-9 rounded-xl bg-charcoal/10 dark:bg-cream/15 text-charcoal dark:text-cream flex items-center justify-center">
                <Camera className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div>
              <p className="font-serif text-3xl sm:text-4xl font-bold text-charcoal dark:text-cream leading-none">
                {totalPhotos}
              </p>
              <p className="mt-2 text-xs sm:text-sm font-sans text-charcoal/65 dark:text-cream/65">
                {totalPhotos === 1 ? 'Photo saved' : 'Photos saved'}
              </p>
            </div>
          </div>
        </div>

        {/* Favourite Destinations & Tags Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-charcoal/10 dark:border-cream/10">
          {/* Favourite Destinations List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-charcoal dark:text-cream flex items-center gap-2">
                <MapPin className="w-5 h-5 text-terracotta" aria-hidden="true" />
                <span>Favourite Destinations</span>
              </h3>
              <span className="text-xs font-sans font-medium text-charcoal/55 dark:text-cream/55">
                {uniqueLocations.length} total
              </span>
            </div>

            {uniqueLocations.length > 0 ? (
              <ul className="space-y-2.5">
                {uniqueLocations.map((location, index) => (
                  <li
                    key={location}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-cream/60 dark:bg-cream/5 border border-charcoal/5 dark:border-cream/10 transition-colors hover:bg-cream-dark/50 dark:hover:bg-cream/10"
                  >
                    <span className="text-xs font-serif font-bold text-terracotta dark:text-mustard-light w-6 shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="font-sans text-sm font-medium text-charcoal dark:text-cream">
                      {location}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-charcoal/15 dark:border-cream/15 p-5 text-sm font-sans text-charcoal/60 dark:text-cream/60">
                No destinations recorded yet. Add memories with location names to see your route
                highlights here.
              </div>
            )}
          </div>

          {/* Tags Used */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-charcoal dark:text-cream flex items-center gap-2">
                <Tag className="w-5 h-5 text-forest dark:text-forest-light" aria-hidden="true" />
                <span>Themes &amp; Tags</span>
              </h3>
              <span className="text-xs font-sans font-medium text-charcoal/55 dark:text-cream/55">
                {uniqueTags.length} used
              </span>
            </div>

            {uniqueTags.length > 0 ? (
              <div className="flex flex-wrap gap-2.5">
                {uniqueTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-forest/10 dark:bg-mustard/15 text-forest dark:text-mustard-light border border-forest/15 dark:border-mustard/25 text-xs sm:text-sm font-sans font-medium"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-terracotta dark:bg-mustard-light" />
                    {tag}
                  </span>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-charcoal/15 dark:border-cream/15 p-5 text-sm font-sans text-charcoal/60 dark:text-cream/60">
                No tags used yet. Tagging memories helps surface recurring moods and themes across
                your trip.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
