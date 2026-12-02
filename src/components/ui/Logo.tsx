/**
 * Original speed-mark logo (not the Formula 1 trademark).
 * Swap this SVG for your own mark at any time.
 */
export function LogoMark({ className = 'h-7 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 32" className={className} aria-hidden="true">
      <path d="M8 32 L26 4 Q28 0 33 0 H96 L90 9 H38 Q34 9 32 12 L19 32 Z" fill="rgb(var(--c-accent))" />
      <path d="M30 32 L39 18 Q41 15 45 15 H84 L78 24 H51 L46 32 Z" fill="rgb(var(--c-accent))" />
      <path d="M0 32 L20 1 H26 L6 32 Z" fill="rgb(var(--c-accent))" opacity="0.55" />
    </svg>
  );
}
