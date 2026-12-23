import * as THREE from "three";
import { art, cell, layer } from "../components/art";
import { makeCamera } from "../components/camera";
import { cutout, panel } from "../components/cards";
import { rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { blink, eyeball, saccade } from "../components/eyeball";
import { flakes } from "../components/flakes";
import { tag, word } from "../components/letters";
import { makeLids } from "../components/lids";
import { ground, lights, paint } from "../components/paint";
import { CUTS } from "../data/art";
import { at, B, C, ease, hit, mix, spring, track } from "../theme";

// 第 16–32 拍：落拍，四匹天马从片名两侧冲出来。第 20 拍起触点一下下落下，一圈颜料漫开，换一个数字：
// 四件软件、十六支影片、2.3K Star、9.4K 下载、22 万视频浏览。最后满屏的眼睛一齐合上。

const SIZE = 5.3;
const HERD = [
  { key: "cutCoral", h: 9, x: -7.2, y: 1.6, z: -1.7, dir: 1, on: 15.9, hinge: [0.56, 0.62, -1, 1] },
  { key: "cutGrey", h: 8.6, x: 7.9, y: 2.2, z: -1.8, dir: -1, on: 16.15, hinge: [0.47, 0.6, 1, 1] },
  { key: "cutCream", h: 6.6, x: -8.1, y: -3.4, z: 2.1, dir: 1, on: 17, hinge: [0.44, 0.5, -1, 1] },
  { key: "cutLilac", h: 6.4, x: 8.6, y: -3.5, z: 2.3, dir: -1, on: 17.5, hinge: [0.55, 0.55, 1, 1] },
] as const;
/** 触点落处：拍、位置；从这里漫开下一种颜色 */
const TAPS = [[20, 0.2, -3.6], [23, 5.6, 1.9], [25, -5.4, -2.6], [27, 6.8, 3.2], [29, 0, 3.1]] as const;
const [T4, T16, TSTAR, TLOAD, TVIEW] = TAPS.map(([t]) => t);
const LOGOS = [["logoKineto", "Kineto"], ["logoSnug", "Snug"], ["logoSpeakmore", "Speakmore"], ["logoVidoc", "Vidoc"]] as const;
const EYES = [[-7.6, 3.9, 4.6], [7.7, 4.1, 4.8], [-10.3, -1.6, 4.6], [10.4, -1.4, 4.4], [0.2, 5.2, 3.8], [-6.2, -5.4, 3.9], [6.6, -5.3, 4.1]] as const;

const star = () => {
  const p = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.46 : 1;
    if (i === 0) p.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else p.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new THREE.ExtrudeGeometry(p, { depth: 0.22, bevelEnabled: true, bevelSize: 0.13, bevelThickness: 0.13, bevelSegments: 3 });
};

/** 四个人各握一根绳：[左 0 右 1, 绳头在这组人里的位置] */
const GRIPS = [[0, -0.19, 2.06], [0, 1.27, 2.06], [1, -1.08, 2], [1, 0.14, 2]] as const;

export const title: SceneDef = {
  id: "title",
  from: B.title,
  to: B.kineto,
  images: ["groundH", "groundN", "horsesPlate", "cutCoral", "cutGrey", "cutCream", "cutLilac", "coverByrA", "coverByrB", "cutStarman", "cutKeystone", "cutPullL", "cutPullR", "logoKineto", "logoSnug", "logoSpeakmore", "logoVidoc"],
  clips: [{ key: "vAll", from: 23, to: 32, start: 0.6, rate: 0.75, hold: 1 }],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 15, key: 2.5, fill: 1.5, from: [-9, 10, 15] });
    const sky = art(s, s.tex("horsesPlate"), 34, { cast: false, lit: 0.35, relief: 1.4 });
    sky.receiveShadow = false;
    scene.add(sky);
    const wall = ground(s, { scale: 0.045 });
    wall.mesh.position.z = -4.6;
    scene.add(wall.mesh);

    const cream = paint(s, { thin: "#F6DCCB", thick: "#FFF6EE", scale: 0.16, depth: 0.75, rough: 0.42 }), edge = paint(s, { thin: "#7A1A2C", thick: "#A32B3C", scale: 0.2, depth: 0.6 });
    const plum = paint(s, { thin: "#33081C", thick: "#5B1432", scale: 0.16, depth: 0.8, rough: 0.36 }), coral = paint(s, { thin: "#CF3A2B", thick: "#FF8062", scale: 0.2, depth: 0.6 });
    const name = word("Zephyr", "latin", { size: SIZE, depth: 0.95 }, plum, coral), small = word("作品集", "han", { size: 1.9, depth: 0.34, track: 0.24 }, plum, coral);
    name.position.set(-name.userData.width / 2 + 0.1, -1.2, 0);
    small.position.set(-small.userData.width / 2 + 0.2, -4.4, 0.6);
    scene.add(name, small);
    const herd = HERD.map((h) => {
      const m = cutout(s, s.tex(h.key), h.h, { hinge: [...h.hinge] });
      scene.add(m);
      return { ...h, m };
    });

    // 五个数字：大字一个个砸下来，标签写它是什么
    const count = (text: string, size: number, x: number, y: number, note: string, tx: number, ty: number, k: number) => {
      const g = new THREE.Group(), big = word(text, "latin", { size, depth: size * 0.17 }, cream, edge), t = tag(s, note, k);
      big.position.set(x, y, 0);
      t.position.set(tx, ty, 1.4);
      g.add(big, t);
      scene.add(g);
      return { g, big, t };
    };
    const nums = [count("4", 9.6, -9.7, -3.1, "件软件", -8.7, -5.1, 1.25), count("16", 7.6, -4.05, -2.2, "支影片", -2.15, -4, 1.25), count("2.3K", 5.6, -1.4, -0.4, "Star", 3.4, -2.7, 1.25), count("9.4K", 5.6, -6.1, -2.4, "下载", -1.3, -4.7, 1.25), count("22", 6.2, -6.4, -1.7, "视频浏览", -2.75, -3.7, 1.25)];
    const wan = word("万", "han", { size: 4.6, depth: 0.8 }, cream, edge);
    wan.position.set(1.6, -1.35, 0);
    nums[4].g.position.z = 2.6;
    nums[4].g.add(wan);
    nums[4].big.userData.letters.push(...wan.userData.letters);

    // 四件软件：图标与名字
    const logos = LOGOS.map(([k, label], i) => {
      const g = new THREE.Group(), face = art(s, s.tex(k), 2.9, { lit: 0.3, relief: 0.2 }), t = tag(s, label, 0.66);
      t.position.set(-t.width / 2, -2.35, 0.3);
      g.add(face, t);
      scene.add(g);
      return { g, t, x: 1.5 + (i % 2) * 5.6, y: 3 - Math.floor(i / 2) * 4.9 };
    });
    const cards = Array.from({ length: 16 }, (_, i) => {
      const m = panel(s, s.clip("vAll").texture, 4.1, 2.31, { rag: 0.06, lit: 0.25, crop: cell(i) });
      scene.add(m);
      return m;
    });
    const thrower = layer(s, s.tex("cutStarman"), 15.4, { meta: CUTS.cutStarman, sway: 0.006 });
    scene.add(thrower);
    const stars = new THREE.InstancedMesh(star(), paint(s, { thin: "#F9C46B", thick: "#FFF1CF", scale: 0.3, depth: 0.5, rough: 0.35 }), 150), o3 = new THREE.Object3D();
    stars.castShadow = true;
    stars.frustumCulled = false;
    scene.add(stars);
    const stone = art(s, s.tex("cutKeystone"), 4.6, { relief: 1.4 }), left = art(s, s.tex("cutPullL"), 4.3), right = art(s, s.tex("cutPullR"), 4.2);
    scene.add(stone, left, right);
    const cord = paint(s, { thin: "#8A5A34", thick: "#D9A66A", scale: 0.4, depth: 0.8 }), ropes = GRIPS.map(() => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1, 8), cord);
      m.castShadow = true;
      scene.add(m);
      return m;
    });
    const eyes = EYES.map(([x, y, h], i) => {
      const m = eyeball(s, h * 1.5, { socket: true });
      m.position.set(x, y, -1.6 + 0.12 * i);
      scene.add(m);
      return m;
    });
    const burst = flakes(s, 260, [C.red, C.redDeep, C.blue, C.cream, "#FFC9B4", C.blueDeep], 0.26);
    const dab = makeDab(s, 0.52), lids = makeLids(s, { half: 14, reach: 12 });
    scene.add(burst, dab, lids);
    const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const rope = (m: THREE.Mesh, a: THREE.Vector3, c: THREE.Vector3) => {
      dir.subVectors(c, a);
      m.scale.set(1, dir.length(), 1);
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.quaternion.setFromUnitVectors(up, dir.normalize());
    };

    return (b, out) => {
      // 底：触点落处漫开，朱红与水蓝轮换
      const only = wall.u.uOnly.value as THREE.Vector4, taps = wall.u.uTap.value as THREE.Vector4[], cut = wall.u.uCut.value as THREE.Vector4[];
      const now = TAPS.filter(([t]) => b >= t).length - 1;
      wall.mesh.visible = now >= 0;
      if (now >= 0) {
        only.set(TAPS[0][1], TAPS[0][2], at(b, T4, 1.5, ease.soft) * 24, 1);
        cut[0].set(0, now >= 2 && (now - 1) % 2 === 1 ? -90 : 90, 1, 1);
        taps.forEach((v) => v.set(0, 0, 0, 0));
        if (now > 0) taps[0].set(TAPS[now][1], TAPS[now][2], at(b, TAPS[now][0], 1.5, ease.soft) * 24, 1);
      }
      wall.shift.set(0.5 + b * 0.006, 0.5);
      sky.position.set(-(b - 16) * 0.3, (b - 16) * 0.22, -11);
      sky.visible = b < T4 + 2;

      // 片名
      const away = at(b, T4, 0.75, ease.in);
      name.visible = small.visible = b < T4 + 0.8;
      name.userData.letters.forEach((l, i) => {
        const inn = at(b, 15.3 + i * 0.07, 0.95, ease.out), pulse = hit(b, 18 + i * 0.045, 0.3) + hit(b, 19 + (5 - i) * 0.045, 0.3);
        l.position.set(l.userData.x + (i - 2.5) * away * 5, pulse * 0.22 + away * (i % 2 ? 6 : -4), mix(17, 0, inn) + pulse * 0.7 + away * 16);
        l.rotation.set(pulse * 0.12 + away * 1.2, mix(rnd(i, 5) - 0.5, 0, inn) * 1.7, away * (rnd(i, 6) - 0.5) * 2);
      });
      small.userData.letters.forEach((l, i) => {
        const k = spring(b, 17 + i * 0.25, 1, 3.8);
        l.position.set(l.userData.x, mix(-6, 0, k) - away * 7, away * 6);
        l.rotation.x = mix(-1.4, 0, k);
        l.visible = b > 17;
      });
      herd.forEach((h, i) => {
        const k = at(b, h.on, 1.7, ease.out), t = b - h.on, go = at(b, T4 - 0.2 + i * 0.06, 1.1, ease.in), phase = b * Math.PI + i * 0.9, rear = hit(b, 18 + (i % 2), 0.6);
        h.m.position.set(h.x - h.dir * (mix(17, 0, k) - 0.09 * t) + h.dir * go * 15, h.y + Math.sin(k * Math.PI) * 1.8 + Math.sin(phase) * 0.18 + rear * 0.5 + mix(-3.5, 0, k) + go * 3, h.z + mix(5, 0, k) + go * 9);
        h.m.rotation.set(0, h.dir * (0.18 - 0.1 * k), h.dir * (mix(-0.55, 0.02, k) + rear * 0.12 + Math.sin(phase + 0.6) * 0.024));
        h.m.u.uFlap.value = 0.18 + 0.62 * Math.sin(b * Math.PI + i) * (0.55 + 0.45 * hit(b % 1, 0, 0.5)) + rear * 0.5;
        h.m.u.uWave.value = b * 2.2 + i;
        h.m.visible = b > h.on - 0.02 && b < T4 + 1.2;
      });

      // 数字
      nums.forEach(({ g, big, t }, n) => {
        const on = TAPS[n][0], off = TAPS[n + 1]?.[0] ?? 40, gone = at(b, off, 0.5, ease.in);
        g.visible = b > on && b < off + 0.5;
        if (!g.visible) return;
        big.userData.letters.forEach((l, i) => {
          const k = spring(b, on + 0.06 + i * 0.07, 0.95, 4.2), thud = n === 3 ? hit(b, TLOAD + 1, 0.22) : 0;
          l.position.set(l.userData.x + gone * (i - 1) * 4, mix(8.5, 0, k) + gone * -9, mix(5, 0, k) + gone * 9);
          l.rotation.set(mix(1.5, 0, k), 0, (1 - k) * (rnd(i, n + 20) - 0.5) + gone * (i - 1));
          l.scale.set(1 + thud * 0.16, 1 - thud * 0.3, 1);
          l.visible = b > on + 0.06 + i * 0.07;
        });
        t.set(b, on + 0.12, off - 0.05);
      });
      logos.forEach(({ g, t, x, y }, i) => {
        const on = T4 + 0.2 + i * 0.2, k = spring(b, on, 1, 4.4), gone = at(b, T16, 0.5, ease.in);
        g.visible = b > on && b < T16 + 0.5;
        g.position.set(x + gone * (x - 4) * 2, y + gone * (y + 1) * 2 + mix(-9, 0, k), mix(6, 0.4, k) + gone * 12);
        g.rotation.set(0, mix(3.2, 0, k), Math.sin(b * 2 + i) * 0.03);
        t.set(b, on + 0.12, T16);
      });
      cards.forEach((m, i) => {
        const k = at(b, T16 + i * 0.03, 0.9, ease.out), gone = at(b, TSTAR, 0.55, ease.in), a = (i / 16) * Math.PI * 2 + (b - T16) * 0.42, r = k * (1 + gone * 1.6);
        m.visible = b > T16 + i * 0.03 && b < TSTAR + 0.55;
        m.position.set(Math.cos(a) * 9.1 * r, Math.sin(a) * 4.85 * r + 0.1, mix(-3, 0.9 + Math.sin(a * 3) * 0.5, k) + gone * 5);
        m.rotation.set(Math.sin(a) * 0.32, -Math.cos(a) * 0.38 + (1 - k) * 4, Math.sin(b * 1.5 + i) * 0.05);
        m.scale.setScalar(mix(0.2, 1, k));
      });

      // 2.3K Star：一把星星撒出去
      const cast = at(b, TSTAR + 0.05, 0.8, ease.out), castOut = at(b, TLOAD, 0.5, ease.in);
      thrower.visible = b > TSTAR && b < TLOAD + 0.5;
      thrower.position.set(mix(-13, 1.9, cast) - castOut * 14, -0.7 - castOut * 3, 1.2 + castOut * 4);
      thrower.rotation.z = mix(0.35, 0, cast) - 0.05 * hit(b, TSTAR + 1, 0.4);
      thrower.u.uWave.value = b * 3;
      stars.visible = b > TSTAR + 0.1 && b < TLOAD + 0.9;
      if (stars.visible) {
        for (let i = 0; i < 150; i++) {
          const born = TSTAR + 0.15 + rnd(i, 1) * 1.8, t = b - born, a = 0.42 + (rnd(i, 2) - 0.5) * 0.75, v = 8 + 8 * rnd(i, 3);
          o3.position.set(-2.4 + Math.cos(a) * v * t, 1.7 + Math.sin(a) * v * t - 1.9 * t * t, 1 + (rnd(i, 4) - 0.35) * 8 * t);
          o3.rotation.set(t * 3 * (rnd(i, 5) - 0.5), t * 4, t * 2 + i);
          o3.scale.setScalar(t < 0 || t > 2.6 ? 0 : (0.16 + 0.34 * rnd(i, 6) ** 2) * Math.min(1, t * 6));
          o3.updateMatrix();
          stars.setMatrixAt(i, o3.matrix);
        }
        stars.instanceMatrix.needsUpdate = true;
      }

      // 9.4K 下载：众人放绳，拱心石砸在数字上
      const pull = at(b, TLOAD + 0.05, 0.7, ease.out), drop = at(b, TLOAD + 0.5, 0.5, ease.in), v = b - TLOAD - 1, rest = v > 0 ? Math.abs(Math.sin(v * 7)) * 0.5 * Math.exp(-v * 4) : 0, lift = at(b, TVIEW, 0.5, ease.in);
      stone.visible = left.visible = right.visible = b > TLOAD && b < TVIEW + 0.5;
      ropes.forEach((m) => (m.visible = stone.visible));
      if (stone.visible) {
        stone.position.set(0.1, mix(10.5, 4.9, Math.min(1, pull * 0.45 + drop * 0.55)) + rest + lift * 9, 0.3);
        stone.rotation.z = 0.05 * Math.sin(b * 5) * (1 - drop) + 0.02 * hit(b, TLOAD + 1, 0.5);
        const lean = drop * (1 - at(b, TLOAD + 1, 0.5)) * 0.1;
        left.position.set(mix(-16, -6.5, pull) - lift * 14, -3.1, 1.9);
        right.position.set(mix(16, 6.6, pull) + lift * 14, -3.15, 2.1);
        left.rotation.z = 0.04 + lean;
        right.rotation.z = -0.04 - lean;
        p1.copy(stone.position).add(p0.set(0, 2, 0));
        left.updateMatrixWorld();
        right.updateMatrixWorld();
        GRIPS.forEach(([n, x, y], i) => rope(ropes[i], (n ? right : left).localToWorld(p0.set(x, y, 0)), p1));
      }

      // 22 万视频浏览：满屏的眼睛睁开，眼里都是影片
      eyes.forEach((m, i) => {
        const on = TVIEW + 0.05 + i * 0.09, g = saccade(b, TVIEW + 0.5, 0.5, i * 3, [0.5, 0.3]);
        m.visible = b > on;
        if (!m.visible) return;
        const k = spring(b, on, 0.9, 4);
        m.scale.setScalar(Math.max(0.01, k));
        m.rotation.z = (rnd(i, 3) - 0.5) * 0.3;
        m.u.uLid.value = blink(b, on + 0.12, 31.3 + i * 0.02);
        m.u.uGaze.value.set(g[0], g[1]);
        m.u.uPupil.value = 0.2 + 0.08 * hit(b, 30, 0.3);
        m.heat(i % 2, 0, 0, -1, 0);
        m.film((i * 5 + Math.floor((b - TVIEW) * 2)) % 16, 2, 1);
      });

      burst.at(b, (i, t, o) => {
        const n = i % 6, on = n === 0 ? 15.95 : TAPS[n - 1][0], v0 = t - on;
        if (v0 < 0 || v0 > 2.4) return false;
        const a = rnd(i, 7) * Math.PI * 2, v = 5 + 17 * rnd(i, 8), k = (1 - Math.exp(-v0 * 1.7)) / 1.7, [x, y] = n === 0 ? [0, 0] : [TAPS[n - 1][1], TAPS[n - 1][2]];
        o.position.set(x + Math.cos(a) * v * k * 1.4, y + Math.sin(a) * v * k - 1.3 * v0 * v0, -1 + (rnd(i, 9) * 14 - 1) * k);
        o.rotation.set(v0 * 5 * rnd(i, 10), v0 * 6 * rnd(i, 11), a + v0 * 2);
        o.scale.multiplyScalar(1 - v0 / 2.6);
        return true;
      });

      // 触点
      let x = 13, y = -8, press = 0, since = 9;
      TAPS.forEach(([t, tx, ty], i) => {
        const a = i ? TAPS[i - 1][0] + 0.75 : 18.7;
        if (b < a) return;
        const k = at(b, a, t - 0.12 - a, ease.soft), [fx, fy] = i ? [TAPS[i - 1][1], TAPS[i - 1][2]] : [13, -8];
        x = mix(fx, tx, k);
        y = mix(fy, ty, k) + Math.sin(k * Math.PI) * 1.3;
      });
      TAPS.forEach(([t]) => {
        press = Math.max(press, pressAt(b, t));
        if (b >= t) since = b - t;
      });
      dab.set(x, y, 3.2 - press * 1.5, { press, since, show: at(b, 18.7, 0.3) * (1 - at(b, 30, 0.4)) });

      const shake = hit(b, 16, 0.5) + hit(b, TLOAD + 1, 0.3) * 0.7, kick = TAPS.reduce((m, [t]) => m + hit(b, t, 0.3), 0), t = b - 16;
      const z = track(b, [[14, 34], [16, 27, ease.in], [17.4, 21.6, ease.out], [20, 23.6, ease.line], [32, 22.4, ease.line]]);
      cam.set([Math.sin(t * 0.32) * 1.7 + shake * Math.sin(b * 41) * 0.4, 0.5 - Math.sin(t * 0.21) * 0.9 + shake * Math.cos(b * 37) * 0.45, z - kick * 0.7], [Math.sin(t * 0.32) * 0.5, 0, 0], 0.03 * Math.sin(t * 0.4) + at(b, 14.5, 2, ease.out) * 0.25 - 0.25, 30);
      key.position.set(-9 + Math.sin(t * 0.3) * 3, 10, 15);

      // 眼皮合上，换到下一幅画
      lids.visible = b > 31.2;
      if (lids.visible) {
        cam.place(lids, 0, 0, 15);
        lids.set(3.1 * (1 - at(b, 31.35, 0.62, ease.inOut)), b);
      }
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
