import React from 'react';
import { Camera } from 'lucide-react';
import type { Photo } from '../../types';
import GalleryCard from './GalleryCard';

export interface PhotoGalleryProps {
  photos: Photo[];
  onPhotoClick?: (photo: Photo, index: number) => void;
  onDeletePhoto?: (photo: Photo) => void;
  duplicateIds?: Set<string>;
}

export default function PhotoGallery({
  photos,
  onPhotoClick,
  onDeletePhoto,
  duplicateIds,
}: PhotoGalleryProps) {
  if (photos.length === 0) {
    return (
      <div className="card p-10 sm:p-14 text-center flex flex-col items-center justify-center bg-cream/50 dark:bg-charcoal/70 border border-charcoal/10 dark:border-cream/10">
        <div className="w-20 h-20 rounded-3xl bg-forest/10 dark:bg-mustard/15 flex items-center justify-center mb-5 motion-safe:animate-fade-in">
          <Camera className="w-9 h-9 text-forest dark:text-mustard" />
        </div>
        <h3 className="font-serif text-subheading font-bold text-charcoal dark:text-cream">
          No Photographs Yet
        </h3>
        <p className="mt-2 text-sm sm:text-base font-sans text-charcoal/65 dark:text-cream/65 max-w-md leading-relaxed">
          Your visual travelogue awaits. Upload photos inside any journey or memory to see your gallery come alive here.
        </p>
      </div>
    );
  }

  return (
    <div
      className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 motion-safe:animate-fade-in"
      role="list"
      aria-label="Travel photo gallery"
    >
      {photos.map((photo, index) => (
        <div key={photo.id} role="listitem">
          <GalleryCard
            photo={photo}
            isDuplicate={duplicateIds?.has(photo.id)}
            onClick={onPhotoClick ? () => onPhotoClick(photo, index) : undefined}
            onDelete={onDeletePhoto ? () => onDeletePhoto(photo) : undefined}
          />
        </div>
      ))}
    </div>
  );
}
