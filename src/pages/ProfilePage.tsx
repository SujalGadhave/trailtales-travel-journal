import AboutTraveller from '../components/profile/AboutTraveller';
import AnimatedSection from '../components/ui/AnimatedSection';

export default function ProfilePage() {
  return (
    <div className="section-padding py-10 md:py-16 min-h-[75vh]">
      <div className="max-w-6xl mx-auto">
        <AnimatedSection>
          <header className="pb-8 mb-10 border-b border-charcoal/10 dark:border-cream/10">
            <p className="text-xs font-sans font-semibold uppercase tracking-[0.25em] text-terracotta dark:text-terracotta-light mb-3">
              Author &amp; Wanderer
            </p>
            <h1 className="font-serif text-heading font-bold text-charcoal dark:text-cream">
              About the Traveller
            </h1>
            <p className="text-charcoal/70 dark:text-cream/70 mt-2 max-w-xl">
              The philosophy, stories, and cherished experiences behind every page of TrailTales.
            </p>
          </header>
        </AnimatedSection>

        <AnimatedSection>
          <AboutTraveller />
        </AnimatedSection>
      </div>
    </div>
  );
}
