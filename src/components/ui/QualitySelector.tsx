import { useQuality, type QualitySetting } from '../../hooks/useQuality';

const options: { value: QualitySetting; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Med' },
  { value: 'low', label: 'Low' },
];

/** Lets the visitor pick 3D rendering quality (persisted in localStorage). */
export function QualitySelector({ compact = false }: { compact?: boolean }) {
  const { setting, setSetting, quality, webgl } = useQuality();
  if (!webgl) return <p className="font-mono text-[11px] text-muted">WebGL unavailable · 2D mode</p>;
  return (
    <div role="radiogroup" aria-label="3D graphics quality" className="inline-flex border border-line/80 bg-ink/70 backdrop-blur">
      {options.map((o) => {
        const active = setting === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setSetting(o.value)}
            className={`font-mono uppercase tracking-wider transition-colors ${compact ? 'px-2 py-1 text-[9px]' : 'px-3 py-1.5 text-[10px]'} ${
              active ? 'bg-race text-white' : 'text-muted hover:text-paper'
            }`}
            title={o.value === 'auto' ? `Auto (detected: ${quality})` : undefined}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
