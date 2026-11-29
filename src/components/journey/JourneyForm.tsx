import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, Image as ImageIcon, MapPin, Trash2 } from 'lucide-react';
import type { Journey, Photo } from '../../types';
import { deletePhoto, fileToPhoto, getPhoto } from '../../lib/photoDB';
import { cn, generateId } from '../../lib/utils';
import ImageUploader from '../ui/ImageUploader';

interface JourneyFormProps {
  journey?: Journey;
  onSave: (journey: Journey) => void;
  onCancel: () => void;
}

interface FormErrors {
  title?: string;
  destination?: string;
  endDate?: string;
  cover?: string;
}

export default function JourneyForm({ journey, onSave, onCancel }: JourneyFormProps) {
  const [journeyId] = useState<string>(() => journey?.id ?? generateId());
  const [title, setTitle] = useState<string>(journey?.title ?? '');
  const [destination, setDestination] = useState<string>(journey?.destination ?? '');
  const [description, setDescription] = useState<string>(journey?.description ?? '');
  const [startDate, setStartDate] = useState<string>(journey?.startDate ?? '');
  const [endDate, setEndDate] = useState<string>(journey?.endDate ?? '');

  const [coverPhotoId, setCoverPhotoId] = useState<string | undefined>(
    journey?.coverPhotoId,
  );
  const [coverPhoto, setCoverPhoto] = useState<Photo | null>(null);
  const [isLoadingCover, setIsLoadingCover] = useState<boolean>(
    Boolean(journey?.coverPhotoId),
  );
  const [isUploadingCover, setIsUploadingCover] = useState<boolean>(false);
  const [sessionUploadedIds, setSessionUploadedIds] = useState<string[]>([]);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    let active = true;

    if (!journey?.coverPhotoId) {
      setCoverPhoto(null);
      setIsLoadingCover(false);
      return;
    }

    setIsLoadingCover(true);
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
        setIsLoadingCover(false);
      });

    return () => {
      active = false;
    };
  }, [journey?.coverPhotoId]);

  const handleCoverFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    setIsUploadingCover(true);
    setErrors((prev) => ({ ...prev, cover: undefined }));

    try {
      const uploaded = await fileToPhoto(file, journeyId);

      // Clean up any unsaved temporary cover uploaded earlier in this form session,
      // or queue previously-saved cover for deletion on Save
      if (coverPhotoId) {
        if (sessionUploadedIds.includes(coverPhotoId)) {
          await deletePhoto(coverPhotoId).catch(() => undefined);
          setSessionUploadedIds((prev) => prev.filter((id) => id !== coverPhotoId));
        } else {
          setPendingDeleteIds((prev) =>
            prev.includes(coverPhotoId) ? prev : [...prev, coverPhotoId],
          );
        }
      }

      setCoverPhotoId(uploaded.id);
      setCoverPhoto(uploaded);
      setSessionUploadedIds((prev) => [...prev, uploaded.id]);
    } catch {
      setErrors((prev) => ({
        ...prev,
        cover: 'Failed to process cover image. Please try another file.',
      }));
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleRemoveCover = async () => {
    const currentId = coverPhotoId;
    setCoverPhotoId(undefined);
    setCoverPhoto(null);
    setErrors((prev) => ({ ...prev, cover: undefined }));

    if (currentId) {
      if (sessionUploadedIds.includes(currentId)) {
        await deletePhoto(currentId).catch(() => undefined);
        setSessionUploadedIds((prev) => prev.filter((id) => id !== currentId));
      } else {
        setPendingDeleteIds((prev) =>
          prev.includes(currentId) ? prev : [...prev, currentId],
        );
      }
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

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter a journey title.';
    }

    if (!destination.trim()) {
      nextErrors.destination = 'Please enter a destination.';
    }

    if (startDate && endDate && endDate < startDate) {
      nextErrors.endDate = 'End date cannot be earlier than start date.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isUploadingCover || !validate()) return;

    if (pendingDeleteIds.length > 0) {
      await Promise.all(
        pendingDeleteIds.map((id) => deletePhoto(id).catch(() => undefined)),
      );
    }

    const now = new Date().toISOString();
    const savedJourney: Journey = {
      id: journeyId,
      title: title.trim(),
      destination: destination.trim(),
      description: description.trim(),
      coverPhotoId: coverPhotoId || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      memories: journey?.memories ?? [],
      createdAt: journey?.createdAt ?? now,
      updatedAt: now,
    };

    onSave(savedJourney);
  };

  const previewSrc = coverPhoto?.dataUrl || coverPhoto?.thumbnailUrl;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {/* Cover Photo Section */}
      <div className="card-flat p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="label-text mb-0 flex items-center gap-2 text-charcoal dark:text-cream font-semibold">
              <ImageIcon className="w-4 h-4 text-terracotta dark:text-mustard" />
              Cover Photograph
            </span>
            <p className="text-xs font-sans text-charcoal/60 dark:text-cream/60 mt-0.5">
              Set the visual tone for this expedition on the cover and in your journal list.
            </p>
          </div>
          {coverPhotoId && (
            <button
              type="button"
              onClick={handleRemoveCover}
              className="btn-danger shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span>Remove</span>
            </button>
          )}
        </div>

        {isLoadingCover ? (
          <div className="h-56 sm:h-64 w-full rounded-2xl bg-cream-dark dark:bg-cream/10 motion-safe:animate-pulse" />
        ) : previewSrc ? (
          <div className="relative rounded-2xl overflow-hidden border border-charcoal/10 dark:border-cream/15 bg-charcoal/5 dark:bg-black/20">
            <img
              src={previewSrc}
              alt={title || 'Journey cover preview'}
              className="w-full h-56 sm:h-72 object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-charcoal/80 via-charcoal/30 to-transparent flex items-end justify-between gap-4">
              <span className="text-xs font-sans text-cream/90">
                Cover image ready
              </span>
            </div>
          </div>
        ) : null}

        <ImageUploader
          onUpload={handleCoverFiles}
          multiple={false}
          className={isUploadingCover ? 'pointer-events-none opacity-60' : undefined}
        />

        {isUploadingCover && (
          <p className="text-xs font-sans text-forest dark:text-mustard font-medium">
            Processing cover photograph...
          </p>
        )}

        {errors.cover && (
          <p role="alert" className="text-sm font-sans text-red-600 dark:text-red-400">
            {errors.cover}
          </p>
        )}
      </div>

      {/* Core Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="journey-title" className="label-text">
            Journey Title <span className="text-terracotta">*</span>
          </label>
          <input
            id="journey-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g., Autumn in the Spiti Valley"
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

        <div>
          <label htmlFor="journey-destination" className="label-text">
            Destination <span className="text-terracotta">*</span>
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="journey-destination"
              type="text"
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value);
                if (errors.destination) {
                  setErrors((prev) => ({ ...prev, destination: undefined }));
                }
              }}
              placeholder="e.g., Himachal Pradesh, India"
              required
              aria-invalid={Boolean(errors.destination)}
              className={cn(
                'input-field pl-10',
                errors.destination &&
                  'border-red-500 focus:border-red-500 focus:ring-red-500/20',
              )}
            />
          </div>
          {errors.destination && (
            <p role="alert" className="mt-1.5 text-xs font-sans text-red-600 dark:text-red-400">
              {errors.destination}
            </p>
          )}
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="journey-description" className="label-text">
          Story Overview
        </label>
        <textarea
          id="journey-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Capture the spirit of this trip — what drew you here, what stayed with you..."
          rows={4}
          className="textarea-field"
        />
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="journey-start-date" className="label-text">
            Start Date
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="journey-start-date"
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (errors.endDate) setErrors((prev) => ({ ...prev, endDate: undefined }));
              }}
              className="input-field pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="journey-end-date" className="label-text">
            End Date
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="journey-end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => {
                setEndDate(e.target.value);
                if (errors.endDate) setErrors((prev) => ({ ...prev, endDate: undefined }));
              }}
              aria-invalid={Boolean(errors.endDate)}
              className={cn(
                'input-field pl-10',
                errors.endDate &&
                  'border-red-500 focus:border-red-500 focus:ring-red-500/20',
              )}
            />
          </div>
          {errors.endDate && (
            <p role="alert" className="mt-1.5 text-xs font-sans text-red-600 dark:text-red-400">
              {errors.endDate}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-charcoal/10 dark:border-cream/10">
        <button type="button" onClick={handleCancelClick} className="btn-ghost justify-center">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isUploadingCover}
          className={cn(
            'btn-primary justify-center',
            isUploadingCover && 'opacity-60 cursor-not-allowed',
          )}
        >
          {journey ? 'Save Changes' : 'Create Journey'}
        </button>
      </div>
    </form>
  );
}
