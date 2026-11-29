import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  MapPin,
  Maximize2,
} from 'lucide-react';
import { getPhoto, getPhotosByMemory } from '../../lib/photoDB';
import { cn, formatDate, truncate } from '../../lib/utils';
import Lightbox from '../gallery/Lightbox';
import type { Memory, Photo } from '../../types';

interface TimelineEntryProps {
  memory: Memory;
  index: number;
  side: 'left' | 'right';
  isHighlighted?: boolean;
}

const COLLAPSED_CHAR_LIMIT = 170;

const TimelineEntry: React.FC<TimelineEntryProps> = ({
  memory,
  index,
  side,
  isHighlighted = false,
}) => {
  const entryRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState<boolean>(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (isHighlighted) {
      setIsExpanded(true);
      setIsVisible(true);
    }
  }, [isHighlighted]);

  // Scroll-reveal observer for .animate-on-scroll + .visible
  useEffect(() => {
    const node = entryRef.current;
    if (
      !node ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Load memory photos from IndexedDB
  useEffect(() => {
    let cancelled = false;

    async function loadPhotos() {
      setLoadingPhotos(true);
      setPhotoError(null);
      try {
        const indexedPhotos = await getPhotosByMemory(memory.id);
        const byId = new Map<string, Photo>();
        for (const photo of indexedPhotos) {
          byId.set(photo.id, photo);
        }

        // Also resolve any photoIds attached to memory that might not have been indexed by memoryId
        if (memory.photoIds && memory.photoIds.length > 0) {
          const missingIds = memory.photoIds.filter((id) => !byId.has(id));
          if (missingIds.length > 0) {
            const extraPhotos = await Promise.all(
              missingIds.map((id) => getPhoto(id))
            );
            for (const photo of extraPhotos) {
              if (photo) {
                byId.set(photo.id, photo);
              }
            }
          }
        }

        if (!cancelled) {
          setPhotos(Array.from(byId.values()));
        }
      } catch {
        if (!cancelled) {
          setPhotoError('Unable to load photos for this memory.');
        }
      } finally {
        if (!cancelled) {
          setLoadingPhotos(false);
        }
      }
    }

    loadPhotos();
    return () => {
      cancelled = true;
    };
  }, [memory.id, memory.photoIds]);

  const staggerClass = `stagger-${(index % 5) + 1}`;
  const isLeft = side === 'left';
  const hasLongDescription = memory.description.length > COLLAPSED_CHAR_LIMIT;
  const displayedDescription = isExpanded
    ? memory.description
    : truncate(memory.description, COLLAPSED_CHAR_LIMIT);
  const canExpand = hasLongDescription || photos.length > 0;
  const previewThumbnails = photos.slice(0, 3);
  const remainingCount = Math.max(0, photos.length - previewThumbnails.length);

  const handleToggleExpand = () => {
    setIsExpanded((prev) => !prev);
  };

  const handleArticleClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    handleToggleExpand();
  };

  return (
    <>
      <div
        id={`memory-${memory.id}`}
        ref={entryRef}
        className={cn(
          'relative flex items-start scroll-mt-24 animate-on-scroll',
          isVisible && 'visible',
          staggerClass
        )}
      >
        {/* Terracotta circular dot on the timeline connector */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-7 left-4 sm:left-5 md:left-1/2 -translate-x-1/2 z-10',
            'w-4 h-4 rounded-full bg-terracotta dark:bg-terracotta-light',
            'ring-4 ring-cream dark:ring-charcoal shadow-md',
            'motion-safe:transition-transform motion-safe:duration-300',
            isExpanded && 'scale-125 bg-forest dark:bg-mustard'
          )}
        />

        {/* Horizontal subtle connector stem on desktop */}
        <span
          aria-hidden="true"
          className={cn(
            'hidden md:block absolute top-[35px] h-[2px] w-8 lg:w-10 bg-forest/30 dark:bg-cream/20',
            isLeft ? 'right-1/2 mr-2' : 'left-1/2 ml-2'
          )}
        />

        {/* Card wrapper positioned left on mobile, alternating left/right on md+ */}
        <div
          className={cn(
            'w-full pl-11 sm:pl-14 md:w-1/2',
            isLeft
              ? 'md:pl-0 md:pr-10 lg:pr-12 md:mr-auto'
              : 'md:pl-10 lg:pl-12 md:ml-auto'
          )}
        >
          <article
            onClick={handleArticleClick}
            className={cn(
              'card group cursor-pointer p-5 sm:p-7 text-left',
              'motion-safe:transition-all motion-safe:duration-300',
              'motion-safe:hover:-translate-y-1 hover:shadow-xl hover:shadow-charcoal/10 dark:hover:shadow-black/30',
              isExpanded && 'ring-1 ring-forest/25 dark:ring-mustard/30',
              isHighlighted && 'ring-2 ring-terracotta dark:ring-mustard shadow-xl'
            )}
          >
            {/* Header row: Day badge + accessible expand button */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              {memory.dayLabel ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mustard text-charcoal font-sans text-xs font-semibold uppercase tracking-wider shadow-sm">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{memory.dayLabel}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mustard/80 text-charcoal font-sans text-xs font-semibold uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Memory {index + 1}</span>
                </span>
              )}

              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={handleToggleExpand}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-sans font-medium text-charcoal/65 dark:text-cream/65 hover:text-forest dark:hover:text-mustard hover:bg-forest/5 dark:hover:bg-cream/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 dark:focus-visible:ring-mustard/40 transition-colors"
              >
                <span>{isExpanded ? 'Show less' : canExpand ? 'Read story' : 'Details'}</span>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Title in editorial serif */}
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-charcoal dark:text-cream leading-snug mb-2 group-hover:text-forest dark:group-hover:text-mustard-light transition-colors">
              {memory.title}
            </h3>

            {/* Location */}
            {memory.location && (
              <div className="flex items-center gap-1.5 text-sm font-sans font-medium text-terracotta dark:text-terracotta-light mb-3">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{memory.location}</span>
              </div>
            )}

            {/* Description */}
            {memory.description && (
              <p className="font-sans text-sm sm:text-base text-charcoal/80 dark:text-cream/80 leading-relaxed whitespace-pre-line mb-4">
                {displayedDescription}
              </p>
            )}

            {/* Photos section */}
            {loadingPhotos && memory.photoIds.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-4" aria-label="Loading memory photos">
                {memory.photoIds.slice(0, 3).map((id) => (
                  <div
                    key={id}
                    className="aspect-[4/3] rounded-xl bg-cream-dark/70 dark:bg-cream/10 animate-pulse"
                  />
                ))}
              </div>
            )}

            {photoError && (
              <p className="text-xs font-sans text-terracotta dark:text-terracotta-light mb-3">
                {photoError}
              </p>
            )}

            {!loadingPhotos && photos.length > 0 && !isExpanded && (
              <div
                className={cn(
                  'grid gap-2.5 mb-4',
                  photos.length === 1 ? 'grid-cols-1' : photos.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                )}
              >
                {previewThumbnails.map((photo, idx) => {
                  const isLastWithMore =
                    idx === previewThumbnails.length - 1 && remainingCount > 0;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={photo.caption || `View photo ${idx + 1} of ${memory.title}`}
                      className={cn(
                        'relative rounded-xl overflow-hidden bg-cream-dark dark:bg-cream/10 group/thumb focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta',
                        photos.length === 1 ? 'aspect-[16/10]' : 'aspect-[4/3]'
                      )}
                    >
                      <img
                        src={photo.thumbnailUrl || photo.dataUrl}
                        alt={photo.caption || memory.title}
                        loading="lazy"
                        className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover/thumb:scale-105"
                      />
                      {isLastWithMore && (
                        <div className="absolute inset-0 bg-charcoal/65 flex items-center justify-center text-cream font-sans font-semibold text-sm">
                          +{remainingCount}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {!loadingPhotos && photos.length > 0 && isExpanded && (
              <div className="space-y-3 mb-5">
                <div className="flex items-center gap-1.5 text-xs font-sans font-semibold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>
                    {photos.length} {photos.length === 1 ? 'Photograph' : 'Photographs'}
                  </span>
                </div>
                <div
                  className={cn(
                    'grid gap-3',
                    photos.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                  )}
                >
                  {photos.map((photo, idx) => (
                    <figure
                      key={photo.id}
                      className="rounded-2xl overflow-hidden bg-cream/60 dark:bg-cream/5 border border-charcoal/5 dark:border-cream/10"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        aria-label={photo.caption || `Enlarge photo ${idx + 1}`}
                        className="relative block w-full aspect-[4/3] overflow-hidden group/photo focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                      >
                        <img
                          src={photo.dataUrl || photo.thumbnailUrl}
                          alt={photo.caption || memory.title}
                          className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover/photo:scale-105"
                        />
                        <span className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-charcoal/65 text-cream opacity-80 sm:opacity-0 sm:group-hover/photo:opacity-100 transition-opacity">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>
                      </button>
                      {photo.caption && (
                        <figcaption className="px-3 py-2 text-xs font-sans text-charcoal/75 dark:text-cream/75">
                          {photo.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {/* Tags & expanded metadata */}
            {(memory.tags.length > 0 || isExpanded) && (
              <div className="pt-3 border-t border-charcoal/10 dark:border-cream/10 flex flex-wrap items-center justify-between gap-2">
                {memory.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {memory.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-sans font-medium bg-forest/10 text-forest dark:bg-forest/30 dark:text-mustard-light"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span />
                )}

                {isExpanded && memory.createdAt && (
                  <span className="text-xs font-sans text-charcoal/50 dark:text-cream/50">
                    Logged {formatDate(memory.createdAt)}
                  </span>
                )}
              </div>
            )}
          </article>
        </div>
      </div>

      {/* Shared Photo Lightbox */}
      <Lightbox
        photos={photos}
        currentIndex={lightboxIndex ?? 0}
        isOpen={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
};

export default TimelineEntry;
