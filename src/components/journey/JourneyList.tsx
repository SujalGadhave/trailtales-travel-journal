import { Link, useNavigate } from 'react-router-dom';
import { Compass, Plus } from 'lucide-react';
import type { Journey } from '../../types';
import JourneyCard from './JourneyCard';
import EmptyState from '../ui/EmptyState';

interface JourneyListProps {
  journeys: Journey[];
  showHeader?: boolean;
}

export default function JourneyList({ journeys, showHeader = true }: JourneyListProps) {
  const navigate = useNavigate();

  return (
    <section className="space-y-8">
      {/* Optional Header Bar */}
      {showHeader && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-charcoal/10 dark:border-cream/10">
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-[0.2em] text-terracotta dark:text-terracotta-light mb-2">
              Travel Chronicles
            </p>
            <h2 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
              All Journeys
            </h2>
            <p className="font-sans text-sm sm:text-base text-charcoal/65 dark:text-cream/65 mt-1">
              {journeys.length === 0
                ? 'Begin your first expedition diary.'
                : `${journeys.length} ${journeys.length === 1 ? 'story' : 'stories'} captured along the way.`}
            </p>
          </div>

          <Link to="/journey/new" className="btn-primary self-start sm:self-auto shrink-0">
            <Plus className="w-5 h-5" />
            <span>Create New Journey</span>
          </Link>
        </div>
      )}

      {/* Empty State or Responsive Grid */}
      {journeys.length === 0 ? (
        <div className="py-8">
          <EmptyState
            icon={Compass}
            title="No journeys recorded yet"
            description="Every road taken holds a story worth keeping. Start a new journey to document places, daily notes, coordinates, and photographs."
            action={{
              label: 'Create New Journey',
              onClick: () => navigate('/journey/new'),
            }}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {journeys.map((journey) => (
            <JourneyCard key={journey.id} journey={journey} />
          ))}
        </div>
      )}
    </section>
  );
}
