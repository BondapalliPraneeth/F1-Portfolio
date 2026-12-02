/**
 * Static 2D fallback shown when WebGL is unavailable or the 3D scene fails.
 * An original vector illustration of the same stylised car in its garage.
 */
export function CarFallback({ className = '' }: { className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden bg-ink ${className}`} role="img" aria-label="Illustration of a blue Formula 1-inspired car in a dark garage">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_62%_38%,rgba(8,123,255,0.35),transparent_45%),radial-gradient(ellipse_at_62%_88%,rgba(8,123,255,0.25),transparent_55%)]" />
      <div className="tech-grid absolute inset-0 opacity-50 [mask-image:linear-gradient(to_top,black,transparent_70%)]" />
      <svg viewBox="0 0 1000 560" className="absolute bottom-[6%] right-[-4%] w-[min(1100px,92%)] lg:right-[2%] lg:w-[62%]" aria-hidden="true">
        <defs>
          <linearGradient id="fb-paint" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#4FB4FF" />
            <stop offset="0.5" stopColor="#0A63E0" />
            <stop offset="1" stopColor="#032A63" />
          </linearGradient>
          <linearGradient id="fb-tyre" x1="0" x2="1">
            <stop offset="0" stopColor="#050505" />
            <stop offset="0.5" stopColor="#1d1d1f" />
            <stop offset="1" stopColor="#050505" />
          </linearGradient>
          <radialGradient id="fb-floor" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="rgba(8,123,255,0.55)" />
            <stop offset="1" stopColor="rgba(8,123,255,0)" />
          </radialGradient>
        </defs>
        <ellipse cx="500" cy="500" rx="470" ry="46" fill="url(#fb-floor)" />
        <ellipse cx="500" cy="492" rx="400" ry="22" fill="#000" opacity="0.8" />
        {/* rear wing */}
        <path d="M300 130 h400 l-10 46 h-380 z" fill="#111" stroke="#2a2a2a" />
        <path d="M310 118 h380 l-6 18 h-368 z" fill="url(#fb-paint)" />
        <rect x="292" y="118" width="18" height="190" fill="#0d0d0d" />
        <rect x="690" y="118" width="18" height="190" fill="#0d0d0d" />
        {/* rear tyres */}
        <rect x="170" y="260" width="140" height="230" rx="34" fill="url(#fb-tyre)" />
        <rect x="690" y="260" width="140" height="230" rx="34" fill="url(#fb-tyre)" />
        {/* body */}
        <path d="M330 360 Q350 250 440 225 L470 190 h60 l30 35 Q650 250 670 360 L640 430 H360 Z" fill="url(#fb-paint)" />
        <path d="M455 230 h90 l-12 -40 h-66 z" fill="#0b0b0b" />
        <path d="M430 260 Q500 220 570 260" stroke="#111" strokeWidth="16" fill="none" />
        <circle cx="500" cy="255" r="22" fill="#f5f5f5" />
        <path d="M480 252 h40 v10 h-40 z" fill="#050505" />
        {/* sidepods */}
        <path d="M300 330 h80 l10 90 h-100 z" fill="#0650B8" />
        <path d="M700 330 h-80 l-10 90 h100 z" fill="#0650B8" />
        <rect x="312" y="338" width="56" height="30" rx="8" fill="#060606" />
        <rect x="632" y="338" width="56" height="30" rx="8" fill="#060606" />
        {/* front tyres */}
        <rect x="200" y="330" width="110" height="170" rx="28" fill="url(#fb-tyre)" />
        <rect x="690" y="330" width="110" height="170" rx="28" fill="url(#fb-tyre)" />
        <rect x="212" y="400" width="86" height="8" fill="#087BFF" />
        <rect x="702" y="400" width="86" height="8" fill="#087BFF" />
        {/* nose + front wing */}
        <path d="M465 300 h70 l-10 170 h-50 z" fill="url(#fb-paint)" />
        <path d="M150 470 Q500 430 850 470 L840 500 Q500 470 160 500 Z" fill="#141414" />
        <path d="M170 455 Q500 420 830 455 L826 466 Q500 435 174 466 Z" fill="#087BFF" />
        <rect x="150" y="440" width="14" height="66" fill="#0e0e0e" />
        <rect x="836" y="440" width="14" height="66" fill="#0e0e0e" />
      </svg>
      <p className="absolute bottom-3 right-4 font-mono text-[10px] uppercase tracking-widest text-muted/70">2D mode · 3D unavailable on this device</p>
    </div>
  );
}
