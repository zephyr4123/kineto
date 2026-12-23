import * as THREE from "three";
import { art, type ArtMesh, cell, layer } from "../components/art";
import { makeCamera } from "../components/camera";
import { panel } from "../components/cards";
import { type Asset, rnd, type SceneDef } from "../components/core";
import { type Flight, makeButterfly, pressAt, WINGS } from "../components/butterfly";
import { flakes } from "../components/flakes";
import { tag } from "../components/letters";
import { lights, paint } from "../components/paint";
import { CUTS, PAINTINGS, type Quad } from "../data/art";
import { FILMS } from "../data/films";
import { at, B, C, clamp01, ease, hits, mix, spring } from "../theme";

// 第 112–128 拍：十六支影片的首图围成一圈，镜头站在正中，一拍转到一幅。蝴蝶一落，画里的主角跨出画框，影片在身后放起来。
// 最后四支加快；随后镜头升到圈外，十六支同时在放，再一头扎进圈底的天空。

type Hero = keyof typeof CUTS;
/** 每支的影片与跨出画框的主角，次序同 FILMS */
const LIVE: readonly { film: Asset; heroes: readonly Hero[]; tall?: boolean }[] = [
  { film: "vKineto", heroes: ["cutRobot"] },
  { film: "vSnugPromo", heroes: ["cutHandPhone"], tall: true },
  { film: "vSnugDemo", heroes: ["cutMonitor"], tall: true },
  { film: "vSnugSun", heroes: ["cutSunflowers"], tall: true },
  { film: "vSnugAsk", heroes: ["cutPhone", "cutHandUp", "cutHandDown"], tall: true },
  { film: "vSnugTo", heroes: ["cutTablet", "cutPhoneT"], tall: true },
  { film: "vSnug2k", heroes: ["cutStarman"] },
  { film: "vSpeak1", heroes: ["cutShell"] },
  { film: "vSpeak2", heroes: [] },
  { film: "vSpeak3", heroes: ["cutParrots"] },
  { film: "vSpeak4", heroes: ["cutPullL", "cutPullR", "cutKeystone"] },
  { film: "vVidoc", heroes: ["cutLady"] },
  { film: "vZjcB", heroes: ["cutSwordB"] },
  { film: "vZhandiB", heroes: ["cutZepB"] },
  { film: "vDyzB", heroes: ["cutRiderB"] },
  { film: "vByrB", heroes: [] },
];
/** 画里的屏幕是手机、平板或电脑的，放同样形状的真实录像；没写的放这支影片自己 */
const REAL: Partial<Record<Asset, readonly Asset[]>> = {
  coverPromo: ["vPhone"], coverDemo: ["vDesk", "vMac", "vPhone"], coverSunlogin: ["vPhSun"], coverAsk: ["vPhAsk"], coverTodesk: ["vPhTo", "vTabTo"],
  cutHandPhone: ["vPhone"], cutMonitor: ["vDesk"], cutSunflowers: ["vPhSun"], cutPhone: ["vPhAsk"], cutPhoneT: ["vPhTo"], cutTablet: ["vTabTo"],
};
const SCREENS = [...new Set(Object.values(REAL).flat())];
/** 转到第 n 幅的拍 */
const TURN = LIVE.map((_, i) => (i < 12 ? 112 + i : 124 + (i - 12) * 0.5));
const OUT = 126, STEP = (Math.PI * 2) / LIVE.length, FAR = 19.5, NEAR = 12.6;

export const films: SceneDef = {
  id: "films",
  from: B.films,
  to: B.crowd,
  images: ["groundH", "groundN", "horsesPlate", ...FILMS.map((f) => f.covers[f.covers.length - 1]), ...new Set(LIVE.flatMap((l) => l.heroes)), ...WINGS],
  clips: [...SCREENS.map((key) => ({ key, from: 110, to: 128, start: key === "vPhTo" ? 0.45 : key === "vPhAsk" ? 0.8 : 0, rate: key === "vPhTo" ? 0.05 : key === "vPhone" ? 0.6 : 0.3 })), { key: "vAll", from: 110, to: 128, start: 0, rate: 0.45 }, ...LIVE.map((l, i) => ({ key: l.film, from: TURN[i] - 0.1, to: Math.min(OUT, TURN[i] + 2.1), start: 0.4, hold: 1.2 }))],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30), all = s.clip("vAll").texture;
    const { key } = lights(scene, { span: 14, key: 2.35, fill: 1.6 });

    // 一圈红蓝相间的墙，一幅画占一格；圈底是天空
    const R = 25, TALL = 26, wall = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, TALL, 160, 1, true),
      paint(s, {
        thin: C.redDeep,
        thick: C.red,
        space: "uv",
        span: [Math.PI * 2 * R, TALL],
        scale: 0.05,
        depth: 0.5,
        side: THREE.BackSide,
        color: `float cellX = vP.x / ${((Math.PI * 2 * R) / 16).toFixed(4)} + (texture2D(uGH, pUV * vec2(3., .8) + .37).r - .5) * .1; float odd = mod(floor(cellX), 2.); float t = smoothstep(.2, .82, thickness);
          col = mix(mix(vec3(.62, .07, .045), vec3(.90, .16, .09), t), mix(vec3(.05, .24, .47), vec3(.12, .47, .75), t), odd) * 1.1;
          if (min(vP.y, ${TALL.toFixed(1)} - vP.y) + (texture2D(uGH, pUV * vec2(.6, 3.)).r - .5) * 2. < .5) discard;`,
      }),
    );
    wall.receiveShadow = true;
    wall.scale.x = -1;
    wall.rotation.y = STEP / 2;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(110, 48, 32), paint(s, { thin: "#E79DB4", thick: "#F9CFD2", space: "world", scale: 0.018, depth: 0.4, side: THREE.BackSide }));
    scene.add(dome);
    const pool = art(s, s.tex("horsesPlate"), 150, { cast: false, lit: 0.25 });
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, -22, 0);
    scene.add(wall, pool);

    const stands = LIVE.map((l, i) => {
      const f = FILMS[i], key2 = f.covers[f.covers.length - 1], meta = (PAINTINGS as Partial<Record<Asset, { panes?: readonly Quad[] }>>)[key2], h = l.tall ? 6.3 : 5, w = l.tall ? h / 1.5 : h * 1.5;
      const fill = (key: Asset, panes?: readonly Quad[]) => panes?.map((quad, j) => (REAL[key] ? { quad, map: s.clip(REAL[key][j]).texture } : { quad, map: all, window: cell(i) }));
      const g = new THREE.Group(), painting = art(s, s.tex(key2), h, { panes: fill(key2, meta?.panes), rag: 0.12, relief: 1.4, lit: 0.42 });
      const pw = l.tall ? 3.24 : 7.5, ph = l.tall ? 5.76 : pw * 0.5625, film = panel(s, s.clip(l.film).texture, pw, ph, { rag: 0.1, lit: 0.12 });
      film.position.set(l.tall ? 3.85 : 0, l.tall ? 0 : 0.1, 0.5);
      const heroes = l.heroes.map((k) => {
        const c = CUTS[k] as (typeof CUTS)[Hero] & { panes?: readonly Quad[] }, m = layer(s, s.tex(k), h, { meta: c, panes: fill(k, c.panes), relief: 1.4, sway: 0.004, /** 手臂在画里伸到了画外，切口改成笔触毛边 */ rag: k.startsWith("cutHand") ? 0.16 : 0 });
        g.add(m);
        return m as ArtMesh;
      });
      const label = tag(s, `${f.title} ${f.time}`, 0.5);
      label.position.set(-w / 2 + 0.25, l.tall ? -2.32 : -h / 2 + 0.42, l.tall ? 1.5 : 2.3);
      g.add(painting, film, label);
      g.position.set(Math.sin(i * STEP) * FAR, 0, -Math.cos(i * STEP) * FAR);
      g.rotation.y = -i * STEP;
      scene.add(g);
      return { g, film, heroes, label, l, w, h, own: s.clip(l.film).texture };
    });
    const chips = flakes(s, 240, [C.cream, "#FFC27A", "#F78A3E", C.red, C.blue, "#F6A9BF"], 0.13), fly = makeButterfly(s, 0.66), ring = new THREE.Group();
    ring.add(fly);
    scene.add(chips, ring);
    /** 落在第 k 幅的哪里：左右两沿轮换，不挡影片正中，也不压左下的片名牌 */
    const aim = (k: number): [number, number] => [(k % 2 ? 1 : -1) * (2.62 + 0.25 * rnd(k, 5)), 0.05 + 0.75 * rnd(k, 6)];

    return (b, out) => {
      // 转到第几幅：落在拍上
      let i = TURN.filter((t) => b >= t).length - 1;
      i = Math.max(-1, i);
      const next = i + 1 < TURN.length ? TURN[i + 1] : OUT + 9, gap = Math.min(1, next - (i < 0 ? TURN[0] - 1 : TURN[i])), turn = i + (i + 1 < TURN.length ? ease.inOut(clamp01((b - next + 0.62 * gap) / (0.62 * gap))) : 0), rise = at(b, OUT, 1.05, ease.inOut), dive = at(b, 127.2, 0.8, ease.in);
      const yaw = Math.max(0, turn) * STEP + (b < 112 ? (b - 112) * 0.02 : 0) + rise * 0.9 + dive * 0.8;

      stands.forEach((st, n) => {
        const t = TURN[n], end = TURN[n + 1] ?? OUT, len = end - t, f = at(b, t - 0.4 * len, 0.5 * len, ease.inOut) * (1 - at(b, end - 0.42 * len, 0.6 * len, ease.inOut)), first = n === 0 ? Math.max(f, b < 112 ? 1 : 0) : f;
        const d = mix(FAR, NEAR, first), a = n * STEP, off = st.l.tall ? -1.75 * first : 0;
        st.g.position.set(Math.sin(a) * d + Math.cos(a) * off, 0.12 * Math.sin(b * 1.3 + n) - 0.1, -Math.cos(a) * d + Math.sin(a) * off);
        st.g.rotation.set(0, -a, 0.012 * Math.sin(b * 1.1 + n * 2));
        const open = spring(b, t, 0.85, 5.4), late = b > OUT - 0.05;
        st.film.visible = open > 0.01;
        st.film.scale.set(Math.max(0.001, open), Math.max(0.001, open), 1);
        const map = late ? all : st.own, mat = st.film.material;
        if (mat.map !== map) mat.map = mat.emissiveMap = map;
        const c = cell(n);
        (st.film.u.uCrop.value as THREE.Vector4).set(...(late ? (st.l.tall ? ([c[0] + c[2] * 0.342, c[1], c[2] * 0.316, c[3]] as const) : c) : ([0, 0, 1, 1] as const)));
        const jump = spring(b, t, 0.8, 4.2);
        st.heroes.forEach((m, j) => {
          const side = st.heroes.length > 1 ? (j - (st.heroes.length - 1) / 2) * 0.5 : 0;
          m.position.set(side * jump, 0.1 * jump, 0.06 + jump * (st.l.tall ? 0.9 : 1.7) + j * 0.05);
          m.scale.setScalar(1 + 0.05 * jump);
          m.rotation.set(0, (st.l.tall ? -0.12 : 0.1) * Math.sin(b * 1.7 + n) * jump, 0.03 * Math.sin(b * 2.1 + n) * jump);
          m.u.uWave.value = b * 3 + j;
        });
        st.label.set(b, t - 0.75 * len, Math.min(OUT - 0.1, end + 0.3));
      });

      // 蝴蝶：随镜头转，一拍落一幅；画面在它身后滑过，它自己就得一直扇
      const n = Math.max(0, i), step = (t: number) => {
        const j = Math.max(0, TURN.filter((x) => t >= x).length - 1), end = TURN[j + 1] ?? OUT + 0.6, m = clamp01((t - TURN[j] - 0.3 * (end - TURN[j])) / (0.7 * (end - TURN[j])));
        return { j, m };
      };
      const path: Flight = (t) => {
        // 从树环里飞进来，落在第一幅上
        if (t < TURN[0]) {
          const [x, y] = aim(0), e = ease.soft(clamp01((t - 110.9) / (TURN[0] - 110.9)));
          return [x * e, y * e + 0.5 * Math.sin(e * Math.PI), -(NEAR - 2.3) - 0.8 * (1 - e)];
        }
        const { j, m } = step(t), [ax, ay] = aim(j), [bx, by] = j + 1 < TURN.length ? aim(j + 1) : [7, 6], e = ease.soft(m), w = Math.sin(m * Math.PI);
        return [mix(ax, bx, e), mix(ay, by, e) + 1.5 * w, -(NEAR - 2.3) + 0.9 * w];
      };
      ring.rotation.y = -Math.max(0, turn) * STEP;
      fly.fly(b, path, { press: Math.max(pressAt(b, TURN[n]), n + 1 < TURN.length ? pressAt(b, TURN[n + 1]) : 0), since: b < OUT ? b - TURN[n] : 9, rush: Math.sin(step(b).m * Math.PI) ** 0.7, show: at(b, 110.85, 0.3) * (1 - at(b, OUT + 0.3, 0.3)), turn: n % 2 ? 0.35 : -0.35 });

      chips.at(b, (k, time, o) => {
        const w = Math.floor(k / 15), v = time - TURN[w];
        if (v < 0 || v > 1.3) return false;
        const a = w * STEP, dir = rnd(k, 7) * Math.PI * 2, sp = 2.5 + 5 * rnd(k, 8), q = (1 - Math.exp(-v * 2)) / 2, x = aim(w)[0] + Math.cos(dir) * (0.6 + sp * q * 2), y = aim(w)[1] + Math.sin(dir) * (0.6 + sp * q * 1.5) - v * v * 1.4, r = NEAR - 1.8 - 5 * rnd(k, 9) * q;
        o.position.set(Math.sin(a) * r + Math.cos(a) * x, y, -Math.cos(a) * r + Math.sin(a) * x);
        o.rotation.set(v * 6, v * 5 * rnd(k, 10), dir);
        o.scale.multiplyScalar(1 - v / 1.4);
        return true;
      });

      // 镜头：站在圈心 → 升到圈外俯看 → 扎进圈底的天空
      const thump = hits(b, TURN, 0.2) * (1 - rise), fx = Math.sin(yaw), fz = -Math.cos(yaw), back = 41 * rise * (1 - dive), high = mix(18 * rise, 12, dive);
      cam.set([-fx * back - fx * 0.25 * -thump, high + 0.05 * Math.sin(b), -fz * back - fz * 0.25 * -thump], [fx * 10 * (1 - rise) + fx * 2.5 * dive, mix(-1.5 * rise, -22, dive), fz * 10 * (1 - rise) + fz * 2.5 * dive], 0.05 * Math.sin((b - 112) * 0.9) * (1 - rise), (Math.atan(Math.tan((mix(30, 42, rise) * Math.PI) / 360) * s.wide) * 360) / Math.PI);
      const lx = Math.cos(yaw), lz = Math.sin(yaw);
      key.position.set(-lx * 7 - fx * 4, 9, -lz * 7 - fz * 4);
      key.target.position.set(fx * 13, 0, fz * 13);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
