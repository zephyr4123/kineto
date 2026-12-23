import * as THREE from "three";
import { art, type ArtMesh, cell } from "../components/art";
import { makeCamera } from "../components/camera";
import { cutout } from "../components/cards";
import { type Asset, rnd, type SceneDef } from "../components/core";
import { type Flight, makeButterfly, pressAt, WINGS } from "../components/butterfly";
import { flakes } from "../components/flakes";
import { word } from "../components/letters";
import { lights, paint } from "../components/paint";
import { filmStrip } from "../components/strand";
import { CUTS, type Quad } from "../data/art";
import { at, B, C, clamp01, ease, hit, hits, mix, spring, track } from "../theme";

// 第 128–144 拍：四个名字立在云上，蝴蝶一拍一落，点着字母往前飞；落到哪里，画中的人物就从哪里冒出来。
// 一条胶片从头穿到尾。走完四个名字，镜头退远，四组人聚成一张全家福。

type Cut = keyof typeof CUTS;
/** [抠图, 高, x, y, z, 落到这一组第几下时出来, 屏幕里放第几支影片或哪段手机录像] */
type Actor = readonly [Cut, number, number, number, number, number, (number | Asset)?];
const SIZE = 6.6;
const TROOPS: readonly { name: string; x: number; home: readonly [number, number]; steps: readonly number[]; cast: readonly Actor[] }[] = [
  { name: "Kineto", x: 0, home: [-14.6, 6.4], steps: [0, 2, 5], cast: [["cutPygB", 10.6, 0.6, 1.5, -2.2, 0], ["cutCannon", 4.2, -10.2, -2.2, 1.6, 0], ["cutRobot", 3.6, -5.6, 5, 1.2, 1], ["cutStarman", 6.4, 9.4, 1.6, -1.2, 2]] },
  { name: "Snug", x: 25, home: [15.4, 6.6], steps: [0, 2, 3], cast: [["cutTemple", 11.4, 0, 3, -2.6, 0, "vPhone"], ["cutSunflowers", 8, -9.8, 0.2, -1, 1, "vPhSun"], ["cutPhone", 6.4, 9.6, 1.2, -1, 2, "vPhAsk"], ["cutHandPhone", 6.6, 6.4, -2.6, 2.4, 2, "vPhTo"]] },
  { name: "Speakmore", x: 54, home: [-11.9, -7.8], steps: [0, 4, 7], cast: [["cutHer", 10.4, -12.3, 1.8, -1.8, 0], ["cutParrots", 8.2, 1.6, 3.4, -1.8, 1, 9], ["cutShell", 5, 9.6, 2.7, -1.2, 2], ["cutKeystone", 2.6, 13.2, 3.4, 0.2, 2]] },
  { name: "Vidoc", x: 83, home: [16.9, -7.6], steps: [0, 2, 4], cast: [["cutRiderB", 9, -9.6, 0.2, 1, 0], ["cutReader", 3, 1.6, 3.2, 0.3, 1], ["cutZepB", 7.4, 4.4, 6.6, -5, 1], ["cutSwordB", 7, -5.4, 5.4, 1.8, 2], ["cutLady", 8.4, 9.6, 0, 0.8, 2]] },
];
/** 第 n 组的第 k 下落在哪一拍 */
const stepAt = (n: number, k: number) => 129 + n * 3 + k;
const GATHER = 140.4;
const STEEDS = [["cutCoral", 9, -31, -2, 5, 1], ["cutGrey", 9, 33, 0, 5, -1]] as const;

export const crowd: SceneDef = {
  id: "crowd",
  from: B.crowd,
  to: B.close,
  images: ["groundH", "groundN", "horsesPlate", "cutCoral", "cutGrey", ...new Set(TROOPS.flatMap((t) => t.cast.map((c) => c[0]))), ...WINGS],
  clips: [{ key: "vAll", from: 128, to: 146, start: 0, rate: 0.38 }, { key: "vPhone", from: 130, to: 146, rate: 0.6 }, { key: "vPhSun", from: 130, to: 146, start: 0.2, rate: 0.25 }, { key: "vPhAsk", from: 130, to: 146, start: 0.8, rate: 0.3 }, { key: "vPhTo", from: 130, to: 146, start: 0.45, rate: 0.06 }],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30), all = s.clip("vAll").texture;
    const { key } = lights(scene, { span: 18, key: 2.45, fill: 1.55, from: [-8, 11, 16] });
    // 天空左右镜像着铺开，走多远都接得上
    const plate = s.tex("horsesPlate"), wide = new THREE.PlaneGeometry(102 * 4, 68 * 2), uv = wide.attributes.uv;
    plate.wrapS = plate.wrapT = THREE.MirroredRepeatWrapping;
    plate.needsUpdate = true;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4 - 1.5, uv.getY(i) * 2 - 0.5);
    const sky = art(s, plate, 68, { geometry: wide, cast: false, lit: 0.3, relief: 1.4 });
    sky.receiveShadow = false;
    scene.add(sky);

    const face = paint(s, { thin: "#F6DCCB", thick: "#FFF6EE", scale: 0.14, depth: 0.75, rough: 0.42 }), edge = paint(s, { thin: "#7A1A2C", thick: "#B2334A", scale: 0.2, depth: 0.6 });
    const troops = TROOPS.map((t) => {
      const g = new THREE.Group(), w = word(t.name, "latin", { size: SIZE, depth: 1.5 }, face, edge);
      w.position.set(-w.userData.width / 2, -3.4, 0);
      g.add(w);
      const cast = t.cast.map(([k, h, , , , , n]) => {
        const c = CUTS[k] as (typeof CUTS)[Cut] & { panes?: readonly Quad[] }, m = art(s, s.tex(k), h, { meta: c, panes: n === undefined ? [] : c.panes?.map((quad) => (typeof n === "number" ? { quad, map: all, window: cell(n) } : { quad, map: s.clip(n).texture })), relief: 1.5, sway: 0.004, /** 披风在画里伸到了画外，切口改成笔触毛边 */ rag: k === "cutHer" ? 0.8 : 0 });
        g.add(m);
        return m as ArtMesh;
      });
      scene.add(g);
      /** 蝴蝶落在哪个字母上、那里多高 */
      const tops = t.steps.map((i) => {
        const l = w.userData.letters[i];
        l.geometry.computeBoundingBox();
        const box = l.geometry.boundingBox!;
        return { l, x: w.position.x + l.userData.x + (box.min.x + box.max.x) / 2, y: w.position.y + box.max.y };
      });
      return { ...t, g, w, cast: t.cast.map((a, i) => ({ a, m: cast[i] })), tops };
    });
    const strip = filmStrip(s, Array.from({ length: 34 }, (_, i) => ({ map: 0, window: cell((i * 5 + 2) % 16) })), [all], { height: 3, pitch: 3.9, segments: 1000 });
    scene.add(strip.mesh);
    const steeds = STEEDS.map(([k, h]) => {
      const m = cutout(s, s.tex(k), h, { hinge: k === "cutCoral" ? [0.56, 0.62, -1, 1] : [0.47, 0.6, 1, 1] });
      scene.add(m);
      return m;
    });
    const chips = flakes(s, 260, [C.cream, C.red, "#FFC27A", C.blue, "#F6A9BF", C.redDeep], 0.22), fly = makeButterfly(s, 1.5);
    scene.add(chips, fly);
    const p = new THREE.Vector3();
    /** 每一下落在哪里 */
    const lands = troops.flatMap((t, n) => t.tops.map((q, k) => ({ at: stepAt(n, k), x: t.x + q.x, y: q.y })));
    const path: Flight = (b) => {
      const i = lands.filter((l) => b >= l.at).length - 1, from = i < 0 ? { at: 127.6, x: -15, y: 12 } : lands[i], to = lands[i + 1] ?? { at: GATHER + 0.9, x: 1, y: -0.7 };
      const t = clamp01((b - from.at - 0.12) / (to.at - from.at - 0.12)), e = ease.soft(t), far = Math.abs(to.x - from.x), last = i === lands.length - 1;
      return [mix(from.x, to.x, e), mix(from.y, to.y, e) + Math.sin(t * Math.PI) * (2.4 + far * 0.12) + 0.55 * (last ? 1 - e : 1), last ? mix(0.2, 7, e) : 0.2 + Math.sin(t * Math.PI) * 1.6];
    };

    return (b, out) => {
      const pull = at(b, GATHER - 0.4, 1.6, ease.inOut), beatNow = hits(b, [141, 142, 143, 144], 0.25);
      sky.position.set(42 * (1 - pull) + 1, 6, -34);
      troops.forEach((t, n) => {
        const go = at(b, GATHER - 0.4 + n * 0.08, 1.4, ease.inOut);
        t.g.position.set(mix(t.x, t.home[0], go), mix(0, t.home[1], go), Math.sin(go * Math.PI) * 6 * (n % 2 ? 1 : -0.4));
        t.w.userData.letters.forEach((l, i) => {
          const on = stepAt(n, 0) - 1.25 + i * 0.07, k = spring(b, on, 0.75, 4), press = t.steps.reduce((m, j, q) => (j === i ? Math.max(m, hit(b, stepAt(n, q), 0.18)) : m), 0), wave = hits(b, [141, 142, 143], 0.25) * (i % 2 ? 1 : 0.4);
          l.position.set(l.userData.x, mix(-13, 0, k) + wave * 0.35, 0);
          l.rotation.set(mix(-0.9, 0, k), 0, 0);
          l.scale.set(1 + press * 0.1, 1 - press * 0.26, 1);
          l.visible = b > on;
        });
        t.cast.forEach(({ a: [cut, , x, y, z, step], m }, i) => {
          const on = stepAt(n, step) + 0.02 + (i % 2) * 0.1, k = spring(b, on, 0.7, 4), fly = cut === "cutSwordB" || cut === "cutZepB" || cut === "cutRobot", bob = Math.sin(b * 1.9 + i * 2 + n);
          m.visible = b > on;
          if (!m.visible) return;
          const away = cut === "cutKeystone" ? 10 : fly ? 0 : -11;
          m.position.set(x + (fly ? (1 - k) * -16 : 0), y + (1 - k) * (away || -5) + 0.1 * bob + beatNow * 0.25 * (i % 2 ? 1 : 0.5), z + (1 - k) * 2.5);
          m.rotation.set(0, 0.05 * bob, 0.02 * bob + (1 - k) * (i % 2 ? 0.5 : -0.5));
          m.scale.setScalar(mix(0.7, 1, clamp01(k)));
          m.u.uWave.value = b * 2.6 + i;
        });
      });
      strip.shape(
        (u, o) => {
          const d = u * strip.length, a = Math.PI * (0.62 - u * 2.02) + (b - 140) * 0.05;
          o.set(-26 + d, 3.6 + 2.3 * Math.sin(d * 0.13 + b * 0.25), -4.6 + 1.6 * Math.sin(d * 0.17 + 1));
          if (pull > 0) o.lerp(p.set(1 + 30.5 * Math.cos(a), -0.4 + 16.4 * Math.sin(a), -5.5 + 2.4 * Math.sin(a * 3 + b * 0.4)), pull);
        },
        (u) => 0.22 * Math.sin(u * 40 + b * 0.8),
      );
      steeds.forEach((m, i) => {
        const [, , x, y, z, dir] = STEEDS[i], k = at(b, GATHER + 0.7 + i * 0.15, 1.5, ease.out);
        m.visible = k > 0;
        m.position.set(x - dir * (1 - k) * 30 + dir * 7 * k, y + Math.sin(b * Math.PI + i) * 0.3, z);
        m.rotation.z = dir * 0.1;
        m.u.uFlap.value = 0.2 + 0.6 * Math.sin(b * Math.PI + i);
        m.u.uWave.value = b * 2.2 + i;
      });

      // 蝴蝶：点着字母一拍一落；聚拢时停在正中，张着翅膀
      const pr = Math.max(...lands.map((l) => pressAt(b, l.at))), done = b > GATHER + 0.9, lastLand = lands.filter((l) => b >= l.at).pop(), tall = track(b, [[134, 1], [135.4, 1.55, ease.inOut], [137.2, 1.55], [138.3, 1.05, ease.inOut]]);
      fly.fly(b, path, { press: done ? 0 : pr, since: done || !lastLand ? 9 : b - lastLand.at, size: mix(tall, 2.7, pull), show: 1 - at(b, 145.1, 0.12), turn: done ? 0 : 0.25, pitch: done ? 0 : -0.85 });

      chips.at(b, (k, time, o) => {
        const n = Math.floor(k / 20), v = n < 12 ? time - lands[n].at : time - 141 - (k % 20) * 0.02;
        if (v < 0 || v > 1.7) return false;
        const a = rnd(k, 7) * Math.PI, sp = 3 + 7 * rnd(k, 8), q = (1 - Math.exp(-v * 1.7)) / 1.7, [ox, oy] = n < 12 ? [lands[n].x, lands[n].y] : [1, 0], big = n < 12 ? 1 : 3.4;
        o.position.set(ox + Math.cos(a) * (1.1 + sp * q * 1.3) * big, oy + Math.sin(a) * (0.9 + sp * q) * big - v * v * 2.6, 0.4 + 6 * (rnd(k, 9) - 0.2) * q * big);
        o.rotation.set(v * 5, v * 6 * rnd(k, 10), a);
        o.scale.multiplyScalar((1 - v / 1.8) * (n < 12 ? 1 : 2));
        return true;
      });

      // 镜头：从天上落下来 → 跟着蝴蝶走 → 退远
      const fall = at(b, 128, 1.15, ease.out), x = track(b, [[128, 0.4], [131.1, 1], [132.2, 25, ease.inOut], [134.2, 25.8], [135.3, 53.8, ease.inOut], [137.2, 54.6], [138.3, 82.4, ease.inOut], [140, 83.4]]), z = track(b, [[131, 23.5], [132.2, 22.5], [134.2, 22.5], [135.4, 36], [137.2, 35.4], [138.3, 24.5]]);
      const sway = Math.sin(b * 0.9) * (1 - pull), cx = mix(x, 1, pull), cz = mix(z, 64.5 - 0.8 * (b - 141), pull);
      cam.set([cx + 2.4 * sway, mix(17, mix(0.2 + 0.5 * Math.cos(b * 0.7), 0, pull), fall), mix(9, cz, fall)], [cx, mix(9, mix(0.9, -0.2, pull), fall), mix(-34, 0, fall)], track(b, [[128, -0.55], [129.3, 0, ease.out], [134.2, 0.015], [138, -0.015], [141, 0]]) - pr * 0.004, 30);
      key.position.set(cx - 8, 11 + 6 * pull, 16 + 14 * pull);
      key.target.position.set(cx, 0, 0);
      const span = mix(18, 36, pull), lens = key.shadow.camera;
      if (lens.right !== span) {
        Object.assign(lens, { left: -span, right: span, top: span, bottom: -span, far: 110 });
        lens.updateProjectionMatrix();
      }
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
