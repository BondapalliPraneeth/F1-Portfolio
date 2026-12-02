import { Link } from 'react-router-dom';
import { ArrowUpRight, Github } from 'lucide-react';
import { projects, statusMeta } from '../../data/projects';
import { SectionLabel } from '../ui/SectionLabel';

/** Compact links from the showcase to the four real engineering projects. */
export function EngineeringProjects() {
  return (
    <section aria-labelledby="eng-projects" className="container-x py-16 sm:py-20">
      <SectionLabel>From the paddock to the code</SectionLabel>
      <h2 id="eng-projects" className="mt-3 max-w-2xl font-heading text-2xl font-semibold text-paper sm:text-3xl">
        The engineering projects I've built around Formula 1 data
      </h2>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {projects.map((p) => {
          const s = statusMeta[p.status];
          return (
            <li key={p.slug} className="panel flex flex-col p-5">
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} /> {p.index} · {s.label}
              </p>
              <h3 className="mt-2 font-heading text-base font-semibold text-paper">{p.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{p.blurb}</p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em]">
                <Link to={`/projects/${p.slug}`} className="flex items-center gap-1 text-race hover:text-paper">
                  Case study <ArrowUpRight size={13} />
                </Link>
                <a href={p.repoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-paper/80 hover:text-paper">
                  <Github size={13} /> Source
                </a>
                {p.liveUrl && (
                  <a href={p.liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-paper/80 hover:text-paper">
                    Live app <ArrowUpRight size={13} />
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
