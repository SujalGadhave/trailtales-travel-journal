import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import JourneyList from '../components/journey/JourneyList';
import AnimatedSection from '../components/ui/AnimatedSection';
import { useJourneys } from '../hooks/useJourneys';

export default function JourneysListPage() {
  const { journeys } = useJourneys();

  return (
    <div className="page-container py-10 md:py-16 min-h-[75vh]">
      {/* Page Header */}
      <AnimatedSection>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-10 border-b border-charcoal/10 dark:border-cream/10">
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-terracotta dark:text-terracotta-light mb-3">
              Travel Archive
            </p>
            <h1 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
              My Journeys
            </h1>
            <p className="text-charcoal/70 dark:text-cream/70 mt-2 max-w-xl">
              Every expedition, weekend escape, and overland adventure curated in one place.
            </p>
          </div>

          <Link
            to="/journey/new"
            className="btn-primary self-start md:self-auto shrink-0"
          >
            <Plus className="w-5 h-5" />
            Create New Journey
          </Link>
        </div>
      </AnimatedSection>

      {/* Journey List */}
      <AnimatedSection>
        <JourneyList journeys={journeys} showHeader={false} />
      </AnimatedSection>
    </div>
  );
}
