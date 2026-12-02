import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { carComponents, inspectionViews, type InspectionViewId } from '../../data/carComponents';
import type { Team } from '../../data/teams';
import { useQuality } from '../../hooks/useQuality';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getLenis } from '../../hooks/useSmoothScroll';
import type { InspectionFocus } from '../../three/showcase/InspectionCanvas';
import { CarComponentInfo } from './CarComponentInfo';
import { CarSilhouette } from './CarSilhouette';
import { GLBoundary } from './GLBoundary';

const InspectionCanvas = lazy(() => import('../../three/showcase/InspectionCanvas'));

/** Full-screen 3D inspection of one study car. Esc or "Back to showcase" closes it. */
export function CarInspection({ team, onClose }: { team: Team; onClose: () => void }) {
  const { webgl } = useQuality();
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(!webgl);
  const [focus, setFocus] = useState<InspectionFocus>({ kind: 'view', id: 'three-quarter', n: 0 });
  const [selected, setSelected] = useState<string | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const n = useRef(0);

  const select = useCallback((id: string) => {
    setSelected(id);
    setFocus({ kind: 'part', id, n: ++n.current });
  }, []);
  const view = (id: InspectionViewId) => setFocus({ kind: 'view', id, n: ++n.current });

  // lock page scroll, close on Esc, move focus into the dialog
  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    back.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      lenis?.start();
    };
  }, [onClose]);

  const idx = selected ? carComponents.findIndex((p) => p.id === selected) : -1;
  const part = idx >= 0 ? carComponents[idx] : null;
  const vars = { '--team-accent': team.theme.accent, '--team-text': team.theme.text } as CSSProperties;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Inspect the ${team.name} colour study car`} className="fixed inset-0 z-[80] bg-ink" style={vars}>
      <div className="absolute inset-0 isolate">
        {failed ? (
          <div className="grid h-full place-items-center px-6">
            <div className="w-full max-w-3xl text-paper">
              <CarSilhouette livery={team.livery} highlight={part?.marker} className="w-full" title={`${team.name} colour study, side view`} />
              <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-muted">3D view unavailable on this device. Pick a component to see where it sits.</p>
            </div>
          </div>
        ) : (
          <GLBoundary onError={() => setFailed(true)}>
            <Suspense fallback={<p className="grid h-full place-items-center font-mono text-xs uppercase tracking-[0.2em] text-muted">Loading car…</p>}>
              <InspectionCanvas team={team} focus={focus} selected={selected} reduced={reduced} onSelect={select} onError={() => setFailed(true)} />
            </Suspense>
          </GLBoundary>
        )}
      </div>

      {/* top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-3 bg-gradient-to-b from-ink/90 to-transparent p-4 sm:p-6">
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            ref={back}
            type="button"
            onClick={onClose}
            className="flex h-10 items-center gap-2 border border-line/80 bg-ink/80 px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-paper hover:border-[var(--team-accent)]"
          >
            <ArrowLeft size={14} /> Back to showcase
          </button>
          <div className="hidden sm:block">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--team-text)]">Inspection · {team.code}</p>
            <p className="font-heading text-sm text-paper">{team.name} colour study</p>
          </div>
        </div>
        <div className="pointer-events-auto flex gap-1" role="group" aria-label="Camera view">
          {(Object.keys(inspectionViews) as InspectionViewId[]).map((id) => {
            const on = focus.kind === 'view' && focus.id === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => view(id)}
                aria-pressed={on}
                className={`h-9 min-w-[44px] border px-2.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                  on ? 'border-[var(--team-accent)] bg-[var(--team-accent)] text-ink' : 'border-line/80 bg-ink/80 text-paper hover:border-[var(--team-accent)]'
                }`}
              >
                {inspectionViews[id].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* component list: column on desktop, scrolling chips on mobile */}
      <nav aria-label="Car components" className="absolute bottom-0 left-0 right-0 p-3 sm:p-6 lg:bottom-auto lg:right-auto lg:top-28 lg:w-60">
        <ol className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {carComponents.map((c, k) => {
            const on = c.id === selected;
            return (
              <li key={c.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => select(c.id)}
                  aria-pressed={on}
                  className={`flex w-full items-center gap-2.5 border px-3 py-2 text-left text-xs transition-colors ${
                    on ? 'border-[var(--team-accent)] bg-ink text-paper' : 'border-line/60 bg-ink/75 text-paper/80 hover:text-paper'
                  }`}
                >
                  <span className={`font-mono text-[10px] ${on ? 'text-[var(--team-text)]' : 'text-muted'}`}>{String(k + 1).padStart(2, '0')}</span>
                  <span className="whitespace-nowrap">{c.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 hidden max-w-[15rem] font-mono text-[10px] leading-relaxed text-muted lg:block">Drag to rotate · scroll or pinch to zoom · Esc to go back</p>
      </nav>

      {/* info panel */}
      <div className="absolute inset-x-3 bottom-16 max-h-[52svh] overflow-y-auto sm:inset-x-6 sm:bottom-20 lg:inset-x-auto lg:bottom-auto lg:right-6 lg:top-28 lg:max-h-[calc(100svh-8rem)] lg:w-[380px]">
        {part ? (
          <CarComponentInfo part={part} index={idx} onClose={() => setSelected(null)} />
        ) : (
          <p className="hidden border border-line/60 bg-ink/80 p-4 text-sm text-paper/80 lg:block">
            Select a numbered marker or a component from the list to see what it does. Explanations describe modern F1 cars in general, not this team's car.
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}
