import * as THREE from 'three';

/**
 * Cross-section station for a lofted body. Each section is a superellipse
 * (a rounded rectangle when n > 2) centred at (x, y) at position z.
 */
export type Station = { z: number; w: number; h: number; y: number; x?: number; n?: number; flatBottom?: boolean };

/**
 * Builds a smooth tapered body by connecting cross-sections along Z.
 * This is how the nose, monocoque, engine cover and sidepods are made.
 */
export function loft(stations: Station[], radial = 28): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const ring = radial + 1;

  stations.forEach((s, si) => {
    const n = s.n ?? 3;
    const e = 2 / n;
    for (let i = 0; i <= radial; i++) {
      const t = (i / radial) * Math.PI * 2;
      const c = Math.cos(t);
      const sn = Math.sin(t);
      let px = (s.w / 2) * Math.sign(c) * Math.pow(Math.abs(c), e);
      let py = (s.h / 2) * Math.sign(sn) * Math.pow(Math.abs(sn), e);
      if (s.flatBottom && py < 0) py *= 0.55;
      px += s.x ?? 0;
      positions.push(px, py + s.y, s.z);
      uvs.push(i / radial, si / (stations.length - 1));
    }
  });

  for (let si = 0; si < stations.length - 1; si++) {
    for (let i = 0; i < radial; i++) {
      const a = si * ring + i;
      const b = a + ring;
      // winding so normals face outward with z decreasing along stations
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  // end caps (triangle fans)
  const cap = (si: number, flip: boolean) => {
    const s = stations[si];
    const center = positions.length / 3;
    positions.push(s.x ?? 0, s.y, s.z);
    uvs.push(0.5, si / (stations.length - 1));
    for (let i = 0; i < radial; i++) {
      const a = si * ring + i;
      if (flip) indices.push(center, a + 1, a);
      else indices.push(center, a, a + 1);
    }
  };
  cap(0, false);
  cap(stations.length - 1, true);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Extrudes a side-profile shape (points given as [z, y]) across X, centred on x = 0. */
export function extrudeProfile(points: [number, number][], width: number, bevel = 0.004): THREE.BufferGeometry {
  const shape = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(width / 2, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/** A cambered airfoil cross-section ([z, y] points), chord along -z, extruded across X. */
export function airfoil(chord: number, thickness: number, span: number, camber = 0.06): THREE.BufferGeometry {
  const pts: [number, number][] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const x = i / steps;
    const yt = 5 * thickness * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4);
    const yc = camber * 4 * x * (1 - x);
    pts.push([-x * chord, (yc + yt) * chord]);
  }
  for (let i = steps; i >= 0; i--) {
    const x = i / steps;
    const yt = 5 * thickness * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4);
    const yc = camber * 4 * x * (1 - x);
    pts.push([-x * chord, (yc - yt) * chord]);
  }
  return extrudeProfile(pts, span, 0);
}

/** Revolved tyre with rounded shoulders. Axle along X. */
export function tyreGeometry(radius: number, width: number, inner: number): THREE.BufferGeometry {
  const hw = width / 2;
  const sh = Math.min(0.06, width * 0.22);
  const pts = [
    new THREE.Vector2(inner, -hw + 0.01),
    new THREE.Vector2(radius - sh, -hw),
    new THREE.Vector2(radius - sh * 0.35, -hw + sh * 0.25),
    new THREE.Vector2(radius - 0.004, -hw + sh * 0.8),
    new THREE.Vector2(radius, -hw + sh),
    new THREE.Vector2(radius, hw - sh),
    new THREE.Vector2(radius - 0.004, hw - sh * 0.8),
    new THREE.Vector2(radius - sh * 0.35, hw - sh * 0.25),
    new THREE.Vector2(radius - sh, hw),
    new THREE.Vector2(inner, hw - 0.01),
  ];
  const geo = new THREE.LatheGeometry(pts, 48);
  geo.rotateZ(Math.PI / 2);
  return geo;
}

/** Cylinder connecting two points (suspension arms, pushrods). */
export function rodBetween(a: THREE.Vector3, b: THREE.Vector3, radius: number): { geometry: THREE.CylinderGeometry; position: THREE.Vector3; quaternion: THREE.Quaternion } {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geometry = new THREE.CylinderGeometry(radius, radius, len, 8);
  const position = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return { geometry, position, quaternion };
}
