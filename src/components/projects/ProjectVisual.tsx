import type { Project } from '../../data/projects';

/**
 * Small schematic graphics that give each project its own identity.
 * They are illustrations, not screenshots, and are labelled as such.
 */
export function ProjectVisual({ type, className = '', large = false }: { type: Project['visual']; className?: string; large?: boolean }) {
  return (
    <div className={`relative overflow-hidden border border-line/70 bg-ink ${className}`}>
      <svg viewBox="0 0 200 120" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <pattern id={`pv-grid-${type}`} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke="rgb(var(--c-line))" strokeWidth="0.4" />
          </pattern>
          <linearGradient id="pv-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="rgba(59,130,246,0.55)" />
            <stop offset="1" stopColor="rgba(59,130,246,0)" />
          </linearGradient>
        </defs>
        <rect width="200" height="120" fill={`url(#pv-grid-${type})`} />
        {type === 'telemetry' && (
          <g>
            <rect x="8" y="8" width="56" height="104" fill="#081426" stroke="rgb(var(--c-line))" strokeWidth="0.6" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <g key={i}>
                <circle cx="16" cy={20 + i * 11} r="2" fill={['#00B7FF', '#087BFF', '#7DD3FC'][i % 3]} />
                <rect x="22" y={18.5 + i * 11} width={28 - (i % 3) * 6} height="3" fill="rgb(var(--c-muted))" opacity="0.5" />
              </g>
            ))}
            <rect x="70" y="8" width="122" height="50" fill="#081426" stroke="rgb(var(--c-line))" strokeWidth="0.6" />
            <polyline points="74,48 86,30 98,38 110,20 122,34 134,26 146,40 158,22 170,30 186,18" fill="none" stroke="#087BFF" strokeWidth="1.2" />
            <polyline points="74,52 86,42 98,46 110,34 122,44 134,38 146,48 158,36 170,42 186,32" fill="none" stroke="#7DD3FC" strokeWidth="1" opacity="0.8" />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${92 + i * 36} 88)`}>
                <circle r="16" fill="none" stroke="rgb(var(--c-line))" strokeWidth="3" />
                <circle r="16" fill="none" stroke={['#7DD3FC', '#00B7FF', '#087BFF'][i]} strokeWidth="3" strokeDasharray={`${50 + i * 15} 200`} transform="rotate(-90)" />
              </g>
            ))}
          </g>
        )}
        {type === 'strategy' && (
          <g>
            <path d="M10 70 C30 40 40 60 55 50 S80 20 95 45 S120 70 135 60 S165 85 190 95 L190 112 L10 112 Z" fill="url(#pv-area)" />
            <path d="M10 70 C30 40 40 60 55 50 S80 20 95 45 S120 70 135 60 S165 85 190 95" fill="none" stroke="#00B7FF" strokeWidth="1.4" />
            <path d="M10 80 C40 76 70 74 100 80 S160 92 190 100" fill="none" stroke="#087BFF" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="100" y1="10" x2="100" y2="112" stroke="#7DD3FC" strokeWidth="0.8" strokeDasharray="2 2" />
            <text x="103" y="18" fontSize="6" fill="#7DD3FC" fontFamily="JetBrains Mono">PIT</text>
          </g>
        )}
        {type === 'assistant' && (
          <g fontFamily="JetBrains Mono" fontSize="5">
            <rect x="10" y="10" width="34" height="100" fill="#081426" stroke="rgb(var(--c-line))" strokeWidth="0.6" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x="15" y={18 + i * 12} width="24" height="6" fill="rgb(var(--c-line))" />
            ))}
            <rect x="52" y="12" width="96" height="16" rx="2" fill="#0D1D34" />
            <rect x="57" y="17" width="70" height="2.5" fill="rgb(var(--c-muted))" opacity="0.6" />
            <rect x="57" y="22" width="50" height="2.5" fill="rgb(var(--c-muted))" opacity="0.4" />
            <rect x="92" y="36" width="98" height="30" rx="2" fill="#087BFF" opacity="0.18" stroke="#087BFF" strokeWidth="0.5" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x="97" y={42 + i * 5.5} width={80 - i * 12} height="2.5" fill="#f5f5f5" opacity="0.55" />
            ))}
            <rect x="52" y="74" width="80" height="14" rx="2" fill="#0D1D34" />
            <rect x="57" y="79" width="60" height="2.5" fill="rgb(var(--c-muted))" opacity="0.6" />
            <rect x="52" y="98" width="138" height="12" rx="2" fill="none" stroke="rgb(var(--c-line))" />
            <text x="57" y="106" fill="rgb(var(--c-muted))">ask the race engineer…</text>
          </g>
        )}
        {type === 'explorer' && (
          <g fill="none" stroke="rgb(var(--c-muted))" strokeWidth="0.7" opacity="0.95">
            <path d="M18 70 L60 64 L92 54 L120 52 L150 56 L176 50 L184 62 L176 70 L130 74 L80 76 L40 78 Z" />
            <path d="M92 54 L104 44 L118 44 L124 52" />
            <path d="M150 56 L154 40 L186 38 L184 50" />
            <path d="M12 76 L46 72 L48 80 L14 82 Z" />
            <circle cx="52" cy="80" r="14" />
            <circle cx="52" cy="80" r="8" />
            <circle cx="156" cy="78" r="15" />
            <circle cx="156" cy="78" r="9" />
            <path d="M60 64 L64 50 M120 52 L118 66 M80 76 L120 74" strokeDasharray="2 2" />
            <circle cx="104" cy="46" r="2.5" fill="#087BFF" stroke="none" />
            <circle cx="30" cy="76" r="2.5" fill="#087BFF" stroke="none" />
            <circle cx="170" cy="44" r="2.5" fill="#087BFF" stroke="none" />
          </g>
        )}
      </svg>
      <span className={`absolute bottom-1 right-1.5 font-mono uppercase tracking-wider text-muted/70 ${large ? 'text-[10px]' : 'text-[7px]'}`}>Illustration</span>
    </div>
  );
}
