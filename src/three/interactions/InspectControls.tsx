import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { gsap } from 'gsap';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { inspectViews, onFocusRequest, rig } from '../store';

/** Orbit / zoom controls with animated camera presets, active in inspect mode. */
export function InspectControls({ enabled }: { enabled: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    rig.active = !enabled;
    const c = controls.current;
    if (enabled && c) {
      c.target.set(rig.target.x, rig.target.y, rig.target.z);
      c.update();
    }
    return () => {
      rig.active = true;
    };
  }, [enabled]);

  useEffect(
    () =>
      onFocusRequest((view) => {
        const c = controls.current;
        if (!c || !enabled) return;
        const v = inspectViews[view];
        gsap.to(camera.position, { ...v.pos, duration: 1.2, ease: 'power3.inOut', overwrite: true });
        gsap.to(c.target, { ...v.target, duration: 1.2, ease: 'power3.inOut', overwrite: true, onUpdate: () => c.update() });
      }),
    [camera, enabled],
  );

  return (
    <OrbitControls
      ref={controls}
      enabled={enabled}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={2.2}
      maxDistance={11}
      maxPolarAngle={Math.PI / 2 - 0.04}
      rotateSpeed={0.6}
      zoomSpeed={0.8}
    />
  );
}
