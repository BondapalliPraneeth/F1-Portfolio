import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { QualityProvider } from './hooks/useQuality';
import { useSmoothScroll, scrollToTop } from './hooks/useSmoothScroll';
import { useReducedMotion } from './hooks/useReducedMotion';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/navigation/Footer';
import { RaceCursor } from './components/ui/RaceCursor';
import Home from './pages/Home';

const About = lazy(() => import('./pages/About'));
const Experience = lazy(() => import('./pages/Experience'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Skills = lazy(() => import('./pages/Skills'));
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <span className="font-mono text-xs uppercase tracking-[0.3em] text-muted">Loading<span className="animate-blink">_</span></span>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const reduced = useReducedMotion();

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={() => {
        scrollToTop();
        requestAnimationFrame(() => ScrollTrigger.refresh());
      }}
    >
      <motion.div
        key={location.pathname}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduced ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: reduced ? 0 : 0.3 }}
      >
        <Suspense fallback={<PageFallback />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function Shell() {
  useSmoothScroll();
  useEffect(() => {
    // Refresh scroll-driven animations once web fonts have settled the layout.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <AnimatedRoutes />
      </main>
      <Footer />
      <RaceCursor />
    </>
  );
}

export default function App() {
  return (
    <QualityProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </QualityProvider>
  );
}
