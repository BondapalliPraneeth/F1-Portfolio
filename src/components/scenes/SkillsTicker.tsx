import { Link } from 'react-router-dom';
import { skillGroups } from '../../data/skills';
import { SectionLabel } from '../ui/SectionLabel';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/** Scene 04: a pit-wall style marquee of the technical toolkit. */
export function SkillsTicker() {
  const reduced = useReducedMotion();
  const items = skillGroups.flatMap((g) => g.items.map((i) => ({ i, g: g.code })));
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {items.map(({ i, g }) => (
        <span key={`${g}-${i}`} className="flex items-center gap-3 whitespace-nowrap">
          <span className="font-mono text-[10px] text-race">{g}</span>
          <span className="font-heading text-2xl font-semibold uppercase text-paper/85 sm:text-3xl">{i}</span>
        </span>
      ))}
    </div>
  );

  return (
    <section id="scene-skills" aria-labelledby="skills-title" className="relative border-y border-line/60 bg-ink2 py-12">
      <div className="container-x mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel>Technical toolkit</SectionLabel>
          <h2 id="skills-title" className="mt-2 font-heading text-[26px] font-semibold sm:text-[32px]">
            The systems I build <span className="text-race">with.</span>
          </h2>
        </div>
        <Link to="/skills" className="label-mono !text-paper underline decoration-race underline-offset-4 hover:!text-race">
          Open skills dashboard →
        </Link>
      </div>
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]" aria-hidden={!reduced}>
        {reduced ? (
          <div className="container-x flex flex-wrap gap-x-8 gap-y-3">{row}</div>
        ) : (
          <div className="flex w-max animate-[marquee_60s_linear_infinite] hover:[animation-play-state:paused]">
            {row}
            {row}
          </div>
        )}
      </div>
      {!reduced && (
        <ul className="sr-only">
          {items.map(({ i, g }) => (
            <li key={`sr-${g}-${i}`}>{i}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
