import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { GarageScene } from './scenes/GarageScene';
import { CameraRig } from './cameras/CameraRig';
import { InspectControls } from './interactions/InspectControls';
import { Hotspots } from './interactions/Hotspots';
import { rig, type Hotspot } from './store';
import { useQuality } from '../hooks/useQuality';

export type CarCanvasProps = {
  /** Render loop on/off (paused when off-screen) */
  active: boolean;
  inspect: boolean;
  frame?: 'hero' | 'center';
  selectedHotspot?: string | null;
  onSelectHotspot?: (h: Hotspot) => void;
  onReady?: () => void;
  onError?: () => void;
};

/** Lazily-loaded WebGL canvas. Kept in its own chunk with three.js. */
export default function CarCanvas({ active, inspect, frame = 'hero', selectedHotspot, onSelectHotspot, onReady, onError }: CarCanvasProps) {
  const { profile, quality } = useQuality();
  const [dpr, setDpr] = useState(profile.dpr[1]);

  return (
    <Canvas
      key={quality /* rebuild renderer when quality changes */}
      frameloop={active ? 'always' : 'never'}
      dpr={[profile.dpr[0], dpr]}
      gl={{ antialias: profile.antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
      camera={{ fov: 30, near: 0.1, far: 60, position: [rig.pos.x, rig.pos.y, rig.pos.z] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          onError?.();
        });
        // let the first frames compile before announcing readiness
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
      }}
      aria-hidden={!inspect}
      style={{ touchAction: inspect ? 'none' : 'pan-y' }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(profile.dpr[0], d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(profile.dpr[1], d + 0.25))}
      />
      <AdaptiveDpr pixelated={false} />
      <GarageScene profile={profile} />
      <CameraRig frame={inspect ? 'center' : frame} />
      <InspectControls enabled={inspect} />
      {inspect && onSelectHotspot && <Hotspots selected={selectedHotspot} onSelect={onSelectHotspot} />}
    </Canvas>
  );
}
