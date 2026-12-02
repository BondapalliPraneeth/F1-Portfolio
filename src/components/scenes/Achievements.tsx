import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { achievements, certifications } from '../../data/achievements';
import { SectionLabel } from '../ui/SectionLabel';
import { Reveal } from '../animations/Reveal';

/** ACHIEVEMENTS: verified milestones laid out like a timing board. */
export function Achievements() {
  return (
    <section id="scene-achievements" aria-labelledby="ach-title" className="relative border-t border-line/50 bg-ink">
      <div className="container-x py-16 lg:py-20">
        <Reveal>
          <SectionLabel className="!text-xs">Achievements</SectionLabel>
          <h2 id="ach-title" className="mt-2 font-heading text-[26px] font-semibold sm:text-[32px]">
            Milestones on the <span className="text-race">timing board.</span>
          </h2>
        </Reveal>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {achievements.map((a, i) => {
            const cls = 'group panel clip-corner relative flex h-full flex-col p-6 transition-colors hover:border-race/60';
            const body = (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-race">
                    P{i + 1} · {a.code}
                  </span>
                  {a.href && <ArrowUpRight className="h-4 w-4 text-muted transition-colors group-hover:text-accent2" aria-hidden />}
                </div>
                <h3 className="mt-4 font-heading text-lg font-semibold leading-snug">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{a.detail}</p>
                <p className="mt-auto pt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-ice/80">{a.meta}</p>
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-race to-accent2 transition-transform duration-500 group-hover:scale-x-100"
                />
              </>
            );
            return (
              <li key={a.code}>
                <Reveal delay={i * 0.06} className="h-full">
                  {a.href ? (
                    <Link to={a.href} className={cls}>
                      {body}
                    </Link>
                  ) : (
                    <div className={cls}>{body}</div>
                  )}
                </Reveal>
              </li>
            );
          })}
        </ol>
        {certifications.length > 0 && (
          <div className="mt-10">
            <p className="label-mono">Certifications</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {certifications.map((c) => (
                <li key={c.name} className="border border-line/60 bg-ink2 p-4 text-sm">
                  <p className="font-semibold">
                    {c.url ? (
                      <a href={c.url} target="_blank" rel="noopener noreferrer" className="hover:text-race">
                        {c.name}
                      </a>
                    ) : (
                      c.name
                    )}
                  </p>
                  <p className="mt-1 text-muted">
                    {c.issuer} · {c.year}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
