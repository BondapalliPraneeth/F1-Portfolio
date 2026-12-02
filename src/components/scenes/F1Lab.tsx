import { useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { projects, statusMeta } from '../../data/projects';
import { SectionLabel } from '../ui/SectionLabel';
import { StatusBadge } from '../ui/StatusBadge';
import { ProjectVisual } from '../projects/ProjectVisual';
import { Reveal } from '../animations/Reveal';

/** F1 PROJECTS: a pit-wall style deep dive, one project per tab. */
export function F1Lab() {
  const [active, setActive] = useState(0);
  const p = projects[active];
  const shot = p.screenshots?.[0];

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const n = (active + (e.key === 'ArrowRight' ? 1 : projects.length - 1)) % projects.length;
    setActive(n);
    document.getElementById(`lab-tab-${n}`)?.focus();
  };

  return (
    <section id="scene-lab" aria-labelledby="lab-title" className="relative overflow-hidden border-t border-line/50 bg-ink2">
      <div className="tech-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="container-x relative py-16 lg:py-20">
        <Reveal>
          <SectionLabel className="!text-xs">F1 engineering lab</SectionLabel>
          <h2 id="lab-title" className="mt-2 font-heading text-[26px] font-semibold sm:text-[32px]">
            Pit wall: <span className="text-race">four F1 builds</span>, measured.
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-muted">
            Personal projects built on public Formula 1 data. Results are quoted from each project&apos;s own tests and evaluation, and
            screenshots are real captures.
          </p>
        </Reveal>

        <div role="tablist" aria-label="F1 projects" onKeyDown={onKey} className="mt-8 flex gap-2 overflow-x-auto pb-1">
          {projects.map((x, i) => (
            <button
              key={x.slug}
              id={`lab-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls="lab-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`clip-angle-sm shrink-0 px-5 py-2.5 text-left transition-colors ${
                i === active ? 'bg-race text-white' : 'bg-surface text-muted hover:text-paper'
              }`}
            >
              <span className="block font-mono text-[10px] tracking-[0.18em] opacity-80">{x.index}</span>
              <span className="block whitespace-nowrap font-heading text-sm font-semibold">{x.codename ?? x.shortTitle.join(' ')}</span>
            </button>
          ))}
        </div>

        <div id="lab-panel" role="tabpanel" aria-labelledby={`lab-tab-${active}`} key={p.slug} className="lab-panel mt-6 grid gap-6 lg:grid-cols-12">
          <div className="relative overflow-hidden border border-line/60 bg-ink lg:col-span-7">
            {shot ? (
              <img src={shot.src} alt={`${p.title}: ${shot.caption}`} loading="lazy" decoding="async" className="aspect-video w-full object-cover object-top" />
            ) : (
              <div className="flex aspect-video items-center justify-center p-8">
                <ProjectVisual type={p.visual} large className="h-full w-full" />
              </div>
            )}
            <span className="absolute left-3 top-3 bg-ink/80 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ice backdrop-blur">
              {shot ? 'Screenshot' : 'Illustration'}
            </span>
          </div>

          <div className="panel clip-corner flex flex-col p-6 lg:col-span-5">
            <StatusBadge status={p.status} />
            <h3 className="mt-3 font-heading text-2xl font-semibold">{p.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">{p.blurb}</p>
            {p.results && (
              <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-line/60 py-5">
                {p.results.map((r) => (
                  <div key={r.label}>
                    <dt className="sr-only">{r.label}</dt>
                    <dd className="font-heading text-xl font-bold text-paper sm:text-2xl">{r.value}</dd>
                    <dd aria-hidden className="mt-1 text-[11px] leading-snug text-muted">{r.label}</dd>
                  </div>
                ))}
              </dl>
            )}
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {p.stack.slice(0, 7).map((s) => (
                <li key={s} className="border border-line px-2 py-0.5 font-mono text-[10px] text-paper/70">
                  {s}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-6 font-heading text-sm font-semibold uppercase tracking-wider">
              <Link to={`/projects/${p.slug}`} className="inline-flex items-center gap-2 hover:text-race">
                Project file <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              {p.liveUrl && (
                <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-accent2 hover:text-ice">
                  Live app <ExternalLink className="h-4 w-4" aria-hidden />
                </a>
              )}
            </div>
            <p className="mt-4 font-mono text-[10px] text-muted/80">{statusMeta[p.status].note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
