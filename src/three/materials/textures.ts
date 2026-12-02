import * as THREE from 'three';

/** Procedural 2x2 twill carbon-fibre texture (no image download). */
export function createCarbonTexture(size = 256): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const cell = size / 16;
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const weave = (x + y) % 4 < 2;
      const grad = weave
        ? g.createLinearGradient(x * cell, y * cell, (x + 1) * cell, y * cell)
        : g.createLinearGradient(x * cell, y * cell, x * cell, (y + 1) * cell);
      grad.addColorStop(0, '#0c0d0f');
      grad.addColorStop(0.5, weave ? '#3a3d44' : '#24262b');
      grad.addColorStop(1, '#0c0d0f');
      g.fillStyle = grad;
      g.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Soft radial glow sprite, used for light blooms, floor glow and smoke. */
export function createGlowTexture(inner = 'rgba(255,255,255,1)', size = 128, noise = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.4, inner.replace(/[\d.]+\)$/, '0.35)'));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  if (noise) {
    // break up the gradient into wispy smoke
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 90; i++) {
      const r = Math.random() * size * 0.18;
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.25})`;
      g.beginPath();
      g.arc(Math.random() * size, Math.random() * size, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
