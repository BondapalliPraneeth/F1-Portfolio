import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PageHeader } from '../components/ui/PageHeader';
import { skillGroups } from '../data/skills';
import { usePageMeta } from '../hooks/usePageMeta';

/** Pit-wall style system dashboard. Lists tools without invented proficiency numbers. */
export default function Skills() {
  usePageMeta('Skills', 'Technical toolkit: programming, backend, frontend, databases, AI/ML, voice AI and cloud & DevOps.');
  const [active, setActive] = useState(skillGroups[0].id);
  const group = skillGroups.find((g) => g.id === active) ?? skillGroups[0];

  return (
    <>
      <PageHeader label="Technical toolkit" code="SYSTEMS CHECK" title="The systems I build" accent="with.">
        Select a system to see the tools in it.
      </PageHeader>
      <section className="container-x grid gap-6 py-12 lg:grid-cols-12 lg:py-20">
        <div role="tablist" aria-label="Skill systems" aria-orientation="vertical" className="grid gap-2 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          {skillGroups.map((g) => {
            const on = g.id === active;
            return (
              <button
                key={g.id}
                role="tab"
                id={`tab-${g.id}`}
                aria-selected={on}
                aria-controls="skill-panel"
                type="button"
                onClick={() => setActive(g.id)}
                className={`flex items-center justify-between border px-4 py-3 text-left transition-colors ${
                  on ? 'border-race bg-race/10' : 'border-line/70 bg-ink2 hover:border-paper/30'
                }`}
              >
                <span>
                  <span className={`block font-mono text-[11px] ${on ? 'text-race' : 'text-muted'}`}>{g.code}</span>
                  <span className="font-heading font-semibold">{g.title}</span>
                </span>
                <span className="flex items-center gap-2 font-mono text-[11px] text-muted">
                  <span className={`h-2 w-2 rounded-full ${on ? 'bg-live' : 'bg-line'}`} />
                  {g.items.length} tools
                </span>
              </button>
            );
          })}
        </div>

        <div id="skill-panel" role="tabpanel" aria-labelledby={`tab-${group.id}`} className="panel clip-corner relative min-h-[360px] overflow-hidden p-6 sm:p-10 lg:col-span-8">
          <div className="tech-grid pointer-events-none absolute inset-0 opacity-60" />
          <AnimatePresence mode="wait">
            <motion.div key={group.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="relative">
              <p className="font-mono text-xs text-race">{group.code} · STATUS: ONLINE</p>
              <h2 className="mt-2 font-heading text-3xl font-bold sm:text-4xl">{group.title}</h2>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {group.items.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 border border-line/70 bg-ink/70 px-4 py-3"
                  >
                    <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
                    <span className="h-4 w-[3px] -skew-x-[20deg] bg-race" aria-hidden />
                    <span className="font-heading text-lg">{item}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
