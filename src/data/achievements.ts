import { profile } from './profile';
import { projects } from './projects';

/**
 * Verified milestones only. Each item is backed by the profile, experience or
 * project data elsewhere in this folder. Add real items only.
 */
export type Achievement = { code: string; title: string; detail: string; meta: string; href?: string };

const live = projects.filter((p) => p.status === 'live');

export const achievements: Achievement[] = [
  {
    code: 'EDU',
    title: profile.education.degree,
    detail: `Graduated from ${profile.education.institution}.`,
    meta: profile.education.graduated,
  },
  {
    code: 'EXP',
    title: 'AI Engineering Internship',
    detail: 'AI Engineering Intern at Farm Vaidya AI Tech Private Limited.',
    meta: 'May 2026 – Oct 2026',
    href: '/experience',
  },
  {
    code: 'LIVE',
    title: `${live.length} F1 applications deployed publicly`,
    detail: `${live.map((p) => p.codename ?? p.title).join(' and ')} are live and open to try.`,
    meta: 'Public deployments',
    href: '/projects',
  },
  {
    code: 'LAB',
    title: `${projects.length} F1 engineering projects with automated tests`,
    detail: 'Telemetry, race strategy, AI race engineering and 3D visualisation, each with its own test suite.',
    meta: 'Open source on GitHub',
    href: '/projects',
  },
];

/**
 * PLACEHOLDER: add real certifications here, e.g.
 * { name: 'Certificate name', issuer: 'Issuer', year: '2026', url: 'https://...' }
 * The certifications block stays hidden while this list is empty.
 */
export const certifications: Array<{ name: string; issuer: string; year: string; url?: string }> = [];
