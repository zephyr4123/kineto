import * as THREE from "three";
import type { Stage } from "./core";
import { word } from "./letters";
import { paint } from "./paint";
import { strand } from "./strand";

// 写着字的布条：布随中线弯折，字贴着布面走。口述的碎布与外文长幅都用它。

export type Ribbon = THREE.Group & {
  length: number;
  /** curve 给出距左端 d 处的位置；twist 是带面转角；wide 是该处的宽窄，0 为不见 */
  lay: (curve: (d: number, out: THREE.Vector3) => void, twist?: (d: number) => number, wide?: (d: number) => number) => void;
};

export const ribbon = (s: Stage, text: string, face: "latin" | "han", size: number, o: { pad?: readonly [number, number]; width?: number; detail?: number } = {}): Ribbon => {
  const pad = o.pad ?? [size * 0.62, size * 0.62], w = word(text, face, { size, depth: 0.07 * size, track: face === "han" ? 0.06 : 0.005 }, paint(s, { thin: "#4A0F2A", thick: "#7A1838", scale: 0.2, depth: 0.5, rough: 0.4 }), paint(s, { thin: "#8A1E45", thick: "#B23A55", scale: 0.2, depth: 0.5 }));
  const length = pad[0] + w.userData.width + pad[1], cloth = strand(s, length, o.width ?? size * 1.75, Math.round(length * (o.detail ?? 12))), g = new THREE.Group() as Ribbon;
  g.add(cloth.mesh, w);
  g.length = length;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1), basis = new THREE.Matrix4();
  g.lay = (curve, twist = () => 0, wide = () => 1) => {
    cloth.shape((u, out) => curve(u * length, out), (u) => twist(u * length), (u) => wide(u * length));
    for (const l of w.userData.letters) {
      const d = pad[0] + l.userData.x + l.userData.w / 2, k = wide(d);
      l.visible = k > 0.02;
      if (!l.visible) continue;
      curve(d, p);
      curve(d - 0.06, a);
      curve(d + 0.06, b);
      t.subVectors(b, a).normalize();
      v.crossVectors(up, t);
      if (v.lengthSq() < 1e-4) v.set(0, 1, 0);
      v.normalize().applyAxisAngle(t, twist(d));
      n.crossVectors(t, v);
      basis.makeBasis(t, v, n);
      l.quaternion.setFromRotationMatrix(basis);
      l.scale.setScalar(k);
      l.position.copy(p).addScaledVector(t, (-l.userData.w / 2) * k).addScaledVector(v, (face === "han" ? -0.37 : -0.24) * size * k).addScaledVector(n, 0.13 * size);
    }
  };
  return g;
};
