import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Camera,
  Clock,
  Compass,
  Edit,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import TravelRecap from '../components/recap/TravelRecap';
import Timeline from '../components/timeline/Timeline';
import TravelMap from '../components/map/TravelMap';
import PhotoGallery from '../components/gallery/PhotoGallery';
import Lightbox from '../components/gallery/Lightbox';
import AnimatedSection from '../components/ui/AnimatedSection';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/Toast';
import { deleteJourney, getJourney } from '../lib/storage';
import {
  deletePhotoAndReferences,
  deletePhotosByJourney,
  getPhotosByJourney,
} from '../lib/photoDB';
import { formatDate, getDaysBetween } from '../lib/utils';
import type { Journey, Photo } from '../types';

export default function JourneyPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [journey, setJourney] = useState<Journey | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [highlightedMemoryId, setHighlightedMemoryId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setPhotoError(null);

      if (!id) {
        setJourney(null);
        setLoading(false);
        return;
      }

      const found = getJourney(id);
      if (!found) {
        if (active) {
          setJourney(null);
          setLoading(false);
        }
        return;
      }

      if (active) {
        setJourney(found);
      }

      try {
        const journeyPhotos = await getPhotosByJourney(found.id);
        if (active) {
          setPhotos(journeyPhotos);
        }
      } catch {
        if (active) {
          setPhotoError('Unable to load photos from local storage.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [id]);

  const coverPhoto = useMemo(() => {
    if (!journey || photos.length === 0) return null;
    if (journey.coverPhotoId) {
      const match = photos.find((p) => p.id === journey.coverPhotoId);
      if (match) return match;
    }
    return photos[0];
  }, [journey, photos]);

  const memoryPhotos = useMemo(() => {
    if (!journey) return [];
    const memoryPhotoIds = new Set(journey.memories.flatMap((m) => m.photoIds));
    const filtered = photos.filter(
      (p) =>
        (p.memoryId && journey.memories.some((m) => m.id === p.memoryId)) ||
        memoryPhotoIds.has(p.id)
    );
    return filtered.length > 0 ? filtered : photos;
  }, [journey, photos]);

  const memoriesWithCoords = useMemo(
    () =>
      journey?.memories.filter(
        (m) => typeof m.lat === 'number' && typeof m.lng === 'number'
      ) ?? [],
    [journey]
  );

  const daysCount = journey
    ? getDaysBetween(journey.startDate, journey.endDate)
    : null;

  async function handleConfirmDelete() {
    if (!journey) return;
    try {
      await deletePhotosByJourney(journey.id);
      deleteJourney(journey.id);
      showToast('Journey deleted successfully.', 'success');
      navigate('/journeys');
    } catch {
      showToast('Failed to delete journey. Please try again.', 'error');
    }
  }

  async function handleConfirmDeletePhoto() {
    if (!photoToDelete || !journey) return;
    try {
      await deletePhotoAndReferences(photoToDelete.id);
      const refreshed = getJourney(journey.id);
      if (refreshed) {
        setJourney(refreshed);
      }
      setPhotos((prev) => {
        const next = prev.filter((p) => p.id !== photoToDelete.id);
        setLightboxIndex((current) => {
          if (current === null) return null;
          if (next.length === 0) return null;
          return Math.min(current, next.length - 1);
        });
        return next;
      });
      showToast('Photo deleted from journey.', 'success');
    } catch {
      showToast('Failed to delete photo. Please try again.', 'error');
    } finally {
      setPhotoToDelete(null);
    }
  }

  if (loading) {
    return (
      <div className="page-container py-12 space-y-8 animate-pulse">
        <div className="h-6 w-32 rounded bg-charcoal/10 dark:bg-cream/10" />
        <div className="h-80 rounded-3xl bg-charcoal/10 dark:bg-cream/10" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-charcoal/10 dark:bg-cream/10" />
          ))}
        </div>
      </div>
    );
  }

  if (!journey) {
    return (
      <div className="page-container min-h-[70vh] flex flex-col items-center justify-center text-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-terracotta/15 flex items-center justify-center text-terracotta mb-6">
          <Compass className="w-8 h-8" />
        </div>
        <p className="text-xs font-sans uppercase tracking-[0.25em] text-terracotta dark:text-terracotta-light mb-2">
          404 • Trail Not Found
        </p>
        <h1 className="font-serif text-heading font-bold text-charcoal dark:text-cream mb-4">
          Journey Not Found
        </h1>
        <p className="text-charcoal/70 dark:text-cream/70 max-w-md mb-8">
          This travel chapter may have been moved or deleted from your diary.
        </p>
        <Link to="/journeys" className="btn-primary">
          <ArrowLeft className="w-4 h-4" />
          Back to My Journeys
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-20">
      {/* Top Navigation & Actions */}
      <div className="page-container pt-8 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/journeys"
            className="btn-ghost -ml-2 text-charcoal/80 dark:text-cream/80"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Journeys
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link
              to={`/journey/${journey.id}/edit`}
              className="btn-secondary py-2 px-4 sm:py-2.5 sm:px-5 text-sm"
            >
              <Edit className="w-4 h-4" />
              Edit Journey
            </Link>
            <button
              type="button"
              onClick={() => setDeleteDialogOpen(true)}
              className="btn-danger py-2 px-4 sm:py-2.5"
            >
              <Trash2 className="w-4 h-4" />
              Delete Journey
            </button>
          </div>
        </div>
      </div>

      {/* 1. Journey Header */}
      <section className="page-container pt-4 pb-10">
        <AnimatedSection>
          <div className="card texture-overlay overflow-hidden">
            {/* Cover Image Banner */}
            <div className="relative h-64 sm:h-80 md:h-[26rem] bg-gradient-to-br from-forest via-forest-light to-terracotta">
              {coverPhoto ? (
                <img
                  src={coverPhoto.dataUrl || coverPhoto.thumbnailUrl}
                  alt={coverPhoto.caption || journey.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <div className="max-w-xl">
                    <Compass className="w-12 h-12 text-cream/70 mx-auto mb-4" />
                    <p className="font-serif italic text-2xl sm:text-3xl text-cream/90">
                      {journey.destination}
                    </p>
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/25 to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10 text-cream">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cream/20 backdrop-blur-md text-xs font-medium uppercase tracking-wider">
                    <MapPin className="w-3.5 h-3.5 text-mustard-light" />
                    {journey.destination}
                  </span>
                  {(journey.startDate || journey.endDate) && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-charcoal/45 backdrop-blur-md text-xs">
                      <Calendar className="w-3.5 h-3.5 text-mustard-light" />
                      {journey.startDate ? formatDate(journey.startDate) : ''}
                      {journey.startDate && journey.endDate ? ' — ' : ''}
                      {journey.endDate ? formatDate(journey.endDate) : ''}
                    </span>
                  )}
                  {daysCount !== null && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-charcoal/45 backdrop-blur-md text-xs">
                      <Clock className="w-3.5 h-3.5 text-mustard-light" />
                      {daysCount} {daysCount === 1 ? 'Day' : 'Days'}
                    </span>
                  )}
                </div>

                <h1 className="font-serif text-display font-bold text-cream leading-tight">
                  {journey.title}
                </h1>
              </div>
            </div>

            {/* Journey Narrative Description */}
            <div className="p-6 sm:p-10 md:p-12">
              <p className="font-serif text-lg sm:text-xl leading-relaxed text-charcoal/85 dark:text-cream/85 max-w-4xl">
                {journey.description}
              </p>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* 2. Travel Recap Stats Bar */}
      <section className="page-container py-6">
        <AnimatedSection>
          <TravelRecap journey={journey} />
        </AnimatedSection>
      </section>

      {/* 3. Timeline Section */}
      <section className="page-container py-12">
        <AnimatedSection>
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-terracotta dark:text-terracotta-light mb-2">
                Chapter by Chapter
              </p>
              <h2 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
                Journey Timeline
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <Link
                to={`/journey/${journey.id}/edit?addMemory=true`}
                className="btn-primary py-2 px-4 text-sm"
              >
                <Plus className="w-4 h-4" />
                Add Memory
              </Link>
              <Link
                to={`/journey/${journey.id}/edit`}
                className="btn-ghost text-sm text-forest dark:text-mustard"
              >
                <Edit className="w-4 h-4" />
                Manage
              </Link>
            </div>
          </div>

          <Timeline
            memories={journey.memories}
            journeyId={journey.id}
            highlightedMemoryId={highlightedMemoryId}
          />
        </AnimatedSection>
      </section>

      {/* 4. Interactive Map Section */}
      <section className="page-container py-12">
        <AnimatedSection>
          <div className="mb-8">
            <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-forest dark:text-mustard mb-2">
              Coordinates &amp; Stops
            </p>
            <h2 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
              Route Map
            </h2>
          </div>

          <TravelMap
            memories={memoriesWithCoords.length > 0 ? memoriesWithCoords : journey.memories}
            onMarkerClick={(memory) => {
              setHighlightedMemoryId(memory.id);
              window.setTimeout(() => {
                document
                  .getElementById(`memory-${memory.id}`)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 80);
            }}
          />
        </AnimatedSection>
      </section>

      {/* 5. Photo Gallery Section */}
      <section className="page-container py-12">
        <AnimatedSection>
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-terracotta dark:text-terracotta-light mb-2">
                Visual Keepsakes
              </p>
              <h2 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
                Photo Gallery
              </h2>
            </div>
            <span className="text-sm text-charcoal/60 dark:text-cream/60">
              {memoryPhotos.length}{' '}
              {memoryPhotos.length === 1 ? 'Photograph' : 'Photographs'}
            </span>
          </div>

          {photoError ? (
            <div className="card-flat p-8 text-center text-sm text-red-600 dark:text-red-400">
              {photoError}
            </div>
          ) : memoryPhotos.length > 0 ? (
            <PhotoGallery
              photos={memoryPhotos}
              onPhotoClick={(_photo, index) => setLightboxIndex(index)}
              onDeletePhoto={(photo) => setPhotoToDelete(photo)}
            />
          ) : (
            <div className="card-flat p-10 text-center">
              <Camera className="w-8 h-8 text-terracotta/70 mx-auto mb-3" />
              <p className="font-serif text-subheading text-charcoal dark:text-cream mb-2">
                No Photographs Uploaded
              </p>
              <p className="text-sm text-charcoal/70 dark:text-cream/70 mb-6">
                Attach photos to your memories while editing this journey to build a visual gallery.
              </p>
              <Link to={`/journey/${journey.id}/edit`} className="btn-secondary">
                Upload Photos
              </Link>
            </div>
          )}
        </AnimatedSection>
      </section>

      {/* Lightbox (kept mounted so close animation runs smoothly) */}
      <Lightbox
        photos={memoryPhotos}
        currentIndex={lightboxIndex ?? 0}
        isOpen={lightboxIndex !== null && memoryPhotos.length > 0}
        onClose={() => setLightboxIndex(null)}
        onDeletePhoto={(photo) => setPhotoToDelete(photo)}
      />

      {/* Confirm Delete Journey Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Delete Journey"
        message={`Are you sure you want to permanently delete "${journey.title}" and all of its memories and photographs? This action cannot be undone.`}
        confirmLabel="Delete Journey"
        cancelLabel="Keep Journey"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteDialogOpen(false)}
      />

      {/* Confirm Delete Photo Dialog */}
      <ConfirmDialog
        isOpen={photoToDelete !== null}
        title="Delete Photo"
        message={
          photoToDelete?.caption
            ? `Are you sure you want to permanently delete "${photoToDelete.caption}"?`
            : 'Are you sure you want to permanently delete this photograph from this journey?'
        }
        confirmLabel="Delete Photo"
        cancelLabel="Keep Photo"
        onConfirm={handleConfirmDeletePhoto}
        onClose={() => setPhotoToDelete(null)}
      />
    </div>
  );
}
