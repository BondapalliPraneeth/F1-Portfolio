import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdaptiveDpr, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { F1Car } from '../models/F1Car';
import { createGlowTexture } from '../materials/textures';
import { showcase } from '../store';
import { teams } from '../../data/teams';
import { useQuality } from '../../hooks/useQuality';

export type ShowcaseCanvasProps = {
  /** Team currently on stage (round of the scroll position) */
  index: number;
  active: boolean;
  reduced: boolean;
  onReady?: () => void;
  onError?: () => void;
};

const BG = '#05070D';
const HOLD = 0.2; // fraction of a team step where the car stays parked
const TRAVEL = 11; // how far off-stage the car drives
const PARK_YAW = Math.PI / 2 - 0.55; // three-quarter view, nose towards the camera
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Colour of `key` blended between neighbouring teams for scroll position p. */
function blendTeamColour(p: number, key: 'light' | 'glow' | 'accent', out: THREE.Color, tmp: THREE.Color) {
  const i = Math.max(0, Math.min(teams.length - 1, Math.floor(p)));
  const j = Math.min(teams.length - 1, i + 1);
  out.set(teams[i].theme[key]);
  tmp.set(teams[j].theme[key]);
  return out.lerp(tmp, smooth(0.3, 0.7, p - i));
}

/** Where team `i`'s car sits for scroll position p: x offset and how much it is moving (0…1). */
function carMotion(p: number, i: number) {
  const d = p - i;
  const a = Math.abs(d);
  if (a <= HOLD) return { x: 0, move: 0 };
  const t = Math.min(1, (a - HOLD) / (0.5 - HOLD));
  return { x: Math.sign(d) * t * t * TRAVEL, move: t };
}

function TeamCarSlot({ i, reduced, shadow }: { i: number; reduced: boolean; shadow: THREE.Texture }) {
  const team = teams[i];
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const p = smoothed.p;
    const visible = Math.round(p) === i;
    if (!g.current) return;
    g.current.visible = visible;
    if (!visible) return;
    if (reduced) {
      g.current.position.x = 0;
      g.current.rotation.y = PARK_YAW;
      return;
    }
    const { x, move } = carMotion(p, i);
    g.current.position.x = x;
    // turn to drive straight when moving, slight idle sway when parked
    g.current.rotation.y = THREE.MathUtils.lerp(PARK_YAW + Math.sin(clock.elapsedTime * 0.35) * 0.05, Math.PI / 2, Math.min(1, move * 2.5));
    g.current.position.y = move > 0 ? Math.sin(clock.elapsedTime * 60) * 0.004 : 0;
  });
  return (
    <group ref={g} rotation-y={PARK_YAW} visible={false}>
      <F1Car shape={team.shape} livery={team.livery} />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0.1]} scale={[2.6, 6.4, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={shadow} transparent opacity={0.9} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** Scroll position eased toward the target so wheel steps don't look jerky. */
const smoothed = { p: 0 };

function Stage({ index, reduced }: { index: number; reduced: boolean }) {
  const { camera, size } = useThree();
  const assets = useMemo(
    () => ({
      glow: createGlowTexture('rgba(255,255,255,1)'),
      dark: createGlowTexture('rgba(0,0,0,1)'),
      floor: new THREE.MeshStandardMaterial({ color: '#070A12', roughness: 0.35, metalness: 0.7 }),
      line: new THREE.MeshBasicMaterial({ color: '#1E324E' }),
      streak: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
      box: new THREE.BoxGeometry(1, 1, 1),
    }),
    [],
  );
  useEffect(() => () => Object.values(assets).forEach((a) => a.dispose()), [assets]);

  const keyL = useRef<THREE.SpotLight>(null);
  const rimL = useRef<THREE.PointLight>(null);
  const rimR = useRef<THREE.PointLight>(null);
  const floorGlow = useRef<THREE.Mesh>(null);
  const backGlow = useRef<THREE.Mesh>(null);
  const streaks = useRef<THREE.Group>(null);
  const c = useMemo(() => ({ a: new THREE.Color(), b: new THREE.Color(), t: new THREE.Color() }), []);
  const streakSeeds = useMemo(
    () => Array.from({ length: 22 }, (_, k) => ({ z: -3 + ((k * 37) % 22) * 0.36, y: 0.02 + ((k * 13) % 7) * 0.18, len: 1.5 + ((k * 7) % 5) * 0.6, off: (k * 53) % 30 })),
    [],
  );

  // portrait screens: pull the camera back so the whole car fits
  useEffect(() => {
    const portrait = size.width / size.height < 0.9;
    const narrow = size.width / size.height < 1.3;
    camera.position.set(portrait ? 5.5 : 3.6, portrait ? 4.2 : 2.3, portrait ? 21 : narrow ? 12.5 : 10.8);
    camera.lookAt(portrait ? 0.2 : -1, portrait ? -2 : 0.45, 0);
  }, [camera, size]);

  useFrame((_, dt) => {
    const target = showcase.p;
    smoothed.p = reduced ? Math.round(target) : THREE.MathUtils.damp(smoothed.p, target, 7, dt);
    if (Math.abs(smoothed.p - target) < 0.0005) smoothed.p = target;
    const p = smoothed.p;

    blendTeamColour(p, 'light', c.a, c.t);
    blendTeamColour(p, 'glow', c.b, c.t);
    if (rimL.current) rimL.current.color.copy(c.a);
    if (rimR.current) rimR.current.color.copy(c.a);
    if (floorGlow.current) (floorGlow.current.material as THREE.MeshBasicMaterial).color.copy(c.b);
    if (backGlow.current) (backGlow.current.material as THREE.MeshBasicMaterial).color.copy(c.b);

    // speed streaks while a car is driving on or off
    const { move } = carMotion(p, Math.round(p));
    const speed = reduced ? 0 : move;
    assets.streak.opacity = speed * 0.55;
    assets.streak.color.copy(c.a).lerp(c.t.set('#ffffff'), 0.4);
    if (streaks.current && speed > 0) {
      const dir = p - Math.round(p) > 0 ? -1 : 1;
      streaks.current.children.forEach((m, k) => {
        const s = streakSeeds[k];
        m.position.x = ((((s.off + p * 140 * dir) % 30) + 30) % 30) - 15;
      });
    }
  });

  const mounted = [index - 1, index, index + 1].filter((i) => i >= 0 && i < teams.length);

  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 12, 34]} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[-6, 2, 4]} rotation-y={Math.PI / 2} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#7DD3FC" position={[0, 2, -8]} scale={[14, 2, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[4, 4, 6]} scale={2} />
      </Environment>
      <ambientLight intensity={0.15} />
      <spotLight ref={keyL} position={[1, 8, 5]} angle={0.5} penumbra={1} intensity={80} color="#ffffff" />
      <pointLight ref={rimL} position={[-5, 1.6, -3]} intensity={50} distance={16} />
      <pointLight ref={rimR} position={[5, 1.2, -2]} intensity={40} distance={16} />
      <directionalLight position={[3, 4, 7]} intensity={0.5} />

      {mounted.map((i) => (
        <TeamCarSlot key={teams[i].id} i={i} reduced={reduced} shadow={assets.dark} />
      ))}

      {/* track surface, kerb-like edge lines and team-coloured floor glow */}
      <mesh rotation-x={-Math.PI / 2} material={assets.floor}>
        <planeGeometry args={[80, 40]} />
      </mesh>
      {[-1.9, 1.9].map((z) => (
        <mesh key={z} geometry={assets.box} material={assets.line} position={[0, 0.002, z]} scale={[80, 0.002, 0.04]} />
      ))}
      <mesh ref={floorGlow} rotation-x={-Math.PI / 2} position={[0, 0.003, 0]} scale={[14, 7, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={assets.glow} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0]} scale={[6.5, 3.2, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={assets.dark} transparent opacity={0.85} depthWrite={false} />
      </mesh>
      <mesh ref={backGlow} position={[0, 2.2, -9]} scale={[26, 7, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={assets.glow} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <group ref={streaks}>
        {streakSeeds.map((s, k) => (
          <mesh key={k} geometry={assets.box} material={assets.streak} position={[0, s.y, s.z]} scale={[s.len, 0.008, 0.008]} />
        ))}
      </group>
    </>
  );
}

/** Lazily loaded canvas for the team showcase. Only the current team and its two neighbours are mounted. */
export default function ShowcaseCanvas({ index, active, reduced, onReady, onError }: ShowcaseCanvasProps) {
  const { profile, quality } = useQuality();
  const [dpr, setDpr] = useState(Math.min(profile.dpr[1], 1.75));
  return (
    <Canvas
      key={quality}
      frameloop={active ? 'always' : 'never'}
      dpr={[profile.dpr[0], dpr]}
      gl={{ antialias: profile.antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
      camera={{ fov: 30, near: 0.1, far: 80, position: [3.4, 2.1, 9] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          onError?.();
        });
        smoothed.p = showcase.p;
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
      }}
      aria-hidden
      style={{ touchAction: 'pan-y' }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(profile.dpr[0], d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(profile.dpr[1], d + 0.25))}
      />
      <AdaptiveDpr pixelated={false} />
      <Stage index={index} reduced={reduced} />
    </Canvas>
  );
}
