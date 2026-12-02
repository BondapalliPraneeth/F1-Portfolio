import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Rotate3d, X } from 'lucide-react';
import { profile } from '../../data/profile';
import { AngledButton } from '../ui/AngledButton';
import { Slashes } from '../ui/SectionLabel';
import { QualitySelector } from '../ui/QualitySelector';
import { Scene3D } from './Scene3D';
import { IntroGate } from '../intro/IntroGate';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { intro, useIntroPhase } from '../../hooks/useIntro';
import { scrollToElement } from '../../hooks/useSmoothScroll';
import { carGate, inspectViews, poses, requestFocus, rig, setRigPose, type Hotspot, type InspectView } from '../../three/store';

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const phase = useIntroPhase();
  const [gateMounted, setGateMounted] = useState(phase !== 'done');
  const [sceneReady, setSceneReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [inspect, setInspect] = useState(false);
  const [hotspot, setHotspot] = useState<Hotspot | null>(null);
  const root = useRef<HTMLElement>(null);
  const introActive = phase !== 'done';

  // Camera state for the gate (first visit or "Replay intro") vs. the normal hero
  useLayoutEffect(() => {
    if (phase === 'gate') {
      setInspect(false);
      setHotspot(null);
      gsap.killTweensOf(rig);
      Object.assign(rig, { headlights: 0, carZ: 0, shake: 0, fovKick: 0, hover: 0, light: 1, carYaw: 0 });
      setRigPose(poses.gate);
      gsap.set('[data-reveal]', { autoAlpha: 0, y: 36 });
      setGateMounted(true);
    } else if (phase === 'done' && !gateMounted) {
      setRigPose(poses.hero);
      rig.light = 1;
      rig.carYaw = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  /** Runs under the exit wipe: swap the scene to the portfolio hero. */
  const onFinish = useCallback(() => {
    gsap.killTweensOf(rig);
    Object.assign(rig, { headlights: 0, carZ: 0, shake: 0, fovKick: 0, hover: 0, light: 1, carYaw: 0 });
    carGate.enabled = false;
    setRigPose(poses.hero);
    intro.set('done');
    window.scrollTo(0, 0);
    gsap.fromTo('[data-reveal]', { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', delay: 0.35 });
  }, []);

  const onExited = useCallback(() => setGateMounted(false), []);
  const onReady = useCallback(() => setSceneReady(true), []);
  const onFallback = useCallback(() => setFallback(true), []);

  // SCENE A: scroll changes the camera perspective while the hero scrolls away
  useLayoutEffect(() => {
    if (phase !== 'done' || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.8 },
      });
      tl.fromTo(rig.pos, { ...poses.hero.pos }, { ...poses.side.pos, ease: 'none', duration: 1 }, 0)
        .fromTo(rig.target, { ...poses.hero.target }, { ...poses.side.target, ease: 'none', duration: 1 }, 0)
        .to('[data-hero-copy]', { y: -90, autoAlpha: 0.15, ease: 'none', duration: 1 }, 0)
        .to('[data-hero-side]', { y: -60, autoAlpha: 0, ease: 'none', duration: 0.6 }, 0);
    }, root);
    return () => ctx.revert();
  }, [phase]);

  const exitInspect = () => {
    setInspect(false);
    setHotspot(null);
  };

  return (
    <section
      ref={root}
      id="scene-hero"
      aria-label="Introduction"
      className="relative min-h-[100svh] w-full overflow-hidden bg-ink"
      {...(inspect ? { 'data-lenis-prevent': true } : {})}
    >
      <Scene3D
        inspect={inspect}
        frame={introActive ? 'center' : 'hero'}
        selectedHotspot={hotspot?.id}
        onSelectHotspot={setHotspot}
        onReady={onReady}
        onFallback={onFallback}
      />

      {/* everything below is the normal hero UI, hidden while the intro owns the screen */}
      <div className={`transition-opacity duration-500 ${introActive ? 'pointer-events-none invisible opacity-0' : 'opacity-100'}`} aria-hidden={introActive || undefined}>

      {/* legibility gradients */}
      <div className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${inspect ? 'opacity-0' : 'opacity-100'}`}>
        <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink via-ink/70 to-transparent lg:w-[62%]" />
        <div className="absolute inset-x-0 top-0 h-[55%] bg-gradient-to-b from-ink/90 to-transparent lg:hidden" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>

      {/* SPEED / PRECISION / INNOVATION wall panel */}
      <div
        data-hero-side
        aria-hidden="true"
        className={`pointer-events-none absolute right-[3%] top-[22%] hidden origin-right transition-opacity duration-500 xl:block ${inspect ? 'opacity-0' : ''}`}
        style={{ transform: 'perspective(900px) rotateY(-28deg) skewY(-6deg)' }}
      >
        <div className="border-l-2 border-race/80 bg-gradient-to-r from-race/10 to-transparent py-6 pl-6 pr-12">
          {['Speed', 'Precision', 'Innovation'].map((w) => (
            <p key={w} className="font-heading text-3xl font-bold uppercase leading-tight tracking-wide text-paper/25">
              {w}
            </p>
          ))}
        </div>
      </div>

      {/* Copy */}
      <div
        data-hero-copy
        className={`container-x relative z-10 flex min-h-[100svh] flex-col justify-start pb-28 pt-[112px] transition-opacity duration-500 lg:justify-center lg:pb-16 lg:pt-[68px] ${
          inspect ? 'pointer-events-none opacity-0' : ''
        }`}
      >
        <div className="max-w-[720px] lg:pl-6 xl:pl-10">
          <p data-reveal className="flex items-center gap-3 font-heading text-[13px] uppercase tracking-[0.12em] text-paper/80 sm:text-[15px]">
            <Slashes />
            Engineered for performance
          </p>
          <h1 className="mt-3 font-display font-black uppercase leading-[0.98] tracking-[-0.01em] [font-stretch:125%]" style={{ fontSize: 'clamp(2.1rem, 4.35vw, 5.6rem)' }}>
            <span data-reveal className="block text-paper">{profile.firstName}</span>
            <span data-reveal className="block text-race">{profile.lastName}</span>
          </h1>
          <p data-reveal className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 font-heading text-[13px] font-medium uppercase tracking-[0.1em] text-paper/85 sm:text-base">
            <span>{profile.roles[0]}</span>
            <span aria-hidden className="h-4 w-px bg-paper/40" />
            <span>{profile.roles[1]}</span>
          </p>
          <p data-reveal className="mt-7 font-heading text-[15px] font-medium uppercase leading-[1.35] tracking-[0.06em] text-paper/85 sm:text-lg">
            {profile.tagline[0]}
            <br />
            {profile.tagline[1]}
            <br />
            {profile.tagline[2]} <span className="text-race">{profile.taglineAccent.toUpperCase()}</span>
          </p>
          <div data-reveal className="mt-9 flex flex-wrap gap-4">
            <AngledButton to="/projects" size="lg" arrow>
              Explore my engineering work
            </AngledButton>
            <AngledButton to="/contact" variant="outline" size="lg">
              Get in touch
            </AngledButton>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      {!inspect && (
        <button
          type="button"
          onClick={() => scrollToElement('scene-mindset')}
          className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-paper/80 hover:text-paper sm:flex"
          aria-label="Scroll to explore"
        >
          <span className="relative h-7 w-[18px] rounded-full border border-paper/70">
            <span className="absolute left-1/2 top-1.5 h-1.5 w-[2px] -translate-x-1/2 rounded bg-paper animate-scroll-dot" />
          </span>
          <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Scroll to explore</span>
        </button>
      )}

      {/* Controls: inspect + quality */}
      <div className="absolute bottom-5 right-4 z-20 flex flex-col items-end gap-2 sm:right-8">
        <AnimatePresence>
          {inspect && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex max-w-[92vw] flex-wrap justify-end gap-1.5"
              role="toolbar"
              aria-label="Camera views"
            >
              {(Object.keys(inspectViews) as InspectView[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => requestFocus(v)}
                  className="border border-line bg-ink/80 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-paper backdrop-blur hover:border-race hover:text-race"
                >
                  {inspectViews[v].label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex items-center gap-2">
          <QualitySelector compact />
          <button
            type="button"
            onClick={() => (inspect ? exitInspect() : setInspect(true))}
            className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider backdrop-blur transition-colors ${
              inspect ? 'border-race bg-race text-white' : 'border-line bg-ink/70 text-paper hover:border-race'
            }`}
            aria-pressed={inspect}
          >
            {inspect ? <X className="h-3.5 w-3.5" /> : <Rotate3d className="h-3.5 w-3.5" />}
            {inspect ? 'Exit inspect' : 'Inspect car'}
          </button>
        </div>
      </div>

      {/* Inspect mode: hint + hotspot panel */}
      <AnimatePresence>
        {inspect && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute left-4 top-[88px] z-20 w-[min(340px,calc(100vw-2rem))] sm:left-8"
          >
            <div className="panel clip-corner p-5" aria-live="polite">
              <p className="label-mono !text-race">Inspect mode</p>
              {hotspot ? (
                <>
                  <h2 className="mt-2 font-heading text-xl font-bold">{hotspot.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{hotspot.body}</p>
                </>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Drag to rotate, scroll or pinch to zoom. Select a blue hotspot or a camera view to inspect each area of this stylised car.
                </p>
              )}
              <p className="mt-4 font-mono text-[10px] uppercase tracking-wider text-muted/70">Original procedural model · illustrative only</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      </div>

      {gateMounted && <IntroGate sceneReady={sceneReady} fallback={fallback} onFinish={onFinish} onExited={onExited} />}
    </section>
  );
}
