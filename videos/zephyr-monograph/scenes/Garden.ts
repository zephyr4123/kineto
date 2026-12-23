import * as THREE from "three";
import { type Asset, rnd, type SceneDef } from "../components/core";
import { makeCamera } from "../components/camera";
import { cover, cutout, livingPanel } from "../components/cards";
import { makeDab, pressAt } from "../components/dab";
import { flakes } from "../components/flakes";
import { type Letter, word } from "../components/letters";
import { lights, paint } from "../components/paint";
import { at, B, C, clamp01, ease, hit, mix, spring } from "../theme";

// 第 144 拍到结尾：树环里面。夜蓝的底，一轮朱红的月亮，六个字母各装着一幅画；
// 触点挨个碰过去，最后落进网址，成为那个点。

const SIZE = 5.6;
const PICTURES: { a: Asset; b: Asset; map: Asset; n: Asset; focus: [number, number]; zoom: number }[] = [
  { a: "horsesPlate", b: "horsesA", map: "stoneMap", n: "horsesN", focus: [0.24, 0.72], zoom: 1.7 },
  { a: "stoneA", b: "stoneB", map: "stoneMap", n: "stoneN", focus: [0.66, 0.66], zoom: 1.9 },
  { a: "templeB", b: "templeC", map: "templeMap", n: "templeN", focus: [0.5, 0.42], zoom: 1.5 },
  { a: "echoA", b: "echoB", map: "echoMap", n: "echoN", focus: [0.5, 0.62], zoom: 1.6 },
  { a: "waterA", b: "waterB", map: "waterMap", n: "waterN", focus: [0.42, 0.55], zoom: 1.7 },
  { a: "echoB", b: "echoA", map: "echoMap", n: "echoN", focus: [0.2, 0.6], zoom: 2 },
];
const URL = "monograph.zephyrxiang.com", TAP0 = 148.6, STEP = 0.62, DROP = 153.6;

export const garden: SceneDef = {
  id: "garden",
  from: B.garden,
  to: B.end + 1,
  images: ["groundH", "groundN", "cutFlowers", ...new Set(PICTURES.flatMap((p) => [p.a, p.b, p.map, p.n]))],
  clips: [],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    lights(scene, { span: 15, key: 2.35, fill: 1.35, from: [-8, 9, 15] });
    const night = paint(s, { thin: "#0E3158", thick: "#2C74A8", space: "world", scale: 0.042, depth: 0.95, rough: 0.42 });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(110, 70), night);
    wall.position.z = -7;
    wall.receiveShadow = true;
    scene.add(wall);

    // 月亮：一团厚涂的朱红，边缘带笔触
    const rim = new THREE.Shape(Array.from({ length: 180 }, (_, i) => {
      const a = (i / 180) * Math.PI * 2, r = 5.75 * (1 + 0.007 * Math.sin(a * 5 + 1) + 0.004 * Math.sin(a * 11 + 2) + 0.002 * Math.sin(a * 23));
      return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
    }));
    const moon = new THREE.Mesh(new THREE.ExtrudeGeometry(rim, { depth: 0.5, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 6 }), paint(s, { thin: C.redDeep, thick: "#FF7355", scale: 0.07, depth: 1.05, rough: 0.4 }));
    moon.castShadow = moon.receiveShadow = true;
    scene.add(moon);

    const cream = paint(s, { thin: "#F6DCCB", thick: "#FFF6EE", scale: 0.2, depth: 0.7, rough: 0.42 }), edge = paint(s, { thin: "#7A1A2C", thick: "#A32B3C", scale: 0.2, depth: 0.6 });
    const title = word("Zephyr", "latin", { size: SIZE, depth: 0.85, bevel: 0.016 }, cream, cream), box = new THREE.Box3();
    const faces = title.userData.letters.map((l, i) => {
      l.geometry.computeBoundingBox();
      box.copy(l.geometry.boundingBox!);
      const p = PICTURES[i], w = box.max.x - box.min.x, h = box.max.y - box.min.y, c = cover(3, 2, w, h, p.focus, p.zoom);
      const m = livingPanel(s, { a: s.tex(p.a), b: s.tex(p.b), map: s.tex(p.map), n: s.tex(p.n) }, 1, 1, [c[0] - (box.min.x * c[2]) / w, c[1] - (box.min.y * c[3]) / h, c[2] / w, c[3] / h], l.geometry);
      l.material = [m.material, cream];
      return { u: m.u, x: (box.min.x + box.max.x) / 2, y: (box.min.y + box.max.y) / 2, touch: new THREE.Vector2(c[0] + c[2] / 2, c[1] + c[3] / 2) };
    });
    title.position.set(-title.userData.width / 2 + 0.12, 0.1, 0);
    scene.add(title);
    const small = word("作品集", "han", { size: 1.5, depth: 0.24, track: 0.3 }, cream, edge);
    small.position.set(-small.userData.width / 2 + 0.24, -3.05, 1.1);
    scene.add(small);
    const link = word(URL, "latin", { size: 1.18, depth: 0.12, track: 0.012 }, cream, edge);
    link.position.set(-link.userData.width / 2, -4.95, 1.2);
    scene.add(link);
    const dot = link.userData.letters.find((l) => l.userData.ch === ".") as Letter;
    dot.geometry.computeBoundingBox();
    const dotAt = dot.geometry.boundingBox!.getCenter(new THREE.Vector3()).add(new THREE.Vector3(link.position.x + dot.userData.x, link.position.y, link.position.z));

    const beds = [[-16.4, -5, -1.4, -0.1, 5.6], [16.6, -5.1, -1.6, 0.1, 5.6], [-17.6, -2.6, -3.6, -0.02, 6.2], [17.8, -2.4, -3.8, 0.02, 6.2]].map(([x, y, z, r, h], i) => {
      const m = cutout(s, s.tex("cutFlowers"), h, { sway: 0.014 });
      m.position.set(x, y, z);
      if (i % 2 === 0) m.scale.x = -1;
      scene.add(m);
      return { m, y, r };
    });
    const petals = flakes(s, 190, ["#FFC9D6", C.cream, "#FFB3A0", C.red, "#DCEFF8"], 0.2);
    scene.add(petals);
    const dab = makeDab(s, 0.42, { thin: "#7A1840", thick: "#C22E62" });
    scene.add(dab);

    return (b, out) => {
      const rise = at(b, 142.7, 2.6, ease.out), rest = clamp01((b - 146) / 16);
      night.u.uShift.value.set(0.5 + (b - 144) * 0.003, 0.5 + (b - 144) * 0.001);
      moon.position.set(0, mix(-8, 1.3, rise), -4.6);
      moon.rotation.z = (b - 144) * 0.02;
      moon.scale.setScalar(1 + hit(b, 144, 0.9) * 0.08);

      title.userData.letters.forEach((l, i) => {
        const on = 144 + i * 0.16, k = spring(b, on, 0.72, 2.9), tap = TAP0 + i * STEP, p = pressAt(b, tap), after = hit(b, tap, 0.4);
        l.visible = b > on;
        l.position.set(l.userData.x, mix(-9, 0, k) + Math.sin(b * 0.9 + i * 0.8) * 0.05 + after * 0.22, mix(7, 0, Math.min(1, k)) - p * 0.4 + after * 0.45);
        l.rotation.set(mix(-1.1, 0, k), mix(0.7, 0, k) + after * 0.1, 0);
        const f = faces[i];
        f.u.uTouch.value.copy(f.touch);
        // 碰过以后画变成另一样，落版停住时再慢慢变回来
        f.u.uLife.value = at(b, tap, 1.3, ease.soft) * (1 - at(b, 156.2 + i * 0.5, 2.6, ease.soft));
      });
      small.userData.letters.forEach((l, i) => {
        const k = spring(b, 145.6 + i * 0.2, 1, 3.6);
        l.visible = b > 145.6 + i * 0.2;
        l.position.set(l.userData.x, mix(-5, 0, k), 0);
        l.rotation.x = mix(-1.4, 0, k);
      });
      link.userData.letters.forEach((l, i) => {
        const on = 146.6 + i * 0.055, k = spring(b, on, 0.85, 4);
        l.visible = l === dot ? b > DROP + 0.12 : b > on;
        l.position.set(l.userData.x, l === dot ? 0 : mix(-2.4, 0, k), 0);
        l.rotation.x = l === dot ? 0 : mix(-1.2, 0, k);
        // 触点落下时，两旁的字母被震起来一点
        l.position.y += hit(b, DROP + 0.1 + Math.abs(l.userData.x - dot.userData.x) * 0.05, 0.25) * 0.28 * Math.exp(-Math.abs(l.userData.x - dot.userData.x) * 0.35) * (l === dot ? 0 : 1);
      });
      beds.forEach(({ m, y, r }, i) => {
        const k = spring(b, 144.3 + i * 0.25, 0.5, 2.6);
        m.position.y = mix(y - 8, y, k);
        m.rotation.z = r + Math.sin(b * 0.8 + i * 1.7) * 0.02;
        m.u.uWave.value = b * 1.5 + i;
      });

      petals.at(b - 142.7, (i, t, o) => {
        const life = 7 + 5 * rnd(i, 1), w = (t + rnd(i, 2) * life) % life, rush = Math.exp(-t * 0.9) * 10;
        // 多数花瓣落在字的后面，近处的只走画面两侧，不挡字
        const near = rnd(i, 8) > 0.82, side = rnd(i, 9) > 0.5 ? 1 : -1;
        o.position.set(near ? side * (8.8 + rnd(i, 3) * 3) + Math.sin(w * 1.3 + i) * 0.5 : (rnd(i, 3) - 0.5) * 32 + w * 0.8 + Math.sin(w * 1.3 + i) * 0.8, 9 - w * 1.9, (near ? 3 + rnd(i, 4) * 5 : -5.5 + rnd(i, 4) * 4.6) + rush * rnd(i, 5));
        o.rotation.set(w * 1.8 * (0.4 + rnd(i, 6)), w * 2.2 * (0.4 + rnd(i, 7)), i + w);
        o.scale.multiplyScalar(Math.min(1, w * 2) * Math.min(1, (life - w) * 1.4));
        return true;
      });

      const i = Math.min(5, Math.max(0, Math.floor((b - TAP0 + STEP * 0.42) / STEP)));
      const spot = (j: number): [number, number] => [title.position.x + title.userData.letters[j].userData.x + faces[j].x, title.position.y + faces[j].y];
      if (b < DROP - 0.95) {
        const go = at(b, TAP0 + i * STEP - STEP * 0.82, STEP * 0.78, ease.soft), [x1, y1] = spot(i), [x0, y0] = i ? spot(i - 1) : [-13, -7], p = pressAt(b, TAP0 + i * STEP);
        const k = i ? go : at(b, TAP0 - 1.1, 1.05, ease.soft);
        dab.set(mix(x0, x1, k), mix(y0, y1, k) + Math.sin(k * Math.PI) * 0.8, 0.3 + (1 - p) * 0.9, { press: p, since: b >= TAP0 ? (b - TAP0) % STEP : 9, show: at(b, TAP0 - 1.1, 0.3) });
      } else {
        const [x0, y0] = spot(5), up = at(b, DROP - 0.95, 0.95, ease.line), size = mix(1, 0.24, at(b, DROP - 0.6, 0.6, ease.in));
        const y = y0 + 3.4 * up * 1.6 * (1 - up) * 1.6 + (dotAt.y - y0) * up * up, x = mix(x0, dotAt.x, up);
        dab.set(x, y, mix(1.2, dotAt.z + 0.05, up), { press: 0, since: b - DROP, size, show: b < DROP + 0.14 ? 1 : 1 - at(b, DROP + 0.5, 0.8) });
      }

      const enter = at(b, 142.7, 3, ease.out);
      cam.set([Math.sin((b - 144) * 0.22) * 1.5, -0.35 - 0.3 * Math.cos((b - 144) * 0.2), mix(46, 24.6, enter) - rest * 1.1 - hit(b, 144, 0.4) * 0.8], [0, -0.55, 0], 0, 30);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
