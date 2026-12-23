import * as THREE from "three";
import { C, clamp01, ease } from "../theme";
import { type Stage } from "./core";
import { paint } from "./paint";

// 触点：一团发亮的深莓色颜料，贯穿全片操作画面（红、蓝、奶白与画作上都看得清）。按下会压扁，同时荡开一圈奶白颜料。

export type Dab = THREE.Group & { set: (x: number, y: number, z: number, o?: { press?: number; since?: number; size?: number; lean?: [number, number]; show?: number }) => void };

export const makeDab = (s: Stage, radius = 0.42, color = { thin: "#4A0F2A", thick: "#8A1E45" }): Dab => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, a = (t * Math.PI) / 2;
    pts.push(new THREE.Vector2(Math.sin(a) ** 0.82 * (1 + 0.05 * Math.sin(t * 9)), Math.cos(a) ** 0.75 * 0.62 + 0.1 * Math.exp(-t * 16)));
  }
  const geo = new THREE.LatheGeometry(pts.reverse(), 56);
  geo.rotateX(Math.PI / 2);
  // 边缘不是正圆：像刮刀点下去的一团
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), k = 1 + 0.05 * Math.sin(a * 3 + 1) + 0.018 * Math.sin(a * 7);
    p.setXY(i, x * k, y * k);
  }
  geo.computeVertexNormals();
  const body = new THREE.Mesh(geo, paint(s, { ...color, scale: 0.2, depth: 0.22, rough: 0.14, envMapIntensity: 1.7, side: THREE.DoubleSide }));
  body.castShadow = true;
  const ringMat = new THREE.MeshStandardMaterial({ color: C.cream, transparent: true, roughness: 0.4, envMap: s.env, envMapIntensity: 0.6 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 10, 80), ringMat);
  const g = new THREE.Group() as Dab;
  g.add(body, ring);
  g.set = (x, y, z, o = {}) => {
    const press = o.press ?? 0, size = radius * (o.size ?? 1) * (o.show ?? 1);
    g.visible = size > 0.001;
    g.position.set(x, y, z);
    body.scale.set(size * (1 + 0.32 * press), size * (1 + 0.32 * press), size * (1 - 0.62 * press));
    body.rotation.set(-(o.lean?.[1] ?? 0), o.lean?.[0] ?? 0, 0);
    const t = clamp01((o.since ?? 9) / 1.6), k = ease.out(t);
    ring.visible = t > 0 && t < 1;
    ring.scale.setScalar(size * (1 + 3.6 * k));
    ring.scale.z = size * 3 * (1 - t);
    ringMat.opacity = 1 - t;
  };
  return g;
};

/** 按下的力道：在 on 拍压到底，前 0.25 拍开始下压，随后 0.5 拍松开 */
export const pressAt = (b: number, on: number) => clamp01((b - on + 0.22) / 0.22) * (b > on ? Math.exp(-(b - on) / 0.28) : 1);
