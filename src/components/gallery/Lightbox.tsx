import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, MapPin, Trash2, X } from 'lucide-react';
import type { Photo } from '../../types';
import { cn } from '../../lib/utils';

export interface LightboxProps {
  photos: Photo[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onDeletePhoto?: (photo: Photo) => void;
}

export default function Lightbox({
  photos,
  currentIndex,
  isOpen,
  onClose,
  onDeletePhoto,
}: LightboxProps) {
  const [activeIndex, setActiveIndex] = useState(currentIndex);
  const [isRendered, setIsRendered] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const [imageError, setImageError] = useState(false);

  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  // Sync internal index whenever lightbox opens or parent updates currentIndex
  useEffect(() => {
    if (photos.length === 0) return;
    const clamped = Math.max(0, Math.min(currentIndex, photos.length - 1));
    setActiveIndex(clamped);
    setImageError(false);
  }, [currentIndex, isOpen, photos.length]);

  // Manage enter/exit animation lifecycle
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      const raf = requestAnimationFrame(() => {
        setIsVisible(true);
      });
      return () => cancelAnimationFrame(raf);
    }

    setIsVisible(false);
    const timeout = window.setTimeout(() => {
      setIsRendered(false);
    }, 220);
    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  // Lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const hasMultiple = photos.length > 1;

  const goPrev = useCallback(() => {
    if (!hasMultiple) return;
    setImageError(false);
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }, [hasMultiple, photos.length]);

  const goNext = useCallback(() => {
    if (!hasMultiple) return;
    setImageError(false);
    setActiveIndex((prev) => (prev + 1) % photos.length);
  }, [hasMultiple, photos.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, goPrev, goNext]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchEndXRef.current = null;
    touchStartXRef.current = event.targetTouches[0]?.clientX ?? null;
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    touchEndXRef.current = event.targetTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = () => {
    if (touchStartXRef.current === null || touchEndXRef.current === null) return;
    const distance = touchStartXRef.current - touchEndXRef.current;
    const swipeThreshold = 50;
    if (distance > swipeThreshold) {
      goNext();
    } else if (distance < -swipeThreshold) {
      goPrev();
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  if (!isRendered || photos.length === 0) {
    return null;
  }

  const safeIndex = Math.max(0, Math.min(activeIndex, photos.length - 1));
  const currentPhoto = photos[safeIndex];
  const fullSrc = currentPhoto.dataUrl || currentPhoto.thumbnailUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo lightbox viewer"
      onClick={onClose}
      className={cn(
        'fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 md:p-10',
        'bg-charcoal/95 dark:bg-black/95 backdrop-blur-md',
        'motion-safe:transition-opacity motion-safe:duration-200',
        isVisible ? 'opacity-100' : 'opacity-0'
      )}
    >
      {/* Top bar: counter, optional delete, & close */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl flex items-center justify-between mb-3 sm:mb-4 z-10 gap-3"
      >
        <div className="px-3.5 py-1.5 rounded-full bg-cream/10 border border-cream/15 text-cream text-xs sm:text-sm font-sans font-medium tracking-wide">
          {safeIndex + 1} / {photos.length}
        </div>

        <div className="flex items-center gap-2.5">
          {onDeletePhoto && (
            <button
              type="button"
              onClick={() => onDeletePhoto(currentPhoto)}
              aria-label="Delete this photo"
              className={cn(
                'inline-flex items-center gap-1.5 px-3.5 h-10 sm:h-11 rounded-full',
                'bg-red-600/85 hover:bg-red-600 text-white border border-red-400/30',
                'text-xs sm:text-sm font-sans font-medium',
                'motion-safe:transition-all motion-safe:duration-200 active:scale-95',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400'
              )}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Delete</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className={cn(
              'w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center',
              'bg-cream/10 hover:bg-cream/20 text-cream border border-cream/15',
              'motion-safe:transition-all motion-safe:duration-200 active:scale-95',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard'
            )}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main image stage */}
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={cn(
          'relative w-full max-w-6xl flex-1 min-h-0 flex items-center justify-center',
          'motion-safe:transition-transform motion-safe:duration-200',
          isVisible ? 'scale-100' : 'scale-95'
        )}
      >
        {/* Previous arrow */}
        {hasMultiple && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photo"
            className={cn(
              'absolute left-1 sm:left-3 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full',
              'flex items-center justify-center bg-charcoal/70 hover:bg-forest text-cream',
              'border border-cream/20 shadow-lg backdrop-blur-sm',
              'motion-safe:transition-all motion-safe:duration-200 active:scale-95',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard'
            )}
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        {/* Centered full-resolution image */}
        <div className="max-h-full max-w-full flex items-center justify-center px-10 sm:px-16">
          {imageError ? (
            <div className="rounded-2xl bg-cream/5 border border-cream/15 p-10 text-center text-cream/70 flex flex-col items-center">
              <ImageIcon className="w-10 h-10 mb-3 opacity-60" />
              <p className="text-sm font-sans">Unable to display this photograph.</p>
            </div>
          ) : (
            <img
              key={currentPhoto.id}
              src={fullSrc}
              alt={
                currentPhoto.caption ||
                currentPhoto.location ||
                `Photo ${safeIndex + 1} of ${photos.length}`
              }
              onError={() => setImageError(true)}
              className="max-h-[70vh] sm:max-h-[75vh] max-w-full w-auto h-auto object-contain rounded-2xl shadow-2xl select-none"
            />
          )}
        </div>

        {/* Next arrow */}
        {hasMultiple && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photo"
            className={cn(
              'absolute right-1 sm:right-3 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full',
              'flex items-center justify-center bg-charcoal/70 hover:bg-forest text-cream',
              'border border-cream/20 shadow-lg backdrop-blur-sm',
              'motion-safe:transition-all motion-safe:duration-200 active:scale-95',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard'
            )}
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
      </div>

      {/* Caption & location footer */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl mt-4 text-center px-4"
      >
        {currentPhoto.caption && (
          <p className="font-serif text-base sm:text-lg md:text-xl font-medium text-cream leading-snug">
            {currentPhoto.caption}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-sans text-cream/75">
          {currentPhoto.location && (
            <span className="inline-flex items-center gap-1.5 text-mustard-light">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{currentPhoto.location}</span>
            </span>
          )}

          {currentPhoto.tags.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {currentPhoto.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-xs bg-cream/10 text-cream/85"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
