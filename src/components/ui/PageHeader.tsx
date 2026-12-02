import type { ReactNode } from 'react';
import { SectionLabel } from './SectionLabel';
import { Reveal } from '../animations/Reveal';

/** Shared header for the inner pages. */
export function PageHeader({ label, title, accent, children, code }: { label: string; title: string; accent?: string; children?: ReactNode; code: string }) {
  return (
    <header className="relative overflow-hidden border-b border-line/60 pb-12 pt-[calc(var(--nav-h,68px)+56px)] sm:pb-16">
      <div className="tech-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="pointer-events-none absolute -right-40 top-0 h-[420px] w-[620px] rounded-full bg-race/10 blur-[120px]" />
      <div className="container-x relative">
        <Reveal>
          <div className="mb-6 flex items-center justify-between">
            <SectionLabel>{label}</SectionLabel>
            <span className="label-mono hidden sm:block">{code}</span>
          </div>
          <h1 className="max-w-5xl font-heading text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            {title} {accent && <span className="text-race">{accent}</span>}
          </h1>
          {children && <div className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{children}</div>}
        </Reveal>
      </div>
    </header>
  );
}
