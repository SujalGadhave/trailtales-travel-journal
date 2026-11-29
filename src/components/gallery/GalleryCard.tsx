import React, { useState } from 'react';
import { Image as ImageIcon, MapPin, Trash2 } from 'lucide-react';
import type { Photo } from '../../types';
import { cn } from '../../lib/utils';

export interface GalleryCardProps {
  photo: Photo;
  onClick?: () => void;
  onDelete?: () => void;
  isDuplicate?: boolean;
}

export default function GalleryCard({
  photo,
  onClick,
  onDelete,
  isDuplicate = false,
}: GalleryCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const imageSrc = photo.thumbnailUrl || photo.dataUrl;
  const altText =
    photo.caption || photo.location || 'Travel diary photograph';

  return (
    <div className="break-inside-avoid mb-4">
      <div
        className={cn(
          'group relative rounded-2xl overflow-hidden',
          'bg-cream-dark/60 dark:bg-charcoal/70 border border-charcoal/10 dark:border-cream/10',
          'shadow-sm hover:shadow-xl hover:shadow-charcoal/10 dark:hover:shadow-black/40',
          'motion-safe:transition-all motion-safe:duration-300'
        )}
      >
        <button
          type="button"
          onClick={onClick}
          disabled={!onClick}
          aria-label={
            photo.caption
              ? `View photo: ${photo.caption}`
              : photo.location
                ? `View photo from ${photo.location}`
                : 'View travel photo'
          }
          className={cn(
            'relative block w-full text-left',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest dark:focus-visible:ring-mustard',
            onClick ? 'cursor-pointer' : 'cursor-default'
          )}
        >
          {/* Loading shimmer placeholder */}
          {!isLoaded && !hasError && (
            <div
              aria-hidden="true"
              className="w-full aspect-[4/3] bg-cream-dark dark:bg-cream/10 motion-safe:animate-pulse"
            />
          )}

          {/* Error fallback */}
          {hasError ? (
            <div className="w-full aspect-[4/3] flex flex-col items-center justify-center p-6 text-charcoal/50 dark:text-cream/50 bg-cream-dark/50 dark:bg-charcoal/60">
              <ImageIcon className="w-8 h-8 mb-2 opacity-60" />
              <span className="text-xs font-sans">Image unavailable</span>
            </div>
          ) : (
            <img
              src={imageSrc}
              alt={altText}
              loading="lazy"
              onLoad={() => setIsLoaded(true)}
              onError={() => {
                setHasError(true);
                setIsLoaded(true);
              }}
              className={cn(
                'w-full h-auto block object-cover',
                'motion-safe:transition-all motion-safe:duration-500',
                'motion-safe:group-hover:scale-105',
                isLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0'
              )}
            />
          )}

          {/* Editorial overlay: always legible on mobile touchscreens, hover-revealed on desktop */}
          {(photo.caption || photo.location || photo.tags.length > 0) && (
            <div
              className={cn(
                'absolute inset-0 flex flex-col justify-end p-4',
                'bg-gradient-to-t from-charcoal/90 via-charcoal/35 to-transparent',
                'opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100',
                'motion-safe:transition-opacity motion-safe:duration-300'
              )}
            >
              {photo.location && (
                <p className="flex items-center gap-1.5 text-xs font-sans font-medium text-mustard-light mb-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{photo.location}</span>
                </p>
              )}

              {photo.caption && (
                <p className="font-serif text-sm sm:text-base font-semibold text-cream leading-snug line-clamp-2">
                  {photo.caption}
                </p>
              )}

              {photo.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {photo.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-full text-[11px] font-sans font-medium bg-cream/15 text-cream backdrop-blur-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </button>

        {/* Duplicate indicator badge */}
        {isDuplicate && (
          <span className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-mustard text-charcoal text-[11px] font-sans font-semibold shadow-sm">
            Duplicate
          </span>
        )}

        {/* Delete action button (sibling of preview button to avoid nested interactive elements) */}
        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            aria-label={
              photo.caption
                ? `Delete photo: ${photo.caption}`
                : 'Delete travel photo'
            }
            title="Delete photo"
            className={cn(
              'absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center',
              'bg-charcoal/80 hover:bg-red-600 text-cream border border-cream/20 shadow-md backdrop-blur-sm',
              'opacity-90 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100',
              'motion-safe:transition-all motion-safe:duration-200 active:scale-95',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400'
            )}
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
