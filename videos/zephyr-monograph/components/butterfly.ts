import * as THREE from "three";
import { C, clamp01, ease, mix } from "../theme";
import { rnd, type Stage } from "./core";
import { flakes } from "./flakes";
import { paint } from "./paint";

// 蝴蝶：贯穿全片的主角。它落在哪里，哪里就起变化；落下时翅膀摊平，荡开一圈奶白的涟漪，停着时一张一合。
// 翅膀是逐笔画出来的一张贴图（前翅在左、后翅在右），翅面按扇动的角度弯曲。
// 朝向、扇翅的快慢与身后的金粉都由航线推出：给出“第 b 拍在哪里”，其余自己算，因此任何一帧都能单独画。

/** 用到蝴蝶的场景要登记的贴图 */
export const WINGS = ["wings", "wingsN"] as const;

/** 第 b 拍在哪里 */
export type Flight = (b: number) => readonly [number, number, number];

export type Butterfly = THREE.Group & {
  fly: (
    b: number,
    path: Flight,
    o?: {
      size?: number;
      show?: number;
      /** 落下的力道与落下了多久 */
      press?: number;
      since?: number;
      /** 停着时身子在画面里转多少、往后仰多少 */
      turn?: number;
      pitch?: number;
      /** 另外加的扇翅劲头：人跟着镜头走、自身几乎不动时用 */
      rush?: number;
    },
  ) => void;
};

/** 贴图一格折合的边长、翅根在格子里的位置（左、上） */
const CELL = 1.3, ROOT = { fore: [0.06, 0.98], hind: [0.06, 0.16] } as const;
const NX = 16, NY = 5;
/** 每拍扇几下 */
const BEATS = 3;
const TAU = Math.PI * 2;

export const makeButterfly = (s: Stage, size = 1): Butterfly => {
  const map = s.tex("wings"), skin = new THREE.MeshStandardMaterial({ map, normalMap: s.tex("wingsN"), normalScale: new THREE.Vector2(0.9, 0.9), emissive: "#FFFFFF", emissiveMap: map, emissiveIntensity: 0.34, roughness: 0.42, envMap: s.env, envMapIntensity: 0.5, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
  // 斜着看时泛一层蓝粉的光泽
  skin.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n{ float f = 1. - abs(dot(normal, normalize(vViewPosition))); totalEmissiveRadiance += mix(vec3(1., .42, .5), vec3(.35, .75, 1.), f) * f * f * .22; }",
    );
  };
  const shade = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5, side: THREE.DoubleSide });

  const wing = (kind: keyof typeof ROOT) => {
    const geo = new THREE.PlaneGeometry(1, 1, NX, NY), [ox, oy] = ROOT[kind], n = geo.attributes.position.count, flat = new Float32Array(n * 2), uv = geo.attributes.uv;
    for (let i = 0; i < n; i++) {
      flat.set([uv.getX(i) * CELL - ox, oy - (1 - uv.getY(i)) * CELL], i * 2);
      uv.setX(i, uv.getX(i) / 2 + (kind === "hind" ? 0.5 : 0));
    }
    const pos = geo.attributes.position, nor = geo.attributes.normal;
    /** 绕身子抬起 lift，越往翅尖再多弯 curl；turn 是翅膀在自己平面里前后摆多少 */
    const bend = (lift: number, curl: number, turn: number, z: number) => {
      const cs = Math.cos(turn), sn = Math.sin(turn), c = Math.abs(curl) < 1e-3 ? 1e-3 : curl;
      for (let i = 0; i < n; i++) {
        const x = flat[i * 2] * cs - flat[i * 2 + 1] * sn, y = flat[i * 2] * sn + flat[i * 2 + 1] * cs, a = lift + c * x;
        pos.setXYZ(i, (Math.sin(a) - Math.sin(lift)) / c + 0.028, y, (Math.cos(lift) - Math.cos(a)) / c + z);
        nor.setXYZ(i, -Math.sin(a), 0, Math.cos(a));
      }
      pos.needsUpdate = nor.needsUpdate = true;
    };
    const pair = [1, -1].map((dir) => {
      const m = new THREE.Mesh(geo, skin);
      m.scale.x = dir;
      m.castShadow = true;
      m.customDepthMaterial = shade;
      m.frustumCulled = false;
      return m;
    });
    return { pair, bend };
  };
  const hind = wing("hind"), fore = wing("fore");

  // 身子：细长光滑的一条深莓色；两根触须收在一点金上
  const velvet = paint(s, { thin: "#4A1026", thick: "#8E2A48", scale: 0.5, depth: 0.35, rough: 0.34, envMapIntensity: 1.1 });
  const line = [[0.001, -0.47], [0.018, -0.44], [0.03, -0.34], [0.034, -0.2], [0.03, -0.09], [0.026, -0.05], [0.046, 0.02], [0.05, 0.08], [0.04, 0.14], [0.024, 0.17], [0.034, 0.205], [0.032, 0.235], [0.016, 0.258], [0.001, 0.262]] as const;
  const body = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(line.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48).map((p) => new THREE.Vector2(Math.max(0.0005, p.x), p.y)), 20), velvet);
  body.castShadow = true;
  const gold = new THREE.MeshStandardMaterial({ color: "#FFC25E", roughness: 0.35, envMap: s.env, envMapIntensity: 0.8 });
  const feelers = [1, -1].flatMap((dir) => {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.01 * dir, 0.25, 0.01), new THREE.Vector3(0.05 * dir, 0.44, 0.06), new THREE.Vector3(0.19 * dir, 0.56, 0.05)), tip = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), gold);
    tip.position.copy(curve.v2);
    return [new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.0062, 6), velvet), tip];
  });

  const g = new THREE.Group() as Butterfly, pose = new THREE.Group();
  pose.add(...hind.pair, ...fore.pair, body, ...feelers);
  pose.rotation.order = "ZXY";
  const rings = [0, 1].map(() => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 10, 96), new THREE.MeshStandardMaterial({ color: C.cream, transparent: true, roughness: 0.4, envMap: s.env, envMapIntensity: 0.6 }));
    g.add(m);
    return m;
  });
  const N = 64, LIFE = 1.15, dust = flakes(s, N, ["#FFD27C", "#FFF3E0", "#FFB74A", "#F58A78"], 0.05);
  dust.castShadow = false;
  g.add(pose, dust);

  g.fly = (b, path, o = {}) => {
    const show = o.show ?? 1, press = o.press ?? 0, k = size * (o.size ?? 1) * show;
    g.visible = k > 0.001;
    if (!g.visible) return;
    const p = path(b), speed = (t: number, w: number) => {
      const q0 = path(t - w), q1 = path(t + w);
      return [0, 1, 2].map((i) => (q1[i] - q0[i]) / (2 * w));
    };
    // 起飞前先扇起来，落稳了才停
    const v = speed(b, 0.09), pace = (u: number[]) => Math.hypot(...u) / (size * (o.size ?? 1)), go = (x: number) => ease.soft(clamp01((x - 0.6) / 4)), air = Math.max(go(pace(v)), go(pace(speed(b + 0.16, 0.06))) * 0.8, o.rush ?? 0), rest = 1 - air;
    const phase = b * BEATS * TAU, beat = Math.sin(phase), late = Math.sin(phase - 0.55);
    const open = 0.16 + 0.42 * (0.5 - 0.5 * Math.cos((b * TAU) / 2)), hold = 1 - press;
    fore.bend((open * rest + (0.36 + 0.78 * beat) * air) * hold + 0.03, (0.1 * rest - 0.62 * Math.cos(phase) * air) * hold - 0.05 * press, 0.04 * rest + 0.1 * beat * air, 0.022);
    hind.bend((open * 0.72 * rest + (0.3 + 0.62 * late) * air) * hold + 0.02, (0.08 * rest - 0.5 * Math.cos(phase - 0.55) * air) * hold, -0.03 * air * late, 0);

    pose.scale.setScalar(k * (1 + 0.06 * press));
    pose.position.set(p[0] + k * air * 0.1 * Math.sin(b * 7.3), p[1] + k * air * (0.09 * Math.cos(phase) + 0.1 * Math.sin(b * 5.1 + 1)), p[2]);
    // 头朝飞的方向，往下飞时也不倒过来
    const lean = Math.hypot(v[0], v[1], 2.6 * size);
    pose.rotation.set(mix(o.pitch ?? 0, -0.5 + 0.1 * Math.cos(phase), air), (-0.42 * v[0] * air) / lean, mix(o.turn ?? 0.2, (-1.12 * v[0]) / lean, air) + 0.03 * Math.sin(b * 2.2) * rest);

    // 涟漪留在落下的地方，不跟着走
    const spot = path(b - (o.since ?? 0));
    rings.forEach((m, i) => {
      const t = clamp01(((o.since ?? 9) - i * 0.16) / 1.5), e = ease.out(t);
      m.visible = t > 0 && t < 1;
      m.position.set(spot[0], spot[1], spot[2] - 0.05);
      m.rotation.x = o.pitch ? o.pitch * 0.5 : 0;
      m.scale.set(k * (0.5 + (1.9 - i * 0.5) * e), k * (0.5 + (1.9 - i * 0.5) * e), k * 1.6 * (1 - t));
      (m.material as THREE.MeshStandardMaterial).opacity = (1 - t) * (i ? 0.6 : 0.95);
    });

    // 金粉：沿航线一粒粒落下，飞得快才撒
    const rate = N / LIFE;
    dust.at(b, (i, t, m) => {
      const n = Math.floor(t * rate) - i, born = n / rate, age = t - born, q = path(born), was = path(born - 0.06), fast = clamp01((Math.hypot(q[0] - was[0], q[1] - was[1], q[2] - was[2]) / 0.06 / size - 1.5) / 5);
      if (fast <= 0) return false;
      const a = rnd(n, 21) * TAU, r = k * 0.55 * Math.sqrt(rnd(n, 22));
      m.position.set(q[0] + Math.cos(a) * r + age * 0.5 * (rnd(n, 23) - 0.5), q[1] + Math.sin(a) * r - age * age * 0.7, q[2] + (rnd(n, 24) - 0.6) * 0.5 * k);
      m.rotation.set(born * 9 + age * 6, age * 7 * rnd(n, 25), a);
      m.scale.multiplyScalar(k * fast * Math.sin(Math.PI * clamp01(age / LIFE) ** 0.6));
      return true;
    });
  };
  return g;
};

/** 航线上的一处：[拍, x, y, z, 停多久]。写了停多久就是落脚，速度归零；不写只是飞过 */
export type Stop = readonly [at: number, x: number, y: number, z: number, stay?: number];

/** 依次经过各处的航线，处处光滑 */
export const route = (stops: readonly Stop[]): Flight => {
  const slope = stops.map((s, i) => {
    const a = stops[i - 1], c = stops[i + 1];
    return s[4] !== undefined || !a || !c ? [0, 0, 0] : [1, 2, 3].map((k) => (c[k]! - a[k]!) / (c[0] - a[0] - (a[4] ?? 0)));
  });
  return (b) => {
    let i = stops.length - 1;
    while (i > 0 && b < stops[i][0]) i--;
    const a = stops[i], c = stops[i + 1], t0 = a[0] + (a[4] ?? 0);
    if (!c || b <= t0) return [a[1], a[2], a[3]];
    const w = c[0] - t0, t = clamp01((b - t0) / w), h1 = t * t * (3 - 2 * t), h2 = t * (1 - t) ** 2 * w, h3 = -t * t * (1 - t) * w, at = (k: 1 | 2 | 3) => a[k] + (c[k] - a[k]) * h1 + slope[i][k - 1] * h2 + slope[i + 1][k - 1] * h3;
    return [at(1), at(2), at(3)];
  };
};

/** 落下的力道：在 on 拍压到底，前 0.22 拍开始，随后松开 */
export const pressAt = (b: number, on: number) => clamp01((b - on + 0.22) / 0.22) * (b > on ? Math.exp(-(b - on) / 0.28) : 1);
