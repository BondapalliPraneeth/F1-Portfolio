import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '../../data/projects';
import { StatusBadge } from '../ui/StatusBadge';
import { ProjectVisual } from './ProjectVisual';

/** Compact garage card used in the homepage project row (matches the reference image). */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }} className="h-full">
      <Link
        to={`/projects/${project.slug}`}
        className="group relative grid h-full grid-cols-[1fr_auto] gap-4 overflow-hidden rounded-[3px] border border-line/80 bg-gradient-to-br from-surface/70 to-ink2/90 p-5 transition-colors hover:border-race/70"
      >
        <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-race transition-transform duration-500 group-hover:scale-x-100" />
        <div className="min-w-0">
          <StatusBadge status={project.status} />
          <h3 className="mt-3 font-heading text-lg font-semibold leading-tight text-paper xl:text-xl">
            {project.shortTitle[0]}
            <br />
            {project.shortTitle[1]}
          </h3>
          <p className="mt-3 text-[13px] leading-snug text-muted">{project.blurb}</p>
        </div>
        <div className="flex flex-col items-end justify-between">
          <ProjectVisual type={project.visual} className="h-[84px] w-[132px] xl:w-[150px]" />
          <ArrowUpRight className="mt-2 h-4 w-4 text-muted transition-colors group-hover:text-race" aria-hidden />
        </div>
      </Link>
    </motion.div>
  );
}
