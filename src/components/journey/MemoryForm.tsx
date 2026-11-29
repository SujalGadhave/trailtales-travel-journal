import { useEffect, useState, type FormEvent } from 'react';
import { Camera, Clock, Compass, MapPin, Tag, X } from 'lucide-react';
import type { Memory, Photo } from '../../types';
import { deletePhoto, fileToPhoto, getPhoto, savePhoto } from '../../lib/photoDB';
import { cn, generateId } from '../../lib/utils';
import ImageUploader from '../ui/ImageUploader';

interface MemoryFormProps {
  memory?: Memory;
  journeyId: string;
  onSave: (memory: Memory) => void;
  onCancel: () => void;
}

interface FormErrors {
  title?: string;
  location?: string;
  lat?: string;
  lng?: string;
  photos?: string;
}

export default function MemoryForm({
  memory,
  journeyId,
  onSave,
  onCancel,
}: MemoryFormProps) {
  const [memoryId] = useState<string>(() => memory?.id ?? generateId());
  const [title, setTitle] = useState<string>(memory?.title ?? '');
  const [description, setDescription] = useState<string>(memory?.description ?? '');
  const [location, setLocation] = useState<string>(memory?.location ?? '');
  const [dayLabel, setDayLabel] = useState<string>(memory?.dayLabel ?? '');
  const [latInput, setLatInput] = useState<string>(
    memory?.lat !== undefined ? String(memory.lat) : '',
  );
  const [lngInput, setLngInput] = useState<string>(
    memory?.lng !== undefined ? String(memory.lng) : '',
  );
  const [tagsInput, setTagsInput] = useState<string>(
    memory?.tags?.join(', ') ?? '',
  );

  const [photoIds, setPhotoIds] = useState<string[]>(memory?.photoIds ?? []);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState<boolean>(
    Boolean(memory?.photoIds?.length),
  );
  const [isUploadingPhotos, setIsUploadingPhotos] = useState<boolean>(false);
  const [sessionUploadedIds, setSessionUploadedIds] = useState<string[]>([]);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    let active = true;

    const initialIds = memory?.photoIds ?? [];
    if (initialIds.length === 0) {
      setPhotos([]);
      setIsLoadingPhotos(false);
      return;
    }

    setIsLoadingPhotos(true);
    Promise.all(initialIds.map((id) => getPhoto(id)))
      .then((loaded) => {
        if (!active) return;
        setPhotos(loaded.filter((p): p is Photo => Boolean(p)));
      })
      .catch(() => {
        if (!active) return;
        setPhotos([]);
      })
      .finally(() => {
        if (!active) return;
        setIsLoadingPhotos(false);
      });

    return () => {
      active = false;
    };
  }, [memory]);

  const handlePhotoUpload = async (files: File[]) => {
    if (files.length === 0) return;

    setIsUploadingPhotos(true);
    setErrors((prev) => ({ ...prev, photos: undefined }));

    try {
      const parsedTags = parseTags(tagsInput);
      const results = await Promise.allSettled(
        files.map((file) =>
          fileToPhoto(file, journeyId, memoryId, {
            caption: title.trim() || undefined,
            location: location.trim() || undefined,
            tags: parsedTags,
          }),
        ),
      );

      const uploaded: Photo[] = [];
      let failedCount = 0;

      for (const result of results) {
        if (result.status === 'fulfilled') {
          uploaded.push(result.value);
        } else {
          failedCount += 1;
        }
      }

      if (uploaded.length > 0) {
        const newIds = uploaded.map((p) => p.id);
        setPhotoIds((prev) => [...prev, ...newIds]);
        setPhotos((prev) => [...prev, ...uploaded]);
        setSessionUploadedIds((prev) => [...prev, ...newIds]);
      }

      if (failedCount > 0) {
        setErrors((prev) => ({
          ...prev,
          photos: `${failedCount} ${failedCount === 1 ? 'photo' : 'photos'} could not be uploaded. Please try again.`,
        }));
      }
    } finally {
      setIsUploadingPhotos(false);
    }
  };

  const handleRemovePhoto = async (photoId: string) => {
    setPhotoIds((prev) => prev.filter((id) => id !== photoId));
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));

    if (sessionUploadedIds.includes(photoId)) {
      await deletePhoto(photoId).catch(() => undefined);
      setSessionUploadedIds((prev) => prev.filter((id) => id !== photoId));
    } else {
      setPendingDeleteIds((prev) =>
        prev.includes(photoId) ? prev : [...prev, photoId],
      );
    }
  };

  const handleCancelClick = async () => {
    if (sessionUploadedIds.length > 0) {
      await Promise.all(
        sessionUploadedIds.map((id) => deletePhoto(id).catch(() => undefined)),
      );
    }
    onCancel();
  };

  const parseTags = (raw: string): string[] => {
    const cleaned = raw
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    return Array.from(new Set(cleaned));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter a title for this memory.';
    }

    if (!location.trim()) {
      nextErrors.location = 'Please enter where this memory took place.';
    }

    if (latInput.trim() !== '' && lngInput.trim() === '') {
      nextErrors.lng = 'Enter longitude as well to pin this memory on the map.';
    }
    if (lngInput.trim() !== '' && latInput.trim() === '') {
      nextErrors.lat = 'Enter latitude as well to pin this memory on the map.';
    }

    if (latInput.trim() !== '') {
      const parsedLat = Number(latInput);
      if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
        nextErrors.lat = 'Latitude must be between -90 and 90.';
      }
    }

    if (lngInput.trim() !== '') {
      const parsedLng = Number(lngInput);
      if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
        nextErrors.lng = 'Longitude must be between -180 and 180.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePhotoCaptionChange = (photoId: string, caption: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, caption } : p)),
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isUploadingPhotos || !validate()) return;

    const parsedLat = latInput.trim() !== '' ? Number(latInput) : undefined;
    const parsedLng = lngInput.trim() !== '' ? Number(lngInput) : undefined;
    const parsedTags = parseTags(tagsInput);
    const trimmedLocation = location.trim();

    // Delete previously-saved photos that the user removed in this form
    if (pendingDeleteIds.length > 0) {
      await Promise.all(
        pendingDeleteIds.map((id) => deletePhoto(id).catch(() => undefined)),
      );
    }

    // Sync edited captions, location, and tags to IndexedDB for attached photos
    if (photos.length > 0) {
      await Promise.all(
        photos.map((photo) =>
          savePhoto({
            ...photo,
            location: trimmedLocation || photo.location,
            tags: parsedTags.length > 0 ? parsedTags : photo.tags,
            memoryId,
            journeyId,
          }).catch(() => undefined),
        ),
      );
    }

    const savedMemory: Memory = {
      id: memoryId,
      journeyId,
      title: title.trim(),
      description: description.trim(),
      location: trimmedLocation,
      dayLabel: dayLabel.trim(),
      lat: parsedLat,
      lng: parsedLng,
      photoIds,
      tags: parsedTags,
      createdAt: memory?.createdAt ?? new Date().toISOString(),
    };

    onSave(savedMemory);
  };

  const parsedTagsPreview = parseTags(tagsInput);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Title */}
      <div>
        <label htmlFor="memory-title" className="label-text">
          Memory Title <span className="text-terracotta">*</span>
        </label>
        <input
          id="memory-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          placeholder="e.g., Sunrise at Key Monastery"
          required
          aria-invalid={Boolean(errors.title)}
          className={cn(
            'input-field',
            errors.title && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
          )}
        />
        {errors.title && (
          <p role="alert" className="mt-1.5 text-xs font-sans text-red-600 dark:text-red-400">
            {errors.title}
          </p>
        )}
      </div>

      {/* Location & Day Label */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="memory-location" className="label-text">
            Location <span className="text-terracotta">*</span>
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="memory-location"
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                if (errors.location) {
                  setErrors((prev) => ({ ...prev, location: undefined }));
                }
              }}
              placeholder="e.g., Kaza, Spiti Valley"
              required
              aria-invalid={Boolean(errors.location)}
              className={cn(
                'input-field pl-10',
                errors.location &&
                  'border-red-500 focus:border-red-500 focus:ring-red-500/20',
              )}
            />
          </div>
          {errors.location && (
            <p role="alert" className="mt-1.5 text-xs font-sans text-red-600 dark:text-red-400">
              {errors.location}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="memory-day-label" className="label-text">
            Day Label
          </label>
          <div className="relative">
            <Clock className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="memory-day-label"
              type="text"
              value={dayLabel}
              onChange={(e) => setDayLabel(e.target.value)}
              placeholder="e.g., Day 1"
              className="input-field pl-10"
            />
          </div>
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="memory-description" className="label-text">
          Field Notes
        </label>
        <textarea
          id="memory-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What did you see, hear, or taste? Write down the details you never want to forget..."
          rows={4}
          className="textarea-field"
        />
      </div>

      {/* Coordinates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="memory-lat" className="label-text">
            Latitude <span className="text-charcoal/40 dark:text-cream/40 font-normal">(optional)</span>
          </label>
          <div className="relative">
            <Compass className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="memory-lat"
              type="number"
              step="any"
              min={-90}
              max={90}
              value={latInput}
              onChange={(e) => {
                setLatInput(e.target.value);
                if (errors.lat) setErrors((prev) => ({ ...prev, lat: undefined }));
              }}
              placeholder="e.g., 26.1664"
              aria-invalid={Boolean(errors.lat)}
              className={cn(
                'input-field pl-10',
                errors.lat && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
              )}
            />
          </div>
          {errors.lat && (
            <p role="alert" className="mt-1.5 text-xs font-sans text-red-600 dark:text-red-400">
              {errors.lat}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="memory-lng" className="label-text">
            Longitude <span className="text-charcoal/40 dark:text-cream/40 font-normal">(optional)</span>
          </label>
          <div className="relative">
            <Compass className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="memory-lng"
              type="number"
              step="any"
              min={-180}
              max={180}
              value={lngInput}
              onChange={(e) => {
                setLngInput(e.target.value);
                if (errors.lng) setErrors((prev) => ({ ...prev, lng: undefined }));
              }}
              placeholder="e.g., 91.7058"
              aria-invalid={Boolean(errors.lng)}
              className={cn(
                'input-field pl-10',
                errors.lng && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
              )}
            />
          </div>
          {errors.lng && (
            <p role="alert" className="mt-1.5 text-xs font-sans text-red-600 dark:text-red-400">
              {errors.lng}
            </p>
          )}
        </div>
      </div>

      {/* Tags */}
      <div>
        <label htmlFor="memory-tags" className="label-text">
          Tags <span className="text-charcoal/40 dark:text-cream/40 font-normal">(comma-separated)</span>
        </label>
        <div className="relative">
          <Tag className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="memory-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="e.g., monastery, sunrise, mountains"
            className="input-field pl-10"
          />
        </div>
        {parsedTagsPreview.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2.5">
            {parsedTagsPreview.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-sans font-medium bg-forest/10 text-forest dark:bg-mustard/15 dark:text-mustard"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Photo Upload Section */}
      <div className="card-flat p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="label-text mb-0 flex items-center gap-2 text-charcoal dark:text-cream font-semibold">
              <Camera className="w-4 h-4 text-terracotta dark:text-mustard" />
              Memory Photographs
            </span>
            <p className="text-xs font-sans text-charcoal/60 dark:text-cream/60 mt-0.5">
              Attach photos captured at this stop.
            </p>
          </div>
          {photos.length > 0 && (
            <span className="text-xs font-sans font-medium text-charcoal/60 dark:text-cream/60">
              {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
            </span>
          )}
        </div>

        <ImageUploader
          onUpload={handlePhotoUpload}
          multiple
          className={isUploadingPhotos ? 'pointer-events-none opacity-60' : undefined}
        />

        {isUploadingPhotos && (
          <p className="text-xs font-sans text-forest dark:text-mustard font-medium">
            Processing uploaded photographs...
          </p>
        )}

        {errors.photos && (
          <p role="alert" className="text-sm font-sans text-red-600 dark:text-red-400">
            {errors.photos}
          </p>
        )}

        {isLoadingPhotos ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {Array.from({ length: Math.min(photoIds.length, 4) }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-square rounded-2xl bg-cream-dark dark:bg-cream/10 motion-safe:animate-pulse"
              />
            ))}
          </div>
        ) : photos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="rounded-2xl overflow-hidden border border-charcoal/10 dark:border-cream/15 bg-white/80 dark:bg-charcoal/70"
              >
                <div className="relative group aspect-[4/3] bg-charcoal/5 dark:bg-black/20">
                  <img
                    src={photo.thumbnailUrl || photo.dataUrl}
                    alt={photo.caption || `${title || 'Memory'} photo ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(photo.id)}
                    aria-label={`Remove photo ${index + 1}`}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-charcoal/80 text-cream hover:bg-red-600 flex items-center justify-center shadow-md opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all duration-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-2.5">
                  <input
                    type="text"
                    value={photo.caption}
                    onChange={(e) => handlePhotoCaptionChange(photo.id, e.target.value)}
                    placeholder="Add photo caption..."
                    aria-label={`Caption for photo ${index + 1}`}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-cream/60 dark:bg-charcoal border border-charcoal/10 dark:border-cream/15 text-xs font-sans text-charcoal dark:text-cream placeholder:text-charcoal/40 dark:placeholder:text-cream/40 focus:outline-none focus:ring-2 focus:ring-forest/30 dark:focus:ring-mustard/30"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-charcoal/10 dark:border-cream/10">
        <button type="button" onClick={handleCancelClick} className="btn-ghost justify-center">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isUploadingPhotos}
          className={cn(
            'btn-primary justify-center',
            isUploadingPhotos && 'opacity-60 cursor-not-allowed',
          )}
        >
          {memory ? 'Update Memory' : 'Save Memory'}
        </button>
      </div>
    </form>
  );
}
