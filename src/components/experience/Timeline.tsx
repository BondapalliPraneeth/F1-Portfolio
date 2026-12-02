import { Briefcase, GraduationCap } from 'lucide-react';
import { timeline } from '../../data/experience';

/** Engineering timeline: compact (home) or detailed (experience page). */
export function Timeline({ detailed = false }: { detailed?: boolean }) {
  return (
    <ol className="relative">
      {timeline.map((t, i) => {
        const Icon = t.kind === 'work' ? Briefcase : GraduationCap;
        const last = i === timeline.length - 1;
        return (
          <li key={t.id} className={`relative grid grid-cols-[36px_1fr] gap-4 ${last ? '' : detailed ? 'pb-12' : 'pb-7'}`}>
            <div className="relative flex justify-center">
              {!last && <span aria-hidden className="absolute top-9 bottom-[-4px] w-px bg-gradient-to-b from-race/70 to-line" />}
              <span className={`relative z-10 grid h-8 w-8 place-items-center ${t.kind === 'work' ? 'bg-race text-white' : 'bg-transparent text-paper'} [clip-path:polygon(25%_0,75%_0,100%_50%,75%_100%,25%_100%,0_50%)]`}>
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <div>
              <p className="font-mono text-[11px] text-paper/80">{t.date}</p>
              <h3 className={`mt-1 font-heading font-semibold ${detailed ? 'text-2xl sm:text-3xl' : 'text-[15px]'}`}>{t.title}</h3>
              <p className={`${detailed ? 'mt-1 text-base text-paper/90' : 'text-[13px] text-paper/85'}`}>{t.org}</p>
              <p className={`mt-2 leading-relaxed text-muted ${detailed ? 'max-w-2xl text-base' : 'text-[13px]'}`}>{t.summary}</p>
              {detailed && t.areas && (
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Experience areas">
                  {t.areas.map((a) => (
                    <li key={a} className="border border-line bg-ink2 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-paper/90">
                      {a}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
