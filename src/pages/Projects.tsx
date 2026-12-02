import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ProjectVisual } from '../components/projects/ProjectVisual';
import { projects, statusMeta, type ProjectStatus } from '../data/projects';
import { usePageMeta } from '../hooks/usePageMeta';

// Only offer filters for statuses that at least one project actually has.
const filters: Array<{ id: 'all' | ProjectStatus; label: string }> = [
  { id: 'all', label: 'All' },
  ...(Object.keys(statusMeta) as ProjectStatus[])
    .filter((s) => projects.some((p) => p.status === s))
    .map((s) => ({ id: s, label: statusMeta[s].label })),
];

export default function Projects() {
  usePageMeta('Projects', 'Project garage: F1 telemetry analytics, race strategy prediction, an AI race engineer assistant and a 3D car explorer.');
  const [filter, setFilter] = useState<'all' | ProjectStatus>('all');
  const list = projects.filter((p) => filter === 'all' || p.status === filter);

  return (
    <>
      <PageHeader label="Project garage" code="PIT LANE" title="Innovative Projects. Real-World" accent="Impact.">
        Each project is labelled honestly with its status and links to its source code. Every metric quoted comes from the project's own tests and evaluation.
      </PageHeader>
      <section className="container-x py-12 lg:py-16">
        <div role="group" aria-label="Filter projects by status" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`clip-angle-sm px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                filter === f.id ? 'bg-race text-white' : 'bg-surface text-muted hover:text-paper'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <motion.div layout className="mt-8 grid gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <motion.article
                layout
                key={p.slug}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3 }}
                className="group panel clip-corner flex flex-col overflow-hidden transition-colors hover:border-race/60"
              >
                <div className="relative border-b border-line/60 bg-ink p-6">
                  {p.screenshots?.[0] ? (
                    <img
                      src={p.screenshots[0].src}
                      alt={`${p.title}: ${p.screenshots[0].caption}`}
                      loading="lazy"
                      decoding="async"
                      className="h-48 w-full border border-line/60 object-cover object-top"
                    />
                  ) : (
                    <ProjectVisual type={p.visual} large className="h-48 w-full" />
                  )}
                  <span className="absolute left-6 top-5 font-mono text-xs text-muted">{p.index}</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <StatusBadge status={p.status} />
                  <h2 className="mt-3 font-heading text-2xl font-semibold">{p.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{p.intro}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {p.stack.map((s) => (
                      <li key={s} className="border border-line px-2 py-1 font-mono text-[11px] text-paper/70">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={`/projects/${p.slug}`}
                    className="mt-auto inline-flex items-center gap-2 pt-6 font-heading text-sm font-semibold uppercase tracking-wider text-paper hover:text-race"
                  >
                    Open project file <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </Link>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>
    </>
  );
}
