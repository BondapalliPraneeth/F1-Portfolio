import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import { F1Car } from '../models/F1Car';
import { createGlowTexture } from '../materials/textures';
import { theme3d } from '../../utils/theme';
import { carGate, rig } from '../store';
import type { QualityProfile } from '../../hooks/useQuality';

/** Original emblem (same mark as the site logo), not the F1 trademark. */
function emblemGeometry() {
  const s = new THREE.Shape();
  // upper bar
  s.moveTo(8, 32);
  s.lineTo(26, 4);
  s.quadraticCurveTo(28, 0, 33, 0);
  s.lineTo(96, 0);
  s.lineTo(90, 9);
  s.lineTo(38, 9);
  s.quadraticCurveTo(34, 9, 32, 12);
  s.lineTo(19, 32);
  s.closePath();
  const s2 = new THREE.Shape();
  s2.moveTo(30, 32);
  s2.lineTo(39, 18);
  s2.quadraticCurveTo(41, 15, 45, 15);
  s2.lineTo(84, 15);
  s2.lineTo(78, 24);
  s2.lineTo(51, 24);
  s2.lineTo(46, 32);
  s2.closePath();
  const geo = new THREE.ExtrudeGeometry([s, s2], { depth: 4, bevelEnabled: false });
  geo.center();
  geo.rotateX(Math.PI); // SVG y-down → three y-up
  geo.scale(0.034, 0.034, 0.034);
  return geo;
}

function useSceneAssets() {
  const a = useMemo(
    () => ({
      emblem: emblemGeometry(),
      glowRed: createGlowTexture(theme3d.glowRgba),
      glowDark: createGlowTexture('rgba(0,0,0,1)'),
      glowHead: createGlowTexture('rgba(210,240,255,1)'),
      hitMat: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
      smokeTex: createGlowTexture('rgba(255,255,255,1)', 128, true),
      strip: new THREE.BoxGeometry(1, 1, 1),
      white: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
      red: new THREE.MeshBasicMaterial({ color: theme3d.glow, toneMapped: false }),
      wall: new THREE.MeshStandardMaterial({ color: '#0b0c0f', roughness: 0.85, metalness: 0.2 }),
      panel: new THREE.MeshStandardMaterial({ color: '#111317', roughness: 0.6, metalness: 0.4 }),
    }),
    [],
  );
  useEffect(
    () => () => {
      Object.values(a).forEach((v) => (v as { dispose: () => void }).dispose());
    },
    [a],
  );
  return a;
}

function Smoke({ count, texture }: { count: number; texture: THREE.Texture }) {
  const group = useRef<THREE.Group>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (i / Math.max(1, count - 1) - 0.5) * 9,
        z: -2.5 + Math.random() * 5,
        y: 0.25 + Math.random() * 0.5,
        s: 3 + Math.random() * 3,
        speed: 0.05 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
        tint: i % 3 === 0 ? theme3d.glow : '#8a8f99',
      })),
    [count],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current?.children.forEach((c, i) => {
      const s = seeds[i];
      c.position.x = s.x + Math.sin(t * s.speed + s.phase) * 0.8;
      ((c as THREE.Sprite).material as THREE.SpriteMaterial).opacity = (0.06 + Math.sin(t * 0.3 + s.phase) * 0.02) * rig.light;
    });
  });
  return (
    <group ref={group}>
      {seeds.map((s, i) => (
        <sprite key={i} position={[s.x, s.y, s.z]} scale={[s.s * 1.6, s.s * 0.6, 1]}>
          <spriteMaterial map={texture} color={s.tint} transparent opacity={0.07} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

export function GarageScene({ profile }: { profile: QualityProfile }) {
  const a = useSceneAssets();
  const stage = useRef<THREE.Group>(null);
  const key = useRef<THREE.SpotLight>(null);
  const rimL = useRef<THREE.PointLight>(null);
  const rimR = useRef<THREE.PointLight>(null);
  const emblemGlow = useRef<THREE.Sprite>(null);
  const floorGlow = useRef<THREE.Mesh>(null);
  const headGlows = useRef<THREE.Group>(null);
  const headBeam = useRef<THREE.SpotLight>(null);
  const beamTarget = useMemo(() => new THREE.Object3D(), []);
  const underGlow = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const l = rig.light;
    const hv = rig.hover;
    if (stage.current) {
      stage.current.rotation.y = THREE.MathUtils.lerp(stage.current.rotation.y, rig.carYaw + hv * 0.12, 0.1);
      // forward travel (intro acceleration) plus a small engine-vibration jitter
      stage.current.position.z = rig.carZ;
      stage.current.position.y = hv * 0.03 + (rig.shake > 0 ? Math.sin(clock.elapsedTime * 90) * rig.shake * 0.012 : 0);
    }
    const h = rig.headlights;
    headGlows.current?.children.forEach((c) => (((c as THREE.Sprite).material as THREE.SpriteMaterial).opacity = h));
    if (headBeam.current) headBeam.current.intensity = 60 * h;
    if (underGlow.current) (underGlow.current.material as THREE.MeshBasicMaterial).opacity = (0.25 + hv * 0.35 + h * 0.25) * l;
    if (key.current) key.current.intensity = 70 * l;
    if (rimL.current) rimL.current.intensity = 40 * l;
    if (rimR.current) rimR.current.intensity = 30 * l;
    a.white.color.setScalar(Math.max(0.02, l));
    a.red.color.set(theme3d.glow).multiplyScalar(Math.max(0.05, l));
    if (emblemGlow.current) (emblemGlow.current.material as THREE.SpriteMaterial).opacity = 0.75 * l;
    if (floorGlow.current) (floorGlow.current.material as THREE.MeshBasicMaterial).opacity = 0.55 * l;
  });

  return (
    <>
      <color attach="background" args={[theme3d.background]} />
      <fog attach="fog" args={[theme3d.background, 9, 26]} />

      {/* Image-based lighting generated locally from light formers (no HDR download) */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[-5, 3, 3]} rotation-y={Math.PI / 2} scale={[6, 1, 1]} />
        <Lightformer form="rect" intensity={4} color={theme3d.glow} position={[6, 1.5, -1]} rotation-y={-Math.PI / 2} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={3} color={theme3d.glow} position={[0, 2, -7]} scale={[10, 2, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[-3, 4, 6]} scale={2} />
      </Environment>

      <ambientLight intensity={0.12} />
      <spotLight ref={key} position={[-1.5, 7, 4]} angle={0.55} penumbra={1} intensity={70} color="#ffffff" />
      <pointLight ref={rimL} position={[-4.5, 1.6, -3.5]} intensity={40} color={theme3d.rimLight} />
      <pointLight ref={rimR} position={[4.5, 1.2, -1.5]} intensity={30} color={theme3d.rimLight} />
      <directionalLight position={[-3, 3, 6]} intensity={0.5} />

      {/* Stage: car + its baked contact shadow rotate together */}
      <group ref={stage}>
        <F1Car />
        {/* intro headlights (stylised, at the front-wing endplates) */}
        <group ref={headGlows}>
          {[-0.62, 0.62].map((x) => (
            <sprite key={x} position={[x, 0.24, 2.78]} scale={[0.9, 0.5, 1]}>
              <spriteMaterial map={a.glowHead} color={theme3d.headlight} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </sprite>
          ))}
        </group>
        <primitive object={beamTarget} position={[0, 0, 9]} />
        <spotLight ref={headBeam} position={[0, 0.5, 2.9]} target={beamTarget} angle={0.45} penumbra={0.8} intensity={0} distance={14} color={theme3d.headlight} />
        <mesh ref={underGlow} rotation-x={-Math.PI / 2} position={[0, 0.006, 0.1]} scale={[3.4, 7, 1]}>
          <planeGeometry />
          <meshBasicMaterial map={a.glowRed} transparent opacity={0.25} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        {/* invisible hit box: makes the whole car clickable during the intro gate */}
        <mesh
          position={[0, 0.55, 0.1]}
          material={a.hitMat}
          onClick={(e) => {
            if (!carGate.enabled) return;
            e.stopPropagation();
            carGate.onClick?.();
          }}
          onPointerOver={() => carGate.enabled && carGate.onHover?.(true)}
          onPointerOut={() => carGate.enabled && carGate.onHover?.(false)}
        >
          <boxGeometry args={[2.1, 1.2, 5.9]} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, -0.05]} scale={[2.6, 6.4, 1]} renderOrder={1}>
          <planeGeometry />
          <meshBasicMaterial map={a.glowDark} transparent opacity={0.9} depthWrite={false} />
        </mesh>
        {profile.shadows && <ContactShadows position={[0, 0.004, 0]} opacity={0.85} scale={8} blur={2.2} far={1.4} resolution={512} frames={1} color="#000000" />}
      </group>

      {/* floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        {profile.reflections ? (
          <MeshReflectorMaterial
            blur={[300, 80]}
            resolution={1024}
            mixBlur={1}
            mixStrength={30}
            roughness={0.9}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color={theme3d.floor}
            metalness={0.6}
            mirror={0.6}
          />
        ) : (
          <meshStandardMaterial color={theme3d.floor} roughness={0.32} metalness={0.75} />
        )}
      </mesh>
      {/* red floor bloom & bay markings */}
      <mesh ref={floorGlow} rotation-x={-Math.PI / 2} position={[0.4, 0.002, -1]} scale={[12, 8, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={a.glowRed} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {[-1.7, 1.7].map((x) => (
        <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.003, 0.5]} material={a.panel}>
          <planeGeometry args={[0.04, 9]} />
        </mesh>
      ))}

      {/* back wall with glowing emblem */}
      <mesh position={[0, 4, -6.5]} material={a.wall}>
        <planeGeometry args={[30, 10]} />
      </mesh>
      <mesh geometry={a.emblem} material={a.red} position={[2.2, 2.45, -6.3]} />
      <sprite ref={emblemGlow} position={[2.2, 2.45, -6.2]} scale={[9, 4.2, 1]}>
        <spriteMaterial map={a.glowRed} transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <mesh geometry={a.strip} material={a.red} position={[0, 0.06, -6.45]} scale={[30, 0.03, 0.03]} />

      {/* side walls, pillars and red neon */}
      {[-7, 7].map((x) => (
        <mesh key={x} position={[x, 4, 0]} rotation-y={x < 0 ? Math.PI / 2 : -Math.PI / 2} material={a.wall}>
          <planeGeometry args={[30, 10]} />
        </mesh>
      ))}
      {[-4.2, -1.6, 1].map((z) => (
        <mesh key={`r${z}`} geometry={a.strip} material={a.red} position={[6.9, 2.2, z]} scale={[0.06, 3.6, 0.1]} />
      ))}
      {[-3.4, -0.4].map((z) => (
        <group key={`l${z}`}>
          <mesh geometry={a.strip} material={a.panel} position={[-6.6, 2.5, z]} scale={[0.5, 5, 0.6]} />
          <mesh geometry={a.strip} material={a.red} position={[-6.3, 2.5, z + 0.32]} scale={[0.04, 4.4, 0.04]} />
        </group>
      ))}

      {/* ceiling light strips */}
      {[-3.6, 3.6].flatMap((x) =>
        [-7, -4.6, -2.2, 0.2, 2.6, 5].map((z) => (
          <mesh key={`${x}${z}`} geometry={a.strip} material={a.white} position={[x, 5.4, z]} rotation-y={x < 0 ? 0.35 : -0.35} scale={[0.07, 0.04, 1.7]} />
        )),
      )}

      {profile.smoke > 0 && <Smoke count={profile.smoke} texture={a.smokeTex} />}
    </>
  );
}
