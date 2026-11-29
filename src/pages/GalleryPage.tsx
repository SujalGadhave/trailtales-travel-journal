import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CopyMinus,
  Image as ImageIcon,
  MapPin,
  Plus,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import PhotoGallery from '../components/gallery/PhotoGallery';
import Lightbox from '../components/gallery/Lightbox';
import AnimatedSection from '../components/ui/AnimatedSection';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ImageUploader from '../components/ui/ImageUploader';
import { useToast } from '../components/ui/Toast';
import {
  deletePhotoAndReferences,
  deletePhotosAndReferences,
  fileToPhoto,
  findDuplicatePhotoIds,
  getAllPhotos,
} from '../lib/photoDB';
import { getJourneys } from '../lib/storage';
import type { Journey, Photo } from '../types';

export default function GalleryPage() {
  const { showToast } = useToast();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);
  const [confirmRemoveDuplicates, setConfirmRemoveDuplicates] = useState(false);

  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [selectedJourneyId, setSelectedJourneyId] = useState<string>('');

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [allPhotos, allJourneys] = await Promise.all([
        getAllPhotos(),
        Promise.resolve(getJourneys()),
      ]);
      // Exclude profile portrait photos from the travel memory gallery
      setPhotos(allPhotos.filter((p) => p.journeyId !== 'profile'));
      setJourneys(allJourneys);
      if (allJourneys.length > 0) {
        setSelectedJourneyId((prev) => prev || allJourneys[0].id);
      }
    } catch {
      setError('Unable to load photographs from IndexedDB.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGallery();
  }, [loadGallery]);

  const duplicateIds = useMemo(() => findDuplicatePhotoIds(photos), [photos]);
  const duplicateIdSet = useMemo(() => new Set(duplicateIds), [duplicateIds]);

  const handleUploadFiles = async (files: File[]) => {
    if (files.length === 0) return;

    setUploading(true);
    const parsedTags = Array.from(
      new Set(
        tagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      )
    );
    const targetJourneyId = selectedJourneyId || journeys[0]?.id || 'gallery';

    try {
      const results = await Promise.allSettled(
        files.map((file) =>
          fileToPhoto(file, targetJourneyId, undefined, {
            caption: caption.trim(),
            location: location.trim(),
            tags: parsedTags,
          })
        )
      );

      const added: Photo[] = [];
      let failed = 0;
      for (const r of results) {
        if (r.status === 'fulfilled') {
          added.push(r.value);
        } else {
          failed += 1;
        }
      }

      if (added.length > 0) {
        setPhotos((prev) => [...added, ...prev]);
        setCaption('');
        setLocation('');
        setTagsInput('');
        setShowUploadPanel(false);
        showToast(
          `${added.length} ${added.length === 1 ? 'photo' : 'photos'} added to gallery!`,
          'success'
        );
      }

      if (failed > 0) {
        showToast(
          `${failed} ${failed === 1 ? 'photo' : 'photos'} failed to upload.`,
          'error'
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDeletePhoto = async () => {
    if (!photoToDelete) return;
    try {
      await deletePhotoAndReferences(photoToDelete.id);
      setPhotos((prev) => {
        const next = prev.filter((p) => p.id !== photoToDelete.id);
        setSelectedIndex((current) => {
          if (current === null) return null;
          if (next.length === 0) return null;
          return Math.min(current, next.length - 1);
        });
        return next;
      });
      showToast('Photo deleted from gallery.', 'success');
    } catch {
      showToast('Unable to delete photo. Please try again.', 'error');
    } finally {
      setPhotoToDelete(null);
    }
  };

  const handleConfirmRemoveDuplicates = async () => {
    if (duplicateIds.length === 0) return;
    try {
      await deletePhotosAndReferences(duplicateIds);
      const removedSet = new Set(duplicateIds);
      setPhotos((prev) => {
        const next = prev.filter((p) => !removedSet.has(p.id));
        setSelectedIndex((current) => {
          if (current === null) return null;
          if (next.length === 0) return null;
          return Math.min(current, next.length - 1);
        });
        return next;
      });
      showToast(
        `Removed ${duplicateIds.length} duplicate ${duplicateIds.length === 1 ? 'photo' : 'photos'}.`,
        'success'
      );
    } catch {
      showToast('Failed to remove duplicate photos.', 'error');
    } finally {
      setConfirmRemoveDuplicates(false);
    }
  };

  return (
    <div className="page-container py-10 md:py-16 min-h-[75vh]">
      {/* Page Header */}
      <AnimatedSection>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-10 border-b border-charcoal/10 dark:border-cream/10">
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-terracotta dark:text-terracotta-light mb-3">
              Visual Archive
            </p>
            <h1 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
              Photo Gallery
            </h1>
            <p className="text-charcoal/70 dark:text-cream/70 mt-2 max-w-xl">
              Moments frozen in light across every journey and destination.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            {!loading && photos.length > 0 && (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-cream-dark/70 dark:bg-cream/10 text-sm font-medium text-charcoal dark:text-cream">
                <ImageIcon className="w-4 h-4 text-forest dark:text-mustard" />
                {photos.length} {photos.length === 1 ? 'Photo' : 'Photos'}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowUploadPanel((prev) => !prev)}
              className="btn-primary text-sm py-2.5 px-5"
            >
              {showUploadPanel ? (
                <>
                  <X className="w-4 h-4" />
                  Close Uploader
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload Photos
                </>
              )}
            </button>
          </div>
        </div>
      </AnimatedSection>

      {/* Duplicate Photos Banner */}
      {!loading && duplicateIds.length > 0 && (
        <div
          role="status"
          className="mb-8 p-4 sm:p-5 rounded-2xl bg-mustard/20 dark:bg-mustard/15 border border-mustard/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-mustard/30 text-charcoal dark:text-mustard-light flex items-center justify-center shrink-0">
              <CopyMinus className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif font-semibold text-charcoal dark:text-cream">
                {duplicateIds.length} duplicate{' '}
                {duplicateIds.length === 1 ? 'image' : 'images'} found
              </p>
              <p className="text-xs sm:text-sm text-charcoal/70 dark:text-cream/70">
                You can remove duplicate copies at once or delete individual photos below.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmRemoveDuplicates(true)}
            className="btn-terracotta text-sm py-2 px-4 self-start sm:self-auto shrink-0"
          >
            <CopyMinus className="w-4 h-4" />
            Remove Duplicates ({duplicateIds.length})
          </button>
        </div>
      )}

      {/* Standalone Gallery Upload Panel */}
      {showUploadPanel && (
        <div className="card p-6 sm:p-8 mb-10 border-2 border-forest/20 dark:border-mustard/25 motion-safe:animate-fade-up">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-subheading font-bold text-charcoal dark:text-cream">
                Add Photographs to Gallery
              </h2>
              <p className="text-sm text-charcoal/65 dark:text-cream/65 mt-1">
                Optionally add a caption, location label, and tags before dropping your photos below.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div>
              <label htmlFor="gallery-caption" className="label-text">
                Caption
              </label>
              <input
                id="gallery-caption"
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g., Golden hour over hills"
                className="input-field py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="gallery-location" className="label-text">
                Location Label
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gallery-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Kaziranga, Assam"
                  className="input-field py-2.5 pl-9 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="gallery-tags" className="label-text">
                Tags
              </label>
              <div className="relative">
                <Tag className="w-4 h-4 text-charcoal/40 dark:text-cream/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gallery-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g., sunset, wildlife"
                  className="input-field py-2.5 pl-9 text-sm"
                />
              </div>
            </div>

            {journeys.length > 0 && (
              <div>
                <label htmlFor="gallery-journey" className="label-text">
                  Journey
                </label>
                <select
                  id="gallery-journey"
                  value={selectedJourneyId}
                  onChange={(e) => setSelectedJourneyId(e.target.value)}
                  className="input-field py-2.5 text-sm"
                >
                  {journeys.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title}
                    </option>
                  ))}
                  <option value="gallery">Standalone Archive</option>
                </select>
              </div>
            )}
          </div>

          <ImageUploader
            onUpload={handleUploadFiles}
            multiple
            className={uploading ? 'pointer-events-none opacity-60' : undefined}
          />

          {uploading && (
            <p className="mt-3 text-xs font-sans font-medium text-forest dark:text-mustard">
              Saving photographs to local storage...
            </p>
          )}
        </div>
      )}

      {/* States */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <div
              key={idx}
              className="aspect-[4/3] rounded-2xl bg-charcoal/10 dark:bg-cream/10 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="card-flat p-10 text-center max-w-lg mx-auto">
          <Camera className="w-10 h-10 text-terracotta mx-auto mb-4" />
          <h2 className="font-serif text-subheading font-bold text-charcoal dark:text-cream mb-2">
            Gallery Unavailable
          </h2>
          <p className="text-sm text-charcoal/70 dark:text-cream/70 mb-6">
            {error}
          </p>
          <Link to="/journeys" className="btn-secondary">
            Browse Journeys
          </Link>
        </div>
      ) : photos.length === 0 ? (
        <AnimatedSection>
          <div className="card texture-overlay p-12 sm:p-16 text-center max-w-2xl mx-auto">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-terracotta/15 flex items-center justify-center text-terracotta dark:text-terracotta-light mb-6">
              <Camera className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-subheading font-bold text-charcoal dark:text-cream mb-3">
              No Photographs Yet
            </h2>
            <p className="text-charcoal/70 dark:text-cream/70 max-w-md mx-auto mb-8 leading-relaxed">
              Your gallery gathers every photo uploaded to your travel memories. Upload photos right here or add them inside any journey.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={() => setShowUploadPanel(true)}
                className="btn-primary"
              >
                <Upload className="w-4 h-4" />
                Upload Photos
              </button>
              <Link to="/journey/new" className="btn-secondary">
                <Plus className="w-4 h-4" />
                New Journey
              </Link>
            </div>
          </div>
        </AnimatedSection>
      ) : (
        <AnimatedSection>
          <PhotoGallery
            photos={photos}
            duplicateIds={duplicateIdSet}
            onPhotoClick={(_photo, index) => setSelectedIndex(index)}
            onDeletePhoto={(photo) => setPhotoToDelete(photo)}
          />
        </AnimatedSection>
      )}

      {/* Lightbox (kept mounted for smooth enter/exit transitions) */}
      <Lightbox
        photos={photos}
        currentIndex={selectedIndex ?? 0}
        isOpen={selectedIndex !== null && photos.length > 0}
        onClose={() => setSelectedIndex(null)}
        onDeletePhoto={(photo) => setPhotoToDelete(photo)}
      />

      {/* Delete Single Photo Confirmation */}
      <ConfirmDialog
        isOpen={photoToDelete !== null}
        title="Delete Photo"
        message={
          photoToDelete?.caption
            ? `Are you sure you want to permanently delete "${photoToDelete.caption}"?`
            : 'Are you sure you want to permanently delete this photograph from your diary?'
        }
        confirmLabel="Delete Photo"
        cancelLabel="Keep Photo"
        onConfirm={handleConfirmDeletePhoto}
        onClose={() => setPhotoToDelete(null)}
      />

      {/* Remove Duplicates Confirmation */}
      <ConfirmDialog
        isOpen={confirmRemoveDuplicates}
        title="Remove Duplicate Photos"
        message={`This will permanently remove ${duplicateIds.length} duplicate ${
          duplicateIds.length === 1 ? 'copy' : 'copies'
        } while keeping the primary photo for each image.`}
        confirmLabel="Remove Duplicates"
        cancelLabel="Cancel"
        onConfirm={handleConfirmRemoveDuplicates}
        onClose={() => setConfirmRemoveDuplicates(false)}
      />
    </div>
  );
}
