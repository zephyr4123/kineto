import * as THREE from "three";
import { GLYPHS } from "../data/glyphs";
import { at, ease, mix, spring } from "../theme";
import { type Stage } from "./core";
import { paint, swatch } from "./paint";

// 字是实体：由字体轮廓挤出厚度、倒一点圆角，正面与侧面分开上色。

type Face = "latin" | "han";
export type LetterStyle = { size: number; depth: number; bevel?: number; track?: number };

const cache = new Map<string, THREE.ExtrudeGeometry>();

export const shapesOf = (ch: string, face: Face) => {
  const g = GLYPHS[face][ch];
  if (!g) throw new Error(`字形表里没有「${ch}」，补进 data/glyphs.py 后重跑`);
  const p = new THREE.ShapePath();
  for (const [op, ...n] of g[1] as [string, ...number[]][]) {
    if (op === "M") p.moveTo(n[0], n[1]);
    else if (op === "L") p.lineTo(n[0], n[1]);
    else if (op === "Q") p.quadraticCurveTo(n[0], n[1], n[2], n[3]);
    else if (op === "C") p.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
  }
  return p.toShapes();
};

const geometry = (ch: string, face: Face, o: LetterStyle) => {
  const key = [ch, face, o.size, o.depth, o.bevel].join("|");
  let g = cache.get(key);
  if (!g) {
    const bevel = (o.bevel ?? 0.012) * o.size;
    g = new THREE.ExtrudeGeometry(shapesOf(ch, face).map((s) => scaleShape(s, o.size)), { depth: o.depth, curveSegments: 14, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.55, bevelOffset: -bevel * 0.3, bevelSegments: 3 });
    g.translate(0, 0, -o.depth);
    cache.set(key, g);
  }
  return g;
};

const scaleShape = (s: THREE.Shape, k: number) => {
  const pts = (p: THREE.Path) => p.getPoints(14).map((v) => v.multiplyScalar(k));
  const out = new THREE.Shape(pts(s));
  out.holes = s.holes.map((h) => new THREE.Path(pts(h)));
  return out;
};

export type Letter = THREE.Mesh & { userData: { x: number; w: number; ch: string } };
export type Word = THREE.Group & { userData: { letters: Letter[]; width: number } };

/** 一行字：原点在基线左端。letters 按次序给出，每个字的 userData.x 是它的落位 */
export const word = (text: string, face: Face, o: LetterStyle, front: THREE.Material, side: THREE.Material): Word => {
  const group = new THREE.Group(), letters: Letter[] = [];
  let x = 0;
  [...text].forEach((ch, i) => {
    const adv = GLYPHS[face][ch]?.[0] ?? 0.3;
    if (GLYPHS[face][ch]?.[1].length) {
      const m = new THREE.Mesh(geometry(ch, face, o), [front, side]) as unknown as Letter;
      m.castShadow = m.receiveShadow = true;
      m.position.x = x;
      m.userData = { x, w: adv * o.size, ch };
      letters.push(m);
      group.add(m);
    }
    x += (adv + (o.track ?? (face === "latin" ? -0.03 : 0.04)) + (GLYPHS.kern[ch + (text[i + 1] ?? "")] ?? 0)) * o.size;
  });
  group.userData = { letters, width: x };
  return group as unknown as Word;
};

export type Tag = THREE.Group & { set: (b: number, on: number, off: number) => void; width: number };
type Tone = { ink?: [string, string]; back?: [string, string] };

/** 标签：一行字垫在一笔颜料上，原点在字的左下。颜料先抹开，字随后逐个落下 */
export const tag = (s: Stage, text: string, size: number, tone: Tone = {}): Tag => {
  const [thin, thick] = tone.ink ?? ["#F6DCCB", "#FFF6EE"], line = word(text, "han", { size, depth: 0.09 * size, track: 0.06 }, paint(s, { thin, thick, scale: 0.2, depth: 0.7, rough: 0.42 }), paint(s, { thin: "#7A1A2C", thick: "#A32B3C", scale: 0.2, depth: 0.6 }));
  const back = swatch(s, line.userData.width + size * 1.5, size * 1.75, ...(tone.back ?? [])), g = new THREE.Group() as Tag;
  line.position.z = 0.19 * size;
  back.position.set(line.userData.width / 2 - 0.03 * size, 0.38 * size, 0);
  g.add(line, back);
  g.width = line.userData.width;
  g.set = (b, on, off) => {
    g.visible = b > on && b < off + 0.55;
    if (!g.visible) return;
    back.grow(at(b, on, 0.4, ease.soft) * (1 - at(b, off, 0.5, ease.in)));
    line.userData.letters.forEach((l, i) => {
      const from = on + 0.1 + i * Math.min(0.05, 0.3 / line.userData.letters.length), t = spring(b, from, 1.1, 6);
      l.position.set(l.userData.x, mix(0.5 * size, 0, t), mix(2.2 * size, 0, t));
      l.scale.setScalar(Math.max(0.001, Math.min(1, t * 1.4)) * (1 - at(b, off, 0.4, ease.in)));
      l.visible = b > from && b < off + 0.4;
    });
  };
  return g;
};

/** 名牌：大字是软件名，下面一行标签写它是什么。进场在 on 拍，离场在 off 拍 */
export const nameplate = (s: Stage, name: string, note: string, o: { size?: number; note?: number } = {}) => {
  const size = o.size ?? 3.3, k = o.note ?? 1.02, big = word(name, "latin", { size, depth: size * 0.15 }, paint(s, { thin: "#F6DCCB", thick: "#FFF6EE", scale: 0.2, depth: 0.7, rough: 0.42 }), paint(s, { thin: "#7A1A2C", thick: "#A32B3C", scale: 0.2, depth: 0.6 }));
  const small = tag(s, note, k), g = new THREE.Group();
  small.position.set(0.05, -k * 1.95, 0.06);
  g.add(big, small);
  const set = (b: number, on: number, off: number) => {
    g.visible = b > on && b < off + 1.6;
    if (!g.visible) return;
    big.userData.letters.forEach((l, i) => {
      const t = spring(b, on + i * 0.085, 0.9, 3.6), out = at(b, off + i * 0.05, 0.85, ease.in);
      l.position.set(l.userData.x, mix(-9, 0, t) + out * 13, 0);
      l.rotation.set(mix(-1.2, 0, t), 0, mix(0.5, 0, t));
      l.visible = b > on + i * 0.085;
    });
    small.set(b, on + 0.7, off);
  };
  return Object.assign(g, { set, width: Math.max(big.userData.width, small.width) });
};
