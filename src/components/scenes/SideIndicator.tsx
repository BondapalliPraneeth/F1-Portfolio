import { useEffect, useState } from 'react';
import { useIntroPhase } from '../../hooks/useIntro';

const SCENES = ['scene-hero', 'scene-mindset', 'scene-garage', 'scene-skills', 'scene-showcase', 'scene-lab', 'scene-achievements', 'scene-finish'];

/** The vertical "01 / 05" scene counter on the left edge (desktop only). */
export function SideIndicator() {
  const [active, setActive] = useState(0);
  const hidden = useIntroPhase() !== 'done';

  useEffect(() => {
    const els = SCENES.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(SCENES.indexOf(e.target.id));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-4 pl-6 transition-opacity duration-500 xl:flex 2xl:pl-8 ${
        hidden ? '!opacity-0' : active === 0 ? 'opacity-100' : 'opacity-0 min-[1760px]:opacity-100'
      }`}
    >
      <span className="h-24 w-px bg-paper/30" />
      <span className="-rotate-90 whitespace-nowrap py-4 font-mono text-[13px] tracking-[0.12em] text-paper/80">
        {String(active + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}
      </span>
      <span className="h-24 w-px bg-paper/30" />
    </div>
  );
}
