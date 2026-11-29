import { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { ToastProvider } from './components/ui/Toast';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/layout/ScrollToTop';
import HomePage from './pages/HomePage';
import JourneysListPage from './pages/JourneysListPage';
import JourneyPage from './pages/JourneyPage';
import CreateJourneyPage from './pages/CreateJourneyPage';
import GalleryPage from './pages/GalleryPage';
import MapPage from './pages/MapPage';
import ProfilePage from './pages/ProfilePage';

function NotFoundPage() {
  return (
    <section className="page-container min-h-[70vh] flex flex-col items-center justify-center text-center py-20">
      <div className="w-16 h-16 rounded-2xl bg-forest/10 dark:bg-mustard/15 flex items-center justify-center text-forest dark:text-mustard mb-6">
        <Compass className="w-8 h-8" />
      </div>
      <p className="text-xs font-sans uppercase tracking-[0.25em] text-terracotta dark:text-terracotta-light mb-3">
        Off the Map
      </p>
      <h1 className="font-serif text-heading font-bold text-charcoal dark:text-cream mb-4">
        Page Not Found
      </h1>
      <p className="text-charcoal/70 dark:text-cream/70 max-w-md mb-8">
        Even seasoned wanderers take an unfamiliar turn sometimes. Let&apos;s head back to familiar trails.
      </p>
      <Link to="/" className="btn-primary">
        <ArrowLeft className="w-4 h-4" />
        Return Home
      </Link>
    </section>
  );
}

function AppLayout() {
  const location = useLocation();

  useEffect(() => {
    document.title = 'TrailTales – A Personal Travel Diary';
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-cream dark:bg-charcoal text-charcoal dark:text-cream transition-colors duration-300">
      <ScrollToTop />
      <Navbar />
      <main
        key={location.pathname}
        className="flex-1 motion-safe:animate-fade-in"
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/journeys" element={<JourneysListPage />} />
          <Route path="/journey/new" element={<CreateJourneyPage />} />
          <Route path="/journey/:id" element={<JourneyPage />} />
          <Route path="/journey/:id/edit" element={<CreateJourneyPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <HashRouter>
        <AppLayout />
      </HashRouter>
    </ToastProvider>
  );
}
