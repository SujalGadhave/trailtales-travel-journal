import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Globe,
  MapPin,
  X,
} from 'lucide-react';
import TravelMap from '../components/map/TravelMap';
import AnimatedSection from '../components/ui/AnimatedSection';
import { useJourneys } from '../hooks/useJourneys';
import { truncate } from '../lib/utils';
import type { Memory } from '../types';

export default function MapPage() {
  const { journeys } = useJourneys();
  const navigate = useNavigate();
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);

  const geolocatedMemories = useMemo(() => {
    const items: Memory[] = [];
    for (const journey of journeys) {
      for (const memory of journey.memories) {
        if (typeof memory.lat === 'number' && typeof memory.lng === 'number') {
          items.push(memory);
        }
      }
    }
    return items;
  }, [journeys]);

  const journeyTitleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const journey of journeys) {
      map.set(journey.id, journey.title);
    }
    return map;
  }, [journeys]);

  return (
    <div className="section-padding max-w-7xl mx-auto py-8 md:py-12">
      {/* Header */}
      <AnimatedSection>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-forest dark:text-mustard mb-2">
              Atlas of Memories
            </p>
            <h1 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
              Travel Map
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-cream-dark/70 dark:bg-cream/10 text-sm font-medium text-charcoal dark:text-cream self-start sm:self-auto">
            <Globe className="w-4 h-4 text-forest dark:text-mustard" />
            {geolocatedMemories.length}{' '}
            {geolocatedMemories.length === 1 ? 'Pinned Stop' : 'Pinned Stops'}
          </div>
        </div>
      </AnimatedSection>

      {/* Map Viewport */}
      {geolocatedMemories.length === 0 ? (
        <AnimatedSection>
          <div className="card texture-overlay p-12 sm:p-16 text-center max-w-2xl mx-auto my-8">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-forest/10 dark:bg-mustard/15 flex items-center justify-center text-forest dark:text-mustard mb-6">
              <MapPin className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-subheading font-bold text-charcoal dark:text-cream mb-3">
              No Mapped Locations Yet
            </h2>
            <p className="text-charcoal/70 dark:text-cream/70 max-w-md mx-auto mb-8 leading-relaxed">
              Add coordinates to your travel memories to see all of your stops illuminated across the interactive world map.
            </p>
            <Link to="/journeys" className="btn-primary">
              View My Journeys
            </Link>
          </div>
        </AnimatedSection>
      ) : (
        <div className="relative">
          <TravelMap
            memories={geolocatedMemories}
            onMarkerClick={(memory) => setSelectedMemory(memory)}
            className="h-[62vh] sm:h-[calc(100vh-14rem)] min-h-[400px] sm:min-h-[480px]"
          />

          {/* Floating Memory Detail Card on Marker Click */}
          {selectedMemory && (
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-auto sm:right-6 sm:w-96 z-[1000] card bg-white/95 dark:bg-charcoal/95 backdrop-blur-md p-4 sm:p-5 shadow-2xl border border-charcoal/10 dark:border-cream/15 motion-safe:animate-fade-up">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {selectedMemory.dayLabel && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-forest/10 dark:bg-mustard/15 text-forest dark:text-mustard font-semibold">
                      <Calendar className="w-3 h-3" />
                      {selectedMemory.dayLabel}
                    </span>
                  )}
                  <span className="text-charcoal/60 dark:text-cream/60 truncate max-w-[180px]">
                    {journeyTitleById.get(selectedMemory.journeyId) ?? 'Journey'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedMemory(null)}
                  className="p-1 rounded-lg text-charcoal/60 dark:text-cream/60 hover:bg-charcoal/5 dark:hover:bg-cream/10"
                  aria-label="Close memory detail"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h2 className="font-serif text-lg font-bold text-charcoal dark:text-cream mb-1">
                {selectedMemory.title}
              </h2>

              <p className="inline-flex items-center gap-1.5 text-xs text-terracotta dark:text-terracotta-light mb-3">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {selectedMemory.location}
              </p>

              <p className="text-sm text-charcoal/75 dark:text-cream/75 leading-relaxed mb-4">
                {truncate(selectedMemory.description, 140)}
              </p>

              <button
                type="button"
                onClick={() => navigate(`/journey/${selectedMemory.journeyId}`)}
                className="btn-primary w-full justify-center py-2.5 text-sm"
              >
                Open Journey
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
