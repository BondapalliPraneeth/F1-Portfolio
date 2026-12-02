import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { AdaptiveDpr, ContactShadows, Environment, Html, Lightformer, OrbitControls, PerformanceMonitor } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { gsap } from 'gsap';
import { F1Car } from '../models/F1Car';
import { createGlowTexture } from '../materials/textures';
import { carComponents, inspectionViews, type InspectionViewId } from '../../data/carComponents';
import type { Team } from '../../data/teams';
import { useQuality } from '../../hooks/useQuality';

export type InspectionFocus = { kind: 'view'; id: InspectionViewId; n: number } | { kind: 'part'; id: string; n: number };

export type InspectionCanvasProps = {
  team: Team;
  focus: InspectionFocus;
  selected: string | null;
  reduced: boolean;
  onSelect: (id: string) => void;
  onError?: () => void;
};

const BG = '#05070D';

function Rig({ focus, reduced }: { focus: InspectionFocus; reduced: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    let pos: number[];
    let target: number[];
    if (focus.kind === 'view') {
      ({ pos, target } = inspectionViews[focus.id]);
    } else {
      const part = carComponents.find((p) => p.id === focus.id);
      if (!part) return;
      pos = part.cam;
      target = part.target;
    }
    const [tx, ty, tz] = target;
    // narrow screens: back the camera off along the same line so the subject fits
    const k = aspect < 0.8 ? 1.9 : aspect < 1.2 ? 1.35 : 1;
    const [x, y, z] = pos.map((v, i) => target[i] + (v - target[i]) * k);
    if (reduced) {
      camera.position.set(x, y, z);
      c.target.set(tx, ty, tz);
      c.update();
      return;
    }
    const opts = { duration: 1.1, ease: 'power3.inOut', overwrite: true } as const;
    gsap.to(camera.position, { x, y, z, ...opts });
    gsap.to(c.target, { x: tx, y: ty, z: tz, ...opts, onUpdate: () => c.update() });
  }, [focus, camera, reduced, aspect]);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={2}
      maxDistance={20}
      maxPolarAngle={Math.PI / 2 - 0.03}
      rotateSpeed={0.6}
      zoomSpeed={0.8}
    />
  );
}

function Markers({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  return (
    <>
      {carComponents.map((part, k) => {
        const on = selected === part.id;
        return (
          <Html key={part.id} position={part.marker} center zIndexRange={[40, 0]}>
            <button
              type="button"
              onClick={() => onSelect(part.id)}
              aria-label={`Inspect ${part.title}`}
              aria-pressed={on}
              className="group relative grid h-8 w-8 place-items-center"
            >
              {!on && <span className="absolute inset-1 animate-ping rounded-full border border-[var(--team-accent)] opacity-50" />}
              <span
                className={`grid h-5 w-5 place-items-center rounded-full border-2 font-mono text-[9px] font-bold ${
                  on ? 'border-white bg-white text-ink' : 'border-white/90 bg-[var(--team-accent)] text-ink'
                } shadow-[0_0_14px_var(--team-accent)]`}
              >
                {k + 1}
              </span>
              <span className="pointer-events-none absolute left-9 top-1/2 -translate-y-1/2 whitespace-nowrap bg-ink/90 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {part.title}
              </span>
            </button>
          </Html>
        );
      })}
    </>
  );
}

/** Full-screen inspection canvas: one car, orbit/zoom, fixed views and component markers. */
export default function InspectionCanvas({ team, focus, selected, reduced, onSelect, onError }: InspectionCanvasProps) {
  const { profile } = useQuality();
  const [dpr, setDpr] = useState(Math.min(profile.dpr[1], 1.75));
  const glow = useMemo(() => createGlowTexture('rgba(255,255,255,1)'), []);
  useEffect(() => () => glow.dispose(), [glow]);
  const start = inspectionViews['three-quarter'];

  return (
    <Canvas
      dpr={[profile.dpr[0], dpr]}
      gl={{ antialias: profile.antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
      camera={{ fov: 35, near: 0.1, far: 60, position: start.pos }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          onError?.();
        });
      }}
      style={{ touchAction: 'none' }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(profile.dpr[0], d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(profile.dpr[1], d + 0.25))}
      />
      <AdaptiveDpr pixelated={false} />
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 14, 30]} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[-6, 2, 4]} rotation-y={Math.PI / 2} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={2} color={team.theme.light} position={[6, 1.5, -1]} rotation-y={-Math.PI / 2} scale={[8, 1.2, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[-3, 4, 6]} scale={2} />
      </Environment>
      <ambientLight intensity={0.2} />
      <spotLight position={[-1.5, 8, 4]} angle={0.55} penumbra={1} intensity={80} color="#ffffff" />
      <pointLight position={[-4.5, 1.6, -3.5]} intensity={45} color={team.theme.light} distance={14} />
      <pointLight position={[4.5, 1.2, -1.5]} intensity={35} color={team.theme.light} distance={14} />
      <directionalLight position={[-3, 3, 6]} intensity={0.6} />

      <F1Car shape={team.shape} livery={team.livery} />
      {profile.shadows && <ContactShadows position={[0, 0.004, 0]} opacity={0.85} scale={9} blur={2.2} far={1.4} resolution={512} frames={1} color="#000000" />}
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#070A12" roughness={0.35} metalness={0.7} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, 0]} scale={[6, 9, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={glow} color={team.theme.glow} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>

      <Rig focus={focus} reduced={reduced} />
      <Markers selected={selected} onSelect={onSelect} />
    </Canvas>
  );
}
