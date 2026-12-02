import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { rig } from '../store';

/**
 * Applies the scripted camera pose (animated by GSAP in the DOM layer) with
 * light damping. `frame` shifts the rendered image so the car sits to the right
 * of the hero copy on wide screens, and lower on portrait screens.
 */
export function CameraRig({ frame = 'hero' }: { frame?: 'hero' | 'center' }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const target = useRef(new THREE.Vector3(rig.target.x, rig.target.y, rig.target.z));
  const goal = useRef(new THREE.Vector3());
  const baseFov = useRef(30);
  const appliedKick = useRef(0);

  useEffect(() => {
    const { width: w, height: h } = size;
    const aspect = w / h;
    if (frame === 'hero' && aspect > 1.15) {
      camera.setViewOffset(w, h, -w * 0.17, -h * 0.03, w, h);
      camera.fov = 30;
    } else if (frame === 'hero') {
      camera.setViewOffset(w, h, 0, -h * 0.2, w, h);
      camera.fov = 46;
    } else {
      camera.clearViewOffset();
      camera.fov = aspect < 1 ? 48 : 34;
    }
    baseFov.current = camera.fov;
    camera.fov = baseFov.current + rig.fovKick;
    appliedKick.current = rig.fovKick;
    camera.updateProjectionMatrix();
  }, [camera, size, frame]);

  useFrame(({ clock }, dt) => {
    if (rig.fovKick !== appliedKick.current) {
      appliedKick.current = rig.fovKick;
      camera.fov = baseFov.current + rig.fovKick;
      camera.updateProjectionMatrix();
    }
    if (!rig.active) return;
    const k = 1 - Math.exp(-dt * 7);
    goal.current.set(rig.pos.x, rig.pos.y, rig.pos.z);
    camera.position.lerp(goal.current, k);
    target.current.lerp(goal.current.set(rig.target.x, rig.target.y, rig.target.z), k);
    camera.lookAt(target.current);
    if (rig.shake > 0) {
      const t = clock.elapsedTime;
      camera.position.x += Math.sin(t * 61) * rig.shake * 0.03;
      camera.position.y += Math.sin(t * 47 + 1.3) * rig.shake * 0.02;
    }
  });

  return null;
}
