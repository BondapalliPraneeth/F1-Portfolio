import { Html } from '@react-three/drei';
import { hotspots, requestFocus, type Hotspot } from '../store';

/** Clickable technical hotspots placed on the car. */
export function Hotspots({ selected, onSelect }: { selected?: string | null; onSelect: (h: Hotspot) => void }) {
  return (
    <>
      {hotspots.map((h) => {
        const active = selected === h.id;
        return (
          <Html key={h.id} position={h.position} center zIndexRange={[30, 0]}>
            <button
              type="button"
              onClick={() => {
                onSelect(h);
                requestFocus(h.view);
              }}
              className="group relative grid h-7 w-7 place-items-center"
              aria-label={`Inspect ${h.title}`}
              aria-pressed={active}
            >
              <span className={`absolute inset-0 rounded-full border ${active ? 'border-white' : 'border-race'} animate-ping opacity-60`} />
              <span className={`h-3 w-3 rounded-full border-2 border-white ${active ? 'bg-white' : 'bg-race'} shadow-[0_0_12px_rgba(8,123,255,0.9)]`} />
              <span className="pointer-events-none absolute left-8 top-1/2 -translate-y-1/2 whitespace-nowrap bg-ink/90 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {h.title}
              </span>
            </button>
          </Html>
        );
      })}
    </>
  );
}
