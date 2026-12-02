/**
 * Shape and paint options for the procedural car. Plain data with no three.js
 * import, so page data files can use these types without pulling three into
 * the main bundle.
 */
export type CarShape = {
  /** Nose length change as a fraction (-0.08 shorter … 0.05 longer) */
  noseLength: number;
  /** Raises the nose tip (scene units, 0 … 0.08) */
  noseLift: number;
  /** Sidepod concept */
  pod: 'downwash' | 'ramp' | 'slim';
  /** Engine cover height multiplier (0.9 … 1.15) */
  engineHeight: number;
  /** Engine cover fin */
  fin: boolean;
  rearWing: 'standard' | 'spoon' | 'high';
  frontFlaps: 3 | 4;
};

export type Livery = {
  nose: string;
  tub: string;
  engine: string;
  pods: string;
  /** Front-wing top flap, rear-wing flap and rear endplates */
  wing: string;
  /** Wheel rings, nuts, helmet stripe */
  accent: string;
  /** Engine cover pinstripes, rear-wing edge, nose band */
  stripe: string;
  halo?: string;
  /** Rain light */
  glow?: string;
  /** Painted band across the nose tip */
  noseBand?: boolean;
};

export const DEFAULT_SHAPE: CarShape = {
  noseLength: 0,
  noseLift: 0,
  pod: 'downwash',
  engineHeight: 1,
  fin: true,
  rearWing: 'standard',
  frontFlaps: 4,
};

/** The site's own blue car (hero and intro). */
export const DEFAULT_LIVERY: Livery = {
  nose: '#0A5BD8',
  tub: '#0A5BD8',
  engine: '#0A5BD8',
  pods: '#0A5BD8',
  wing: '#0A5BD8',
  accent: '#00B7FF',
  stripe: '#F5F8FF',
};

export const shapeKey = (s: CarShape) =>
  [s.noseLength, s.noseLift, s.pod, s.engineHeight, s.fin ? 1 : 0, s.rearWing, s.frontFlaps].join('|');

const podLabel = { downwash: 'downwash sidepods', ramp: 'high ramp sidepods', slim: 'slim sidepods' } as const;
const wingLabel = { standard: 'medium-downforce rear wing', spoon: 'spoon-shaped rear wing', high: 'high-downforce rear wing' } as const;

/** Human-readable summary of the study car's bodywork. */
export function describeShape(s: CarShape): string[] {
  return [
    s.noseLift > 0.03 ? 'raised nose' : s.noseLength < -0.03 ? 'short nose' : s.noseLength > 0.02 ? 'long nose' : 'low nose',
    podLabel[s.pod],
    s.engineHeight > 1.05 ? 'tall engine cover' : s.engineHeight < 0.97 ? 'low engine cover' : 'standard engine cover',
    s.fin ? 'with fin' : 'no fin',
    wingLabel[s.rearWing],
    `${s.frontFlaps}-element front wing`,
  ];
}
