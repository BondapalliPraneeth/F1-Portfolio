import { Box } from 'lucide-react';
import { SEASON, type Team } from '../../data/teams';
import { describeShape } from '../../three/models/carConfig';

/** Text panel for the team on stage. Re-mounts (and re-animates) when the team changes. */
export function TeamInformation({ team, index, total, onExplore }: { team: Team; index: number; total: number; onExplore: () => void }) {
  return (
    <div key={team.id} className="lab-panel">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--team-text)]">
        {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {SEASON} grid colour study
      </p>
      <h3 className="mt-2 font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-paper sm:text-5xl lg:text-6xl">{team.name}</h3>
      <p className="mt-2 flex items-center gap-2 text-sm text-paper/80">
        <span className="flex overflow-hidden" aria-hidden>
          <span className="h-3 w-5" style={{ background: team.theme.primary }} />
          <span className="h-3 w-5" style={{ background: team.theme.secondary }} />
          <span className="h-3 w-5" style={{ background: team.theme.accent }} />
        </span>
        Inspired by {team.colourNote.toLowerCase()}
      </p>

      <dl className="mt-4 grid max-w-md grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <div>
          <dt className="label-mono !text-[10px]">Base</dt>
          <dd className="text-paper/90">{team.base}</dd>
        </div>
        <div>
          <dt className="label-mono !text-[10px]">{SEASON} power unit</dt>
          <dd className="text-paper/90">{team.powerUnit}</dd>
        </div>
      </dl>

      <p className="mt-4 hidden max-w-md text-sm leading-relaxed text-muted sm:block">
        An original study car, not the team's real car: {describeShape(team.shape).join(', ')}.{team.note ? ` ${team.note}` : ''}
      </p>

      <button
        type="button"
        data-explore
        onClick={onExplore}
        className="clip-angle mt-5 flex h-11 items-center gap-2 bg-[var(--team-accent)] px-7 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-ink transition-[filter] hover:brightness-110"
      >
        <Box size={15} /> Explore car
      </button>
    </div>
  );
}
