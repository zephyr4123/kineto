import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { panel } from "../components/cards";
import { rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { flakes } from "../components/flakes";
import { word } from "../components/letters";
import { ground, lights, paint } from "../components/paint";
import { at, B, BEAT_S, C, clamp01, ease, hit, mix, spring } from "../theme";

// 第 96–112 拍：第二次落拍。网站本身登场：六屏真实画面连成一本折页，从水线里炸开；
// 镜头在折页间左右穿行，触点停在录制时指针经过的位置上，画随它变。随后换成六部手机，一拍点一部。

const PW = 9.6, PH = 6, N = 6, STEP = 1.86, FIRST = 97.1;
const PAGES = ["Horses", "Stone", "Temple", "Echo", "Water", "Garden"] as const;
/** 每一屏从录像的第几秒放起，正好让变化发生在镜头停下的时候 */
const START = [0.1, 0.25, 0.7, 0.85, 0.95, 0.4];
/** 录制时指针的轨迹（画面比例，原点在左上），与 site 录像一致 */
const TRACE: Record<(typeof PAGES)[number], [number, number][]> = {
  Horses: [[0.15, 0.3], [0.3, 0.22], [0.24, 0.5], [0.72, 0.3], [0.85, 0.25], [0.78, 0.5]],
  Stone: [[0.6, 0.75], [0.68, 0.5], [0.8, 0.3], [0.72, 0.15], [0.85, 0.6]],
  Temple: [[0.2, 0.7], [0.35, 0.4], [0.15, 0.3], [0.4, 0.6], [0.5, 0.5]],
  Echo: [[0.55, 0.3], [0.75, 0.2], [0.85, 0.45], [0.65, 0.6], [0.9, 0.4]],
  Water: [[0.35, 0.6], [0.36, 0.75], [0.2, 0.7], [0.45, 0.8], [0.3, 0.72]],
  Garden: [[0.3, 0.4], [0.5, 0.25], [0.6, 0.45], [0.45, 0.3], [0.5, 0.4]],
};
const TAKE = 3.4;
const trace = (k: (typeof PAGES)[number], sec: number): [number, number] => {
  const a = TRACE[k], x = Math.min(a.length - 1.0001, clamp01(sec / TAKE) * (a.length - 1)), i = Math.floor(x), f = x - i, e = f * f * (3 - 2 * f);
  return [mix(a[i][0], a[i + 1][0], e), mix(a[i][1], a[i + 1][1], e)];
};
const when = (i: number) => FIRST + i * STEP;
const PHONES = 107.2;

export const site: SceneDef = {
  id: "site",
  from: B.site,
  to: B.wings,
  images: ["groundH", "groundN"],
  clips: [
    ...PAGES.map((p, i) => ({ key: `siteDesk${p}` as const, from: when(i) - 0.75, to: 109, start: START[i], hold: 3.4 })),
    ...PAGES.map((p, i) => ({ key: `sitePhone${p}` as const, from: PHONES - 0.1, to: 112.3, start: START[i] * 0.8, rate: 0.8 })),
  ],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(32);
    const { key } = lights(scene, { span: 17, key: 2.35, fill: 1.55, from: [-8, 10, 15] });
    const wall = ground(s, { width: 160, height: 70, scale: 0.04 });
    wall.mesh.position.set(24, 0, -8);
    scene.add(wall.mesh);
    const spineMat = paint(s, { thin: "#F3CDBB", thick: "#FFF6EE", scale: 0.2 });
    const pages = PAGES.map((p) => {
      const m = panel(s, s.clip(`siteDesk${p}`).texture, PW, PH, { rag: 0.05, lit: 0.34 });
      const g = new THREE.Group(), slab = new THREE.Mesh(new THREE.BoxGeometry(PW * 0.985, PH * 0.975, 0.16), spineMat);
      slab.position.z = -0.1;
      slab.castShadow = true;
      g.add(m, slab);
      scene.add(g);
      return g;
    });
    const phH = 7.1, phW = (phH * 390) / 844;
    const phones = PAGES.map((p) => {
      const m = panel(s, s.clip(`sitePhone${p}`).texture, phW, phH, { rag: 0.06, lit: 0.32 }), g = new THREE.Group(), slab = new THREE.Mesh(new THREE.BoxGeometry(phW * 0.97, phH * 0.98, 0.16), spineMat);
      slab.position.z = -0.1;
      slab.castShadow = true;
      g.add(m, slab);
      scene.add(g);
      return g;
    });
    const cream = paint(s, { thin: "#F6DCCB", thick: "#FFF6EE", scale: 0.16, depth: 0.7, rough: 0.42 }), edge = paint(s, { thin: "#7A1A2C", thick: "#A32B3C", scale: 0.2, depth: 0.6 });
    const title = word("可触碰的油画", "han", { size: 2.05, depth: 0.32, track: 0.16 }, cream, edge);
    scene.add(title);
    const burst = flakes(s, 420, [C.red, C.redDeep, C.blue, C.cream, "#FFC9B4", C.blueDeep], 0.24);
    scene.add(burst);
    const dab = makeDab(s, 0.34);
    scene.add(dab);
    const v = new THREE.Vector3(), nrm = new THREE.Vector3(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), e2 = new THREE.Vector3(), a2 = new THREE.Vector3();

    return (b, out) => {
      const open = spring(b, 95.9, 0.42, 2.1), close = at(b, 106.7, 0.85, ease.in), beatHit = hit((b - 96) % 1, 0, 0.18);
      const cut = wall.u.uCut.value as THREE.Vector4[];
      cut[0].set(mix(Math.PI / 2, -0.42, at(b, 95.9, 1.5, ease.out)), mix(0, 3 + (b - 97) * 4.4, at(b, 95.9, 2, ease.out)) - at(b, 106.8, 2, ease.inOut) * 26, 1, 2.6);
      wall.shift.set(0.5 + (b - 96) * 0.004, 0.5);

      // 折页：每一页绕铰线左右交替张开
      const fold = mix(1.5, 0.52, open) + close * 0.98;
      let x = 0, z = 0;
      const centers: [number, number, number][] = [];
      pages.forEach((g, i) => {
        const a = (i % 2 ? 1 : -1) * fold, dx = Math.cos(a) * PW, dz = -Math.sin(a) * PW;
        g.position.set(x + dx / 2, Math.sin(b * 1.1 + i) * 0.06 + close * (i % 2 ? 11 : -11), z + dz / 2);
        g.rotation.y = a;
        centers.push([g.position.x, g.position.z, a]);
        x += dx;
        z += dz;
        g.visible = close < 1;
      });

      phones.forEach((g, i) => {
        const k = spring(b, PHONES + i * 0.12, 0.75, 3), tap = 109 + i * 0.5, p = hit(b, tap, 0.45) * (b > tap ? 1 : 0), away = at(b, 111.2 + Math.abs(i - 2.5) * 0.06, 0.9, ease.in);
        const px = (i - 2.5) * (phW + 0.42);
        g.position.set(200 + px * (1 - away * 0.8), mix(i % 2 ? 12 : -14, -1.45, k) + p * 0.35, p * 1.9 - Math.abs(i - 2.5) * 0.18 + away * 3);
        g.rotation.set(-p * 0.1, -(i - 2.5) * 0.07 + p * 0.16, p * (i % 2 ? 0.03 : -0.03) + away * (i - 2.5) * 0.5);
        g.visible = b > PHONES + i * 0.12 - 0.02;
      });
      title.position.set(200 - title.userData.width / 2 + 0.15, 3.35, 0.6);
      title.userData.letters.forEach((l, i) => {
        const k = spring(b, 108.6 + i * 0.09, 0.95, 3.8), off = at(b, 111.1 + i * 0.03, 0.7, ease.in);
        l.position.set(l.userData.x, mix(7, 0, k) + off * 7, 0);
        l.rotation.x = mix(1.3, 0, k);
        l.visible = b > 108.6 + i * 0.09;
      });

      burst.at(b - 95.9, (i, t, o) => {
        if (t < 0 || t > 7) return false;
        const a = rnd(i, 7) * Math.PI * 2, sp = 4 + 22 * rnd(i, 8), k = (1 - Math.exp(-t * 1.4)) / 1.4;
        o.position.set(Math.cos(a) * sp * k * 1.7 + 2, Math.abs(Math.sin(a)) * sp * k * (rnd(i, 12) > 0.35 ? 1 : -0.5) - 1.2 * t * t, 1 + (rnd(i, 9) * 14 - 2) * k);
        o.rotation.set(t * 5 * rnd(i, 10), t * 6 * rnd(i, 11), a + t * 2);
        return true;
      });

      // 镜头正对每一页的法线停一下，再甩向下一页
      const f = clamp01((b - FIRST - 0.55) / ((N - 1) * STEP)) * (N - 1), i0 = Math.min(N - 2, Math.floor(f)), w = ease.inOut(clamp01((f - i0 - 0.42) / 0.58));
      const view = (i: number, e: THREE.Vector3, a: THREE.Vector3) => {
        const [cx, cz, ang] = centers[i], n = ang * 0.62;
        a.set(cx, 0, cz);
        e.set(cx + Math.sin(n) * 12.6, -0.25 + (i % 2 ? 0.7 : -0.5), cz + Math.cos(n) * 12.6);
      };
      view(i0, eye, aim);
      view(i0 + 1, e2, a2);
      eye.lerp(e2, w);
      aim.lerp(a2, w);
      eye.z += Math.sin(w * Math.PI) * 3.4;
      const roll = Math.sin(w * Math.PI) * (i0 % 2 ? 0.09 : -0.09), fly = at(b, 95.9, 1.7, ease.inOut), end = at(b, 106.7, 0.72, ease.in), far = b >= 107.38;
      // 起点接着上一场：正对水线
      const start: [number, number, number] = [mix(4, 0, 0), 0, 21];
      if (far) cam.set([200 + Math.sin((b - 108) * 0.5) * 0.9, 0.1, mix(30, 23.2, at(b, 107.3, 1.4)) - (b - 109) * 0.25 - beatHit * 0.2], [200, 0.15, 0], 0, 32);
      else cam.set([mix(start[0], eye.x, fly) + end * 26, mix(0, eye.y, fly), mix(start[2], eye.z, fly) - beatHit * 0.18], [mix(4, aim.x, fly) + end * 30, mix(0, aim.y, fly), mix(0, aim.z, fly)], roll * fly, 32);
      const cx = far ? 200 : cam.c.position.x;
      wall.mesh.position.x = cx;
      if (far) cut[0].y += 200 * Math.cos(cut[0].x) - (3 + (b - 97) * 4.4) + 26;
      key.position.set(cx - 8, 10, 17);
      key.target.position.set(cx, 0, 0);

      // 触点：贴着页面走，停在录像里指针所在的位置
      const cur = Math.min(N - 1, Math.max(0, w > 0.5 ? i0 + 1 : i0)), k = PAGES[cur], sec = START[cur] + Math.max(0, b - when(cur) + 0.75) * BEAT_S, [tx, ty] = trace(k, sec);
      if (!far) {
        const g = pages[cur];
        v.set((tx - 0.5) * PW, (0.5 - ty) * PH, 0.12 + Math.sin(w * Math.PI) * 1.6);
        g.updateMatrixWorld();
        v.applyMatrix4(g.matrixWorld);
        nrm.set(0, 0, 1).transformDirection(g.matrixWorld);
        const on = when(cur) + 0.35;
        dab.set(v.x, v.y, v.z, { press: Math.max(pressAt(b, on), 0.35 * (1 - Math.sin(w * Math.PI))), since: b - on, show: at(b, 96.9, 0.4) * (1 - at(b, 106.7, 0.3)) });
        dab.rotation.y = g.rotation.y;
      } else {
        const n = clamp01((b - 108.75) / 2.75) * 5.5, i = Math.min(5, Math.floor(n)), h = ease.soft(clamp01((n - i - 0.45) / 0.55)), j = Math.min(5, i + 1);
        const hx = mix(phones[i].position.x, phones[j].position.x, h), hy = mix(phones[i].position.y, phones[j].position.y, h) + 0.6, hz = mix(phones[i].position.z, phones[j].position.z, h);
        const p = Math.max(...PAGES.map((_, q) => pressAt(b, 109 + q * 0.5)));
        dab.set(hx, hy, hz + 0.12 + Math.sin(h * Math.PI) * 1.3 + (1 - p) * 0.3, { press: p, since: ((b - 109) % 0.5) + (b < 109 ? 9 : 0), size: 1.15, show: at(b, 108.5, 0.3) * (1 - at(b, 111.7, 0.3)) });
        dab.rotation.y = 0;
      }
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
