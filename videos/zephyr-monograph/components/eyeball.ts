import * as THREE from "three";
import { at, clamp01, ease } from "../theme";
import { art, type ArtMesh, cell } from "./art";
import { rnd, type Stage } from "./core";

// 眼睛：冰蓝与熔岩两幅画叠在一起，蝴蝶经过处交换冷热；虹膜里能映出影片，瞳孔能张开成门。

/** 虹膜中心在画里的位置（左上为原点）与半径占画宽的比例 */
const C = { x: 0.487, y: 0.463, r: 0.25 };

export type Eyeball = ArtMesh & {
  /** 虹膜半径 */
  iris: number;
  heat: (base: number, x: number, y: number, reach: number, rim: number) => void;
  /** 映出第 n 支影片，grow 是从瞳孔往外换到多大，show 是映得多清楚，past 是换之前那支 */
  film: (n: number, grow: number, show: number, past?: number) => void;
};

/** full 是整幅画的高；原点在虹膜中心。socket 表示只留眼形，眼皮由 uLid（0 合 1 睁）开合 */
export const eyeball = (s: Stage, full: number, o: { socket?: boolean; lit?: number } = {}): Eyeball => {
  const geometry = new THREE.PlaneGeometry(full * 1.5, full);
  geometry.translate((0.5 - C.x) * full * 1.5, (C.y - 0.5) * full, 0);
  const u = {
    uHeat: { value: 0 },
    uTap: { value: new THREE.Vector4(0, 0, -1, 0) },
    uPupil: { value: 0.224 },
    uGaze: { value: new THREE.Vector2() },
    uFilm: { value: 0 },
    uNow: { value: new THREE.Vector4(...cell(0)) },
    uPast: { value: new THREE.Vector4(...cell(0)) },
    uGrow: { value: 0 },
    uAll: { value: s.clip("vAll").texture },
    uHot: { value: s.tex("coverByrB") },
    uNext: { value: null },
    uDoor: { value: 0 },
    uLid: { value: 1 },
  };
  const m = art(s, s.tex("coverByrA"), full, {
    geometry,
    lit: o.lit ?? 0.42,
    relief: 1.3,
    uniforms: u,
    head: `uniform float uHeat, uPupil, uFilm, uGrow, uDoor, uLid; uniform vec4 uTap, uNow, uPast; uniform vec2 uGaze; uniform sampler2D uAll, uHot, uNext;
      vec3 filmAt(vec4 w, vec2 p){ float k = dot(p, p); vec2 q = p * (.44 + .06 * k) * vec2(.5625, 1.); return texture2D(uAll, w.xy + clamp(q + .5, .01, .99) * w.zw).rgb; }`,
    color: `
      vec2 c = vec2(${C.x}, 1. - ${C.y}), asp = vec2(1.5, 1.) / ${(C.r * 1.5).toFixed(4)};
      vec2 p = (q - c) * asp, g0 = p; float reach = 1. - smoothstep(.95, 1.7, length(p));
      p -= uGaze * reach; float r = length(p), n = texture2D(uGH, q * vec2(2.2, 4.)).r - .5;
      float back = r < uPupil ? r * .224 / max(uPupil, .001) : .224 + (r - uPupil) * .776 / (1. - uPupil);
      if (r < 1.) p *= back / max(r, 1e-4);
      vec2 at2 = c + p / asp; float hot = uHeat, d = length(g0 - uTap.xy) - uTap.z + n * .34;
      hot = mix(hot, 1. - hot, 1. - smoothstep(-.05, .05, d));
      P = mix(texture2D(map, at2).rgb, texture2D(uHot, at2).rgb, hot);
      float inner = smoothstep(.985, .90, r), open = smoothstep(uPupil * .92, uPupil * 1.12, r);
      if (uFilm > 0.) {
        float vein = lumaOf(P); vec2 s2 = g0 - uGaze; float grow = 1. - smoothstep(uGrow - .16, uGrow, r + n * .3);
        vec3 f = mix(filmAt(uPast, s2), filmAt(uNow, s2), grow);
        f *= .62 + .75 * vein; f += P * .16; f *= 1. - .55 * smoothstep(.62, 1., r);
        f += smoothstep(.17, .1, length((s2 - vec2(-.42, .46)) * vec2(1., 1.5))) * .5;
        float m = inner * open * uFilm; P = mix(P, vec3(0.), m); shot = f * m; screen = m;
      }
      P += exp(-pow(d / .055, 2.)) * step(.01, uTap.z) * uTap.w * mix(vec3(1., .5, .16), vec3(.65, .9, 1.), uHeat) * .9;
      if (uDoor > 0.) { float door = 1. - smoothstep(uPupil * .9, uPupil, r + n * .02); shot = mix(shot, texture2D(uNext, gl_FragCoord.xy / vec2(1920., 1080.)).rgb, door * uDoor); P *= 1. - door * uDoor; screen = max(screen, door); }
      ${
        o.socket
          ? `{ vec2 e = g0 / vec2(1.5, 1.32); float arch = pow(max(0., 1. - e.x * e.x), .8); float rag = n * .07, lid = uLid * (.76 * (e.y > 0. ? pow(arch, 1.7) : arch) + .1) - .1;
             float shape = arch + .1 - abs(e.y) + rag * 1.6; if (shape < 0. || abs(e.x) > 1.03) discard;
             float cover = smoothstep(-.02, .02, abs(e.y) - lid + rag); float t = smoothstep(.2, .8, texture2D(uGH, q * vec2(1.2, 2.6) + .3).r);
             vec3 up = mix(vec3(.62, .05, .03), vec3(.93, .17, .08), t), dn = mix(vec3(.03, .22, .45), vec3(.10, .48, .76), t);
             vec3 skin = mix(dn, up, smoothstep(-.03, .03, e.y + n * .1)) * (1. - .45 * exp(-max(0., abs(e.y) - lid) * 16.));
             P = mix(P * (.55 + .45 * smoothstep(0., .3, lid - e.y)), skin, cover); shot *= 1. - cover; screen *= 1. - cover; }`
          : ""
      }`,
  }) as unknown as Eyeball;
  m.iris = C.r * full * 1.5;
  m.heat = (base, x, y, reach, rim) => {
    u.uHeat.value = base;
    u.uTap.value.set(x, y, reach, rim);
  };
  m.film = (n, grow, show, past = Math.max(0, n - 1)) => {
    u.uNow.value.set(...cell(n));
    u.uPast.value.set(...cell(past));
    u.uGrow.value = grow;
    u.uFilm.value = show;
  };
  return m;
};

/** 眼珠的扫视：每 step 拍看向一处新的地方，迅速到位 */
export const saccade = (b: number, from: number, step: number, seed = 0, span: readonly [number, number] = [0.3, 0.17]): [number, number] => {
  const i = Math.floor((b - from) / step), spotOf = (k: number) => (k < 0 ? [0, 0] : [(rnd(k, seed + 1) - 0.5) * span[0], (rnd(k, seed + 2) - 0.5) * span[1]]), k = i < 0 ? 0 : at(b, from + i * step, Math.min(0.16, step * 0.4), ease.out), p = spotOf(i - 1), q = spotOf(i);
  return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
};

/** 眨眼：在 on 拍睁开、off 拍合上 */
export const blink = (b: number, on: number, off: number) => clamp01(ease.back(clamp01((b - on) / 0.45))) * (1 - at(b, off, 0.28, ease.in));
