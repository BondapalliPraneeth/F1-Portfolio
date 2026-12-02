import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'outline' | 'outlineRed' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

type Props = {
  children: ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  className?: string;
  ariaLabel?: string;
};

const sizes: Record<Size, string> = {
  sm: 'h-8 px-5 text-[11px]',
  md: 'h-10 px-6 text-xs',
  lg: 'h-12 px-7 text-[13px] sm:px-8',
};

/**
 * Parallelogram button matching the hero design. The outline variant draws its
 * border with an inner clipped layer so the slanted edge keeps a crisp stroke.
 */
export function AngledButton({ children, to, href, onClick, variant = 'primary', size = 'md', arrow, className = '', ariaLabel }: Props) {
  const base = `group relative inline-flex items-center justify-center gap-2 font-heading font-semibold uppercase tracking-[0.06em] transition-colors duration-300 clip-angle ${sizes[size]}`;
  const look =
    variant === 'primary'
      ? 'bg-race text-white hover:bg-accent2'
      : variant === 'outline'
        ? 'bg-paper/80 text-paper hover:bg-race'
        : variant === 'outlineRed'
          ? 'bg-race text-paper'
          : 'text-paper hover:text-race';
  const outlined = variant === 'outline' || variant === 'outlineRed';

  const inner = (
    <>
      {outlined &&<span aria-hidden className="absolute inset-[1.5px] bg-ink clip-angle transition-colors duration-300 group-hover:bg-race" />}
      <span className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap">
        {children}
        {arrow && <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />}
      </span>
    </>
  );

  const cls = `${base} ${look} ${className}`;
  if (to) return <Link to={to} className={cls} aria-label={ariaLabel}>{inner}</Link>;
  if (href)
    return (
      <a href={href} className={cls} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" aria-label={ariaLabel}>
        {inner}
      </a>
    );
  return <button type="button" onClick={onClick} className={cls} aria-label={ariaLabel}>{inner}</button>;
}
