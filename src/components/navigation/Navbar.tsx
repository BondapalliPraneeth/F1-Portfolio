import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { navItems, profile } from '../../data/profile';
import { LogoMark } from '../ui/Logo';
import { AngledButton } from '../ui/AngledButton';
import { GithubIcon, LinkedinIcon } from '../ui/Icons';
import { getLenis } from '../../hooks/useSmoothScroll';
import { useIntroPhase } from '../../hooks/useIntro';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const hidden = useIntroPhase() !== 'done';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      lenis?.start();
      document.body.style.overflow = '';
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      aria-hidden={hidden || undefined}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter,transform,opacity] duration-500 ${
        hidden ? 'pointer-events-none invisible -translate-y-full opacity-0' : ''
      } ${
        scrolled || open ? 'border-b border-line/60 bg-ink/85 backdrop-blur-md' : 'border-b border-transparent bg-gradient-to-b from-ink/80 to-transparent'
      }`}
    >
      <nav aria-label="Primary" className="container-x flex h-[68px] items-center justify-between gap-6">
        <Link to="/" className="flex shrink-0 items-center gap-4" aria-label={`${profile.fullName}, home`}>
          <LogoMark className="h-6 w-auto sm:h-7" />
          <span className="font-heading text-[15px] font-bold tracking-[0.14em] text-paper">{profile.shortName.toUpperCase()}</span>
        </Link>

        <ul className="hidden items-center gap-8 lg:flex xl:gap-11">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative block py-2 font-heading text-[13px] font-medium uppercase tracking-[0.06em] transition-colors ${
                    isActive ? 'text-race' : 'text-paper/85 hover:text-paper'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && <motion.span layoutId="nav-underline" className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-race" />}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3 sm:gap-5">
          <a href={profile.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="hidden text-paper/90 transition-colors hover:text-race sm:block">
            <GithubIcon />
          </a>
          <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="hidden text-paper/90 transition-colors hover:text-race sm:block">
            <LinkedinIcon />
          </a>
          <AngledButton to="/contact" variant="outlineRed" size="sm" arrow className="hidden md:inline-flex">
            Let&apos;s talk
          </AngledButton>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center border border-line text-paper lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="tech-grid h-[calc(100dvh-68px)] overflow-y-auto bg-ink lg:hidden"
          >
            <ul className="container-x flex flex-col pt-6">
              {navItems.map((item, i) => (
                <motion.li key={item.to} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05 }}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-baseline gap-4 border-b border-line/60 py-4 font-heading text-3xl font-bold uppercase ${isActive ? 'text-race' : 'text-paper'}`
                    }
                  >
                    <span className="font-mono text-xs text-muted">0{i + 1}</span>
                    {item.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            <div className="container-x mt-8 flex items-center gap-6 pb-10">
              <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-paper/90">
                <GithubIcon /> <span className="label-mono">GitHub</span>
              </a>
              <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-paper/90">
                <LinkedinIcon /> <span className="label-mono">LinkedIn</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
