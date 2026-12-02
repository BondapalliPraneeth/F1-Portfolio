import { projects } from '../../data/projects';
import { AngledButton } from '../ui/AngledButton';
import { SectionLabel } from '../ui/SectionLabel';
import { ProjectCard } from '../projects/ProjectCard';
import { Reveal } from '../animations/Reveal';

/** SCENE D: the project garage row. */
export function GarageStrip() {
  return (
    <section id="scene-garage" aria-labelledby="garage-title" className="relative overflow-hidden bg-ink">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[linear-gradient(180deg,rgba(23,27,33,0.6),transparent_70%)]" />
      <div className="container-x relative py-14 lg:py-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel className="!text-xs">Project garage</SectionLabel>
              <h2 id="garage-title" className="mt-2 font-heading text-[26px] font-semibold sm:text-[32px]">
                Innovative Projects. Real-World <span className="text-race">Impact.</span>
              </h2>
            </div>
            <AngledButton to="/projects" variant="outlineRed" size="sm" arrow>
              View all projects
            </AngledButton>
          </div>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08} className="h-full">
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
