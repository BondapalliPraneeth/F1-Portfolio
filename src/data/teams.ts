import type { CarShape, Livery } from '../three/models/carConfig';

/**
 * The 10-team grid showcase.
 *
 * IMPORTANT: these are ORIGINAL procedurally generated study cars painted in
 * colour schemes inspired by the 2025 Formula 1 grid. They are not the teams'
 * real cars, liveries or logos, and the site is not affiliated with any team.
 * Team names are used only to say which colours inspired each study.
 *
 * Facts listed here (base, power unit) are public 2025 season information.
 * Do not add specs or results unless you can cite them.
 */
export const SEASON = 2025;

export type TeamTheme = {
  /** Main livery colour */
  primary: string;
  /** Second livery colour */
  secondary: string;
  /** UI accent: buttons, rules, progress */
  accent: string;
  /** Coloured stage lights in the 3D scene */
  light: string;
  /** Floor and background glow */
  glow: string;
  /** Text highlight colour (readable on black) */
  text: string;
};

export type Team = {
  id: string;
  /** Team name as entered for the season (for colour reference only) */
  name: string;
  code: string;
  colourNote: string;
  base: string;
  powerUnit: string;
  note?: string;
  theme: TeamTheme;
  livery: Livery;
  shape: CarShape;
};

export const teams: Team[] = [
  {
    id: 'mclaren',
    name: 'McLaren',
    code: 'MCL',
    colourNote: 'Papaya orange and black',
    base: 'Woking, United Kingdom',
    powerUnit: 'Mercedes',
    theme: { primary: '#FF8000', secondary: '#16181B', accent: '#FF8000', light: '#FF8A1F', glow: '#FF7A00', text: '#FFA24D' },
    livery: { nose: '#FF8000', tub: '#FF8000', engine: '#FF8000', pods: '#16181B', wing: '#FF8000', accent: '#FF8000', stripe: '#16181B', noseBand: false },
    shape: { noseLength: 0.02, noseLift: 0, pod: 'downwash', engineHeight: 1, fin: false, rearWing: 'standard', frontFlaps: 4 },
  },
  {
    id: 'mercedes',
    name: 'Mercedes',
    code: 'MER',
    colourNote: 'Silver, black and turquoise',
    base: 'Brackley, United Kingdom',
    powerUnit: 'Mercedes',
    theme: { primary: '#C8CCD2', secondary: '#0B0C0E', accent: '#00D2BE', light: '#3FE6D4', glow: '#00BFAE', text: '#4DF0DF' },
    livery: { nose: '#C8CCD2', tub: '#0B0C0E', engine: '#0B0C0E', pods: '#0B0C0E', wing: '#C8CCD2', accent: '#00D2BE', stripe: '#00D2BE', noseBand: true, glow: '#00D2BE' },
    shape: { noseLength: -0.05, noseLift: 0, pod: 'slim', engineHeight: 0.96, fin: true, rearWing: 'spoon', frontFlaps: 4 },
  },
  {
    id: 'red-bull',
    name: 'Red Bull Racing',
    code: 'RBR',
    colourNote: 'Navy blue, red and yellow',
    base: 'Milton Keynes, United Kingdom',
    powerUnit: 'Honda RBPT',
    theme: { primary: '#1B2A55', secondary: '#E0103F', accent: '#FFC906', light: '#3A55B8', glow: '#2B47A8', text: '#FFD54A' },
    livery: { nose: '#1B2A55', tub: '#1B2A55', engine: '#1B2A55', pods: '#1B2A55', wing: '#E0103F', accent: '#FFC906', stripe: '#E0103F', noseBand: true, halo: '#1B2A55' },
    shape: { noseLength: 0, noseLift: 0.06, pod: 'downwash', engineHeight: 1.05, fin: true, rearWing: 'high', frontFlaps: 4 },
  },
  {
    id: 'ferrari',
    name: 'Ferrari',
    code: 'FER',
    colourNote: 'Racing red and black',
    base: 'Maranello, Italy',
    powerUnit: 'Ferrari',
    theme: { primary: '#DC0000', secondary: '#0A0A0A', accent: '#FF2A2A', light: '#FF3030', glow: '#D00000', text: '#FF5A5A' },
    livery: { nose: '#DC0000', tub: '#DC0000', engine: '#DC0000', pods: '#DC0000', wing: '#0A0A0A', accent: '#F5F5F5', stripe: '#F5F5F5', noseBand: false },
    shape: { noseLength: 0.04, noseLift: 0, pod: 'ramp', engineHeight: 1, fin: true, rearWing: 'standard', frontFlaps: 4 },
  },
  {
    id: 'williams',
    name: 'Williams',
    code: 'WIL',
    colourNote: 'Blue and black',
    base: 'Grove, United Kingdom',
    powerUnit: 'Mercedes',
    theme: { primary: '#1A5BD8', secondary: '#0B1F4A', accent: '#3FA9F5', light: '#2F7BFF', glow: '#1A5BD8', text: '#6CC1FF' },
    livery: { nose: '#1A5BD8', tub: '#0B1F4A', engine: '#0B1F4A', pods: '#0B1F4A', wing: '#1A5BD8', accent: '#3FA9F5', stripe: '#3FA9F5', noseBand: false },
    shape: { noseLength: -0.03, noseLift: 0, pod: 'downwash', engineHeight: 0.95, fin: false, rearWing: 'spoon', frontFlaps: 3 },
  },
  {
    id: 'aston-martin',
    name: 'Aston Martin',
    code: 'AMR',
    colourNote: 'British racing green with lime',
    base: 'Silverstone, United Kingdom',
    powerUnit: 'Mercedes',
    theme: { primary: '#00594F', secondary: '#CEDC00', accent: '#CEDC00', light: '#17B39A', glow: '#00806F', text: '#DCEA3A' },
    livery: { nose: '#00594F', tub: '#00594F', engine: '#00594F', pods: '#00594F', wing: '#00594F', accent: '#CEDC00', stripe: '#CEDC00', noseBand: true },
    shape: { noseLength: 0, noseLift: 0.03, pod: 'ramp', engineHeight: 1.1, fin: true, rearWing: 'standard', frontFlaps: 4 },
  },
  {
    id: 'alpine',
    name: 'Alpine',
    code: 'ALP',
    colourNote: 'Blue and pink',
    base: 'Enstone, United Kingdom',
    powerUnit: 'Renault',
    theme: { primary: '#0B4FB3', secondary: '#FF5FA2', accent: '#FF5FA2', light: '#2E7BFF', glow: '#1B5FD0', text: '#FF8CBE' },
    livery: { nose: '#FF5FA2', tub: '#0B4FB3', engine: '#0B4FB3', pods: '#0B4FB3', wing: '#FF5FA2', accent: '#FF5FA2', stripe: '#FF5FA2', noseBand: false },
    shape: { noseLength: 0.05, noseLift: 0, pod: 'slim', engineHeight: 1, fin: true, rearWing: 'high', frontFlaps: 3 },
  },
  {
    id: 'haas',
    name: 'Haas',
    code: 'HAA',
    colourNote: 'White, black and red',
    base: 'Kannapolis, United States',
    powerUnit: 'Ferrari',
    theme: { primary: '#F2F2F2', secondary: '#0D0D0D', accent: '#E8002D', light: '#FF2D4A', glow: '#C80026', text: '#FF5068' },
    livery: { nose: '#F2F2F2', tub: '#F2F2F2', engine: '#0D0D0D', pods: '#0D0D0D', wing: '#E8002D', accent: '#E8002D', stripe: '#E8002D', noseBand: true },
    shape: { noseLength: -0.02, noseLift: 0.02, pod: 'downwash', engineHeight: 1, fin: true, rearWing: 'standard', frontFlaps: 3 },
  },
  {
    id: 'racing-bulls',
    name: 'Racing Bulls',
    code: 'RCB',
    colourNote: 'White and blue',
    base: 'Faenza, Italy',
    powerUnit: 'Honda RBPT',
    theme: { primary: '#F4F6FA', secondary: '#1E41C8', accent: '#5B7CFF', light: '#4A6BFF', glow: '#1E41C8', text: '#8FA6FF' },
    livery: { nose: '#F4F6FA', tub: '#F4F6FA', engine: '#1E41C8', pods: '#1E41C8', wing: '#1E41C8', accent: '#1E41C8', stripe: '#E8002D', noseBand: false },
    shape: { noseLength: 0, noseLift: 0.05, pod: 'ramp', engineHeight: 1, fin: false, rearWing: 'high', frontFlaps: 4 },
  },
  {
    id: 'sauber',
    name: 'Kick Sauber',
    code: 'SAU',
    colourNote: 'Neon green and black',
    base: 'Hinwil, Switzerland',
    powerUnit: 'Ferrari',
    note: 'The team became Audi for 2026.',
    theme: { primary: '#52E252', secondary: '#0A0A0A', accent: '#52E252', light: '#3DDC5A', glow: '#22B63C', text: '#7CF07C' },
    livery: { nose: '#52E252', tub: '#0A0A0A', engine: '#0A0A0A', pods: '#0A0A0A', wing: '#52E252', accent: '#52E252', stripe: '#52E252', noseBand: false, glow: '#52E252' },
    shape: { noseLength: -0.06, noseLift: 0, pod: 'slim', engineHeight: 1.12, fin: true, rearWing: 'spoon', frontFlaps: 4 },
  },
];
