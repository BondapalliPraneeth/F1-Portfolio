/**
 * Original vector illustration of a driver seen from behind (helmet + race suit).
 * Replace with your own photo by swapping this component for an <img>.
 */
export function DriverIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 300" className={className} role="img" aria-label="Illustration of a racing driver in helmet and race suit">
      <defs>
        <radialGradient id="drv-glow" cx="0.5" cy="0.55" r="0.55">
          <stop offset="0" stopColor="rgba(8,123,255,0.55)" />
          <stop offset="1" stopColor="rgba(8,123,255,0)" />
        </radialGradient>
        <linearGradient id="drv-helmet" x1="0.2" x2="0.9" y1="0" y2="1">
          <stop offset="0" stopColor="#2b2d33" />
          <stop offset="0.45" stopColor="#0d0e10" />
          <stop offset="1" stopColor="#030303" />
        </linearGradient>
        <linearGradient id="drv-suit" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1a1b1f" />
          <stop offset="1" stopColor="#060607" />
        </linearGradient>
        <linearGradient id="drv-visor" x1="0" x2="1">
          <stop offset="0" stopColor="#3a0000" />
          <stop offset="0.6" stopColor="#087BFF" />
          <stop offset="1" stopColor="#7DD3FC" />
        </linearGradient>
      </defs>
      <ellipse cx="170" cy="170" rx="160" ry="130" fill="url(#drv-glow)" />
      {/* shoulders */}
      <path d="M30 300 C40 230 90 205 160 200 C230 205 285 230 300 300 Z" fill="url(#drv-suit)" />
      <path d="M60 300 C70 250 105 228 160 224 L160 300 Z" fill="#000" opacity="0.35" />
      <path d="M232 214 C262 226 284 252 292 300 L268 300 C262 262 246 238 222 224 Z" fill="#087BFF" />
      <path d="M95 218 C80 230 66 255 60 300 L74 300 C80 260 92 238 108 224 Z" fill="#b30400" opacity="0.8" />
      {/* HANS / collar */}
      <path d="M110 205 C130 188 195 186 220 205 L212 222 C190 210 140 210 118 222 Z" fill="#111214" />
      {/* helmet */}
      <path d="M95 120 C95 62 140 30 182 34 C232 38 260 82 252 134 C248 170 226 196 186 202 L128 202 C108 196 96 170 95 120 Z" fill="url(#drv-helmet)" />
      <path d="M182 34 C220 38 246 66 252 100 C230 70 205 55 172 52 Z" fill="#fff" opacity="0.12" />
      {/* visor */}
      <path d="M200 92 C226 92 248 104 252 120 C250 140 238 150 220 150 C206 150 196 140 194 122 Z" fill="url(#drv-visor)" opacity="0.9" />
      {/* blue helmet stripes */}
      <path d="M100 136 C130 120 170 118 214 130 L210 142 C168 132 132 134 103 148 Z" fill="#087BFF" />
      <path d="M118 70 C140 52 170 46 196 48 L190 58 C166 58 144 64 126 78 Z" fill="#087BFF" opacity="0.9" />
      {/* original mark on the back of the suit */}
      <g transform="translate(150 246) scale(0.9)" fill="#087BFF">
        <path d="M8 32 L26 4 Q28 0 33 0 H96 L90 9 H38 Q34 9 32 12 L19 32 Z" />
        <path d="M30 32 L39 18 Q41 15 45 15 H84 L78 24 H51 L46 32 Z" />
      </g>
    </svg>
  );
}
