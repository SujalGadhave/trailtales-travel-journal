import { type ChangeEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  Compass,
  Edit,
  Heart,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { TravellerProfile } from '../../types';
import { getProfile, saveProfile } from '../../lib/storage';
import { deletePhoto, fileToPhoto, getPhoto } from '../../lib/photoDB';

function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'TT';
  const words = cleaned.split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export default function AboutTraveller() {
  const [profile, setProfile] = useState<TravellerProfile>(() => getProfile());
  const [draft, setDraft] = useState<TravellerProfile>(() => getProfile());
  const [isEditing, setIsEditing] = useState(false);
  const [newExperience, setNewExperience] = useState('');

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isLoadingPhoto, setIsLoadingPhoto] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [pendingUploadId, setPendingUploadId] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activePhotoId = isEditing ? draft.profilePhotoId : profile.profilePhotoId;

  useEffect(() => {
    let cancelled = false;

    if (!activePhotoId) {
      setPhotoUrl(null);
      setIsLoadingPhoto(false);
      return;
    }

    setIsLoadingPhoto(true);
    getPhoto(activePhotoId)
      .then((photo) => {
        if (!cancelled) {
          setPhotoUrl(photo ? photo.dataUrl || photo.thumbnailUrl : null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPhotoUrl(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingPhoto(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activePhotoId]);

  useEffect(() => {
    if (!savedNotice) return;
    const timer = window.setTimeout(() => setSavedNotice(false), 3000);
    return () => window.clearTimeout(timer);
  }, [savedNotice]);

  const handleStartEdit = () => {
    setDraft({
      ...profile,
      favouriteExperiences: [...profile.favouriteExperiences],
    });
    setNewExperience('');
    setPendingUploadId(null);
    setError(null);
    setSavedNotice(false);
    setIsEditing(true);
  };

  const handleCancel = async () => {
    if (pendingUploadId && pendingUploadId !== profile.profilePhotoId) {
      try {
        await deletePhoto(pendingUploadId);
      } catch {
        // Ignore cleanup failure for unsaved upload
      }
    }
    setDraft({
      ...profile,
      favouriteExperiences: [...profile.favouriteExperiences],
    });
    setNewExperience('');
    setPendingUploadId(null);
    setError(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    const trimmedName = draft.name.trim();
    if (!trimmedName) {
      setError('Please enter your traveller name before saving.');
      return;
    }

    const experiences = draft.favouriteExperiences
      .map((item) => item.trim())
      .filter(Boolean);

    if (newExperience.trim()) {
      experiences.push(newExperience.trim());
    }

    const updatedProfile: TravellerProfile = {
      name: trimmedName,
      introduction: draft.introduction.trim(),
      philosophy: draft.philosophy.trim(),
      favouriteExperiences: experiences,
      profilePhotoId: draft.profilePhotoId,
    };

    const previousPhotoId = profile.profilePhotoId;
    if (previousPhotoId && previousPhotoId !== updatedProfile.profilePhotoId) {
      try {
        await deletePhoto(previousPhotoId);
      } catch {
        // Non-blocking cleanup
      }
    }

    saveProfile(updatedProfile);
    setProfile(updatedProfile);
    setDraft(updatedProfile);
    setNewExperience('');
    setPendingUploadId(null);
    setError(null);
    setIsEditing(false);
    setSavedNotice(true);
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file for your portrait.');
      return;
    }

    setError(null);
    setIsUploadingPhoto(true);

    try {
      const uploaded = await fileToPhoto(file, 'profile');
      if (pendingUploadId && pendingUploadId !== profile.profilePhotoId) {
        try {
          await deletePhoto(pendingUploadId);
        } catch {
          // Ignore cleanup failure
        }
      }
      setPendingUploadId(uploaded.id);
      setDraft((prev) => ({ ...prev, profilePhotoId: uploaded.id }));
    } catch {
      setError('Could not process that image. Please try another photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (pendingUploadId && pendingUploadId !== profile.profilePhotoId) {
      try {
        await deletePhoto(pendingUploadId);
      } catch {
        // Ignore cleanup failure
      }
      setPendingUploadId(null);
    }
    setDraft((prev) => ({ ...prev, profilePhotoId: undefined }));
  };

  const handleExperienceChange = (index: number, value: string) => {
    setDraft((prev) => {
      const next = [...prev.favouriteExperiences];
      next[index] = value;
      return { ...prev, favouriteExperiences: next };
    });
  };

  const handleRemoveExperience = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      favouriteExperiences: prev.favouriteExperiences.filter((_, i) => i !== index),
    }));
  };

  const handleAddExperience = () => {
    const trimmed = newExperience.trim();
    if (!trimmed) return;
    setDraft((prev) => ({
      ...prev,
      favouriteExperiences: [...prev.favouriteExperiences, trimmed],
    }));
    setNewExperience('');
  };

  const handleAddExperienceKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddExperience();
    }
  };

  const displayName = isEditing ? draft.name : profile.name;
  const initials = getInitials(displayName);

  return (
    <section
      aria-label="About the traveller"
      className="relative overflow-hidden rounded-4xl bg-cream/70 dark:bg-charcoal/70 border border-charcoal/10 dark:border-cream/10 p-6 sm:p-10 lg:p-14"
    >
      {/* Subtle editorial background decorations */}
      <div
        className="absolute inset-0 texture-overlay opacity-70 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-terracotta/10 dark:bg-terracotta/15 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-forest/10 dark:bg-forest/20 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="hidden md:block absolute top-10 right-12 w-32 h-32 rounded-full border border-dashed border-forest/15 dark:border-cream/10 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-8 sm:space-y-10">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest/10 dark:bg-cream/10 text-forest dark:text-mustard-light text-xs font-sans uppercase tracking-[0.18em] font-semibold">
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>The Traveller</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {savedNotice && !isEditing && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest/15 dark:bg-forest/30 text-forest dark:text-cream text-xs sm:text-sm font-sans font-medium"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                Profile updated
              </span>
            )}

            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn-ghost text-sm border border-charcoal/15 dark:border-cream/20"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="btn-primary text-sm px-5 py-2.5"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Save Changes</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleStartEdit}
                className="btn-secondary text-sm px-5 py-2.5"
              >
                <Edit className="w-4 h-4" aria-hidden="true" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>

        {/* Inline Error Alert */}
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-700 dark:text-red-300 text-sm font-sans"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Dismiss error"
              className="p-1 rounded-lg hover:bg-red-500/10"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Portrait + Name + Introduction */}
          <div className="lg:col-span-5 space-y-6">
            {/* Decorative Portrait Circle */}
            <div className="flex flex-col items-start gap-4">
              <div className="relative">
                <div
                  className="absolute -inset-2.5 rounded-full border-2 border-dashed border-terracotta/40 dark:border-mustard/40 pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-mustard text-charcoal flex items-center justify-center shadow-md z-10"
                  aria-hidden="true"
                >
                  <Compass className="w-4 h-4" />
                </div>

                <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border-4 border-white dark:border-charcoal shadow-xl bg-gradient-to-br from-forest via-forest-light to-terracotta flex items-center justify-center">
                  {isLoadingPhoto || isUploadingPhoto ? (
                    <div className="w-full h-full animate-pulse bg-cream/30" />
                  ) : photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={`${displayName || 'Traveller'} portrait`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-cream select-none">
                      <span className="font-serif text-4xl sm:text-5xl font-bold tracking-wider">
                        {initials}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-charcoal border border-charcoal/15 dark:border-cream/20 text-xs font-sans font-medium text-charcoal dark:text-cream hover:border-forest dark:hover:border-mustard transition-colors disabled:opacity-50"
                  >
                    {photoUrl ? (
                      <Camera className="w-3.5 h-3.5 text-terracotta" aria-hidden="true" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-forest dark:text-mustard" aria-hidden="true" />
                    )}
                    <span>
                      {isUploadingPhoto
                        ? 'Uploading...'
                        : photoUrl
                          ? 'Change Photo'
                          : 'Upload Photo'}
                    </span>
                  </button>

                  {draft.profilePhotoId && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-sans font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Traveller Name */}
            <div>
              {isEditing ? (
                <div>
                  <label htmlFor="traveller-name" className="label-text">
                    Traveller Name
                  </label>
                  <input
                    id="traveller-name"
                    type="text"
                    value={draft.name}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Your name"
                    className="input-field font-serif text-2xl font-bold"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <h1 className="font-serif text-heading sm:text-display font-bold text-charcoal dark:text-cream leading-none tracking-tight">
                    {profile.name}
                  </h1>
                  <p className="text-xs sm:text-sm font-sans uppercase tracking-[0.18em] text-terracotta dark:text-mustard-light font-semibold">
                    Storyteller &amp; Wayfarer
                  </p>
                </div>
              )}
            </div>

            {/* Introduction */}
            <div>
              {isEditing ? (
                <div>
                  <label htmlFor="traveller-intro" className="label-text">
                    Introduction
                  </label>
                  <textarea
                    id="traveller-intro"
                    value={draft.introduction}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, introduction: e.target.value }))
                    }
                    placeholder="Share a short introduction about who you are as a traveller..."
                    rows={4}
                    className="textarea-field"
                  />
                </div>
              ) : profile.introduction ? (
                <p className="font-sans text-base sm:text-lg text-charcoal/80 dark:text-cream/80 leading-relaxed">
                  {profile.introduction}
                </p>
              ) : (
                <p className="font-sans text-sm italic text-charcoal/55 dark:text-cream/55">
                  No introduction written yet. Click Edit Profile to tell your story.
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Asymmetric Offset Philosophy Card + Favourite Experiences */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 lg:mt-6">
            {/* Travel Philosophy Accent Card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest to-[#3D523B] dark:from-forest/35 dark:to-charcoal border border-forest/20 dark:border-cream/15 text-cream p-6 sm:p-8 shadow-xl">
              <div
                className="absolute -bottom-10 -right-10 w-36 h-36 rounded-full bg-mustard/15 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative z-10 space-y-3">
                <div className="flex items-center gap-2 text-xs font-sans uppercase tracking-[0.18em] font-semibold text-mustard-light">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Travel Philosophy</span>
                </div>

                {isEditing ? (
                  <div>
                    <label htmlFor="traveller-philosophy" className="sr-only">
                      Travel Philosophy
                    </label>
                    <textarea
                      id="traveller-philosophy"
                      value={draft.philosophy}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, philosophy: e.target.value }))
                      }
                      placeholder="What guides your travels?"
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl bg-charcoal/40 border border-cream/25 text-cream placeholder:text-cream/45 font-serif italic text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-mustard/50 resize-none"
                    />
                  </div>
                ) : profile.philosophy ? (
                  <blockquote className="font-serif italic text-lg sm:text-xl text-cream/95 leading-relaxed">
                    &ldquo;{profile.philosophy}&rdquo;
                  </blockquote>
                ) : (
                  <p className="text-sm font-sans italic text-cream/70">
                    Add your travel philosophy to capture what inspires your journeys.
                  </p>
                )}
              </div>
            </div>

            {/* Favourite Experiences List */}
            <div className="card p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-terracotta/15 text-terracotta dark:text-terracotta-light flex items-center justify-center">
                    <Heart className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h2 className="font-serif text-subheading font-bold text-charcoal dark:text-cream">
                    Favourite Experiences
                  </h2>
                </div>
                <span className="text-xs font-sans font-medium text-charcoal/55 dark:text-cream/55">
                  {(isEditing
                    ? draft.favouriteExperiences
                    : profile.favouriteExperiences
                  ).length}{' '}
                  moments
                </span>
              </div>

              {isEditing ? (
                <div className="space-y-3">
                  {draft.favouriteExperiences.map((experience, index) => (
                    <div key={index} className="flex items-center gap-2.5">
                      <span className="text-xs font-serif font-bold text-terracotta dark:text-mustard-light w-6 shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <input
                        type="text"
                        value={experience}
                        onChange={(e) => handleExperienceChange(index, e.target.value)}
                        placeholder="Describe a memorable experience"
                        aria-label={`Favourite experience ${index + 1}`}
                        className="input-field py-2.5 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExperience(index)}
                        aria-label={`Remove experience ${index + 1}`}
                        className="p-2.5 rounded-xl text-charcoal/50 dark:text-cream/50 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}

                  <div className="flex items-center gap-2.5 pt-2 border-t border-charcoal/10 dark:border-cream/10">
                    <input
                      type="text"
                      value={newExperience}
                      onChange={(e) => setNewExperience(e.target.value)}
                      onKeyDown={handleAddExperienceKeyDown}
                      placeholder="Add another favourite experience..."
                      aria-label="New favourite experience"
                      className="input-field py-2.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={handleAddExperience}
                      disabled={!newExperience.trim()}
                      className="btn-terracotta px-4 py-2.5 text-sm shrink-0 disabled:opacity-40 disabled:pointer-events-none"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              ) : profile.favouriteExperiences.length > 0 ? (
                <ul className="space-y-3">
                  {profile.favouriteExperiences.map((experience, index) => (
                    <li
                      key={`${index}-${experience}`}
                      className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-cream/60 dark:bg-cream/5 border border-charcoal/5 dark:border-cream/10 transition-all duration-200 hover:bg-cream-dark/50 dark:hover:bg-cream/10"
                    >
                      <span className="mt-0.5 w-7 h-7 rounded-xl bg-mustard/25 dark:bg-mustard/20 text-charcoal dark:text-mustard-light font-serif text-xs font-bold flex items-center justify-center shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="font-sans text-sm sm:text-base text-charcoal/85 dark:text-cream/85 leading-relaxed flex-1">
                        {experience}
                      </span>
                      <Star
                        className="w-4 h-4 text-mustard shrink-0 mt-1 opacity-75"
                        aria-hidden="true"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-2xl border border-dashed border-charcoal/15 dark:border-cream/15 p-6 text-center text-sm font-sans text-charcoal/60 dark:text-cream/60">
                  No favourite experiences listed yet. Edit your profile to add moments you
                  treasure.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
