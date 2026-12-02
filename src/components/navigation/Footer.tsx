import { Link, useLocation, useNavigate } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { intro } from '../../hooks/useIntro';
import { scrollToTop } from '../../hooks/useSmoothScroll';
import { navItems, profile } from '../../data/profile';
import { LogoMark } from '../ui/Logo';
import { GithubIcon, LinkedinIcon } from '../ui/Icons';
import { QualitySelector } from '../ui/QualitySelector';

export function Footer() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const replay = () => {
    if (pathname !== '/') navigate('/');
    scrollToTop();
    intro.replay();
  };
  return (
    <footer className="relative border-t border-line/60 bg-ink">
      <div className="container-x grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            <LogoMark className="h-6 w-auto" />
            <span className="font-heading text-sm font-bold tracking-[0.14em]">{profile.shortName.toUpperCase()}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            AI & Software Engineer · Motorsport Data Analytics. Based in {profile.location}.
          </p>
          <p className="label-mono mt-6 !text-[10px] !tracking-[0.12em]">
            Independent portfolio. Not affiliated with Formula 1 or any racing team.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="label-mono mb-4">Navigate</p>
          <ul className="grid grid-cols-2 gap-y-2 text-sm">
            {navItems.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="text-paper/80 transition-colors hover:text-race">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="label-mono mb-4">Connect</p>
          <div className="flex gap-4">
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="text-paper/80 hover:text-race"><GithubIcon /></a>
            <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-paper/80 hover:text-race"><LinkedinIcon /></a>
          </div>
          <button
            type="button"
            onClick={replay}
            className="mt-6 inline-flex items-center gap-2 border border-line px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/85 transition-colors hover:border-race hover:text-race"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Replay intro
          </button>
          <div className="mt-6">
            <p className="label-mono mb-2">3D graphics quality</p>
            <QualitySelector />
          </div>
        </div>
      </div>
      <div className="border-t border-line/40">
        <div className="container-x flex flex-col justify-between gap-2 py-5 font-mono text-[11px] text-muted sm:flex-row">
          <span>© {new Date().getFullYear()} {profile.fullName}</span>
          <span>Engineered for performance · Built with React, Three.js &amp; GSAP</span>
        </div>
      </div>
    </footer>
  );
}
