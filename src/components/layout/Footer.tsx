import { Link } from 'react-router-dom';
import { Compass, Heart, MapPin, Camera, BookOpen, User } from 'lucide-react';

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Journeys', to: '/journeys' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'World Map', to: '/map' },
  { label: 'About SUJAL', to: '/profile' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-forest text-cream dark:bg-charcoal dark:text-cream border-t border-forest-light/20 dark:border-cream/10 texture-overlay overflow-hidden">
      {/* Subtle tonal depth layer in dark mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent to-black/10 dark:from-forest/10 dark:to-black/30"
      />

      <div className="relative max-w-7xl mx-auto section-padding py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-start">
          {/* Brand & Tagline */}
          <div className="md:col-span-5 space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard/60 rounded-xl"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-cream/15 dark:bg-terracotta/25 text-mustard border border-cream/15 motion-safe:transition-transform motion-safe:duration-300 group-hover:rotate-12">
                <Compass className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cream">
                Trail<span className="text-mustard">Tales</span>
              </span>
            </Link>

            <p className="font-serif italic text-lg text-cream/90 dark:text-cream/85 max-w-sm leading-relaxed">
              &ldquo;Every journey deserves a story.&rdquo;
            </p>

            <p className="font-sans text-sm text-cream/70 dark:text-cream/60 max-w-sm leading-relaxed">
              A personal travel chronicle preserving quiet sunrises, unfamiliar roads, and unforgettable encounters.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-mustard">
              Explore Journal
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center font-sans text-sm text-cream/80 hover:text-mustard dark:text-cream/75 dark:hover:text-mustard motion-safe:transition-colors motion-safe:duration-200 focus:outline-none focus-visible:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Journal Shortcuts */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-mustard">
              Field Notes
            </h3>
            <div className="flex flex-col gap-2.5 font-sans text-sm text-cream/80 dark:text-cream/70">
              <Link
                to="/journey/new"
                className="inline-flex items-center gap-2 hover:text-mustard motion-safe:transition-colors"
              >
                <BookOpen className="w-4 h-4 text-terracotta-light" aria-hidden="true" />
                <span>Start a New Journey</span>
              </Link>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 hover:text-mustard motion-safe:transition-colors"
              >
                <Camera className="w-4 h-4 text-terracotta-light" aria-hidden="true" />
                <span>Photo Archive</span>
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center gap-2 hover:text-mustard motion-safe:transition-colors"
              >
                <MapPin className="w-4 h-4 text-terracotta-light" aria-hidden="true" />
                <span>Pinned Coordinates</span>
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 hover:text-mustard motion-safe:transition-colors"
              >
                <User className="w-4 h-4 text-terracotta-light" aria-hidden="true" />
                <span>Traveller Profile</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-cream/15 dark:border-cream/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm font-sans text-cream/75 dark:text-cream/65">
          <p className="inline-flex items-center gap-1.5">
            <span>Made with</span>
            <Heart
              className="w-4 h-4 text-terracotta-light fill-terracotta-light inline-block"
              aria-label="love"
            />
            <span>by</span>
            <span className="font-semibold tracking-wider text-cream">SUJAL</span>
          </p>
          <p className="text-xs text-cream/60 dark:text-cream/50">
            &copy; {currentYear} TrailTales. All stories preserved locally.
          </p>
        </div>
      </div>
    </footer>
  );
}
