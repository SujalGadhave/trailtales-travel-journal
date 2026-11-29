import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Compass,
  MapPin,
  Mountain,
  Plus,
} from 'lucide-react';
import type { Journey, Photo } from '../../types';
import { getPhoto } from '../../lib/photoDB';
import { formatDate, getUniqueLocations, truncate } from '../../lib/utils';

interface HeroSectionProps {
  journey?: Journey;
}

export default function HeroSection({ journey }: HeroSectionProps) {
  const [coverPhoto, setCoverPhoto] = useState<Photo | null>(null);
  const [isLoadingPhoto, setIsLoadingPhoto] = useState(false);

  const resolvedPhotoId =
    journey?.coverPhotoId ||
    journey?.memories.find((memory) => memory.photoIds.length > 0)?.photoIds[0];

  useEffect(() => {
    let cancelled = false;

    if (!resolvedPhotoId) {
      setCoverPhoto(null);
      setIsLoadingPhoto(false);
      return;
    }

    setIsLoadingPhoto(true);
    getPhoto(resolvedPhotoId)
      .then((photo) => {
        if (!cancelled) {
          setCoverPhoto(photo ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCoverPhoto(null);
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
  }, [resolvedPhotoId]);

  const uniqueLocations = journey ? getUniqueLocations(journey.memories) : [];
  const totalPhotos = journey
    ? journey.memories.reduce((sum, memory) => sum + memory.photoIds.length, 0)
    : 0;

  const heroBackgroundUrl = coverPhoto?.dataUrl || './demo/hero-northeast.jpg';

  return (
    <section className="relative overflow-hidden min-h-[calc(100vh-4rem)] lg:min-h-[85vh] flex items-center bg-charcoal text-cream">
      {/* Large Full-Width Travel Photograph Backdrop */}
      <img
        src={heroBackgroundUrl}
        alt={journey?.title ? `${journey.title} landscape` : 'Misty hills and tea gardens of Northeast India'}
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02] motion-safe:animate-fade-in"
      />

      {/* Editorial Atmospheric Gradient Scrim */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-charcoal/85 via-[#2B3829]/75 to-charcoal/80 dark:from-charcoal/90 dark:via-[#1F271E]/85 dark:to-charcoal/90 pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle paper/grain texture overlay */}
      <div
        className="absolute inset-0 texture-overlay opacity-75 pointer-events-none"
        aria-hidden="true"
      />

      {/* Ambient editorial color washes */}
      <div
        className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-mustard/15 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-32 right-0 w-[28rem] h-[28rem] rounded-full bg-terracotta/20 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Decorative geometric rings */}
      <div
        className="absolute top-12 right-10 sm:right-20 w-56 h-56 sm:w-72 sm:h-72 rounded-full border border-cream/10 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute top-20 right-16 sm:right-28 w-40 h-40 sm:w-56 sm:h-56 rounded-full border border-dashed border-mustard/20 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="hidden md:block absolute bottom-12 left-12 w-24 h-24 rounded-2xl rotate-12 border border-cream/10 pointer-events-none"
        aria-hidden="true"
      />

      {/* Decorative Compass Rose SVG */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute -top-10 -right-10 sm:top-6 sm:right-6 w-52 h-52 sm:w-72 sm:h-72 text-cream/10 dark:text-mustard/10 pointer-events-none motion-safe:animate-float"
        aria-hidden="true"
      >
        <circle cx="100" cy="100" r="84" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="100" cy="100" r="62" stroke="currentColor" strokeWidth="0.75" />
        <path
          d="M100 10L112 88L190 100L112 112L100 190L88 112L10 100L88 88L100 10Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.06"
        />
        <path
          d="M100 42L106 94L158 100L106 106L100 158L94 106L42 100L94 94L100 42Z"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <circle cx="100" cy="100" r="6" fill="currentColor" fillOpacity="0.35" />
      </svg>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto section-padding py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            <div
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-cream/10 border border-cream/20 backdrop-blur-sm motion-safe:animate-fade-in"
              style={{ animationFillMode: 'both' }}
            >
              <Compass className="w-4 h-4 text-mustard-light shrink-0" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-sans uppercase tracking-[0.2em] text-cream/90 font-medium">
                TrailTales &middot; Curated by SUJAL
              </span>
            </div>

            <h1 className="font-serif text-display font-bold text-cream tracking-tight motion-safe:animate-fade-up">
              The world is a{' '}
              <span className="italic font-semibold text-mustard-light">
                collection of stories.
              </span>
            </h1>

            <p
              className="max-w-xl text-base sm:text-lg text-cream/80 font-sans leading-relaxed motion-safe:animate-fade-up"
              style={{ animationDelay: '140ms', animationFillMode: 'both' }}
            >
              An editorial travel diary by <span className="font-semibold text-cream">SUJAL</span>{' '}
              — preserving misty mountain mornings, quiet river crossings, and every road that turned
              strangers into stories.
            </p>

            <div
              className="flex flex-wrap items-center gap-4 pt-2 motion-safe:animate-fade-in"
              style={{ animationDelay: '280ms', animationFillMode: 'both' }}
            >
              <Link
                to="/journeys"
                className="btn-terracotta border border-cream/20 shadow-xl shadow-charcoal/40 hover:shadow-2xl group"
              >
                <span>Explore My Journeys</span>
                <ChevronRight
                  className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <Link
                to="/profile"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-cream/25 text-cream/90 hover:text-cream hover:bg-cream/10 font-sans font-medium transition-all duration-300 active:scale-[0.98]"
              >
                <span>Meet SUJAL</span>
              </Link>
            </div>
          </div>

          {/* Asymmetric Featured Journey Preview Column */}
          <div
            className="lg:col-span-5 motion-safe:animate-scale-in"
            style={{ animationDelay: '200ms', animationFillMode: 'both' }}
          >
            {journey ? (
              <Link
                to={`/journey/${journey.id}`}
                className="group block rounded-3xl bg-cream text-charcoal dark:bg-charcoal/90 dark:text-cream border border-cream/30 dark:border-cream/15 shadow-2xl shadow-charcoal/40 overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.45)]"
              >
                {/* Preview Cover */}
                <div className="relative h-52 sm:h-60 overflow-hidden bg-gradient-to-br from-terracotta/80 via-mustard/60 to-forest">
                  {isLoadingPhoto ? (
                    <div className="w-full h-full animate-pulse bg-cream-dark/40 dark:bg-charcoal/60" />
                  ) : coverPhoto ? (
                    <img
                      src={coverPhoto.dataUrl || coverPhoto.thumbnailUrl}
                      alt={journey.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-cream relative">
                      <div
                        className="absolute inset-0 texture-overlay opacity-60"
                        aria-hidden="true"
                      />
                      <Mountain
                        className="w-12 h-12 text-cream/85 mb-2 relative z-10"
                        aria-hidden="true"
                      />
                      <span className="font-serif italic text-sm text-cream/90 relative z-10 tracking-wide">
                        {journey.destination || 'Featured Dispatch'}
                      </span>
                    </div>
                  )}

                  <div
                    className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/15 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal/70 backdrop-blur-md text-cream text-xs font-sans font-medium tracking-wide uppercase">
                      <BookOpen className="w-3.5 h-3.5 text-mustard-light" aria-hidden="true" />
                      Featured Story
                    </span>

                    {journey.destination && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cream/90 dark:bg-charcoal/85 text-charcoal dark:text-cream text-xs font-sans font-medium">
                        <MapPin className="w-3.5 h-3.5 text-terracotta" aria-hidden="true" />
                        {truncate(journey.destination, 22)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 sm:p-7 space-y-4">
                  {(journey.startDate || journey.endDate) && (
                    <div className="flex items-center gap-2 text-xs font-sans text-charcoal/65 dark:text-cream/65">
                      <Calendar className="w-3.5 h-3.5 text-terracotta" aria-hidden="true" />
                      <span>
                        {journey.startDate && journey.endDate
                          ? `${formatDate(journey.startDate)} – ${formatDate(journey.endDate)}`
                          : formatDate(journey.startDate || journey.endDate)}
                      </span>
                    </div>
                  )}

                  <div>
                    <h2 className="font-serif text-subheading font-bold text-charcoal dark:text-cream group-hover:text-forest dark:group-hover:text-mustard-light transition-colors">
                      {journey.title}
                    </h2>
                    <p className="mt-2 text-sm font-sans text-charcoal/75 dark:text-cream/75 leading-relaxed">
                      {truncate(journey.description, 130)}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-charcoal/10 dark:border-cream/10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 text-xs font-sans font-medium text-charcoal/70 dark:text-cream/70">
                      <span>
                        {journey.memories.length}{' '}
                        {journey.memories.length === 1 ? 'memory' : 'memories'}
                      </span>
                      <span>
                        {uniqueLocations.length}{' '}
                        {uniqueLocations.length === 1 ? 'place' : 'places'}
                      </span>
                      {totalPhotos > 0 && (
                        <span>
                          {totalPhotos} {totalPhotos === 1 ? 'photo' : 'photos'}
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-sm font-sans font-semibold text-terracotta dark:text-mustard-light">
                      Read
                      <ChevronRight
                        className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            ) : (
              /* Beautiful default state when no journey prop is provided */
              <div className="rounded-3xl bg-cream text-charcoal dark:bg-charcoal/90 dark:text-cream border border-cream/30 dark:border-cream/15 shadow-2xl shadow-charcoal/40 overflow-hidden">
                <div className="relative h-48 sm:h-52 bg-gradient-to-br from-terracotta/25 via-mustard/25 to-forest/35 dark:from-forest/30 dark:via-terracotta/20 dark:to-charcoal flex items-center justify-center p-6">
                  <div
                    className="absolute inset-0 texture-overlay opacity-70"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex flex-col items-center text-center gap-3">
                    <div className="w-16 h-16 rounded-2xl bg-forest text-cream flex items-center justify-center shadow-lg">
                      <Compass className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-sans uppercase tracking-[0.2em] font-semibold text-forest dark:text-mustard-light">
                      Journal Ready
                    </span>
                  </div>
                </div>

                <div className="p-6 sm:p-7 space-y-4">
                  <div>
                    <h2 className="font-serif text-subheading font-bold text-charcoal dark:text-cream">
                      Every trail begins with a single chapter.
                    </h2>
                    <p className="mt-2 text-sm font-sans text-charcoal/75 dark:text-cream/75 leading-relaxed">
                      Capture destinations, daily reflections, map pins, and photographs in your
                      personal travel magazine.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-charcoal/10 dark:border-cream/10 flex flex-wrap items-center gap-3">
                    <Link to="/journey/new" className="btn-terracotta text-sm px-5 py-2.5">
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Start a Journey</span>
                    </Link>

                    <Link
                      to="/map"
                      className="btn-ghost text-sm text-forest dark:text-mustard-light"
                    >
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                      <span>Open Map</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
