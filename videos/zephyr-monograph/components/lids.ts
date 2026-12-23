import * as THREE from "three";
import { clamp01, mix } from "../theme";
import { rnd, type Stage } from "./core";
import { paint } from "./paint";

// 一双眼皮：上朱红、下水蓝，边缘是圆厚的颜料卷边，沿边长着睫毛。合上时就是两色大底，睁开便是画框。

const NX = 150, NY = 26;

export type Lids = THREE.Group & { set: (open: number, b: number, o?: { x?: number; y?: number; w?: number; h?: number; tilt?: number }) => void; seam: (x: number, b: number) => number };

export const makeLids = (s: Stage, o: { half?: number; reach?: number; lashes?: number; /** 上眼皮的薄厚两色，垫字时用深一些的 */ red?: readonly [string, string] } = {}): Lids => {
  const half = o.half ?? 17, reach = o.reach ?? 15, g = new THREE.Group() as Lids;
  const seam = (x: number, b: number) => 0.85 * Math.sin(x * 0.17 + 0.5 + b * 0.02) + 0.22 * Math.sin(x * 0.46 + 1.3);
  g.seam = seam;

  const side = (dir: 1 | -1) => {
    const n = (NX + 1) * (NY + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx: number[] = [], geo = new THREE.BufferGeometry();
    for (let j = 0; j <= NY; j++)
      for (let i = 0; i <= NX; i++) {
        const k = j * (NX + 1) + i;
        uv.set([i / NX, (j / NY) ** 2.2], k * 2);
        if (i < NX && j < NY) idx.push(...(dir > 0 ? [k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1] : [k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2]));
      }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const tone = dir > 0 ? { thin: o.red?.[0] ?? "#C23424", thick: o.red?.[1] ?? "#FA6E50" } : { thin: "#2A7FB2", thick: "#66C2E8" };
    const mesh = new THREE.Mesh(geo, paint(s, { ...tone, space: "uv", span: [half * 2, reach], scale: 0.062, depth: 1.15, rough: 0.4, side: THREE.DoubleSide }));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    g.add(mesh);
    return { pos, geo };
  };
  const top = side(1), low = side(-1);

  // 睫毛：细长、末梢上卷的一根，沿边排开
  const count = o.lashes ?? 96, hair = (() => {
    const N = 18, curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, -0.1), new THREE.Vector3(0, -0.55, 0.5), new THREE.Vector3(0.05, -1.25, 0.72), new THREE.Vector3(0.24, -1.85, 0.66), new THREE.Vector3(0.62, -2.2, 0.5)]), t = new THREE.TubeGeometry(curve, N, 0.085, 7), p = t.attributes.position, c = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      curve.getPointAt(i / N, c);
      for (let j = 0; j <= 7; j++) {
        const k = i * 8 + j, w = (1 - i / N) ** 0.62;
        p.setXYZ(k, c.x + (p.getX(k) - c.x) * w, c.y + (p.getY(k) - c.y) * w, c.z + (p.getZ(k) - c.z) * w);
      }
    }
    t.computeVertexNormals();
    return t;
  })();
  /** 左右两侧的睫毛各自朝外弯，几何体互为镜像 */
  const mirrored = (() => {
    const t = hair.clone(), i = t.index!;
    t.scale(-1, 1, 1);
    for (let k = 0; k < i.count; k += 3) {
      const x = i.getX(k);
      i.setX(k, i.getX(k + 1));
      i.setX(k + 1, x);
    }
    t.computeVertexNormals();
    return t;
  })();
  const brush = (tone: { thin: string; thick: string }) => {
    const mat = paint(s, { ...tone, scale: 0.3, depth: 0.4, rough: 0.35, side: THREE.DoubleSide });
    return [mirrored, hair].map((geo) => {
      const m = new THREE.InstancedMesh(geo, mat, count / 2);
      m.castShadow = true;
      m.frustumCulled = false;
      g.add(m);
      return m;
    });
  };
  const upper = brush({ thin: "#4A0C22", thick: "#8E1F3A" }), lower = brush({ thin: "#1B4E78", thick: "#CDEBF7" });
  const d = new THREE.Object3D();

  g.set = (open, b, f = {}) => {
    const cx = f.x ?? 0, cy = f.y ?? 0, w = f.w ?? 12.5, h = f.h ?? 6.6, k = clamp01(open), over = Math.max(0, open - 1);
    /** 睁开的轮廓：两头收尖，上高下浅 */
    const edge = (x: number, dir: 1 | -1) => {
      const t = (x - cx) / (w * (1 + over * 1.6)), arch = Math.max(0, 1 - t * t), line = cy + seam(x, b) * (1 - k * 0.75) + (f.tilt ?? 0) * (x - cx);
      return line + dir * k * (dir > 0 ? h : h * 0.86) * (1 + over * 1.9) * arch ** 0.78 * (1 + 0.03 * Math.sin(x * 0.9 + dir));
    };
    for (const [dir, m] of [[1, top], [-1, low]] as const) {
      for (let j = 0; j <= NY; j++) {
        const v = (j / NY) ** 2.2 * reach, roll = 1 - Math.exp(-v * 2.6), z = 0.12 + 1.05 * roll * (1 - 0.2 * Math.exp(-((v - 1.1) ** 2) * 3)) + 0.5 * (1 - Math.exp(-v * 0.4));
        for (let i = 0; i <= NX; i++) {
          const x = (i / NX - 0.5) * 2 * half;
          m.pos.set([x, edge(x, dir) + dir * (v - 0.18 * Math.exp(-v * 5)), z + 0.05 * Math.sin(x * 1.7 + v * 2)], (j * (NX + 1) + i) * 3);
        }
      }
      m.geo.attributes.position.needsUpdate = true;
      m.geo.computeVertexNormals();
    }
    for (const [dir, m] of [[1, upper], [-1, lower]] as const) {
      for (let i = 0; i < count; i++) {
        const t = ((i + 0.5 + 0.7 * (rnd(i, dir + 5) - 0.5)) / count) * 2 - 1, x = cx + t * w * (1.02 + over), y = edge(x, dir), long = 0.62 + 0.55 * rnd(i, dir + 9);
        /** 下睫毛等眼睛睁开些才长，粗细与长短一起，不留短茬 */
        const grown = dir > 0 ? 1 : clamp01((k - 0.2) / 0.3), len = long * (dir > 0 ? mix(1, 0.85, k) : 0.62 * grown);
        d.position.set(x, y + dir * mix(0.05, 0.3, k), mix(0.55, 1.2, k));
        // 合上时垂在下眼皮上，睁开后整排翻上去
        d.rotation.order = "ZXY";
        d.rotation.set(dir > 0 ? mix(0.1, -2.55, k) + 0.05 * Math.sin(b * 1.4 + i) : 0.05, 0, (dir > 0 ? mix(1, -1, k) : 1) * t * 0.62 + (rnd(i, dir + 14) - 0.5) * 0.26);
        d.scale.set(mix(0.8, 1.1, rnd(i, 3)) * Math.max(0.001, grown), Math.max(0.001, len), Math.max(0.01, len));
        d.updateMatrix();
        m[i < count / 2 ? 0 : 1].setMatrixAt(i % (count / 2), d.matrix);
      }
      m.forEach((x) => (x.instanceMatrix.needsUpdate = true));
    }
  };
  return g;
};
