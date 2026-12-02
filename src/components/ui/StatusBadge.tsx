import { statusMeta, type ProjectStatus } from '../../data/projects';

export function StatusBadge({ status, className = '' }: { status: ProjectStatus; className?: string }) {
  const m = statusMeta[status];
  return (
    <span className={`inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] ${m.text} ${className}`}>
      <span className={`relative h-2.5 w-2.5 rounded-full ${m.dot}`}>
        {status === 'live' && <span className={`absolute inset-0 animate-ping rounded-full ${m.dot} opacity-60`} />}
      </span>
      {m.label}
    </span>
  );
}
