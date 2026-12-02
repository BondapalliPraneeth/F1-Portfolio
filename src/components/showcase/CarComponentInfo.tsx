import { X } from 'lucide-react';
import type { CarComponent } from '../../data/carComponents';
import { CarSilhouette } from './CarSilhouette';

/** Explanation panel for one car component: purpose, performance effect, technical notes and a diagram. */
export function CarComponentInfo({ part, index, onClose }: { part: CarComponent; index: number; onClose: () => void }) {
  return (
    <article key={part.id} className="lab-panel border border-line/70 bg-ink/90 p-5 backdrop-blur-md" aria-live="polite">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--team-text)]">Component {String(index + 1).padStart(2, '0')} / 10</p>
          <h3 className="mt-1 font-heading text-xl font-semibold text-paper">{part.title}</h3>
        </div>
        <button type="button" onClick={onClose} className="grid h-8 w-8 shrink-0 place-items-center border border-line/70 text-muted hover:text-paper" aria-label="Close component info">
          <X size={15} />
        </button>
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">General F1 engineering, not specific to this team</p>

      <CarSilhouette highlight={part.marker} className="mt-4 w-full text-paper" title={`Diagram: location of the ${part.title.toLowerCase()} on the car`} />

      <dl className="mt-4 space-y-3 text-sm leading-relaxed">
        <div>
          <dt className="label-mono !text-[10px]">Purpose</dt>
          <dd className="mt-1 text-paper/90">{part.purpose}</dd>
        </div>
        <div>
          <dt className="label-mono !text-[10px]">Effect on performance</dt>
          <dd className="mt-1 text-paper/90">{part.performance}</dd>
        </div>
        <div>
          <dt className="label-mono !text-[10px]">Technical notes</dt>
          <dd className="mt-1">
            <ul className="space-y-1.5 text-paper/80">
              {part.technical.map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-[7px] h-1 w-1 shrink-0 bg-[var(--team-accent)]" />
                  {t}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </article>
  );
}
