import type { ReactNode } from 'react';

/** The "//// LABEL" marker used above every section heading. */
export function Slashes({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex gap-[3px] ${className}`}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="block h-[11px] w-[3px] -skew-x-[30deg] bg-race" />
      ))}
    </span>
  );
}

export function SectionLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex items-center gap-3 font-heading text-[13px] font-medium uppercase tracking-[0.08em] text-paper/90 ${className}`}>
      <Slashes />
      {children}
    </p>
  );
}
