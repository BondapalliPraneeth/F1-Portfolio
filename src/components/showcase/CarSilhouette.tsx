import type { Livery } from '../../three/models/carConfig';

/** Maps car-space (z along the car, y up) to the 420×124 side-view SVG. Nose points right. */
export const toDiagram = (z: number, y: number) => ({ x: 40 + (z + 2.6) * 60, y: 112 - y * 80 });

type Props = {
  livery?: Pick<Livery, 'nose' | 'tub' | 'engine' | 'pods' | 'wing' | 'accent'>;
  /** Car-space [x, y, z] point to mark */
  highlight?: [number, number, number];
  className?: string;
  title?: string;
};

const MONO = { nose: '#1E324E', tub: '#1E324E', engine: '#1E324E', pods: '#16263F', wing: '#2A4466', accent: '#7DD3FC' };

/**
 * Side-profile line drawing of the original study car. Used as the component
 * diagram in the inspector and as the no-WebGL fallback in the showcase.
 */
export function CarSilhouette({ livery = MONO, highlight, className = '', title }: Props) {
  const h = highlight ? toDiagram(highlight[2], highlight[1]) : null;
  return (
    <svg viewBox="0 0 420 124" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <line x1="10" y1="112.5" x2="410" y2="112.5" stroke="currentColor" strokeOpacity=".25" />
      {/* body: engine cover + tub, then nose */}
      <path d="M58 107 L268 107 L280 92 L280 68 L250 62 L214 54 L189 50 L178 32 L154 34 L121 54 L76 68 L58 80 Z" fill={livery.tub} />
      <path d="M154 34 L178 32 L189 50 L170 52 L121 54 Z" fill={livery.engine} />
      <path d="M280 68 L313 77 L363 88 L363 96 L280 92 Z" fill={livery.nose} />
      {/* sidepod */}
      <path d="M140 80 L226 74 Q238 78 234 92 L140 98 Z" fill={livery.pods} stroke="#000" strokeOpacity=".25" />
      {/* floor */}
      <path d="M52 107 L330 107 L330 110 L52 110 Z" fill="#0B0F17" />
      {/* driver, halo */}
      <circle cx="201" cy="46" r="6" fill="#F5F8FF" />
      <path d="M190 51 Q212 36 236 54" fill="none" stroke="#0B0F17" strokeWidth="3.5" strokeLinecap="round" />
      {/* wings */}
      <rect x="40" y="20" width="5" height="68" fill={livery.wing} />
      <rect x="44" y="37" width="32" height="5" fill="#0B0F17" />
      <rect x="46" y="27" width="28" height="5" fill={livery.wing} transform="rotate(-8 60 29)" />
      <rect x="330" y="100" width="48" height="6" fill="#0B0F17" />
      <rect x="334" y="95" width="40" height="4" fill={livery.wing} transform="rotate(-4 354 97)" />
      <rect x="373" y="90" width="6" height="18" fill={livery.wing} />
      {/* wheels */}
      {[
        [85, 83, 29],
        [301, 85, 27],
      ].map(([cx, cy, r]) => (
        <g key={cx}>
          <circle cx={cx} cy={cy} r={r} fill="#0B0D11" />
          <circle cx={cx} cy={cy} r={r * 0.6} fill="none" stroke={livery.accent} strokeWidth="2" />
          <circle cx={cx} cy={cy} r={r * 0.12} fill={livery.accent} />
        </g>
      ))}
      {h && (
        <g>
          <line x1={h.x} y1={h.y} x2={h.x} y2="4" stroke="var(--team-accent, #00B7FF)" strokeDasharray="2 3" />
          <circle cx={h.x} cy={h.y} r="11" fill="none" stroke="var(--team-accent, #00B7FF)" strokeWidth="2" />
          <circle cx={h.x} cy={h.y} r="3.5" fill="var(--team-accent, #00B7FF)" />
        </g>
      )}
    </svg>
  );
}
