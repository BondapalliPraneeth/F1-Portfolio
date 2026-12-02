import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Info } from 'lucide-react';
import { getProject, projects, statusMeta } from '../data/projects';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { SectionLabel } from '../components/ui/SectionLabel';
import { AngledButton } from '../components/ui/AngledButton';
import { GithubIcon } from '../components/ui/Icons';
import { ProjectVisual } from '../components/projects/ProjectVisual';
import { Reveal } from '../components/animations/Reveal';
import { Scene3D } from '../components/hero/Scene3D';
import { hotspots, inspectViews, rig, setRigPose, type Hotspot } from '../three/store';
import { usePageMeta } from '../hooks/usePageMeta';
import NotFound from './NotFound';

/** Interactive preview for the 3D explorer project, reusing the homepage car. */
function ExplorerPreview() {
  const [selected, setSelected] = useState<Hotspot | null>(null);

  useEffect(() => {
    setRigPose(inspectViews.overview);
    rig.light = 1;
    rig.carYaw = 0;
  }, []);

  return (
    <div className="relative h-[460px] overflow-hidden border border-line/60 bg-ink sm:h-[560px]" data-lenis-prevent>
      <Scene3D inspect frame="center" selectedHotspot={selected?.id ?? null} onSelectHotspot={setSelected} />
      <p className="label-mono pointer-events-none absolute left-4 top-4 bg-ink/70 px-2 py-1">Preview · drag to rotate · scroll to zoom</p>
      {selected && (
        <div className="absolute bottom-4 left-4 right-4 max-w-sm border-l-2 border-race bg-ink/90 p-4 backdrop-blur sm:right-auto">
          <p className="font-heading font-semibold">{selected.title}</p>
          <p className="mt-2 text-sm text-muted">{selected.body}</p>
          <button type="button" onClick={() => setSelected(null)} className="label-mono mt-3 hover:!text-paper">
            Close
          </button>
        </div>
      )}
      <p className="sr-only">
        Explorable components: {hotspots.map((h) => h.title).join(', ')}.
      </p>
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProject(slug);
  usePageMeta(project?.title ?? 'Project not found', project?.intro);
  if (!project) return <NotFound />;

  const i = projects.indexOf(project);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];

  return (
    <>
      <PageHeader label={`Project ${project.index}`} code={statusMeta[project.status].label.toUpperCase()} title={project.title}>
        <StatusBadge status={project.status} className="mb-4" />
        {project.codename && <p className="label-mono mb-3 !text-race">{project.codename}</p>}
        <p>{project.intro}</p>
        <p className="mt-3 font-mono text-xs text-muted">{statusMeta[project.status].note}</p>
      </PageHeader>

      <section className="container-x grid gap-12 py-14 lg:grid-cols-12 lg:py-20">
        <div className="space-y-14 lg:col-span-8">
          {project.slug === '3d-car-explorer' ? (
            <Reveal>
              <SectionLabel>Interactive preview</SectionLabel>
              <p className="mt-3 text-sm text-muted">
                A small taste of the idea, built with the original car used on this site&apos;s homepage. The full ApexVision 3D app, with 20
                components, damage simulation and engineering charts, is in the repository.
              </p>
              <div className="mt-6">
                <ExplorerPreview />
              </div>
            </Reveal>
          ) : (
            <Reveal>
              {project.screenshots?.[0] ? (
                <img
                  src={project.screenshots[0].src}
                  alt={`${project.title}: ${project.screenshots[0].caption}`}
                  className="w-full border border-line/60"
                />
              ) : (
                <div className="panel p-6 sm:p-10">
                  <ProjectVisual type={project.visual} large className="h-64 w-full sm:h-80" />
                </div>
              )}
            </Reveal>
          )}

          <Reveal>
            <SectionLabel>{project.objectivesLabel}</SectionLabel>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {project.objectives.map((o, k) => (
                <li key={o} className="flex gap-4 border border-line/60 bg-ink2 p-4">
                  <span className="font-mono text-xs text-race">{String(k + 1).padStart(2, '0')}</span>
                  <span className="text-sm text-paper/85">{o}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          {project.results && (
            <Reveal>
              <SectionLabel>Measured results</SectionLabel>
              <ul className="mt-6 grid gap-3 sm:grid-cols-3">
                {project.results.map((r) => (
                  <li key={r.label} className="clip-corner border border-line/60 bg-ink2 p-5">
                    <p className="font-heading text-3xl font-bold text-paper">{r.value}</p>
                    <p className="mt-2 text-sm text-muted">{r.label}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-mono text-xs text-muted">Figures quoted from the project&apos;s own README and evaluation reports.</p>
            </Reveal>
          )}

          {project.screenshots && project.screenshots.length > 0 && (
            <Reveal>
              <SectionLabel>Screenshots</SectionLabel>
              <p className="mt-3 text-sm text-muted">Real captures of the running application. Select one to open it at full size.</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {project.screenshots.map((shot) => (
                  <figure key={shot.src} className="group border border-line/60 bg-ink2">
                    <a href={shot.src} target="_blank" rel="noreferrer" className="block overflow-hidden">
                      <img
                        src={shot.src}
                        alt={`${project.title}: ${shot.caption}`}
                        loading="lazy"
                        decoding="async"
                        className="aspect-video w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </a>
                    <figcaption className="border-t border-line/60 px-4 py-3 font-mono text-xs text-paper/75">{shot.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </Reveal>
          )}

          {project.disclaimer && (
            <Reveal>
              <div className="flex gap-3 border-l-2 border-race bg-ink2 p-4 text-sm text-paper/80">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-race" aria-hidden />
                <p>{project.disclaimer}</p>
              </div>
            </Reveal>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="panel clip-corner space-y-8 p-6 lg:sticky lg:top-28">
            <div>
              <p className="label-mono">Technology stack</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <li key={s} className="border border-line px-2 py-1 font-mono text-xs text-paper/80">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-3">
              <p className="label-mono">Links</p>
              {project.liveUrl ? (
                <AngledButton href={project.liveUrl} size="sm" className="w-full justify-center">
                  Visit live project <ExternalLink className="h-4 w-4" aria-hidden />
                </AngledButton>
              ) : (
                <p className="text-sm text-muted">No public deployment yet. The repository explains how to run it locally.</p>
              )}
              {project.repoUrl ? (
                <AngledButton href={project.repoUrl} variant="outline" size="sm" className="w-full justify-center">
                  <GithubIcon className="h-4 w-4" /> Repository
                </AngledButton>
              ) : (
                <p className="text-sm text-muted">Repository link coming soon.</p>
              )}
              {project.apiDocsUrl && (
                <AngledButton href={project.apiDocsUrl} variant="outline" size="sm" className="w-full justify-center">
                  <BookOpen className="h-4 w-4" aria-hidden /> API docs
                </AngledButton>
              )}
            </div>
          </div>
        </aside>
      </section>

      <nav aria-label="Other projects" className="border-t border-line/60">
        <div className="container-x grid grid-cols-2 gap-4 py-8">
          <Link to={`/projects/${prev.slug}`} className="group flex flex-col gap-1">
            <span className="label-mono flex items-center gap-2"><ArrowLeft className="h-3 w-3" /> Previous</span>
            <span className="font-heading text-sm font-semibold group-hover:text-race sm:text-lg">{prev.title}</span>
          </Link>
          <Link to={`/projects/${next.slug}`} className="group flex flex-col items-end gap-1 text-right">
            <span className="label-mono flex items-center gap-2">Next <ArrowRight className="h-3 w-3" /></span>
            <span className="font-heading text-sm font-semibold group-hover:text-race sm:text-lg">{next.title}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
