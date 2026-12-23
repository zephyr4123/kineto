import * as THREE from "three";
import { rnd, type Stage } from "./core";
import { paint } from "./paint";

// 颜料碎片：一片片带厚度的干颜料，按各自的初速飞出去。位置只由时间决定。

export type Flakes = THREE.InstancedMesh & { at: (t: number, f: (i: number, t: number, o: THREE.Object3D) => boolean) => void };

export const flakes = (s: Stage, n: number, colors: readonly string[], size = 0.2): Flakes => {
  const shape = new THREE.Shape();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, r = 0.62 + 0.38 * rnd(i, 3), x = Math.cos(a) * r * 1.5, y = Math.sin(a) * r * 0.75;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
  const m = new THREE.InstancedMesh(geo, paint(s, { thin: "#C9BDBD", thick: "#FFFFFF", scale: 0.16, depth: 1.1, rough: 0.4, envMapIntensity: 0.6 }), n) as unknown as Flakes;
  m.castShadow = true;
  m.frustumCulled = false;
  for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(colors[Math.floor(rnd(i, 1) * colors.length)]).multiplyScalar(0.85 + 0.3 * rnd(i, 2)));
  const o = new THREE.Object3D();
  m.at = (t, f) => {
    for (let i = 0; i < n; i++) {
      o.position.set(0, 0, 0);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(size * (0.5 + rnd(i, 4)));
      if (!f(i, t, o)) o.scale.setScalar(0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
};
