import * as THREE from "three";
import { art, cell, layer, spot } from "../components/art";
import { makeCamera } from "../components/camera";
import { rnd, type SceneDef } from "../components/core";
import { type Flight, makeButterfly, pressAt, route, WINGS } from "../components/butterfly";
import { flakes } from "../components/flakes";
import { nameplate, tag, word } from "../components/letters";
import { makeLids } from "../components/lids";
import { ground, lights, paint } from "../components/paint";
import { filmStrip } from "../components/strand";
import { CUTS, FILM } from "../data/art";
import { FILMS } from "../data/films";
import { at, B, C, clamp01, ease, hit, mix, spring, track } from "../theme";

// 第 32–48 拍：眼皮睁开，蝴蝶落在相握的手上，石像沿着笔触活过来，胶片各格依次亮起影片。
// 第 36 拍蝴蝶衔住胶片一拉，胶片出画，镜头沿着它飞过十二支影片；末格里大炮一响，小角色冲出画格，拖着彩虹扑满画面。

const FULL = 17.4, WIDE = FULL * 1.5, PITCH = 6.3, HIGH = 4.9, START = WIDE / 2 - 2.6;
const HAND = [0.318, 0.352] as const, BIG = [0.83, 0.68] as const;
const WORDS = [["统一入口", 2.9], ["素材溯源", 5.6], ["渲染留档", 8.3], ["存储可换", 11]] as const;
/** 大炮在末格里开火的那一拍 */
const FIRE = 46.1;

export const kineto: SceneDef = {
  id: "kineto",
  from: B.kineto,
  to: B.snug,
  images: ["groundH", "groundN", "artKinetoA", "artKinetoB", "artKinetoMap", "cutPygA", "cutPygB", "cutRobot", ...WINGS],
  clips: [
    { key: "vAll", from: 33, to: 48, start: 0.2, rate: 0.5, hold: 1.2 },
    { key: "vShot", from: 45, to: 48, hold: 5 },
  ],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 17, key: 2.45, fill: 1.5, from: [-8, 10, 15] });
    const wall = ground(s, { width: 170, height: 60, scale: 0.045 });
    wall.mesh.position.set(45, 0, -7);
    scene.add(wall.mesh);
    const all = s.clip("vAll").texture;
    const canvas = art(s, s.tex("artKinetoA"), FULL, { into: { map: s.tex("artKinetoB"), order: s.tex("artKinetoMap") }, panes: FILM.map((f) => ({ quad: f.quad, map: all, window: cell(f.cell % 12) })), rag: 0.22, relief: 1.4, lit: 0.45 });
    canvas.position.z = -1;
    const pair = layer(s, s.tex("cutPygA"), FULL * 0.96, { meta: CUTS.cutPygA, into: { map: s.tex("cutPygB"), order: s.tex("artKinetoMap") }, relief: 1.5, lit: 0.45 });
    pair.position.z = 0.05;
    scene.add(canvas, pair);

    const strip = filmStrip(s, [...FILMS.slice(0, 12).map((_, i) => ({ map: 0, window: cell(i) })), { map: 1, window: [0, 0, 1, 1] as const }], [all, s.clip("vShot").texture], { height: HIGH, pitch: PITCH, segments: 900 });
    const back = filmStrip(s, Array.from({ length: 14 }, (_, i) => ({ map: 0, window: cell((i * 5 + 3) % 16) })), [all], { height: 3, pitch: 3.9, segments: 500 });
    back.mesh.castShadow = false;
    scene.add(strip.mesh, back.mesh);
    const labels = FILMS.slice(0, 12).map((f) => {
      const t = tag(s, `${f.title.replace("Speakmore 宣传片 · ", "Speakmore · ")} ${f.time}`, 0.56);
      scene.add(t);
      return t;
    });
    const cream = paint(s, { thin: "#F6DCCB", thick: "#FFF6EE", scale: 0.2, depth: 0.7, rough: 0.42 }), edge = paint(s, { thin: "#7A1A2C", thick: "#A32B3C", scale: 0.2, depth: 0.6 });
    const words = WORDS.map(([text, u]) => {
      const w = word(text, "han", { size: 2.1, depth: 0.5, track: 0.1 }, cream, edge);
      w.position.set(START + u * PITCH - w.userData.width / 2, 2.95, -2.6);
      scene.add(w);
      return w;
    });
    const plate = nameplate(s, "Kineto", "Agent 影片制作", { size: 3.6, note: 1.05 });
    scene.add(plate);

    const robot = art(s, s.tex("cutRobot"), 4.2, { relief: 1.6 });
    scene.add(robot);
    const bow = ["#E23B3B", "#F78A3E", "#F9D65A", "#7CC9A2", "#58B4DC", "#9A84D6"], cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), paint(s, { thin: "#D8D0D0", thick: "#FFFFFF", scale: 0.25, depth: 0.7 }), 6 * 46), o3 = new THREE.Object3D();
    for (let i = 0; i < 6 * 46; i++) cubes.setColorAt(i, new THREE.Color(bow[i % 6]));
    cubes.castShadow = cubes.receiveShadow = true;
    cubes.frustumCulled = false;
    scene.add(cubes);
    const sparks = flakes(s, 200, [C.red, C.cream, "#FFC27A", C.blue, "#FF9A5C"], 0.2), wings = makeButterfly(s), lids = makeLids(s, { half: 14, reach: 12 });
    scene.add(sparks, wings, lids);

    const hand = spot({ size: [2304, 1536] }, FULL, ...HAND), big = spot({ size: [2304, 1536] }, FULL, ...BIG);
    /** 胶片中线：从画的右缘出来，起伏着往右 */
    const line = (b: number) => (u: number, out: THREE.Vector3) => {
      const d = u * strip.length, free = clamp01(d / 9), end = clamp01((d - 66) / 8);
      out.set(START + d, mix(big.y, -0.75 + 0.8 * Math.sin(d * 0.17 + 0.6 + b * 0.12), free * free * (3 - 2 * free)) * (1 - end), mix(-0.75, 1.7 * Math.sin(d * 0.21 - 0.4), free) * (1 - end) + 0.3);
    };
    const p = new THREE.Vector3(), q = new THREE.Vector3();
    const lastX = START + 12.5 * PITCH;
    /** 胶片拉出来多少（0–1），末端就是蝴蝶衔着的地方 */
    const pulled = (b: number) => at(b, 36.1, 1.7, ease.inOut);
    const come = route([[32, hand.x + 6.5, hand.y + 3.2, 4.6], [33, hand.x + 0.15, hand.y + 0.5, 0.75, 1.15], [36, big.x + 2.2, big.y, 0.5, 0.1]]), back2 = route([[44, lastX + 9.5, 6, 6], [45.3, lastX + 1.75, -1.15, 1.35, 0.8], [47.3, lastX + 12, 9, 7]]), tip = new THREE.Vector3();
    const trip: Flight = (b) => {
      if (b < 36.1) return come(b);
      if (b > 41) return back2(b);
      line(b)(clamp01((pulled(b) * 4.2 - 0.12) / 13), tip);
      const up = at(b, 37.45, 1.5, ease.in);
      return [tip.x + up * 5, tip.y + up * 11, tip.z + 0.55 + up * 5];
    };

    return (b, out) => {
      const cut = wall.u.uCut.value as THREE.Vector4[];
      cut[0].set(-0.5, 24 + (b - 37) * 1.9, 1, 2.6);
      wall.shift.set(0.5, 0.5);

      // 触碰：颜色从手开始漫开，胶片一格格亮起
      const life = at(b, 33, 2.3, ease.soft);
      canvas.u.uLife.value = pair.u.uLife.value = life;
      const on = canvas.u.uOn.value;
      FILM.forEach((_, i) => {
        const t = 33.7 + i * 0.125;
        on[i] = at(b, t, 0.3) * (1 + 0.7 * hit(b, t, 0.2));
      });
      pair.position.x = -0.02;

      // 胶片：第 36 拍被衔住，随蝴蝶往外拉
      const pull = pulled(b), c = line(b);
      strip.mesh.visible = b > 36.05;
      strip.u.uGrow.value = b < 37.7 ? pull * 4.2 : 4.2 + at(b, 37.6, 2.4, ease.line) * 10;
      strip.shape(c, (u) => 0.1 * Math.sin(u * 24 - b * 0.8) * clamp01(u * 9) * (1 - clamp01((u - 0.84) / 0.08)));
      back.mesh.visible = b > 36.5;
      back.shape((u, o) => o.set(START + 8 + u * 78 + (b - 37) * 1.6, 3.4 * Math.sin(u * 9 + 1) - 0.4, -4.6 + Math.sin(u * 14) * 0.7), (u) => 0.3 * Math.sin(u * 11));

      /** 镜头对着胶片的第几格：每拍一冲，歇口气再冲 */
      const step = (x: number) => Math.floor(x) + ease.inOut(clamp01((x - Math.floor(x)) * 1.12)), run = b < 37 ? 0 : b < 45 ? 0.8 + ((step(b - 37) * 1.42) as number) : 12.16;
      const ride = b < 45 ? run : mix(12.16, 12.5, at(b, 45, 0.8, ease.soft));
      labels.forEach((t, i) => {
        c((i + 0.5) / 13, p);
        c((i + 0.56) / 13, q);
        t.position.set(p.x - t.width / 2, p.y - HIGH / 2 - 1.02, p.z + 0.35);
        t.rotation.z = Math.atan2(q.y - p.y, q.x - p.x);
        t.set(b, Math.max(36.9, 37 + (i - 2.4) / 1.42), 45.2);
      });
      words.forEach((w, i) => {
        const o = 36.8 + Math.max(0, WORDS[i][1] - 3.6) / 1.42;
        w.visible = b > o && b < 45.6;
        w.userData.letters.forEach((l, j) => {
          const t = spring(b, o + j * 0.09, 0.9, 3.8);
          l.position.set(l.userData.x, mix(6, 0, t), mix(-3, 0, t));
          l.rotation.x = mix(-1.4, 0, t);
        });
      });

      // 末格：开火，小角色冲出画格
      const fly = clamp01((b - FIRE) / (47.92 - FIRE)), gone = b > FIRE;
      const path = (t: number, o: THREE.Vector3) => o.set(lastX - 1.1 + 4.6 * Math.sin(t * 2.75) + t * 0.3, -1 + 4.4 * Math.sin(t * 2.9), 0.5 + 12.9 * t ** 3.6);
      robot.visible = gone;
      if (gone) {
        const e = ease.soft(fly);
        path(e, p);
        robot.position.copy(p);
        robot.scale.setScalar(mix(0.16, 1.15, clamp01(fly * 2.2)));
        robot.rotation.set(0.2 * Math.sin(b * 6), 0.35 * Math.sin(b * 5), -0.5 + fly * 0.9 + 0.12 * Math.sin(b * 9));
      }
      cubes.visible = gone;
      if (gone) {
        const e = ease.soft(fly);
        for (let k = 0; k < 46; k++) {
          const t = Math.max(0, e - 0.012 - k * 0.0135);
          path(t, p);
          path(t + 0.01, q);
          const a = Math.atan2(q.y - p.y, q.x - p.x), w = mix(0.1, 0.44, clamp01(t * 3));
          for (let j = 0; j < 6; j++) {
            const off = (2.5 - j) * w;
            o3.position.set(p.x - Math.sin(a) * off, p.y + Math.cos(a) * off, p.z - 0.35);
            // 台阶状：位置落在方格上
            o3.position.x = Math.round(o3.position.x / w) * w;
            o3.position.y = Math.round(o3.position.y / w) * w;
            o3.rotation.set(0, 0, 0);
            o3.scale.set(w * 1.35, w * 1.02, w).multiplyScalar(t > 0.002 && e - t < 0.62 ? 1 : 0);
            o3.updateMatrix();
            cubes.setMatrixAt(k * 6 + j, o3.matrix);
          }
        }
        cubes.instanceMatrix.needsUpdate = true;
      }
      sparks.at(b, (i, t, o) => {
        const first = i < 90, on2 = first ? 33 : FIRE, v = t - on2;
        if (v < 0 || v > 1.8) return false;
        const a = rnd(i, 7) * Math.PI * 2, sp = 2 + 8 * rnd(i, 8), k = (1 - Math.exp(-v * 1.8)) / 1.8;
        o.position.set((first ? hand.x : lastX - 1) + Math.cos(a) * sp * k * 1.3, (first ? hand.y : -0.4) + Math.sin(a) * sp * k - v * v, 0.6 + (first ? 5 : 11) * rnd(i, 9) * k);
        o.rotation.set(v * 5, v * 6 * rnd(i, 11), a);
        o.scale.multiplyScalar(1 - v / 2);
        return true;
      });

      // 蝴蝶：落在手上；衔住胶片往外拉；最后落在大炮那一格，炮一响就惊飞
      const near = at(b, 33.4, 1.5, ease.inOut);
      wings.fly(b, trip, { press: Math.max(pressAt(b, 33), pressAt(b, 36) * 0.6, pressAt(b, 45.3)), since: b < 40 ? (b < 35.95 ? b - 33 : b - 36) : b - 45.3, size: b < 41 ? mix(0.56, 1.25, near) : 0.8, show: b < 39 || b > 44 ? 1 : 0, turn: b < 35 ? -0.35 : 0.3, pitch: -0.35 });

      // 镜头：贴着手 → 退开看全 → 追着胶片 → 冲向末格
      const wide = at(b, 33.15, 2.2, ease.inOut), go = at(b, 36.4, 1.5, ease.inOut), u = clamp01(ride / 13);
      c(u, p);
      const kick = b > 37 && b < 45 ? hit(b % 1, 0, 0.3) : 0, punch = at(b, 45, 1.1, ease.inOut), boom = hit(b, FIRE, 0.35);
      const ax = mix(mix(hand.x + 0.2, 0.3, wide), p.x, go), ay = mix(mix(hand.y, 1.25, wide), p.y * 0.2 - 0.05, go), dist = mix(mix(7.4, 25.6 - 0.35 * (b - 35), wide), mix(18.4, 10.2, punch), go) + at(b, FIRE, 1, ease.out) * 4.4;
      cam.set([ax + mix(1.2, 0, wide) + go * (1 - punch) * 1.8 + boom * Math.sin(b * 43) * 0.35, ay + 0.4 * (1 - wide) + go * (1 - punch) * 0.5 + boom * Math.cos(b * 39) * 0.3, dist - kick * 0.5 + (b < 45 ? 0.3 : 0)], [ax + mix(0, 0.6, at(b, FIRE, 1)), ay + mix(0, 0.8, at(b, FIRE, 1)), mix(-0.6, 0.2, go)], track(b, [[32, 0.12], [35, 0, ease.soft], [36.4, 0], [38, -0.07, ease.soft], [41, 0.055, ease.soft], [44, -0.045, ease.soft], [45.6, 0, ease.soft], [48, 0.12]]), 30);
      key.position.set(ax - 8, 10, 15);
      key.target.position.set(ax, 0, 0);
      plate.set(b, 34.2, 36.75);
      cam.place(plate, -8.1, -2.6, 18.6, [0, 0.1, 0]);
      lids.visible = b < 33;
      if (lids.visible) {
        cam.place(lids, 0, 0, 5);
        lids.scale.setScalar(1 / 3);
        lids.set(2.6 * at(b, 32.02, 0.95, ease.inOut), b);
      }
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
