import { useSyncExternalStore } from 'react';
import { prefersReducedMotion } from './useReducedMotion';

/**
 * Intro state shared by the hero, navbar, footer and scene indicator.
 *  gate     → full-screen car with "Enter the paddock"
 *  sequence → ignition, acceleration, letter race, finish line
 *  done     → normal portfolio
 */
export type IntroPhase = 'gate' | 'sequence' | 'done';

const SEEN_KEY = 'pb-intro-seen-v2';

function initialPhase(): IntroPhase {
  if (typeof window === 'undefined') return 'done';
  // ?intro=1 always shows it (handy for sharing or testing)
  if (new URLSearchParams(window.location.search).get('intro') === '1') return 'gate';
  // Only greet first-time visitors who land on the homepage; deep links go straight to content.
  if (window.location.pathname !== '/') return 'done';
  if (prefersReducedMotion()) return 'done';
  try {
    return localStorage.getItem(SEEN_KEY) === '1' ? 'done' : 'gate';
  } catch {
    return 'gate';
  }
}

let phase: IntroPhase = initialPhase();
const listeners = new Set<() => void>();

export const intro = {
  get phase() {
    return phase;
  },
  set(next: IntroPhase) {
    if (next === phase) return;
    phase = next;
    if (next === 'done') {
      try {
        localStorage.setItem(SEEN_KEY, '1');
      } catch {
        /* storage unavailable: the intro may show again next visit */
      }
    }
    listeners.forEach((l) => l());
  },
  /** Show the intro again (from the footer "Replay intro" button). */
  replay() {
    intro.set('gate');
  },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useIntroPhase() {
  return useSyncExternalStore(subscribe, () => phase, () => 'done' as IntroPhase);
}
