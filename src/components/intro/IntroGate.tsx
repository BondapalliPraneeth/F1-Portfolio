import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Volume2, VolumeX } from 'lucide-react';
import { profile } from '../../data/profile';
import { LogoMark } from '../ui/Logo';
import { carGate, rig } from '../../three/store';
import { intro } from '../../hooks/useIntro';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { getLenis } from '../../hooks/useSmoothScroll';
import { createEngine, createNameSfx, soundPref, type Engine, type NameSfx } from '../../utils/engineSound';

const NAME = 'PRANEETH';
/** Seconds after the race starts at which each letter crosses its mark (non-sequential, like a real finish). */
const ARRIVE = [1.05, 1.5, 0.95, 1.75, 1.2, 1.35, 1.62, 1.12];
const DURATION = [0.85, 1.1, 0.9, 1.0, 0.95, 1.2, 0.9, 1.0];
/** Starting lane offsets (em). Letters merge into one line as they arrive. */
const LANES = [-0.32, 0.26, -0.12, 0.38, -0.26, 0.12, -0.4, 0.2];
const ROLES = ['AI Engineer', 'Software Developer', 'Formula 1 Enthusiast'];

type Props = {
  /** WebGL scene has rendered its first frames */
  sceneReady: boolean;
  /** The 3D scene failed and a 2D illustration is shown instead */
  fallback: boolean;
  /** Called under the exit wipe: switch the page to the portfolio view */
  onFinish: () => void;
  /** Called when the gate has fully animated out and can unmount */
  onExited: () => void;
};

const rank = (() => {
  const order = ARRIVE.map((t, i) => ({ t, i })).sort((a, b) => a.t - b.t);
  const r: number[] = [];
  order.forEach((o, k) => (r[o.i] = k + 1));
  return r;
})();

export function IntroGate({ sceneReady, fallback, onFinish, onExited }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const startBtn = useRef<HTMLButtonElement>(null);
  const needle = useRef<SVGGElement>(null);
  const rpmText = useRef<HTMLSpanElement>(null);
  const gearText = useRef<HTMLSpanElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const engine = useRef<Engine | null>(null);
  const sfx = useRef<NameSfx | null>(null);
  const finished = useRef(false);
  const [running, setRunning] = useState(false);
  const [hoverCar, setHoverCar] = useState(false);
  const [sound, setSound] = useState(soundPref.get);
  const reduced = useMemo(prefersReducedMotion, []);

  // Lock page scrolling while the intro is on screen
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => getLenis()?.stop());
    return () => {
      cancelAnimationFrame(raf);
      html.style.overflow = prev;
      getLenis()?.start();
    };
  }, []);

  // Car hover → subtle lift and glow in the 3D scene
  useEffect(() => {
    gsap.to(rig, { hover: hoverCar && !running ? 1 : 0, duration: 0.5, ease: 'power2.out' });
    document.body.style.cursor = hoverCar && !running ? 'pointer' : '';
  }, [hoverCar, running]);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onFinish();
  }, [onFinish]);

  const resetFx = () => {
    gsap.killTweensOf(rig);
    Object.assign(rig, { headlights: 0, carZ: 0, shake: 0, fovKick: 0, hover: 0 });
  };

  /** Skip at any point: fast fade straight into the portfolio. */
  const skip = useCallback(() => {
    tl.current?.kill();
    engine.current?.stop();
    engine.current = null;
    sfx.current?.stop();
    sfx.current = null;
    resetFx();
    finish();
    gsap.to(root.current, { autoAlpha: 0, duration: 0.35, ease: 'power2.out', onComplete: onExited });
  }, [finish, onExited]);

  const start = useCallback(() => {
    if (tl.current) return;
    setRunning(true);
    intro.set('sequence');
    carGate.enabled = false;
    document.body.style.cursor = '';
    if (sound && !reduced) {
      engine.current = createEngine();
      sfx.current = createNameSfx();
    }

    const q = gsap.utils.selector(root);
    const gauge = { rpm: 0 };
    const drawGauge = () => {
      if (needle.current) needle.current.style.transform = `rotate(${-120 + gauge.rpm * 240}deg)`;
      if (rpmText.current) rpmText.current.textContent = String(Math.round(gauge.rpm * 13500)).padStart(5, '0');
    };
    const revTo = (rpm: number, d: number, at: number, ease = 'power2.out') => {
      t.to(gauge, { rpm, duration: d, ease, onUpdate: drawGauge }, at);
      t.call(() => engine.current?.rev(rpm, 0, d), undefined, at);
    };

    const setGear = (g: string) => {
      if (gearText.current) gearText.current.textContent = g;
    };
    const t = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.current = t;

    // ---------- PHASE 1: IGNITION ----------
    t.to(q('.g-ui'), { autoAlpha: 0, y: 14, duration: 0.4, ease: 'power2.in' }, 0)
      .to(q('.g-dim'), { opacity: reduced ? 0.6 : 0.5, duration: 0.6 }, 0)
      .fromTo(q('.g-lights'), { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.45 }, 0.2)
      .fromTo(q('.g-gauge'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.45 }, 0.3);
    q('.g-light').forEach((el, i) => {
      t.to(el, { backgroundColor: '#087BFF', boxShadow: '0 0 22px 6px rgba(8,123,255,0.85)', duration: 0.08, ease: 'none' }, 0.45 + i * 0.3);
    });
    // headlights flicker on
    t.to(rig, { headlights: 0.6, duration: 0.05, ease: 'none' }, 0.95)
      .to(rig, { headlights: 0.1, duration: 0.05, ease: 'none' }, 1.02)
      .to(rig, { headlights: 1, duration: 0.25, ease: 'power2.out' }, 1.1);
    // engine revs
    if (!reduced) {
      revTo(0.55, 0.35, 0.5);
      revTo(0.28, 0.4, 0.9, 'power1.in');
      revTo(0.82, 0.35, 1.3);
      revTo(0.5, 0.3, 1.7, 'power1.in');
      revTo(0.97, 0.3, 1.95);
      t.to(rig, { shake: 0.35, duration: 0.2, yoyo: true, repeat: 1 }, 0.5)
        .to(rig, { shake: 0.55, duration: 0.2, yoyo: true, repeat: 1 }, 1.3)
        .to(rig, { shake: 0.7, duration: 0.25 }, 1.95);
    } else {
      revTo(0.6, 0.6, 0.5);
    }
    // lights out → GO
    t.to(q('.g-light'), { backgroundColor: 'rgba(13,29,52,1)', boxShadow: '0 0 0 0 rgba(0,0,0,0)', duration: 0.06, ease: 'none' }, 2.15)
      .fromTo(q('.g-go'), { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: 'back.out(3)' }, 2.15)
      .call(() => setGear('1'), undefined, 2.15);

    // ---------- PHASE 2: ACCELERATION ----------
    const A = 2.25;
    if (!reduced) {
      t.to(rig, { carZ: 11, duration: 1.0, ease: 'power3.in' }, A)
        .to(rig, { fovKick: 16, duration: 0.95, ease: 'power2.in' }, A)
        .to(rig, { shake: 0.9, duration: 0.6, ease: 'power1.in' }, A)
        .fromTo(q('.g-speed'), { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'power2.in' }, A + 0.1)
        .fromTo(q('.g-blur'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power2.in' }, A + 0.2)
        .call(() => setGear('3'), undefined, A + 0.45)
        .call(() => setGear('5'), undefined, A + 0.8);
      revTo(1, 0.4, A, 'power1.out');
      t.call(() => engine.current?.whoosh(0, 0.95), undefined, A + 0.15);
    }
    t.to(q('.g-lights, .g-gauge, .g-go'), { autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, A + 0.5)
      .fromTo(q('.g-flash'), { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'power2.in' }, A + 0.85)
      .set(q('.g-stage'), { autoAlpha: 1 }, A + 1.0)
      .call(() => engine.current?.stop(0.2), undefined, A + 1.0)
      .set(q('.g-speed, .g-blur'), { autoAlpha: 0 }, A + 1.0)
      .to(q('.g-flash'), { opacity: 0, duration: 0.5, ease: 'power2.out' }, A + 1.0);

    // ---------- PHASE 3: LETTER RACE ----------
    const R = A + 1.05;
    const vw = window.innerWidth;
    q('.g-letter').forEach((el, i) => {
      const trail = el.querySelector('.g-trail');
      const pos = el.querySelector('.g-pos');
      const startX = -(vw * (0.75 + (i % 3) * 0.18) + el.getBoundingClientRect().left);
      const arrive = R + ARRIVE[i];
      const d = DURATION[i];
      if (reduced) {
        t.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, R + i * 0.06);
        return;
      }
      t.set(el, { autoAlpha: 1 }, arrive - d)
        // launch + top speed + braking into the mark (slight overshoot)
        .fromTo(
          el,
          { x: startX, y: `${LANES[i]}em`, skewX: -22, filter: 'blur(6px)' },
          { x: '0.16em', skewX: 8, filter: 'blur(0px)', duration: d, ease: 'power4.inOut' },
          arrive - d,
        )
        .to(el, { y: 0, duration: d * 0.55, ease: 'power2.inOut' }, arrive - d * 0.6)
        // settle back like a car rocking on its suspension
        .to(el, { x: 0, skewX: 0, duration: 0.5, ease: 'elastic.out(1, 0.45)' }, arrive)
        .fromTo(
          el,
          { color: '#7DD3FC', textShadow: '0 0 28px rgba(0,183,255,1), 0 0 60px rgba(8,123,255,0.9)' },
          { color: '#F5F8FF', textShadow: '0 0 14px rgba(8,123,255,0.55), 0 0 0 rgba(0,0,0,0)', duration: 0.9, ease: 'power2.out' },
          arrive,
        );
      // each letter is a car flying past: schedule its pass-by so the peak lands on arrival
      t.call(() => sfx.current?.passBy(0.3, 0.85 + (i % 4) * 0.08), undefined, arrive - 0.3);
      if (trail) t.fromTo(trail, { scaleX: 1, autoAlpha: 1 }, { scaleX: 0, autoAlpha: 0, duration: 0.35, ease: 'power2.out' }, arrive - 0.12);
      if (pos) t.fromTo(pos, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.25 }, arrive + 0.05).to(pos, { autoAlpha: 0, duration: 0.3 }, R + 2.05);
    });

    // full name + roles
    const N = R + 1.95;
    t.fromTo(q('.g-first'), { autoAlpha: 0, letterSpacing: '1.1em' }, { autoAlpha: 1, letterSpacing: '0.55em', duration: 0.7 }, N)
      .fromTo(q('.g-role'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.1 }, N + 0.2)
      .call(() => sfx.current?.reveal(0), undefined, N);

    // ---------- PHASE 4: FINISH LINE ----------
    const F = N + 0.6;
    t.fromTo(q('.g-sweep'), { yPercent: -150, autoAlpha: 1 }, { yPercent: 350, duration: 0.85, ease: 'power2.inOut', immediateRender: false }, F)
      .to(q('.g-letter'), { color: '#7DD3FC', duration: 0.08, stagger: 0.05, yoyo: true, repeat: 1, ease: 'none' }, F + 0.1)
      .fromTo(q('.g-finish'), { autoAlpha: 0, scaleY: 0 }, { autoAlpha: 1, scaleY: 1, duration: 0.3, immediateRender: false }, F + 0.1)
      .set(q('.g-car'), { autoAlpha: 1 }, F + 0.25)
      .fromTo(q('.g-car'), { xPercent: -100, x: 0 }, { x: vw * 1.25, duration: 0.75, ease: 'power2.in', immediateRender: false }, F + 0.25)
      .fromTo(q('.g-cross'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08, yoyo: true, repeat: 1 }, F + 0.62);

    // exit: blue speed wipe, swap to the portfolio underneath, wipe away
    const W = F + 1.05;
    t.fromTo(q('.g-wipe-a'), { xPercent: -130 }, { xPercent: 0, duration: 0.42, ease: 'power3.in' }, W)
      .fromTo(q('.g-wipe-b'), { xPercent: -130 }, { xPercent: 0, duration: 0.42, ease: 'power3.in' }, W + 0.08)
      .call(() => {
        resetFx();
        sfx.current?.stop();
        finish();
      }, undefined, W + 0.52)
      .set(q('.g-stage, .g-dim, .g-flash, .g-finish, .g-car'), { autoAlpha: 0 }, W + 0.52)
      .to(q('.g-wipe-b'), { xPercent: 130, duration: 0.5, ease: 'power3.out' }, W + 0.62)
      .to(q('.g-wipe-a'), { xPercent: 130, duration: 0.5, ease: 'power3.out' }, W + 0.7)
      .call(onExited, undefined, W + 1.22);
  }, [sound, reduced, finish, onExited]);

  // Wire up the clickable 3D car
  useEffect(() => {
    carGate.enabled = !running;
    carGate.onClick = start;
    carGate.onHover = setHoverCar;
    return () => {
      carGate.enabled = false;
      carGate.onClick = null;
      carGate.onHover = null;
      document.body.style.cursor = '';
    };
  }, [start, running]);

  // Keyboard: Esc skips; focus the start button for keyboard users
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && skip();
    window.addEventListener('keydown', onKey);
    startBtn.current?.focus({ preventScroll: true });
    return () => window.removeEventListener('keydown', onKey);
  }, [skip]);

  // Clean up timeline / audio on unmount
  useLayoutEffect(
    () => () => {
      tl.current?.kill();
      engine.current?.stop();
      sfx.current?.stop();
    },
    [],
  );

  const toggleSound = () => {
    setSound((s) => {
      soundPref.set(!s);
      return !s;
    });
  };

  return (
    <div
      ref={root}
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio intro"
      data-lenis-prevent
    >
      {/* darkening layer used during ignition */}
      <div className="g-dim pointer-events-none absolute inset-0 bg-ink opacity-0" />
      {/* vignette + animated floor grid (always on during the gate) */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,transparent_35%,rgb(var(--c-bg)/0.85)_100%)]" />
      <div className="intro-floor pointer-events-none absolute inset-x-[-20%] bottom-[-12%] h-[42%] opacity-60" aria-hidden />

      {/* ================= GATE UI ================= */}
      <div className="g-ui pointer-events-none absolute inset-0">
        <div className="pointer-events-auto absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:p-7">
          <div className="flex items-center gap-3">
            <LogoMark className="h-5 w-auto sm:h-6" />
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-muted sm:inline">
              {profile.fullName} · Portfolio
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={sound}
              className="flex items-center gap-2 border border-line bg-ink/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper backdrop-blur transition-colors hover:border-race"
            >
              {sound ? <Volume2 className="h-3.5 w-3.5" aria-hidden /> : <VolumeX className="h-3.5 w-3.5" aria-hidden />}
              Sound {sound ? 'on' : 'off'}
            </button>
            <button
              type="button"
              onClick={skip}
              className="border border-line bg-ink/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper backdrop-blur transition-colors hover:border-race hover:text-race"
            >
              Skip intro <span className="hidden text-muted sm:inline">[Esc]</span>
            </button>
          </div>
        </div>

        {/* floating telemetry chips (simulated display, not real data) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden font-mono text-[10px] uppercase tracking-[0.18em] md:block">
          <div className="intro-float absolute left-[8%] top-[28%] border-l border-race/70 bg-ink/40 px-3 py-2 backdrop-blur-sm">
            <p className="text-muted">Engine</p>
            <p className="mt-1 text-paper">Standby</p>
          </div>
          <div className="intro-float absolute right-[8%] top-[24%] border-r border-race/70 bg-ink/40 px-3 py-2 text-right backdrop-blur-sm [animation-delay:-2s]">
            <p className="text-muted">Gear</p>
            <p className="mt-1 text-paper">N</p>
          </div>
          <div className="intro-float absolute bottom-[30%] left-[11%] border-l border-race/70 bg-ink/40 px-3 py-2 backdrop-blur-sm [animation-delay:-4s]">
            <p className="text-muted">ERS</p>
            <p className="mt-1 flex gap-1">
              {[1, 1, 1, 1, 0].map((on, i) => (
                <span key={i} className={`h-2 w-3 ${on ? 'bg-accent2' : 'bg-line'}`} />
              ))}
            </p>
          </div>
          <div className="intro-float absolute bottom-[34%] right-[10%] border-r border-race/70 bg-ink/40 px-3 py-2 text-right backdrop-blur-sm [animation-delay:-6s]">
            <p className="text-muted">Systems</p>
            <p className="mt-1 flex items-center justify-end gap-2 text-paper">
              <span className="h-1.5 w-1.5 rounded-full bg-accent2 animate-blink" />
              {sceneReady ? 'Ready' : 'Booting'}
            </p>
          </div>
        </div>

        {/* when the 3D car is unavailable, the centre of the screen still starts the engine */}
        {fallback && (
          <button type="button" tabIndex={-1} aria-hidden onClick={start} className="pointer-events-auto absolute inset-x-[15%] inset-y-[22%] cursor-pointer" />
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-4 pb-10 text-center sm:pb-14">
          <p className="flex items-center gap-3 font-heading text-[11px] font-medium uppercase tracking-[0.42em] text-paper/80 sm:text-xs">
            <span className="h-px w-8 bg-race" />
            Engineered for performance
            <span className="h-px w-8 bg-race" />
          </p>
          <button
            ref={startBtn}
            type="button"
            onClick={start}
            className="intro-start group pointer-events-auto relative mt-6 inline-flex h-14 items-center gap-3 px-9 font-heading text-sm font-bold uppercase tracking-[0.2em] text-white clip-angle sm:h-16 sm:px-12 sm:text-base"
          >
            <span aria-hidden className="absolute inset-0 bg-race transition-colors duration-300 group-hover:bg-accent2" />
            <span aria-hidden className="intro-start-shine absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
            <span className="relative">Enter the paddock</span>
          </button>
          <p className={`mt-4 font-mono text-[10px] uppercase tracking-[0.3em] transition-colors duration-300 ${hoverCar ? 'text-ice' : 'text-muted'}`}>
            {fallback ? 'Press start to enter' : 'or click the car to start the engine'}
          </p>
        </div>
      </div>

      {/* ================= IGNITION ================= */}
      <div className="g-lights invisible absolute inset-x-0 top-[9%] flex justify-center gap-2 sm:gap-3" aria-hidden>
        {Array.from({ length: 5 }, (_, c) => (
          <div key={c} className="flex flex-col gap-2 rounded-md border border-line bg-[#03050a] p-2 sm:p-2.5">
            {[0, 1].map((r) => (
              <span key={r} className="g-light block h-5 w-5 rounded-full bg-[#0D1D34] sm:h-7 sm:w-7" />
            ))}
          </div>
        ))}
      </div>
      <p className="g-go invisible absolute inset-x-0 top-[24%] text-center font-display text-3xl font-black uppercase tracking-[0.3em] text-accent2 sm:text-5xl" aria-hidden>
        Go
      </p>

      <div className="g-gauge invisible absolute bottom-[7%] left-1/2 w-[220px] -translate-x-1/2 sm:w-[260px]" aria-hidden>
        <svg viewBox="0 0 200 120" className="w-full overflow-visible">
          <defs>
            <linearGradient id="g-arc" x1="0" x2="1">
              <stop offset="0" stopColor="#7DD3FC" />
              <stop offset="0.7" stopColor="#087BFF" />
              <stop offset="1" stopColor="#00B7FF" />
            </linearGradient>
          </defs>
          <path d="M 23 107 A 85 85 0 1 1 177 107" fill="none" stroke="rgb(var(--c-line))" strokeWidth="8" strokeLinecap="round" />
          <path d="M 23 107 A 85 85 0 1 1 177 107" fill="none" stroke="url(#g-arc)" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
          {Array.from({ length: 13 }, (_, i) => {
            const a = ((-120 + i * 20 - 90) * Math.PI) / 180;
            return <line key={i} x1={100 + Math.cos(a) * 70} y1={92 + Math.sin(a) * 70} x2={100 + Math.cos(a) * 78} y2={92 + Math.sin(a) * 78} stroke={i > 10 ? '#00B7FF' : '#9AA9BC'} strokeWidth="1.5" />;
          })}
          <g ref={needle} style={{ transformOrigin: '100px 92px', transform: 'rotate(-120deg)' }}>
            <line x1="100" y1="92" x2="100" y2="24" stroke="#00B7FF" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <circle cx="100" cy="92" r="6" fill="#05070D" stroke="#087BFF" strokeWidth="2" />
        </svg>
        <div className="-mt-6 flex items-end justify-between px-6 font-mono uppercase">
          <span className="text-[10px] tracking-[0.2em] text-muted">
            Gear <span ref={gearText} className="ml-1 text-lg text-paper">N</span>
          </span>
          <span className="text-right text-[10px] tracking-[0.2em] text-muted">
            <span ref={rpmText} className="block text-lg tracking-[0.08em] text-paper">00000</span>
            RPM · sim
          </span>
        </div>
      </div>

      {/* ================= ACCELERATION ================= */}
      <div className="g-blur intro-blur pointer-events-none invisible absolute inset-0" />
      <svg className="g-speed pointer-events-none invisible absolute inset-0 h-full w-full" viewBox="-50 -50 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {Array.from({ length: 46 }, (_, i) => {
          const a = (i / 46) * Math.PI * 2 + (i % 2) * 0.05;
          const r1 = 20 + (i % 5) * 4;
          return (
            <line
              key={i}
              className="intro-streak"
              style={{ animationDelay: `${-(i % 7) * 0.09}s` }}
              x1={Math.cos(a) * r1}
              y1={Math.sin(a) * r1}
              x2={Math.cos(a) * 75}
              y2={Math.sin(a) * 75}
              stroke={i % 3 ? '#7DD3FC' : '#087BFF'}
              strokeWidth={0.18 + (i % 3) * 0.12}
            />
          );
        })}
      </svg>
      <div className="g-flash pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#F5F8FF_0%,#7DD3FC_35%,#087BFF_100%)] opacity-0" />

      {/* ================= NAME STAGE ================= */}
      <div className="g-stage invisible absolute inset-0 flex items-center justify-center overflow-hidden bg-ink">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgb(var(--c-bg2))_0%,rgb(var(--c-bg))_70%)]" />
        <div className="intro-track pointer-events-none absolute inset-x-[-40%] bottom-0 h-[85%]" aria-hidden />
        <div className="relative flex w-full flex-col items-center px-4">
          <p className="g-first invisible mb-2 pl-[0.55em] font-heading text-[11px] font-semibold uppercase tracking-[0.55em] text-ice sm:mb-4 sm:text-base">
            {profile.firstName}
          </p>
          <div className="relative" aria-hidden>
            <div className="flex font-display font-black uppercase leading-none [font-stretch:125%]" style={{ fontSize: 'clamp(2.6rem, 12.5vw, 10.5rem)' }}>
              {NAME.split('').map((ch, i) => (
                <span key={i} className="g-letter invisible relative inline-block will-change-transform" style={{ color: '#F5F8FF' }}>
                  <span className="g-trail pointer-events-none absolute right-[88%] top-[18%] h-[64%] w-[3.2em] origin-right" aria-hidden>
                    <span className="absolute inset-x-0 top-[10%] h-[14%] bg-gradient-to-l from-accent2 to-transparent blur-[2px]" />
                    <span className="absolute inset-x-[20%] top-[45%] h-[6%] bg-gradient-to-l from-ice to-transparent" />
                    <span className="absolute inset-x-[35%] top-[78%] h-[10%] bg-gradient-to-l from-race to-transparent blur-[1px]" />
                  </span>
                  {ch}
                  <span className="g-pos invisible absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[10px] font-medium tracking-[0.1em] text-accent2 sm:-top-7 sm:text-xs">
                    P{rank[i]}
                  </span>
                </span>
              ))}
            </div>
            {/* light sweep */}
            <div className="g-sweep pointer-events-none invisible absolute inset-x-[-8%] top-0 h-1/3 bg-gradient-to-b from-transparent via-[rgba(0,183,255,0.5)] to-transparent blur-md mix-blend-screen" />
            {/* finish line */}
            <div className="g-finish intro-checker pointer-events-none invisible absolute -right-6 bottom-[-25%] top-[-25%] w-3 origin-bottom sm:-right-10 sm:w-4" />
          </div>
          <p className="sr-only">{profile.fullName}</p>
          <p className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-heading text-[11px] font-semibold uppercase tracking-[0.22em] text-paper/90 sm:mt-8 sm:text-sm">
            {ROLES.map((r, i) => (
              <span key={r} className="g-role invisible flex items-center gap-3">
                {i > 0 && <span className="text-race">|</span>}
                {r}
              </span>
            ))}
          </p>
        </div>
        {/* car silhouette crossing the line */}
        <svg className="g-car pointer-events-none invisible absolute bottom-[14%] left-0 w-[160px] sm:w-[240px]" viewBox="0 0 240 48" aria-hidden>
          <defs>
            <linearGradient id="g-carfill" x1="0" x2="1">
              <stop offset="0" stopColor="#087BFF" stopOpacity="0" />
              <stop offset="0.35" stopColor="#087BFF" stopOpacity="0.6" />
              <stop offset="1" stopColor="#7DD3FC" />
            </linearGradient>
          </defs>
          <path d="M0 30 H40 L60 26 H120 L132 14 H150 L158 22 H200 L232 30 L236 36 H0 Z" fill="url(#g-carfill)" />
          <rect x="4" y="12" width="26" height="5" fill="#087BFF" />
          <circle cx="58" cy="38" r="9" fill="#05070D" stroke="#7DD3FC" strokeWidth="2" />
          <circle cx="196" cy="38" r="9" fill="#05070D" stroke="#7DD3FC" strokeWidth="2" />
        </svg>
        <div className="g-cross pointer-events-none invisible absolute inset-0 bg-race/20" />
      </div>

      {/* ================= EXIT WIPE ================= */}
      <div className="g-wipe-a pointer-events-none absolute inset-y-0 -left-[15%] w-[130%] -translate-x-[130%] -skew-x-12 bg-race" />
      <div className="g-wipe-b pointer-events-none absolute inset-y-0 -left-[15%] w-[130%] -translate-x-[130%] -skew-x-12 bg-ink" />
    </div>
  );
}
