import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Compass,
  Edit,
  Eye,
  MapPin,
  Plus,
  Tag,
  Trash2,
} from 'lucide-react';
import JourneyForm from '../components/journey/JourneyForm';
import MemoryForm from '../components/journey/MemoryForm';
import AnimatedSection from '../components/ui/AnimatedSection';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/Toast';
import { getJourney, saveJourney } from '../lib/storage';
import { deletePhotosByMemory } from '../lib/photoDB';
import type { Journey, Memory } from '../types';

export default function CreateJourneyPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const memoriesSectionRef = useRef<HTMLElement | null>(null);

  const [journey, setJourney] = useState<Journey | undefined>(undefined);
  const [loading, setLoading] = useState(isEditMode);
  const [notFound, setNotFound] = useState(false);

  const [showMemoryForm, setShowMemoryForm] = useState(false);
  const [editingMemory, setEditingMemory] = useState<Memory | undefined>(undefined);
  const [memoryToDelete, setMemoryToDelete] = useState<Memory | null>(null);

  const shouldAutoAddMemory = searchParams.get('addMemory') === 'true';

  useEffect(() => {
    setEditingMemory(undefined);
    setMemoryToDelete(null);

    if (!id) {
      setLoading(false);
      setJourney(undefined);
      setNotFound(false);
      setShowMemoryForm(false);
      return;
    }

    const existing = getJourney(id);
    if (!existing) {
      setNotFound(true);
      setJourney(undefined);
      setShowMemoryForm(false);
    } else {
      setJourney(existing);
      setNotFound(false);
      setShowMemoryForm(searchParams.get('addMemory') === 'true');
    }
    setLoading(false);
    // Only re-initialize when route :id changes; searchParams handled separately
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (shouldAutoAddMemory && isEditMode && journey) {
      setShowMemoryForm(true);
      const timer = window.setTimeout(() => {
        memoriesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setSearchParams({}, { replace: true });
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [shouldAutoAddMemory, isEditMode, journey, setSearchParams]);

  function handleSaveJourney(savedData: Journey) {
    try {
      const merged: Journey =
        isEditMode && journey
          ? {
              ...savedData,
              memories: savedData.memories?.length
                ? savedData.memories
                : journey.memories,
              updatedAt: new Date().toISOString(),
            }
          : savedData;

      saveJourney(merged);
      if (isEditMode) {
        setJourney(merged);
        showToast('Journey updated successfully.', 'success');
        navigate(`/journey/${merged.id}`);
      } else {
        showToast('New journey created! Add your memories below.', 'success');
        navigate(`/journey/${merged.id}/edit?addMemory=true`);
      }
    } catch {
      showToast('Unable to save journey. Please try again.', 'error');
    }
  }

  function handleCancel() {
    if (isEditMode && id) {
      navigate(`/journey/${id}`);
    } else {
      navigate(-1);
    }
  }

  function handleSaveMemory(savedMemory: Memory) {
    if (!journey) return;

    try {
      const exists = journey.memories.some((m) => m.id === savedMemory.id);
      const updatedMemories = exists
        ? journey.memories.map((m) => (m.id === savedMemory.id ? savedMemory : m))
        : [...journey.memories, savedMemory];

      const updatedJourney: Journey = {
        ...journey,
        memories: updatedMemories,
        updatedAt: new Date().toISOString(),
      };

      saveJourney(updatedJourney);
      setJourney(updatedJourney);
      setShowMemoryForm(false);
      setEditingMemory(undefined);
      showToast(
        exists ? 'Memory updated.' : 'Memory added to journey.',
        'success'
      );
    } catch {
      showToast('Failed to save memory. Please try again.', 'error');
    }
  }

  async function handleConfirmDeleteMemory() {
    if (!journey || !memoryToDelete) return;

    try {
      await deletePhotosByMemory(memoryToDelete.id);
      const updatedJourney: Journey = {
        ...journey,
        memories: journey.memories.filter((m) => m.id !== memoryToDelete.id),
        updatedAt: new Date().toISOString(),
      };
      saveJourney(updatedJourney);
      setJourney(updatedJourney);
      showToast('Memory deleted.', 'success');
    } catch {
      showToast('Failed to delete memory.', 'error');
    } finally {
      setMemoryToDelete(null);
    }
  }

  if (loading) {
    return (
      <div className="page-container py-12 max-w-4xl mx-auto animate-pulse space-y-6">
        <div className="h-8 w-48 rounded bg-charcoal/10 dark:bg-cream/10" />
        <div className="h-96 rounded-3xl bg-charcoal/10 dark:bg-cream/10" />
      </div>
    );
  }

  if (isEditMode && notFound) {
    return (
      <div className="page-container min-h-[70vh] flex flex-col items-center justify-center text-center py-20">
        <Compass className="w-12 h-12 text-terracotta mb-4" />
        <h1 className="font-serif text-heading font-bold text-charcoal dark:text-cream mb-3">
          Journey Not Found
        </h1>
        <p className="text-charcoal/70 dark:text-cream/70 mb-8 max-w-md">
          We couldn&apos;t find the journey you tried to edit.
        </p>
        <Link to="/journeys" className="btn-primary">
          <ArrowLeft className="w-4 h-4" />
          Return to My Journeys
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container py-10 md:py-16 max-w-4xl mx-auto">
      {/* Header */}
      <AnimatedSection>
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={handleCancel}
              className="btn-ghost -ml-2 mb-4 text-charcoal/75 dark:text-cream/75"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-terracotta dark:text-terracotta-light mb-2">
              {isEditMode ? 'Update Chapter' : 'New Chapter'}
            </p>
            <h1 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
              {isEditMode ? 'Edit Journey' : 'Create a New Journey'}
            </h1>
            <p className="text-charcoal/70 dark:text-cream/70 mt-2">
              {isEditMode
                ? 'Refine your journey details and curate individual travel memories below.'
                : 'Give your adventure a title, destination, and story. You can add day-by-day memories right after.'}
            </p>
          </div>

          {isEditMode && journey && (
            <Link
              to={`/journey/${journey.id}`}
              className="btn-secondary self-start sm:self-auto shrink-0 text-sm py-2.5 px-5"
            >
              <Eye className="w-4 h-4" />
              View Journey
            </Link>
          )}
        </div>
      </AnimatedSection>

      {/* Journey Form */}
      <AnimatedSection>
        <div className="card p-6 sm:p-8 md:p-10 mb-12">
          <JourneyForm
            key={id ?? 'new'}
            journey={journey}
            onSave={handleSaveJourney}
            onCancel={handleCancel}
          />
        </div>
      </AnimatedSection>

      {/* Memory Management Section (Edit Mode Only) */}
      {isEditMode && journey && (
        <AnimatedSection>
          <section ref={memoriesSectionRef} className="space-y-6 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-charcoal/10 dark:border-cream/10">
              <div>
                <p className="text-xs font-sans font-semibold uppercase tracking-[0.2em] text-forest dark:text-mustard mb-1">
                  Journey Chapters
                </p>
                <h2 className="font-serif text-subheading font-bold text-charcoal dark:text-cream">
                  Memories ({journey.memories.length})
                </h2>
              </div>

              {!showMemoryForm && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingMemory(undefined);
                    setShowMemoryForm(true);
                  }}
                  className="btn-terracotta self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  Add Memory
                </button>
              )}
            </div>

            {/* Inline MemoryForm */}
            {showMemoryForm && (
              <div className="card p-6 sm:p-8 border-2 border-forest/20 dark:border-mustard/25">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-serif text-subheading font-bold text-charcoal dark:text-cream">
                    {editingMemory ? 'Edit Memory' : 'Add a New Memory'}
                  </h3>
                </div>
                <MemoryForm
                  key={editingMemory?.id ?? 'new-memory'}
                  journeyId={journey.id}
                  memory={editingMemory}
                  onSave={handleSaveMemory}
                  onCancel={() => {
                    setShowMemoryForm(false);
                    setEditingMemory(undefined);
                  }}
                />
              </div>
            )}

            {/* Existing Memories List */}
            {journey.memories.length === 0 ? (
              <div className="card-flat p-10 text-center">
                <p className="font-serif text-lg font-semibold text-charcoal dark:text-cream mb-2">
                  No memories yet
                </p>
                <p className="text-sm text-charcoal/70 dark:text-cream/70 mb-6">
                  Capture individual moments, locations, and photos for this journey.
                </p>
                {!showMemoryForm && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMemory(undefined);
                      setShowMemoryForm(true);
                    }}
                    className="btn-primary"
                  >
                    <Plus className="w-4 h-4" />
                    Add Memory
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {journey.memories.map((memory) => (
                  <div
                    key={memory.id}
                    className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs font-sans">
                        {memory.dayLabel && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-forest/10 dark:bg-mustard/15 text-forest dark:text-mustard font-semibold">
                            <Calendar className="w-3 h-3" />
                            {memory.dayLabel}
                          </span>
                        )}
                        {memory.location && (
                          <span className="inline-flex items-center gap-1 text-charcoal/70 dark:text-cream/70">
                            <MapPin className="w-3.5 h-3.5 text-terracotta dark:text-terracotta-light" />
                            {memory.location}
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif text-lg font-bold text-charcoal dark:text-cream truncate">
                        {memory.title}
                      </h3>

                      {memory.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Tag className="w-3 h-3 text-charcoal/40 dark:text-cream/40" />
                          {memory.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md text-xs bg-cream-dark/60 dark:bg-cream/10 text-charcoal/75 dark:text-cream/75"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMemory(memory);
                          setShowMemoryForm(true);
                        }}
                        className="btn-secondary py-2 px-3.5 text-sm"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setMemoryToDelete(memory)}
                        className="btn-danger py-2 px-3.5"
                        aria-label={`Delete ${memory.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </AnimatedSection>
      )}

      {/* Confirm Delete Memory Dialog */}
      <ConfirmDialog
        isOpen={memoryToDelete !== null}
        title="Delete Memory"
        message={
          memoryToDelete
            ? `Are you sure you want to delete "${memoryToDelete.title}" and its attached photos?`
            : ''
        }
        confirmLabel="Delete Memory"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDeleteMemory}
        onClose={() => setMemoryToDelete(null)}
      />
    </div>
  );
}
