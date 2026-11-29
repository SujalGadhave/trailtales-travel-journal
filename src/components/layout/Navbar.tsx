import { useState, useEffect, useCallback } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Compass, Menu, X } from 'lucide-react';
import DarkModeToggle from '../ui/DarkModeToggle';
import { cn } from '../../lib/utils';

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', end: true },
  { label: 'Journeys', to: '/journeys' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Map', to: '/map' },
  { label: 'About', to: '/profile' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname, closeMobileMenu]);

  // Track scroll position for subtle sticky border/shadow elevation
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll and handle Escape key when mobile overlay is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMobileMenu();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen, closeMobileMenu]);

  const isNavItemActive = (item: NavItem, routerIsActive: boolean) => {
    if (routerIsActive) return true;
    if (item.to === '/journeys' && location.pathname.startsWith('/journey/')) {
      return true;
    }
    return false;
  };

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 w-full bg-cream/80 dark:bg-charcoal/80 backdrop-blur-lg',
          'motion-safe:transition-all motion-safe:duration-300',
          scrolled
            ? 'border-b border-charcoal/10 dark:border-cream/10 shadow-sm shadow-charcoal/5 dark:shadow-black/20'
            : 'border-b border-transparent'
        )}
      >
        <nav
          aria-label="Primary navigation"
          className="max-w-7xl mx-auto section-padding h-16 sm:h-20 flex items-center justify-between gap-4"
        >
          {/* Brand Logo */}
          <Link
            to="/"
            className="group inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/50 rounded-xl py-1 pr-2"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-forest text-cream dark:bg-terracotta shadow-sm motion-safe:transition-transform motion-safe:duration-300 group-hover:rotate-12">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-charcoal dark:text-cream">
              Trail<span className="text-terracotta dark:text-mustard">Tales</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => {
                  const active = isNavItemActive(item, isActive);
                  return cn(
                    'relative px-4 py-2 rounded-xl font-sans font-medium text-sm lg:text-base',
                    'motion-safe:transition-colors motion-safe:duration-200',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/50',
                    active
                      ? 'text-terracotta dark:text-terracotta-light'
                      : 'text-charcoal/80 dark:text-cream/80 hover:text-charcoal dark:hover:text-cream hover:bg-charcoal/5 dark:hover:bg-cream/5'
                  );
                }}
              >
                {({ isActive }) => {
                  const active = isNavItemActive(item, isActive);
                  return (
                    <>
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute left-4 right-4 bottom-1 h-0.5 rounded-full bg-terracotta dark:bg-terracotta-light',
                          'motion-safe:transition-all motion-safe:duration-300 origin-center',
                          active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                        )}
                      />
                    </>
                  );
                }}
              </NavLink>
            ))}
          </div>

          {/* Right Controls: Dark Mode & Mobile Menu Trigger */}
          <div className="flex items-center gap-2 sm:gap-3">
            <DarkModeToggle compact />

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-overlay"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={cn(
                'md:hidden inline-flex items-center justify-center w-10 h-10 rounded-2xl',
                'border border-charcoal/10 dark:border-cream/15',
                'bg-cream/60 dark:bg-charcoal/60 text-charcoal dark:text-cream',
                'hover:bg-charcoal/5 dark:hover:bg-cream/10 active:scale-95',
                'motion-safe:transition-all motion-safe:duration-200',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/50'
              )}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Full-Screen Overlay Menu (sibling of header so backdrop-blur never traps fixed positioning) */}
      <div
        id="mobile-nav-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!mobileMenuOpen}
        className={cn(
          'fixed inset-0 z-50 md:hidden flex flex-col justify-between',
          'bg-cream/95 dark:bg-charcoal/95 backdrop-blur-xl texture-overlay',
          'motion-safe:transition-all motion-safe:duration-300 ease-out',
          mobileMenuOpen
            ? 'opacity-100 visible pointer-events-auto translate-y-0'
            : 'opacity-0 invisible pointer-events-none -translate-y-4'
        )}
      >
        {/* Overlay Top Bar */}
        <div className="section-padding py-3.5 flex items-center justify-between border-b border-charcoal/10 dark:border-cream/10">
          <Link
            to="/"
            onClick={closeMobileMenu}
            tabIndex={mobileMenuOpen ? 0 : -1}
            className="inline-flex items-center gap-2.5"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-forest text-cream dark:bg-terracotta">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-serif text-xl font-bold tracking-tight text-charcoal dark:text-cream">
              Trail<span className="text-terracotta dark:text-mustard">Tales</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <DarkModeToggle compact tabIndex={mobileMenuOpen ? 0 : -1} />
            <button
              type="button"
              onClick={closeMobileMenu}
              tabIndex={mobileMenuOpen ? 0 : -1}
              aria-label="Close navigation menu"
              className={cn(
                'inline-flex items-center justify-center w-10 h-10 rounded-2xl',
                'border border-charcoal/10 dark:border-cream/15',
                'bg-cream/60 dark:bg-charcoal/60 text-charcoal dark:text-cream',
                'hover:bg-charcoal/5 dark:hover:bg-cream/10 active:scale-95',
                'motion-safe:transition-all motion-safe:duration-200'
              )}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Overlay Navigation Links */}
        <nav
          aria-label="Mobile links"
          className="section-padding flex-1 flex flex-col justify-center gap-2 py-8 overflow-y-auto"
        >
          <p className="font-sans text-xs uppercase tracking-[0.2em] text-charcoal/50 dark:text-cream/50 mb-4 px-4">
            Navigation
          </p>
          {NAV_ITEMS.map((item, index) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMobileMenu}
              tabIndex={mobileMenuOpen ? 0 : -1}
              style={{
                transitionDelay: mobileMenuOpen ? `${index * 45}ms` : '0ms',
              }}
              className={({ isActive }) => {
                const active = isNavItemActive(item, isActive);
                return cn(
                  'group flex items-baseline justify-between px-4 py-3.5 rounded-2xl',
                  'motion-safe:transition-all motion-safe:duration-300',
                  mobileMenuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4',
                  active
                    ? 'bg-terracotta/10 dark:bg-terracotta/20 text-terracotta dark:text-terracotta-light'
                    : 'text-charcoal dark:text-cream hover:bg-charcoal/5 dark:hover:bg-cream/5'
                );
              }}
            >
              {({ isActive }) => {
                const active = isNavItemActive(item, isActive);
                return (
                  <>
                    <span className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight">
                      {item.label}
                    </span>
                    <span
                      className={cn(
                        'font-sans text-xs font-medium tracking-widest uppercase',
                        active
                          ? 'text-terracotta dark:text-terracotta-light'
                          : 'text-charcoal/40 dark:text-cream/40 group-hover:text-terracotta dark:group-hover:text-mustard'
                      )}
                    >
                      0{index + 1}
                    </span>
                  </>
                );
              }}
            </NavLink>
          ))}
        </nav>

        {/* Overlay Footer */}
        <div className="section-padding py-6 border-t border-charcoal/10 dark:border-cream/10 flex items-center justify-between text-sm text-charcoal/60 dark:text-cream/60 font-sans">
          <span className="italic font-serif">Every journey deserves a story.</span>
          <span className="font-medium text-forest dark:text-mustard">SUJAL</span>
        </div>
      </div>
    </>
  );
}
