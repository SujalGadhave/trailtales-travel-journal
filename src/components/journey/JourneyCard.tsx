import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Camera, Compass, MapPin } from 'lucide-react';
import type { Journey, Photo } from '../../types';
import { getPhoto } from '../../lib/photoDB';
import { cn, formatDate, getDaysBetween } from '../../lib/utils';

interface JourneyCardProps {
  journey: Journey;
}

export default function JourneyCard({ journey }: JourneyCardProps) {
  const [coverPhoto, setCoverPhoto] = useState<Photo | null>(null);
  const [isLoadingPhoto, setIsLoadingPhoto] = useState<boolean>(
    Boolean(journey.coverPhotoId),
  );
  const [imageError, setImageError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    if (!journey.coverPhotoId) {
      setCoverPhoto(null);
      setIsLoadingPhoto(false);
      setImageError(false);
      return;
    }

    setIsLoadingPhoto(true);
    setImageError(false);

    getPhoto(journey.coverPhotoId)
      .then((photo) => {
        if (!active) return;
        setCoverPhoto(photo ?? null);
      })
      .catch(() => {
        if (!active) return;
        setCoverPhoto(null);
      })
      .finally(() => {
        if (!active) return;
        setIsLoadingPhoto(false);
      });

    return () => {
      active = false;
    };
  }, [journey.coverPhotoId]);

  const memoryCount = journey.memories.length;
  const formattedStart = formatDate(journey.startDate);
  const formattedEnd = formatDate(journey.endDate);
  const days = getDaysBetween(journey.startDate, journey.endDate);

  let dateRange = '';
  if (formattedStart && formattedEnd) {
    dateRange = `${formattedStart} – ${formattedEnd}`;
  } else if (formattedStart) {
    dateRange = `From ${formattedStart}`;
  } else if (formattedEnd) {
    dateRange = `Until ${formattedEnd}`;
  }

  const coverSrc = coverPhoto?.thumbnailUrl || coverPhoto?.dataUrl;

  return (
    <Link
      to={`/journey/${journey.id}`}
      className={cn(
        'card group flex flex-col h-full',
        'motion-safe:transition-all motion-safe:duration-300',
        'motion-safe:hover:-translate-y-1 hover:shadow-xl hover:shadow-charcoal/10 dark:hover:shadow-black/40',
        'focus:outline-none focus:ring-2 focus:ring-forest dark:focus:ring-mustard',
      )}
    >
      {/* Cover Image Area */}
      <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-cream-dark dark:bg-charcoal">
        {isLoadingPhoto ? (
          <div
            className="w-full h-full bg-cream-dark dark:bg-cream/10 motion-safe:animate-pulse"
            aria-hidden="true"
          />
        ) : coverSrc && !imageError ? (
          <>
            <img
              src={coverSrc}
              alt={coverPhoto?.caption || journey.title}
              loading="lazy"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-charcoal/10 to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </>
        ) : (
          <div className="relative w-full h-full bg-gradient-to-br from-forest/90 via-forest to-terracotta/85 dark:from-forest/70 dark:via-charcoal dark:to-terracotta/65 flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 texture-overlay opacity-60" aria-hidden="true" />
            <div className="relative flex flex-col items-center gap-2 text-cream/85 px-6 text-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105">
              <div className="w-14 h-14 rounded-2xl bg-cream/15 backdrop-blur-sm flex items-center justify-center border border-cream/20">
                <Compass className="w-7 h-7 text-cream" />
              </div>
              <span className="font-serif italic text-sm tracking-wide text-cream/90 line-clamp-1">
                {journey.destination}
              </span>
            </div>
          </div>
        )}

        {/* Memory Count Badge */}
        <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream/95 dark:bg-charcoal/90 backdrop-blur-sm text-xs font-sans font-semibold text-charcoal dark:text-cream shadow-sm border border-charcoal/5 dark:border-cream/15">
          <Camera className="w-3.5 h-3.5 text-terracotta dark:text-mustard" />
          <span>
            {memoryCount} {memoryCount === 1 ? 'Memory' : 'Memories'}
          </span>
        </div>

        {/* Duration Badge */}
        {days !== null && days > 0 && (
          <div className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-charcoal/75 backdrop-blur-sm text-xs font-sans font-medium text-cream border border-cream/10">
            {days} {days === 1 ? 'Day' : 'Days'}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-6">
        <div className="flex items-center gap-1.5 text-xs font-sans font-semibold uppercase tracking-wider text-terracotta dark:text-terracotta-light mb-2">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{journey.destination}</span>
        </div>

        <h3 className="font-serif text-xl sm:text-2xl font-bold text-charcoal dark:text-cream leading-snug mb-2.5 group-hover:text-forest dark:group-hover:text-mustard transition-colors duration-200 line-clamp-2">
          {journey.title}
        </h3>

        <p className="font-sans text-sm text-charcoal/70 dark:text-cream/70 leading-relaxed line-clamp-2 mb-5 flex-1">
          {journey.description || 'An untold chapter waiting for notes, routes, and snapshots.'}
        </p>

        {/* Footer */}
        <div className="pt-4 mt-auto border-t border-charcoal/10 dark:border-cream/10 flex items-center justify-between gap-3 text-xs font-sans text-charcoal/60 dark:text-cream/60">
          {dateRange ? (
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <Calendar className="w-3.5 h-3.5 shrink-0 text-forest dark:text-mustard" />
              <span className="truncate">{dateRange}</span>
            </span>
          ) : (
            <span className="italic text-charcoal/45 dark:text-cream/45">
              Timeless expedition
            </span>
          )}

          <span className="font-semibold text-forest dark:text-mustard shrink-0 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-0.5">
            Read story →
          </span>
        </div>
      </div>
    </Link>
  );
}
