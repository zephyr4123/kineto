import * as THREE from "three";
import { clamp01 } from "../theme";
import type { Stage } from "./core";
import { paint } from "./paint";

// 一双眼皮：上朱红、下水蓝，边缘是圆厚的颜料卷边。合上时是上红下蓝两色大底，睁开便是画框；缝上能走一道水波。
// 不画睫毛：一排细长的深色尖刺铺满画面时吓人。笔触也放宽压平，太细太密会像兽毛。

const NX = 150, NY = 26;

/** 眼睛睁到 1 时的大小：刚好收在画里那圈睫毛与眼睑以内 */
export const FRAME = { w: 11.2, h: 4.75 };

export type Lids = THREE.Group & { set: (open: number, b: number, o?: { x?: number; y?: number; w?: number; h?: number; tilt?: number; /** 沿缝传开的水波：[起点 x, 起拍, 高度] */ waves?: readonly (readonly [number, number, number])[] }) => void };

/** 合着时眼缝在 x 处的高低 */
export const seam = (x: number, b: number) => 0.85 * Math.sin(x * 0.17 + 0.5 + b * 0.02) + 0.22 * Math.sin(x * 0.46 + 1.3);

export const makeLids = (s: Stage, o: { half?: number; reach?: number; /** 上眼皮的薄厚两色，垫字时用深一些的 */ red?: readonly [string, string] } = {}): Lids => {
  const half = o.half ?? 17, reach = o.reach ?? 15, g = new THREE.Group() as Lids;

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
    const mesh = new THREE.Mesh(geo, paint(s, { ...tone, space: "uv", span: [half * 2, reach], scale: 0.034, slender: 1, depth: 0.7, rough: 0.42, side: THREE.DoubleSide }));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    g.add(mesh);
    return { pos, geo };
  };
  const top = side(1), low = side(-1);

  g.set = (open, b, f = {}) => {
    const cx = f.x ?? 0, cy = f.y ?? 0, w = f.w ?? 12.5, h = f.h ?? 6.6, k = clamp01(open), over = Math.max(0, open - 1);
    /** 水波：从起点向两边各走一个波包，边走边平 */
    const ripple = (x: number) =>
      (f.waves ?? []).reduce((sum, [x0, on, high]) => {
        const t = b - on, packet = (d: number) => Math.cos(d * 1.3) * Math.exp(-((d / 2.4) ** 2));
        return t < 0 || t > 5 ? sum : sum + high * clamp01(t / 0.4) * Math.exp(-t * 0.75) * (packet(x - x0 - t * 6.5) + packet(x - x0 + t * 6.5));
      }, 0);
    const ripples = Array.from({ length: NX + 1 }, (_, i) => ripple((i / NX - 0.5) * 2 * half));
    /** 睁开的轮廓：两头收尖，上沿收得更窄，盖住画里外侧的睫毛；v 是离缝多远，水波只带动缝边那一圈颜料 */
    const edge = (x: number, dir: 1 | -1, v: number) => {
      const t = (x - cx) / (w * (1 + over * 1.6)), arch = Math.max(0, 1 - t * t), line = cy + (seam(x, b) + ripples[Math.round((x / half / 2 + 0.5) * NX)] * Math.exp(-v * 0.55)) * (1 - k * 0.75) + (f.tilt ?? 0) * (x - cx);
      return line + dir * k * h * (dir > 0 ? 0.94 : 1) * (1 + over * 1.9) * arch ** (dir > 0 ? 1.3 : 0.78) * (1 + 0.03 * Math.sin(x * 0.9 + dir));
    };
    for (const [dir, m] of [[1, top], [-1, low]] as const) {
      for (let j = 0; j <= NY; j++) {
        const v = (j / NY) ** 2.2 * reach, roll = 1 - Math.exp(-v * 2.6), z = 0.12 + 1.05 * roll * (1 - 0.2 * Math.exp(-((v - 1.1) ** 2) * 3)) + 0.5 * (1 - Math.exp(-v * 0.4));
        for (let i = 0; i <= NX; i++) {
          const x = (i / NX - 0.5) * 2 * half;
          m.pos.set([x, edge(x, dir, v) + dir * (v - 0.18 * Math.exp(-v * 5)), z + 0.05 * Math.sin(x * 1.7 + v * 2)], (j * (NX + 1) + i) * 3);
        }
      }
      m.geo.attributes.position.needsUpdate = true;
      m.geo.computeVertexNormals();
    }
  };
  return g;
};
