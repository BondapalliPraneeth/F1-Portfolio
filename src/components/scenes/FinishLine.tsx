import { useEffect, useRef, useState } from 'react';
import { Mail, MapPin } from 'lucide-react';
import { profile } from '../../data/profile';
import { AngledButton } from '../ui/AngledButton';
import { SectionLabel } from '../ui/SectionLabel';
import { GithubIcon, LinkedinIcon } from '../ui/Icons';
import { Reveal } from '../animations/Reveal';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';

/** Five start lights that illuminate one by one, then go out. */
function StartLights() {
  const ref = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(prefersReducedMotion() ? 5 : 0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        for (let i = 1; i <= 5; i++) timers.push(window.setTimeout(() => setLit(i), i * 450));
        timers.push(window.setTimeout(() => setOut(true), 5 * 450 + 900));
      },
      { threshold: 0.6 },
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div ref={ref} className="flex flex-col items-start gap-4">
      <div className="flex gap-2 sm:gap-3" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col gap-1.5 rounded-sm bg-[#050506] p-1.5 ring-1 ring-line">
            {[0, 1].map((j) => (
              <span
                key={j}
                className={`block h-6 w-6 rounded-full transition-all duration-150 sm:h-8 sm:w-8 ${
                  i < lit && !out ? 'bg-race shadow-[0_0_18px_4px_rgba(8,123,255,0.7)]' : 'bg-[#0D1D34]'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted" aria-live="polite">
        {out ? <span className="text-paper">Lights out. Let&apos;s build.</span> : 'Start sequence'}
      </p>
    </div>
  );
}

/** SCENE E: the career finish line. */
export function FinishLine() {
  return (
    <section id="scene-finish" aria-labelledby="finish-title" className="relative overflow-hidden bg-ink">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-6 opacity-[0.14]"
        style={{ backgroundImage: 'repeating-conic-gradient(#f5f5f5 0 25%, transparent 0 50%)', backgroundSize: '24px 24px' }}
      />
      <div className="pointer-events-none absolute -bottom-40 right-[-10%] h-[520px] w-[820px] rounded-full bg-race/15 blur-[140px]" />
      <div className="container-x relative grid gap-14 py-20 lg:grid-cols-2 lg:py-28">
        <Reveal>
          <SectionLabel>Career finish line</SectionLabel>
          <h2 id="finish-title" className="mt-4 font-heading text-4xl font-bold leading-[1.05] sm:text-6xl">
            Next sector: <br />
            <span className="text-race">motorsport engineering.</span>
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">{profile.objective}</p>
          <div className="mt-8">
            <StartLights />
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <p className="label-mono">Career interests · grid order</p>
          <ol className="mt-4 divide-y divide-line/60 border-y border-line/60">
            {profile.interests.map((it, i) => (
              <li key={it} className="group flex items-center gap-5 py-4">
                <span className="w-10 font-mono text-sm text-race">P{i + 1}</span>
                <span className="font-heading text-lg font-medium text-paper/90 transition-transform duration-300 group-hover:translate-x-1 sm:text-xl">{it}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <AngledButton to="/contact" size="lg" arrow>
              Get in touch
            </AngledButton>
            <AngledButton href={profile.links.linkedin} variant="outline" size="lg">
              LinkedIn
            </AngledButton>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-mono text-xs text-muted">
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-race" /> {profile.location}</span>
            <a href={`mailto:${profile.email}`} className="flex items-center gap-2 hover:text-paper"><Mail className="h-4 w-4 text-race" /> {profile.email}</a>
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-paper"><GithubIcon className="h-4 w-4" /> GitHub</a>
            <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-paper"><LinkedinIcon className="h-4 w-4" /> LinkedIn</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
