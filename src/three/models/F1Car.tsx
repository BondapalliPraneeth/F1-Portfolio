import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { airfoil, extrudeProfile, loft, rodBetween, tyreGeometry, type Station } from './geometry';
import { createCarbonTexture } from '../materials/textures';
import { theme3d } from '../../utils/theme';
import { DEFAULT_LIVERY, DEFAULT_SHAPE, shapeKey, type CarShape, type Livery } from './carConfig';

/**
 * Original, stylised Formula 1-inspired car built entirely from procedural
 * geometry (~5.6 m long, nose towards +Z). No external assets, no team livery.
 *
 * `shape` changes the bodywork (nose, sidepods, engine cover, wings) and
 * `livery` the paint, so the same generator can produce several distinct
 * original designs. Called with no props it is the site's blue hero car.
 */

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Nose ends at z = 1.4 where the tub starts; the station at 1.4 is shared so the join is seamless. */
const NOSE: Station[] = [
  { z: 2.78, w: 0.13, h: 0.09, y: 0.25, n: 2.4 },
  { z: 2.45, w: 0.22, h: 0.15, y: 0.28, n: 2.6 },
  { z: 1.95, w: 0.32, h: 0.23, y: 0.33, n: 3 },
  { z: 1.4, w: 0.44, h: 0.31, y: 0.39, n: 3.2 },
];

const TUB: Station[] = [
  { z: 1.4, w: 0.44, h: 0.31, y: 0.39, n: 3.2 },
  { z: 0.9, w: 0.56, h: 0.39, y: 0.44, n: 3.4 },
  { z: 0.45, w: 0.7, h: 0.45, y: 0.47, n: 3.6, flatBottom: true },
  { z: 0.0, w: 0.78, h: 0.46, y: 0.47, n: 3.6, flatBottom: true },
  { z: -0.5, w: 0.8, h: 0.5, y: 0.49, n: 3.6, flatBottom: true },
  { z: -1.0, w: 0.6, h: 0.52, y: 0.49, n: 3.2 },
  { z: -1.6, w: 0.38, h: 0.38, y: 0.43, n: 3 },
  { z: -2.1, w: 0.22, h: 0.22, y: 0.35, n: 2.8 },
  { z: -2.35, w: 0.14, h: 0.13, y: 0.32, n: 2.6 },
];

const ENGINE: Station[] = [
  { z: -0.12, w: 0.26, h: 0.06, y: 0.71, n: 2.6 },
  { z: -0.3, w: 0.32, h: 0.34, y: 0.83, n: 2.8 },
  { z: -0.7, w: 0.26, h: 0.3, y: 0.82, n: 2.8 },
  { z: -1.25, w: 0.16, h: 0.18, y: 0.7, n: 2.6 },
  { z: -1.9, w: 0.08, h: 0.08, y: 0.53, n: 2.4 },
];

function noseStations(s: CarShape): Station[] {
  return NOSE.map((st) => {
    const k = (st.z - 1.4) / 1.38; // 0 at the tub, 1 at the tip
    return { ...st, z: 1.4 + (st.z - 1.4) * (1 + s.noseLength), y: st.y + s.noseLift * k };
  });
}

function engineStations(s: CarShape): Station[] {
  const lift = (s.engineHeight - 1) * 0.16;
  return ENGINE.map((st, i) => (i === 0 ? st : { ...st, h: st.h * s.engineHeight, y: st.y + lift * (i < 3 ? 1 : 0.5) }));
}

function sidepod(side: number, s: CarShape): Station[] {
  if (s.pod === 'slim') {
    // narrow, tightly packaged pods
    return [
      { z: 0.36, x: side * 0.5, w: 0.2, h: 0.24, y: 0.4, n: 3.4 },
      { z: 0.18, x: side * 0.52, w: 0.26, h: 0.28, y: 0.4, n: 3.6 },
      { z: -0.45, x: side * 0.5, w: 0.26, h: 0.26, y: 0.36, n: 3.4 },
      { z: -1.05, x: side * 0.4, w: 0.18, h: 0.18, y: 0.27, n: 3 },
      { z: -1.55, x: side * 0.3, w: 0.1, h: 0.1, y: 0.21, n: 2.6 },
    ];
  }
  if (s.pod === 'ramp') {
    // high, wide shoulders that stay tall towards the rear
    return [
      { z: 0.36, x: side * 0.6, w: 0.3, h: 0.26, y: 0.42, n: 3.6 },
      { z: 0.18, x: side * 0.63, w: 0.4, h: 0.34, y: 0.42, n: 3.8 },
      { z: -0.45, x: side * 0.6, w: 0.4, h: 0.36, y: 0.41, n: 3.6 },
      { z: -1.05, x: side * 0.48, w: 0.28, h: 0.28, y: 0.35, n: 3.2 },
      { z: -1.55, x: side * 0.34, w: 0.14, h: 0.14, y: 0.26, n: 2.8 },
    ];
  }
  // 'downwash': drops steeply towards the floor
  return [
    { z: 0.36, x: side * 0.6, w: 0.3, h: 0.3, y: 0.37, n: 3.4 },
    { z: 0.18, x: side * 0.62, w: 0.4, h: 0.36, y: 0.37, n: 3.6 },
    { z: -0.45, x: side * 0.58, w: 0.38, h: 0.32, y: 0.34, n: 3.4 },
    { z: -1.05, x: side * 0.46, w: 0.26, h: 0.22, y: 0.27, n: 3 },
    { z: -1.55, x: side * 0.33, w: 0.12, h: 0.12, y: 0.21, n: 2.6 },
  ];
}

function floorGeometry() {
  const half: [number, number][] = [
    [0.22, 1.08],
    [0.62, 0.96],
    [0.86, 0.5],
    [0.88, -1.15],
    [0.6, -1.45],
    [0.56, -2.28],
    [0.2, -2.4],
  ];
  const pts = [...half, ...half.slice().reverse().map(([x, z]) => [-x, z] as [number, number])];
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0.078, 0);
  return geo;
}

type Rod = ReturnType<typeof rodBetween>;

function suspension(): Rod[] {
  const rods: Rod[] = [];
  const r = 0.012;
  for (const s of [1, -1]) {
    // front double wishbone + pushrod + track rod
    rods.push(rodBetween(V(s * 0.17, 0.5, 1.98), V(s * 0.68, 0.52, 1.75), r));
    rods.push(rodBetween(V(s * 0.2, 0.48, 1.5), V(s * 0.68, 0.52, 1.75), r));
    rods.push(rodBetween(V(s * 0.16, 0.27, 2.02), V(s * 0.7, 0.22, 1.75), r));
    rods.push(rodBetween(V(s * 0.21, 0.27, 1.45), V(s * 0.7, 0.22, 1.75), r));
    rods.push(rodBetween(V(s * 0.68, 0.25, 1.73), V(s * 0.18, 0.52, 1.66), r * 1.1));
    rods.push(rodBetween(V(s * 0.2, 0.36, 1.6), V(s * 0.68, 0.37, 1.62), r * 0.8));
    // rear
    rods.push(rodBetween(V(s * 0.12, 0.5, -1.6), V(s * 0.62, 0.55, -1.85), r));
    rods.push(rodBetween(V(s * 0.1, 0.48, -2.08), V(s * 0.62, 0.55, -1.85), r));
    rods.push(rodBetween(V(s * 0.14, 0.26, -1.55), V(s * 0.64, 0.2, -1.85), r));
    rods.push(rodBetween(V(s * 0.1, 0.25, -2.12), V(s * 0.64, 0.2, -1.85), r));
    rods.push(rodBetween(V(s * 0.64, 0.5, -1.82), V(s * 0.14, 0.28, -1.75), r * 1.1));
  }
  return rods;
}

const paintMat = (color: string) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.3, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 });

function useCarMaterials(livery: Livery) {
  const mats = useMemo(() => {
    const carbonTex = createCarbonTexture();
    return {
      carbonTex,
      nose: paintMat(livery.nose),
      tub: paintMat(livery.tub),
      engine: paintMat(livery.engine),
      pods: paintMat(livery.pods),
      wing: paintMat(livery.wing),
      carbon: new THREE.MeshStandardMaterial({ color: '#a4a6ad', map: carbonTex, metalness: 0.5, roughness: 0.42 }),
      gloss: new THREE.MeshStandardMaterial({ color: '#070809', metalness: 0.6, roughness: 0.2 }),
      halo: new THREE.MeshStandardMaterial({ color: livery.halo ?? '#070809', metalness: 0.6, roughness: 0.22 }),
      tyre: new THREE.MeshStandardMaterial({ color: theme3d.tyre, roughness: 0.9, metalness: 0, side: THREE.DoubleSide }),
      rim: new THREE.MeshStandardMaterial({ color: '#2b2c31', metalness: 0.9, roughness: 0.32 }),
      white: new THREE.MeshStandardMaterial({ color: theme3d.white, roughness: 0.35, metalness: 0.1 }),
      accent: new THREE.MeshStandardMaterial({ color: livery.accent, roughness: 0.5, side: THREE.DoubleSide }),
      stripe: new THREE.MeshStandardMaterial({ color: livery.stripe, roughness: 0.4, metalness: 0.1 }),
      glow: new THREE.MeshBasicMaterial({ color: livery.glow ?? theme3d.glow, toneMapped: false }),
      visor: new THREE.MeshPhysicalMaterial({ color: '#050505', metalness: 1, roughness: 0.06, side: THREE.DoubleSide }),
    };
    // materials are created once; colour changes are applied in the effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    mats.nose.color.set(livery.nose);
    mats.tub.color.set(livery.tub);
    mats.engine.color.set(livery.engine);
    mats.pods.color.set(livery.pods);
    mats.wing.color.set(livery.wing);
    mats.accent.color.set(livery.accent);
    mats.stripe.color.set(livery.stripe);
    mats.halo.color.set(livery.halo ?? '#070809');
    mats.glow.color.set(livery.glow ?? theme3d.glow);
  }, [mats, livery]);

  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => m.dispose());
    },
    [mats],
  );
  return mats;
}

function useCarGeometry(shape: CarShape) {
  const key = shapeKey(shape);
  const geos = useMemo(() => {
    const s = shape;
    const front = { radius: 0.36, width: 0.31 };
    const rear = { radius: 0.365, width: 0.41 };
    const rwChord = s.rearWing === 'spoon' ? 0.42 : s.rearWing === 'high' ? 0.38 : 0.34;
    return {
      front,
      rear,
      nose: loft(noseStations(s), 36),
      tub: loft(TUB, 36),
      engine: loft(engineStations(s), 28),
      podR: loft(sidepod(1, s), 28),
      podL: loft(sidepod(-1, s), 28),
      floor: floorGeometry(),
      tyreF: tyreGeometry(front.radius, front.width, 0.235),
      tyreR: tyreGeometry(rear.radius, rear.width, 0.235),
      rimF: new THREE.CylinderGeometry(0.235, 0.235, front.width * 0.9, 32).rotateZ(Math.PI / 2),
      rimR: new THREE.CylinderGeometry(0.235, 0.235, rear.width * 0.9, 32).rotateZ(Math.PI / 2),
      cover: new THREE.CylinderGeometry(0.228, 0.228, 0.012, 32).rotateZ(Math.PI / 2),
      nut: new THREE.CylinderGeometry(0.045, 0.045, 0.03, 6).rotateZ(Math.PI / 2),
      ring: new THREE.RingGeometry(0.278, 0.296, 56).rotateY(Math.PI / 2),
      fwEl: Array.from({ length: s.frontFlaps }, (_, i) => airfoil(0.3 - i * 0.05, 0.1, 1.9, -0.07)),
      fwEnd: extrudeProfile([[2.98, 0.04], [2.42, 0.04], [2.4, 0.27], [2.62, 0.31], [2.98, 0.14]], 0.014, 0.002),
      rwEnd:
        s.rearWing === 'spoon'
          ? extrudeProfile([[-1.96, 0.4], [-2.56, 0.4], [-2.6, 0.98], [-2.3, 1.06], [-2.02, 1.0], [-1.96, 0.82]], 0.016, 0.002)
          : extrudeProfile([[-1.96, 0.4], [-2.56, 0.4], [-2.56, 1.03], [-2.08, 1.03], [-1.96, 0.82]], 0.016, 0.002),
      rwMain: airfoil(rwChord, 0.12, 1.02, -0.07),
      rwFlap: airfoil(s.rearWing === 'high' ? 0.24 : 0.2, 0.1, 1.02, -0.08),
      beam: airfoil(0.16, 0.12, 0.88, -0.05),
      fin: extrudeProfile([[-0.48, 1.0], [-1.72, 0.86], [-1.84, 0.6], [-1.0, 0.72], [-0.48, 0.96]], 0.01, 0.002),
      bargeboard: extrudeProfile([[1.02, 0.078], [0.6, 0.078], [0.64, 0.3], [0.96, 0.22]], 0.008, 0.001),
      halo: new THREE.TorusGeometry(0.3, 0.024, 10, 40, Math.PI).rotateX(Math.PI / 2),
      rods: suspension(),
      haloRods: [
        rodBetween(V(0.3, 0.88, 0.02), V(0.31, 0.68, -0.08), 0.022),
        rodBetween(V(-0.3, 0.88, 0.02), V(-0.31, 0.68, -0.08), 0.022),
        rodBetween(V(0, 0.88, 0.395), V(0, 0.68, 0.66), 0.024),
      ],
      box: new THREE.BoxGeometry(1, 1, 1),
      sphere: new THREE.SphereGeometry(1, 32, 20),
      visor: new THREE.SphereGeometry(0.126, 24, 10, Math.PI / 2 - 0.95, 1.9, 1.15, 0.55),
    };
    // rebuilt only when the shape actually changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(
    () => () => {
      Object.values(geos).forEach((g) => {
        if (Array.isArray(g)) g.forEach((x) => ('geometry' in x ? x.geometry.dispose() : x.dispose()));
        else if (g instanceof THREE.BufferGeometry) g.dispose();
      });
    },
    [geos],
  );
  return geos;
}

export function F1Car({ shape = DEFAULT_SHAPE, livery = DEFAULT_LIVERY }: { shape?: CarShape; livery?: Livery }) {
  const mats = useCarMaterials(livery);
  const geos = useCarGeometry(shape);
  const { front, rear } = geos;
  const lift = (shape.engineHeight - 1) * 0.16;
  const slim = shape.pod === 'slim';
  const noseTip = 1.4 + 1.38 * (1 + shape.noseLength);

  const wheel = (x: number, z: number, side: number, isFront: boolean) => {
    const w = isFront ? front.width : rear.width;
    return (
      <group key={`${x}-${z}`} position={[x, isFront ? front.radius : rear.radius, z]}>
        <mesh geometry={isFront ? geos.tyreF : geos.tyreR} material={mats.tyre} castShadow />
        <mesh geometry={isFront ? geos.rimF : geos.rimR} material={mats.rim} />
        <mesh geometry={geos.cover} material={mats.carbon} position={[side * (w / 2 - 0.03), 0, 0]} />
        <mesh geometry={geos.nut} material={mats.accent} position={[side * (w / 2 - 0.015), 0, 0]} />
        <mesh geometry={geos.ring} material={mats.accent} position={[side * (w / 2 + 0.004), 0, 0]} />
        <mesh geometry={geos.ring} material={mats.white} position={[-side * (w / 2 + 0.004), 0, 0]} scale={0.97} />
      </group>
    );
  };

  return (
    <group dispose={null}>
      {/* nose, chassis and engine cover */}
      <mesh geometry={geos.nose} material={mats.nose} castShadow />
      <mesh geometry={geos.tub} material={mats.tub} castShadow />
      <mesh geometry={geos.engine} material={mats.engine} castShadow />
      {shape.fin && <mesh geometry={geos.fin} material={mats.carbon} position={[0, lift * 0.6, 0]} />}
      <mesh geometry={geos.podR} material={mats.pods} castShadow />
      <mesh geometry={geos.podL} material={mats.pods} castShadow />
      {/* nose-tip band */}
      {livery.noseBand && <mesh geometry={geos.box} material={mats.stripe} position={[0, 0.26 + shape.noseLift * 0.92, noseTip - 0.2]} scale={[0.15, 0.1, 0.05]} />}
      {/* sidepod inlets */}
      {[1, -1].map((s) => (
        <mesh
          key={s}
          geometry={geos.box}
          material={mats.gloss}
          position={[s * (slim ? 0.51 : 0.61), slim ? 0.41 : shape.pod === 'ramp' ? 0.43 : 0.38, 0.365]}
          scale={slim ? [0.16, 0.2, 0.02] : [0.26, 0.24, 0.02]}
        />
      ))}
      {/* accent stripes on the engine cover */}
      {[1, -1].map((s) => (
        <mesh key={s} geometry={geos.box} material={mats.stripe} position={[s * 0.155, 0.86 + lift, -0.75]} rotation={[0.18, 0, 0]} scale={[0.006, 0.04, 0.7]} />
      ))}
      {/* airbox intake + camera pod */}
      <mesh geometry={geos.sphere} material={mats.gloss} position={[0, 0.94 + lift, -0.19]} scale={[0.1, 0.075, 0.03]} />
      <mesh geometry={geos.box} material={mats.gloss} position={[0, 1.02 + lift, -0.36]} scale={[0.09, 0.03, 0.05]} />

      {/* floor, plank, diffuser */}
      <mesh geometry={geos.floor} material={mats.carbon} receiveShadow castShadow />
      <mesh geometry={geos.box} material={mats.gloss} position={[0, 0.045, -0.6]} scale={[0.3, 0.012, 2.8]} />
      <mesh geometry={geos.box} material={mats.carbon} position={[0, 0.13, -2.2]} rotation={[-0.32, 0, 0]} scale={[1.0, 0.012, 0.5]} />
      {[-0.36, -0.14, 0.14, 0.36].map((x) => (
        <mesh key={x} geometry={geos.box} material={mats.carbon} position={[x, 0.13, -2.2]} scale={[0.008, 0.16, 0.48]} />
      ))}
      {[0.66, 0.74, -0.66, -0.74].map((x) => (
        <mesh key={x} geometry={geos.bargeboard} material={mats.carbon} position={[x, 0, 0]} />
      ))}

      {/* cockpit */}
      <mesh geometry={geos.sphere} material={mats.gloss} position={[0, 0.695, 0.1]} scale={[0.27, 0.06, 0.42]} />
      <mesh geometry={geos.sphere} material={mats.white} position={[0, 0.78, -0.02]} scale={0.12} />
      <mesh geometry={geos.visor} material={mats.visor} position={[0, 0.78, -0.02]} />
      <mesh geometry={geos.box} material={mats.accent} position={[0, 0.84, -0.02]} scale={[0.02, 0.06, 0.24]} />

      {/* halo */}
      <group position={[0, 0.88, 0.02]}>
        <mesh geometry={geos.halo} material={mats.halo} scale={[1, 1, 1.25]} />
      </group>
      {geos.haloRods.map((rod, i) => (
        <mesh key={i} geometry={rod.geometry} material={mats.halo} position={rod.position} quaternion={rod.quaternion} />
      ))}

      {/* mirrors */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh geometry={geos.box} material={mats.carbon} position={[s * 0.47, 0.73, 0.44]} rotation={[0, 0, s * -0.6]} scale={[0.16, 0.012, 0.03]} />
          <mesh geometry={geos.box} material={mats.tub} position={[s * 0.58, 0.79, 0.43]} scale={[0.15, 0.065, 0.06]} />
        </group>
      ))}

      {/* front wing */}
      {geos.fwEl.map((g, i) => (
        <mesh
          key={i}
          geometry={g}
          material={i === geos.fwEl.length - 1 ? mats.wing : mats.carbon}
          position={[0, 0.075 + i * 0.05, 2.98 - i * 0.11]}
          rotation={[0.06 + i * 0.16, 0, 0]}
          castShadow
        />
      ))}
      {[0.96, -0.96].map((x) => (
        <mesh key={x} geometry={geos.fwEnd} material={mats.carbon} position={[x, 0, 0]} />
      ))}
      {[0.08, -0.08].map((x) => (
        <mesh key={x} geometry={geos.box} material={mats.carbon} position={[x, 0.18, 2.66]} scale={[0.015, 0.14, 0.18]} />
      ))}

      {/* rear wing */}
      {[0.52, -0.52].map((x) => (
        <mesh key={x} geometry={geos.rwEnd} material={mats.wing} position={[x, 0, 0]} />
      ))}
      <mesh geometry={geos.rwMain} material={mats.carbon} position={[0, 0.86, -2.06]} rotation={[shape.rearWing === 'spoon' ? 0.18 : 0.12, 0, 0]} castShadow />
      <mesh
        geometry={geos.rwFlap}
        material={mats.wing}
        position={[0, 0.95, -2.34 - (shape.rearWing === 'spoon' ? 0.06 : 0)]}
        rotation={[shape.rearWing === 'high' ? 0.75 : 0.55, 0, 0]}
        castShadow
      />
      <mesh geometry={geos.box} material={mats.stripe} position={[0, 1.035, -2.5]} rotation={[0.55, 0, 0]} scale={[1.0, 0.006, 0.03]} />
      <mesh geometry={geos.beam} material={mats.carbon} position={[0, 0.44, -2.2]} rotation={[0.22, 0, 0]} />
      {shape.rearWing === 'high' && <mesh geometry={geos.beam} material={mats.carbon} position={[0, 0.54, -2.3]} rotation={[0.4, 0, 0]} />}
      <mesh geometry={geos.box} material={mats.carbon} position={[0, 0.64, -2.18]} scale={[0.03, 0.42, 0.12]} />
      {/* rain light */}
      <mesh geometry={geos.box} material={mats.glow} position={[0, 0.32, -2.42]} scale={[0.12, 0.05, 0.02]} />

      {/* suspension */}
      {geos.rods.map((r, i) => (
        <mesh key={i} geometry={r.geometry} material={mats.carbon} position={r.position} quaternion={r.quaternion} />
      ))}

      {/* wheels */}
      {wheel(0.83, 1.75, 1, true)}
      {wheel(-0.83, 1.75, -1, true)}
      {wheel(0.79, -1.85, 1, false)}
      {wheel(-0.79, -1.85, -1, false)}
    </group>
  );
}
