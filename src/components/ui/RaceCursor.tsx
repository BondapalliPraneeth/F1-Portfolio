import { useEffect, useRef } from 'react';

/**
 * Small blue ring that trails the pointer and grows over interactive elements.
 * Desktop (fine pointer) only, never for reduced motion, and it never
 * intercepts clicks. The normal system cursor stays visible.
 */
export function RaceCursor() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = ring.current;
    if (!fine || reduced || !el) return;

    let x = -100;
    let y = -100;
    let cx = x;
    let cy = y;
    let raf = 0;
    let shown = false;

    const tick = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!shown) {
        shown = true;
        cx = x;
        cy = y;
        el.style.opacity = '1';
      }
      const t = e.target as Element | null;
      el.dataset.active = t?.closest('a, button, [role="tab"], input, textarea, select, label') ? '1' : '0';
    };
    const onLeave = () => {
      shown = false;
      el.style.opacity = '0';
    };
    const onDown = () => (el.dataset.down = '1');
    const onUp = () => (el.dataset.down = '0');

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.documentElement.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <div ref={ring} aria-hidden className="race-cursor pointer-events-none fixed left-0 top-0 z-[90] opacity-0" />;
}
