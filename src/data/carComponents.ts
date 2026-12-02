/**
 * General Formula 1 engineering explanations used by the car inspector.
 * These describe how the parts work on modern F1 cars in general. They are
 * NOT claims about any specific team's car, and contain no team data.
 *
 * Positions are in the study car's local space (nose towards +z, metres-ish).
 */
type V3 = [number, number, number];

export type CarComponent = {
  id: string;
  title: string;
  /** Hotspot marker position */
  marker: V3;
  /** Camera position and look-at target when this part is focused */
  cam: V3;
  target: V3;
  purpose: string;
  performance: string;
  technical: string[];
};

export const carComponents: CarComponent[] = [
  {
    id: 'front-wing',
    title: 'Front wing',
    marker: [0.55, 0.28, 2.85],
    cam: [-1.7, 1.0, 5.3],
    target: [0, 0.15, 2.7],
    purpose: 'The first surface to meet the air. It makes front downforce and steers the airflow around the front tyres and towards the floor.',
    performance: 'Sets the front-to-rear aerodynamic balance. Changing the flap angle at a pit stop is a common way to tune understeer or oversteer.',
    technical: [
      'Since the 2022 rules the wing may have up to four elements.',
      'Endplates are shaped to limit "outwash" so the following car loses less downforce.',
      'Its wake affects everything behind it, so a small change here moves the whole car\'s balance.',
    ],
  },
  {
    id: 'nose',
    title: 'Nose & crash structure',
    marker: [0, 0.48, 2.05],
    cam: [-2.4, 1.25, 3.7],
    target: [0, 0.35, 1.9],
    purpose: 'Carries the front wing and absorbs energy in a frontal impact.',
    performance: 'Its height and shape decide how much air reaches the underside of the car, which feeds the floor.',
    technical: [
      'The nose is a mandatory impact structure that must pass FIA crash tests before the car can race.',
      'Teams trade off a longer or shorter nose for packaging and airflow to the floor.',
    ],
  },
  {
    id: 'cockpit',
    title: 'Cockpit, survival cell & halo',
    marker: [0, 1.04, 0.22],
    cam: [-1.7, 2.1, 2.1],
    target: [0, 0.75, 0.1],
    purpose: 'Protects the driver. The carbon-fibre monocoque is the core of the car that everything else bolts to.',
    performance: 'A stiff, light chassis keeps the suspension and aero platform predictable. The halo adds weight high up, so teams shape fairings around it to reduce its drag.',
    technical: [
      'The halo became mandatory in 2018 and is a titanium structure over the cockpit opening.',
      'The survival cell must pass a series of static and impact tests.',
    ],
  },
  {
    id: 'sidepods',
    title: 'Sidepods & cooling',
    marker: [-0.62, 0.62, -0.1],
    cam: [-3.5, 1.2, 1.1],
    target: [-0.5, 0.45, -0.3],
    purpose: 'House the radiators and coolers for the power unit, energy store and electronics.',
    performance: 'Bigger inlets cool better but cost drag. The shape of the top surface and the undercut below decide how cleanly air reaches the rear of the car.',
    technical: [
      'Teams have used different concepts, such as "downwash" (top surface slopes down to the rear) and high "ramp" sidepods.',
      'Hot circuits often need extra cooling louvres, which add drag.',
    ],
  },
  {
    id: 'engine',
    title: 'Engine cover & power unit',
    marker: [0, 1.0, -0.8],
    cam: [-2.7, 2.3, -0.1],
    target: [0, 0.8, -0.9],
    purpose: 'Packages the power unit. The airbox above the driver feeds air to the engine and also acts as a roll structure.',
    performance: 'A tight engine cover gives cleaner airflow to the rear wing and beam wing. A fin can help stability in yaw.',
    technical: [
      'From 2014 to 2025 the power unit was a 1.6-litre turbocharged V6 hybrid with energy recovery (MGU-K and MGU-H).',
      'The 2026 rules remove the MGU-H and increase the share of electrical power.',
    ],
  },
  {
    id: 'floor',
    title: 'Floor & Venturi tunnels',
    marker: [-0.85, 0.1, -0.6],
    cam: [-3.1, 0.38, 0.7],
    target: [-0.6, 0.1, -0.6],
    purpose: 'The main source of downforce on the current cars. Shaped tunnels under the floor speed up the air and lower the pressure beneath the car.',
    performance: 'Very powerful but sensitive to ride height. Running too low can cause "porpoising", a bouncing at speed that cars of the 2022 rules suffered from.',
    technical: [
      'Ground-effect floors with two Venturi tunnels returned with the 2022 rules.',
      'A plank (skid block) under the floor is measured after the race; too much wear means disqualification.',
    ],
  },
  {
    id: 'diffuser',
    title: 'Diffuser',
    marker: [0, 0.24, -2.45],
    cam: [-0.9, 0.38, -4.9],
    target: [0, 0.22, -2.3],
    purpose: 'The expanding section at the rear of the floor. It slows the air down and returns it to ambient pressure.',
    performance: 'A well-working diffuser increases the suction under the whole floor, adding downforce with little drag.',
    technical: [
      'Works together with the beam wing just above it, which helps pull air out of the diffuser.',
      'Its shape is tightly limited by the technical regulations.',
    ],
  },
  {
    id: 'rear-wing',
    title: 'Rear wing & DRS',
    marker: [0, 1.12, -2.3],
    cam: [-2.3, 1.8, -4.7],
    target: [0, 0.85, -2.2],
    purpose: 'Makes rear downforce for traction and stability.',
    performance: 'More wing angle means more grip in corners but less top speed. Teams bring different wings for fast and slow circuits.',
    technical: [
      'DRS (Drag Reduction System) opens the upper flap on designated straights when a car is within one second of the car ahead at the detection point.',
      'DRS was used up to 2025; the 2026 rules replace it with active aerodynamics.',
    ],
  },
  {
    id: 'suspension',
    title: 'Suspension',
    marker: [-0.55, 0.45, 1.75],
    cam: [-2.7, 0.95, 3.1],
    target: [-0.5, 0.4, 1.7],
    purpose: 'Connects the wheels to the chassis and controls the ride height of the car.',
    performance: 'Because the floor is so sensitive to ride height, the suspension has to keep the platform stable while still allowing the car to ride kerbs.',
    technical: [
      'Double-wishbone layouts with push-rod or pull-rod actuation, chosen for packaging and airflow.',
      'The wishbones are shaped as aerodynamic surfaces too.',
    ],
  },
  {
    id: 'tyres',
    title: 'Tyres & wheels',
    marker: [-0.95, 0.38, -1.85],
    cam: [-3.3, 0.85, -2.8],
    target: [-0.8, 0.36, -1.85],
    purpose: 'The only contact between the car and the track. Every force the car makes goes through four contact patches.',
    performance: 'Grip depends on keeping the tyres in their temperature window. Degradation over a stint drives race strategy.',
    technical: [
      'Pirelli is the single tyre supplier. Wheels have been 18 inches since 2022.',
      'Several dry compounds exist; three are nominated per event, plus intermediate and full-wet tyres.',
    ],
  },
];

/** Fixed camera views for the inspector (car nose towards +z). */
export const inspectionViews = {
  'three-quarter': { label: '3/4', pos: [-4.6, 2.4, 5.6] as V3, target: [0, 0.4, 0] as V3 },
  front: { label: 'Front', pos: [0, 1.1, 7.4] as V3, target: [0, 0.4, 0] as V3 },
  side: { label: 'Side', pos: [-8.2, 1.0, 0.2] as V3, target: [0, 0.4, 0.2] as V3 },
  rear: { label: 'Rear', pos: [0, 1.4, -7.4] as V3, target: [0, 0.4, 0] as V3 },
  top: { label: 'Top', pos: [0, 9.4, 0.01] as V3, target: [0, 0, 0.2] as V3 },
};
export type InspectionViewId = keyof typeof inspectionViews;
