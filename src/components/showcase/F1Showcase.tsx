import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { teams } from '../../data/teams';
import { showcase } from '../../three/store';
import { useQuality } from '../../hooks/useQuality';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getLenis } from '../../hooks/useSmoothScroll';
import { SectionLabel } from '../ui/SectionLabel';
import { TeamInformation } from './TeamInformation';
import { CarInspection } from './CarInspection';
import { CarSilhouette } from './CarSilhouette';
import { GLBoundary } from './GLBoundary';

gsap.registerPlugin(ScrollTrigger);

const ShowcaseCanvas = lazy(() => import('../../three/showcase/ShowcaseCanvas'));

const N = teams.length;
const KEYS = ['accent', 'text', 'glow'] as const;
const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, (x - 0.3) / 0.4));
  return t * t * (3 - 2 * t);
};

export const SHOWCASE_DISCLAIMER =
  'Original car designs in colour schemes inspired by the 2025 Formula 1 grid. Not official team cars, liveries or logos; not affiliated with Formula 1 or any team.';

/**
 * Scroll-driven showcase of ten study cars. The section is N screens tall and
 * the stage sticks to the viewport; scroll progress drives which car is on
 * stage, the colours of the UI and the lighting of the 3D scene.
 */
export function F1Showcase() {
  const { webgl } = useQuality();
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(!webgl);
  const [inspect, setInspect] = useState<number | null>(null);

  // scroll position → team index, CSS colour variables and the 3D stage
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const apply = (progress: number) => {
      const p = progress * (N - 1);
      showcase.p = p;
      const i = Math.min(N - 1, Math.floor(p));
      const j = Math.min(N - 1, i + 1);
      const t = smooth(p - i);
      KEYS.forEach((k) => el.style.setProperty(`--team-${k}`, gsap.utils.interpolate(teams[i].theme[k], teams[j].theme[k], t)));
      const r = Math.round(p);
      setIndex((prev) => (prev === r ? prev : r));
    };
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => apply(self.progress),
      onRefresh: (self) => apply(self.progress),
    });
    apply(st.progress);
    return () => st.kill();
  }, []);

  // load the 3D chunk only when the section gets close; pause it when off-screen
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const goTo = useCallback(
    (k: number) => {
      const el = section.current;
      if (!el) return;
      const i = Math.max(0, Math.min(N - 1, k));
      const top = el.getBoundingClientRect().top + window.scrollY;
      const y = top + (i / (N - 1)) * (el.offsetHeight - window.innerHeight);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { duration: Math.min(2.4, 0.9 + Math.abs(i - index) * 0.25) });
      else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    },
    [index, reduced],
  );

  const closeInspect = useCallback(() => {
    setInspect(null);
    requestAnimationFrame(() => section.current?.querySelector<HTMLButtonElement>('[data-explore]')?.focus());
  }, []);

  const team = teams[index];

  return (
    <section
      ref={section}
      id="scene-showcase"
      aria-labelledby="showcase-title"
      className="relative"
      style={{ height: `${N * 100}svh` }}
      data-team={team.id}
    >
      <div className="sticky top-0 h-svh overflow-hidden" onKeyDown={(e) => {
        if (e.key === 'ArrowRight') goTo(index + 1);
        if (e.key === 'ArrowLeft') goTo(index - 1);
      }}>
        {/* 3D stage or 2D fallback */}
        <div className="absolute inset-0">
          {failed ? (
            <div className="flex h-full items-start justify-center pt-[16svh] lg:items-center lg:justify-end lg:pr-[6vw] lg:pt-0">
              <CarSilhouette key={team.id} livery={team.livery} className="lab-panel w-[88vw] max-w-[760px] text-paper lg:w-[52vw]" title={`${team.name} colour study, side view`} />
            </div>
          ) : (
            near && (
              <GLBoundary onError={() => setFailed(true)}>
                <Suspense fallback={null}>
                  <ShowcaseCanvas index={index} active={visible && inspect === null} reduced={reduced} onError={() => setFailed(true)} />
                </Suspense>
              </GLBoundary>
            )
          )}
        </div>

        {/* legibility gradients tinted with the team colour */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent lg:bg-gradient-to-r lg:from-ink/95 lg:via-ink/30" />
        <div aria-hidden className="pointer-events-none absolute -left-40 top-1/3 h-[60svh] w-[60vw] rounded-full opacity-25 blur-3xl" style={{ background: 'var(--team-glow)' }} />

        <div className="container-x relative flex h-full flex-col pb-6 pt-24 sm:pb-8 lg:pt-28">
          <header>
            <SectionLabel>The paddock</SectionLabel>
            <h2 id="showcase-title" className="mt-2 font-heading text-lg font-semibold text-paper/90 sm:text-xl">
              Ten study cars, one for each team colour scheme
            </h2>
          </header>

          <div className="mt-auto flex items-end justify-between gap-6">
            <div className="max-w-xl">
              <TeamInformation team={team} index={index} total={N} onExplore={() => setInspect(index)} />
            </div>

            {/* progress rail */}
            <nav aria-label="Teams" className="hidden flex-col items-end gap-1.5 md:flex">
              {teams.map((t, k) => {
                const on = k === index;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goTo(k)}
                    aria-current={on ? 'true' : undefined}
                    aria-label={`Show ${t.name}`}
                    className="group flex items-center gap-2 py-0.5"
                  >
                    <span className={`font-mono text-[10px] tracking-[0.16em] transition-colors ${on ? 'text-[var(--team-text)]' : 'text-muted group-hover:text-paper'}`}>{t.code}</span>
                    <span className={`h-[3px] transition-all ${on ? 'w-8 bg-[var(--team-accent)]' : 'w-3 bg-line group-hover:bg-paper/60'}`} />
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line/50 pt-4">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous team" className="grid h-9 w-9 place-items-center border border-line/80 bg-ink/70 text-paper enabled:hover:border-[var(--team-accent)] disabled:opacity-30">
                <ChevronLeft size={16} />
              </button>
              <button type="button" onClick={() => goTo(index + 1)} disabled={index === N - 1} aria-label="Next team" className="grid h-9 w-9 place-items-center border border-line/80 bg-ink/70 text-paper enabled:hover:border-[var(--team-accent)] disabled:opacity-30">
                <ChevronRight size={16} />
              </button>
              <div className="ml-2 h-[3px] w-24 bg-line/70 sm:w-40" aria-hidden>
                <div className="h-full bg-[var(--team-accent)] transition-[width] duration-300" style={{ width: `${((index + 1) / N) * 100}%` }} />
              </div>
            </div>
            <p className="max-w-xl text-[11px] leading-snug text-muted">{SHOWCASE_DISCLAIMER}</p>
          </div>
        </div>
      </div>

      {inspect !== null && <CarInspection team={teams[inspect]} onClose={closeInspect} />}
    </section>
  );
}

