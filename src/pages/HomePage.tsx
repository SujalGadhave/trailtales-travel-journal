import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  MapPin,
  Plus,
  Sparkles,
} from 'lucide-react';
import HeroSection from '../components/hero/HeroSection';
import TravelRecap from '../components/recap/TravelRecap';
import AnimatedSection from '../components/ui/AnimatedSection';
import { useJourneys } from '../hooks/useJourneys';
import { getPhoto, getPhotosByJourney } from '../lib/photoDB';
import { formatDate, getDaysBetween, getUniqueLocations, truncate } from '../lib/utils';
import type { Photo } from '../types';

export default function HomePage() {
  const { journeys } = useJourneys();
  const featuredJourney = journeys.length > 0 ? journeys[0] : undefined;

  const [coverPhoto, setCoverPhoto] = useState<Photo | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadFeaturedPhoto() {
      if (!featuredJourney) {
        setCoverPhoto(null);
        return;
      }

      setPhotoLoading(true);
      try {
        if (featuredJourney.coverPhotoId) {
          const explicitCover = await getPhoto(featuredJourney.coverPhotoId);
          if (active && explicitCover) {
            setCoverPhoto(explicitCover);
            setPhotoLoading(false);
            return;
          }
        }

        const journeyPhotos = await getPhotosByJourney(featuredJourney.id);
        if (active) {
          setCoverPhoto(journeyPhotos[0] ?? null);
        }
      } catch {
        if (active) setCoverPhoto(null);
      } finally {
        if (active) setPhotoLoading(false);
      }
    }

    loadFeaturedPhoto();
    return () => {
      active = false;
    };
  }, [featuredJourney]);

  const featuredLocations = featuredJourney
    ? getUniqueLocations(featuredJourney.memories)
    : [];
  const featuredDays = featuredJourney
    ? getDaysBetween(featuredJourney.startDate, featuredJourney.endDate)
    : null;

  return (
    <div className="overflow-hidden">
      {/* 1. Editorial Hero Section */}
      <HeroSection journey={featuredJourney} />

      {/* Section Divider */}
      <div className="max-w-7xl mx-auto section-padding">
        <div className="flex items-center gap-4 py-4">
          <div className="h-px flex-1 bg-charcoal/10 dark:bg-cream/10" />
          <Compass className="w-5 h-5 text-forest/60 dark:text-mustard/60" />
          <div className="h-px flex-1 bg-charcoal/10 dark:bg-cream/10" />
        </div>
      </div>

      {/* 2. Featured Journey Preview Section */}
      <section className="page-container py-12 md:py-20">
        {featuredJourney ? (
          <AnimatedSection>
            <div className="mb-8 md:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-terracotta dark:text-terracotta-light mb-2">
                  Featured Chronicle
                </p>
                <h2 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
                  Latest From the Trail
                </h2>
              </div>
              <Link
                to="/journeys"
                className="btn-ghost text-forest dark:text-mustard self-start sm:self-auto"
              >
                Explore all {journeys.length}{' '}
                {journeys.length === 1 ? 'journey' : 'journeys'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <article className="card texture-overlay p-5 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Large Asymmetric Editorial Visual */}
                <div className="lg:col-span-7">
                  <Link
                    to={`/journey/${featuredJourney.id}`}
                    className="group block relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/10] bg-gradient-to-br from-forest via-forest-light to-terracotta"
                  >
                    {photoLoading ? (
                      <div className="w-full h-full animate-pulse bg-charcoal/10 dark:bg-cream/10" />
                    ) : coverPhoto ? (
                      <img
                        src={coverPhoto.dataUrl || coverPhoto.thumbnailUrl}
                        alt={coverPhoto.caption || featuredJourney.title}
                        className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col justify-between p-6 sm:p-10 text-cream relative">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream/15 backdrop-blur-sm text-xs font-medium tracking-wider uppercase">
                            <MapPin className="w-3.5 h-3.5" />
                            {featuredJourney.destination}
                          </span>
                          <span className="text-xs font-sans uppercase tracking-widest text-cream/80">
                            {featuredJourney.memories.length} Chapters
                          </span>
                        </div>
                        <div className="my-auto py-6">
                          <p className="font-serif italic text-2xl sm:text-4xl leading-snug text-cream/95">
                            &ldquo;{featuredJourney.title}&rdquo;
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {featuredLocations.slice(0, 3).map((loc) => (
                            <span
                              key={loc}
                              className="px-3 py-1 rounded-full bg-charcoal/25 text-xs text-cream/90"
                            >
                              {loc}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/50 via-transparent to-transparent opacity-60 pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-cream text-xs font-medium">
                      <span className="px-3 py-1.5 rounded-full bg-charcoal/60 backdrop-blur-md inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-mustard" />
                        {featuredJourney.destination}
                      </span>
                      {featuredJourney.memories.length > 0 && (
                        <span className="px-3 py-1.5 rounded-full bg-charcoal/60 backdrop-blur-md">
                          {featuredJourney.memories.length}{' '}
                          {featuredJourney.memories.length === 1 ? 'Memory' : 'Memories'}
                        </span>
                      )}
                    </div>
                  </Link>
                </div>

                {/* Editorial Details Column */}
                <div className="lg:col-span-5 flex flex-col justify-center">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-sans uppercase tracking-widest text-charcoal/60 dark:text-cream/60 mb-4">
                    <span className="inline-flex items-center gap-1.5 text-forest dark:text-mustard font-semibold">
                      <BookOpen className="w-3.5 h-3.5" />
                      Featured Dispatch
                    </span>
                    {(featuredJourney.startDate || featuredDays !== null) && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {featuredJourney.startDate
                            ? formatDate(featuredJourney.startDate)
                            : `${featuredDays} Days`}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="font-serif text-heading font-bold text-charcoal dark:text-cream mb-4 leading-tight">
                    {featuredJourney.title}
                  </h3>

                  <p className="text-charcoal/75 dark:text-cream/75 leading-relaxed mb-6">
                    {truncate(featuredJourney.description, 220)}
                  </p>

                  {featuredLocations.length > 0 && (
                    <div className="mb-8">
                      <p className="text-xs font-sans uppercase tracking-wider text-charcoal/50 dark:text-cream/50 mb-2">
                        Highlights Along the Route
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {featuredLocations.slice(0, 4).map((loc) => (
                          <span
                            key={loc}
                            className="px-3 py-1 rounded-full text-xs font-medium bg-cream-dark/70 dark:bg-cream/10 text-charcoal/80 dark:text-cream/85"
                          >
                            {loc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4">
                    <Link
                      to={`/journey/${featuredJourney.id}`}
                      className="btn-primary"
                    >
                      View Journey
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/journey/${featuredJourney.id}/edit`}
                      className="btn-secondary"
                    >
                      Add Memories
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          </AnimatedSection>
        ) : (
          <AnimatedSection>
            <div className="card texture-overlay p-10 sm:p-16 text-center max-w-3xl mx-auto">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-forest/10 dark:bg-mustard/15 flex items-center justify-center text-forest dark:text-mustard mb-6">
                <BookOpen className="w-8 h-8" />
              </div>
              <h2 className="font-serif text-heading font-bold text-charcoal dark:text-cream mb-4">
                Your Travel Journal Awaits
              </h2>
              <p className="text-charcoal/70 dark:text-cream/70 max-w-lg mx-auto mb-8 leading-relaxed">
                Every winding road, sunrise viewpoint, and unforgettable meal belongs here. Create your first journey to begin weaving your story.
              </p>
              <Link to="/journey/new" className="btn-primary">
                <Plus className="w-4 h-4" />
                Create First Journey
              </Link>
            </div>
          </AnimatedSection>
        )}
      </section>

      {/* 3. Travel Recap Summary Section */}
      {featuredJourney && (
        <>
          <div className="max-w-7xl mx-auto section-padding">
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-charcoal/10 dark:bg-cream/10" />
              <span className="text-xs font-sans uppercase tracking-[0.25em] text-charcoal/40 dark:text-cream/40">
                By the Numbers
              </span>
              <div className="h-px flex-1 bg-charcoal/10 dark:bg-cream/10" />
            </div>
          </div>

          <section className="page-container py-12 md:py-20">
            <AnimatedSection>
              <div className="mb-8 md:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-forest dark:text-mustard mb-2">
                    Journey Snapshot
                  </p>
                  <h2 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
                    Travel Recap
                  </h2>
                </div>
                <p className="text-sm text-charcoal/65 dark:text-cream/65 max-w-md">
                  A distilled look at the milestones, stops, and moments captured in {featuredJourney.title}.
                </p>
              </div>
              <TravelRecap journey={featuredJourney} />
            </AnimatedSection>
          </section>
        </>
      )}

      {/* Section Divider */}
      <div className="max-w-7xl mx-auto section-padding">
        <div className="h-px bg-charcoal/10 dark:bg-cream/10" />
      </div>

      {/* 4. "Start Your Story" Editorial CTA Section */}
      <section className="page-container py-16 md:py-24">
        <AnimatedSection>
          <div className="relative rounded-3xl overflow-hidden bg-forest dark:bg-charcoal border border-forest/20 dark:border-cream/15 px-6 py-12 sm:px-12 sm:py-16 md:px-16 md:py-20 text-cream">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-mustard/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-terracotta/25 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto text-center">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cream/15 text-mustard-light text-xs font-sans font-semibold uppercase tracking-[0.2em] mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                Start Your Story
              </span>

              <h2 className="font-serif text-heading font-bold text-cream mb-5">
                Where Will the Next Road Lead?
              </h2>

              <p className="text-cream/80 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto mb-10">
                Preserve the quiet mornings, spontaneous detours, and sunlit landscapes before they fade. Craft a new travel chapter in your personal archive.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/journey/new"
                  className="btn-terracotta w-full sm:w-auto justify-center"
                >
                  <Plus className="w-4 h-4" />
                  Start a New Journey
                </Link>
                <Link
                  to="/map"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border-2 border-cream/40 text-cream font-sans font-medium hover:bg-cream hover:text-charcoal active:scale-[0.98] motion-safe:transition-all duration-300 w-full sm:w-auto"
                >
                  <Compass className="w-4 h-4" />
                  Explore Travel Map
                </Link>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </section>
    </div>
  );
}
