import * as THREE from "three";
import { at, clamp01, ease, mix, spring } from "../theme";
import { type Stage } from "./core";
import { word } from "./letters";
import { paint, swatch } from "./paint";

// 地址条：一笔奶白颜料上写着网址，右端一枚有厚度的按钮。按钮按下会沉下去，颜色从落点漫开，红变蓝、蓝变红。

const URL = "monograph.zephyrxiang.com", SIZE = 0.74, KEY = { w: 4.05, h: 1.3, d: 0.3 };

export type Address = THREE.Group & {
  width: number;
  /** 按钮中心在条里的位置 */
  key: readonly [number, number];
  /** on 拍起抹开、逐字写上，keyOn 拍弹出按钮；press 是此刻按下的力道，taps 是按下过的各拍，from 是颜色从哪里漫开 */
  set: (b: number, on: number, keyOn: number, o: { press?: number; taps?: readonly number[]; from?: readonly [number, number] }) => void;
};

export const address = (s: Stage): Address => {
  const g = new THREE.Group() as Address, ink = paint(s, { thin: "#33081C", thick: "#5B1432", scale: 0.2, depth: 0.5, rough: 0.36 }), link = word(URL, "latin", { size: SIZE, depth: 0.1, track: 0.014 }, ink, ink);
  const left = 0.6, gap = 0.5, right = 0.32, width = left + link.userData.width + gap + KEY.w + right, strip = swatch(s, width + 0.9, 1.86, "#F1D6C6", "#FFF5EC");
  link.position.set(-width / 2 + left, -0.2, 0.2);
  strip.position.x = 0.3;
  g.add(strip, link);

  const shape = new THREE.Shape(), r = 0.3, [w, h] = [KEY.w / 2, KEY.h / 2];
  shape.moveTo(-w + r, -h).lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r).lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h).lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r).lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: KEY.d, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.09, bevelSegments: 5, curveSegments: 12 });
  const red = [new THREE.Color("#98241A"), new THREE.Color("#CC3F2A")], blue = [new THREE.Color("#174E7A"), new THREE.Color("#2A74A6")];
  const u = { uWas: { value: red }, uNow: { value: blue }, uSpread: { value: new THREE.Vector3(0, 0, -1) } };
  const face = paint(s, {
    thin: "#98241A", thick: "#CC3F2A", scale: 0.16, depth: 0.8, rough: 0.36, uniforms: u,
    head: "uniform vec3 uWas[2], uNow[2], uSpread;",
    color: `float t = smoothstep(.2, .82, thickness), d = length(vP.xy - uSpread.xy) - uSpread.z + (texture2D(uGH, vP.xy * vec2(.14, .4)).r - .5) * .8;
      col = mix(mix(uNow[0], uNow[1], t), mix(uWas[0], uWas[1], t), smoothstep(-.05, .05, d));`,
  });
  const key = new THREE.Group(), slab = new THREE.Mesh(geo, face), label = word("打开网站", "han", { size: 0.76, depth: 0.07, track: 0.05 }, paint(s, { thin: "#FBE8DB", thick: "#FFFAF4", scale: 0.2, depth: 0.5, rough: 0.42 }), paint(s, { thin: "#4A0F2A", thick: "#6A1734", scale: 0.2, depth: 0.5 }));
  slab.castShadow = slab.receiveShadow = true;
  label.position.set(-label.userData.width / 2 + 0.02, -0.29, KEY.d + 0.15);
  key.add(slab, label);
  g.add(key);
  g.width = width;
  g.key = [width / 2 - right - KEY.w / 2, 0];

  g.set = (b, on, keyOn, o) => {
    g.visible = b > on;
    if (!g.visible) return;
    strip.grow(at(b, on, 0.75, ease.soft));
    link.userData.letters.forEach((l, i) => {
      const t0 = on + 0.14 + i * 0.026, k = spring(b, t0, 1, 5);
      l.position.set(l.userData.x, mix(0.8, 0, k), Math.max(0, mix(2.4, 0, k))); // 弹过头时不沉到纸条后面
      l.visible = b > t0;
    });
    const k = spring(b, keyOn, 0.95, 4.2), press = o.press ?? 0, taps = (o.taps ?? []).filter((t) => b >= t), last = taps[taps.length - 1];
    key.visible = b > keyOn;
    key.scale.setScalar(Math.max(0.001, k) * (1 - 0.05 * press));
    key.position.set(g.key[0], g.key[1], 0.06 - 0.2 * press);
    key.rotation.set(-0.16 * press * Math.sign(o.from?.[1] ?? 0) + (1 - clamp01(k)) * 1.2, 0.05 * press, 0);
    // 按过奇数次是蓝，偶数次是红；最近一次还在漫开
    const now = taps.length % 2 ? blue : red;
    u.uNow.value = now;
    u.uWas.value = now === blue ? red : blue;
    u.uSpread.value.set(o.from?.[0] ?? 0, o.from?.[1] ?? 0, last === undefined ? 99 : at(b, last, 0.75, ease.soft) * 6.2 - 0.5);
  };
  return g;
};
