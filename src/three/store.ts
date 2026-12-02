/**
 * Tiny framework-free store shared between DOM code (GSAP timelines, buttons)
 * and the lazily-loaded 3D canvas. It has no three.js import, so the main
 * bundle can animate the camera without pulling three into the first chunk.
 */
export type Vec = { x: number; y: number; z: number };
export type CameraPose = { pos: Vec; target: Vec };

export const poses = {
  /** Intro gate: centred three-quarter front view of the car */
  gate: { pos: { x: 3.9, y: 1.35, z: 6.6 }, target: { x: 0, y: 0.42, z: 0.35 } },
  /** Frame 01/02: low and far, almost in darkness */
  introStart: { pos: { x: 1.2, y: 0.35, z: 11 }, target: { x: 0, y: 0.4, z: 0 } },
  /** Frame 03: sweep around the side of the car */
  introSweep: { pos: { x: 5.2, y: 1.1, z: 2.2 }, target: { x: 0, y: 0.45, z: 0 } },
  /** Final hero composition (matches the reference image) */
  hero: { pos: { x: -3.2, y: 1.95, z: 8.6 }, target: { x: 0.05, y: 0.55, z: 0.1 } },
  /** Scroll: low side profile */
  side: { pos: { x: -6.2, y: 0.75, z: 0.6 }, target: { x: 0, y: 0.45, z: -0.2 } },
  /** Scroll end: high rear three-quarter */
  rear: { pos: { x: -3.6, y: 3.1, z: -5.2 }, target: { x: 0, y: 0.3, z: 0 } },
} satisfies Record<string, CameraPose>;

export type InspectView = 'overview' | 'frontWing' | 'cockpit' | 'sidepod' | 'rearWing' | 'diffuser';

export const inspectViews: Record<InspectView, CameraPose & { label: string }> = {
  overview: { label: 'Overview', pos: { x: -4.2, y: 2.2, z: 5.2 }, target: { x: 0, y: 0.4, z: 0 } },
  frontWing: { label: 'Front wing', pos: { x: -1.3, y: 0.7, z: 4.6 }, target: { x: 0, y: 0.2, z: 2.6 } },
  cockpit: { label: 'Cockpit & halo', pos: { x: -1.6, y: 2.0, z: 1.9 }, target: { x: 0, y: 0.75, z: 0.1 } },
  sidepod: { label: 'Sidepod', pos: { x: -3.2, y: 1.1, z: 0.9 }, target: { x: -0.5, y: 0.4, z: -0.3 } },
  rearWing: { label: 'Rear wing', pos: { x: -2.2, y: 1.7, z: -4.6 }, target: { x: 0, y: 0.75, z: -2.2 } },
  diffuser: { label: 'Diffuser', pos: { x: -0.9, y: 0.35, z: -4.6 }, target: { x: 0, y: 0.25, z: -2.3 } },
};

const clone = (p: CameraPose): CameraPose => ({ pos: { ...p.pos }, target: { ...p.target } });

export const rig = {
  ...clone(poses.hero),
  /** 0 → dark garage, 1 → fully lit */
  light: 1,
  /** extra yaw applied to the car (radians) */
  carYaw: 0,
  /** Whether the scripted rig drives the camera (false while orbiting) */
  active: true,
  /** Intro: 0 → headlights off, 1 → on */
  headlights: 0,
  /** Intro: forward travel of the car towards the camera (scene units) */
  carZ: 0,
  /** Intro: camera shake amount (engine revs) */
  shake: 0,
  /** Intro: extra field of view in degrees (speed effect) */
  fovKick: 0,
  /** Intro: 0 → idle, 1 → pointer over the car */
  hover: 0,
};

/**
 * Click/hover hooks for the car during the intro gate. The DOM layer sets
 * these; the canvas calls them from an invisible hit box around the car.
 */
export const carGate = {
  enabled: false,
  onClick: null as null | (() => void),
  onHover: null as null | ((over: boolean) => void),
};

export function setRigPose(p: CameraPose) {
  Object.assign(rig.pos, p.pos);
  Object.assign(rig.target, p.target);
}

type FocusListener = (view: InspectView) => void;
const focusListeners = new Set<FocusListener>();
export const onFocusRequest = (fn: FocusListener) => {
  focusListeners.add(fn);
  return () => void focusListeners.delete(fn);
};
export const requestFocus = (view: InspectView) => focusListeners.forEach((fn) => fn(view));

export type Hotspot = { id: string; view: InspectView; title: string; body: string; position: [number, number, number] };

/** General aerodynamic/engineering explanations. Educational, not claims about any real car. */
export const hotspots: Hotspot[] = [
  {
    id: 'front-wing',
    view: 'frontWing',
    title: 'Front wing',
    body: 'The first surface to meet the airflow. It generates front downforce and conditions the wake sent around the front tyres and towards the floor.',
    position: [0.62, 0.32, 2.75],
  },
  {
    id: 'halo',
    view: 'cockpit',
    title: 'Halo & cockpit',
    body: 'A titanium driver-protection structure mounted over the cockpit opening. Teams shape fairings around it to limit its aerodynamic penalty.',
    position: [0, 1.0, 0.25],
  },
  {
    id: 'sidepod',
    view: 'sidepod',
    title: 'Sidepods',
    body: 'House the radiators. The inlet size and the undercut beneath them balance cooling demand against clean airflow to the rear of the car.',
    position: [-0.72, 0.62, 0.0],
  },
  {
    id: 'rear-wing',
    view: 'rearWing',
    title: 'Rear wing & DRS',
    body: 'Produces rear downforce. The upper flap can open on designated straights (DRS) to shed drag and raise top speed.',
    position: [0.0, 1.12, -2.3],
  },
  {
    id: 'diffuser',
    view: 'diffuser',
    title: 'Floor & diffuser',
    body: 'Ground-effect floors accelerate air beneath the car; the diffuser expands it back to ambient pressure, a major source of downforce.',
    position: [0.0, 0.3, -2.45],
  },
  {
    id: 'tyres',
    view: 'overview',
    title: 'Tyres & suspension',
    body: 'The only contact with the track. Push/pull-rod suspension controls ride height and platform stability, which the floor depends on.',
    position: [-1.0, 0.75, 1.75],
  },
];

/**
 * Team showcase: scroll position measured in teams (0 … N-1). The DOM writes
 * it from ScrollTrigger; the showcase canvas reads it every frame.
 */
export const showcase = { p: 0 };
