import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { useSeo } from './utils/useSeo';
import { trackEvent } from './utils/analytics';

const SearchPage = lazy(() =>
  import('./pages/SearchPage').then((m) => ({ default: m.SearchPage }))
);
const AuthPortalPage = lazy(() =>
  import('./pages/AuthPortalPage').then((m) => ({ default: m.AuthPortalPage }))
);
const NeighborhoodsPage = lazy(() => import('./pages/NeighborhoodsPage'));
const AgentsPage = lazy(() => import('./pages/AgentsPage'));
const JoinPage = lazy(() => import('./pages/JoinPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const PressPage = lazy(() => import('./pages/PressPage'));
const OperatingProcedurePage = lazy(() => import('./pages/OperatingProcedurePage'));
const SubmitApplicationPage = lazy(() =>
  import('./pages/PaperworkPages').then((m) => ({ default: m.SubmitApplicationPage }))
);
const MakePaymentPage = lazy(() =>
  import('./pages/PaperworkPages').then((m) => ({ default: m.MakePaymentPage }))
);
const OnlineFormsPage = lazy(() =>
  import('./pages/PaperworkPages').then((m) => ({ default: m.OnlineFormsPage }))
);
const RentVsBuyPage = lazy(() => import('./pages/RentVsBuyPage'));
const CommercialPage = lazy(() => import('./pages/CommercialPage'));
const PartnershipsPage = lazy(() => import('./pages/PartnershipsPage'));
const PropertyDetailPage = lazy(() => import('./pages/PropertyDetailPage'));
const RentalsPage = lazy(() => import('./pages/RentalsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

gsap.registerPlugin(ScrollTrigger);

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.6rem',
        color: '#595959',
      }}
    >
      Loading...
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  useSeo(pathname);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();
    trackEvent('page_view', { path: pathname });
  }, [pathname]);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Header />
        <main id="main-content" tabIndex={-1}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/properties/:id" element={<PropertyDetailPage />} />
              <Route path="/rentals" element={<RentalsPage />} />
              <Route path="/neighborhoods" element={<NeighborhoodsPage />} />
              <Route path="/agents" element={<AgentsPage />} />
              <Route path="/join" element={<JoinPage />} />
              <Route path="/join/:city" element={<JoinPage />} />
              <Route path="/rent" element={<SubmitApplicationPage />} />
              <Route path="/make-a-payment" element={<MakePaymentPage />} />
              <Route path="/online-forms" element={<OnlineFormsPage />} />
              <Route path="/helpful-partnerships" element={<PartnershipsPage />} />
              <Route path="/services" element={<CommercialPage />} />
              <Route path="/operating-procedure" element={<OperatingProcedurePage />} />
              <Route path="/rent-vs-buy-calculator" element={<RentVsBuyPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPage />} />
              <Route path="/press-and-media" element={<PressPage />} />
              <Route path="/login" element={<AuthPortalPage />} />
              <Route path="/signup" element={<AuthPortalPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </AuthProvider>
    </ErrorBoundary>
  );
}
