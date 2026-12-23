import * as THREE from "three";
import { type Asset, rnd, type SceneDef } from "../components/core";
import { makeCamera } from "../components/camera";
import { cover, cutout } from "../components/cards";
import { makeDab, pressAt } from "../components/dab";
import { flakes } from "../components/flakes";
import { shapesOf, word } from "../components/letters";
import { ground, lights, paint } from "../components/paint";
import { posterMaterial, type Tone } from "../components/poster";
import { at, B, C, clamp01, ease, hit, mix, spring } from "../theme";

// 第 128–144 拍：六个字母，六幅画。每两拍一个字母，触点一碰，里外的颜色互换、画里的事同时发生；
// 第 140 拍退到全貌，六张海报一起跟着拍子翻色，最后钻进树环。

const PW = 15, PH = 10, GAP = 0.45;
type Poster = { ch: string; a: Asset; b: Asset; map: Asset; n?: Asset; tone: Tone; at: [number, number]; shift: [number, number]; fit: number; tap: [number, number]; view: [number, number, number] };
/** at：在 3×2 墙上的格子；shift：字母偏离中心多少；tap：触点落在字母中心旁的哪里；view：取景中心与拉近 */
const POSTERS: Poster[] = [
  { ch: "Z", a: "horsesPlate", b: "horsesA", map: "stoneMap", n: "horsesN", tone: "red", at: [0, 0], shift: [0, 0], fit: 8.4, tap: [0, 0], view: [0.5, 0.5, 1] },
  { ch: "e", a: "stoneA", b: "stoneB", map: "stoneMap", n: "stoneN", tone: "blue", at: [1, 0], shift: [0.6, 0], fit: 8.2, tap: [-1.3, 0.6], view: [0.5, 0.5, 1] },
  { ch: "p", a: "templeA", b: "templeB", map: "templeMap", n: "templeN", tone: "red", at: [2, 0], shift: [0, 0], fit: 8.8, tap: [-0.6, 1.2], view: [0.5, 0.5, 1] },
  { ch: "h", a: "echoA", b: "echoB", map: "echoMap", n: "echoN", tone: "blue", at: [0, 1], shift: [0, 0], fit: 8.8, tap: [1.2, 0.8], view: [0.5, 0.5, 1] },
  { ch: "y", a: "waterA", b: "waterB", map: "waterMap", n: "waterN", tone: "red", at: [1, 1], shift: [0, 0], fit: 8.8, tap: [0.2, 0.4], view: [0.5, 0.5, 1] },
  { ch: "r", a: "gardenA", b: "gardenA", map: "gardenMap", tone: "blue", at: [2, 1], shift: [-3.3, 0], fit: 7.8, tap: [-1, -0.6], view: [0.43, 0.706, 1.7] },
];
const cell = (p: Poster): [number, number] => [(p.at[0] - 1) * (PW + GAP), (0.5 - p.at[1]) * (PH + GAP)];
const arrive = (i: number) => B.letters + i * 2;
/** 全貌时每张海报翻色的时刻：棋盘的黑格与白格轮流 */
const FLIPS = [[140, 141, 142, 142.75], [140.5, 141.5, 142.5]];

export const letters: SceneDef = {
  id: "letters",
  from: B.letters,
  to: B.garden,
  images: ["groundH", "groundN", "cutCoral", "cutCream", ...new Set(POSTERS.flatMap((p) => [p.a, p.b, p.map, ...(p.n ? [p.n] : [])]))],
  clips: [],
  peeks: { id: "garden", from: 142.7 },
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 13, key: 2.1, fill: 1.35, from: [-7, 9, 14] });
    const wall = ground(s, { width: 170, height: 100, scale: 0.035 });
    wall.mesh.position.z = -5;
    scene.add(wall.mesh);
    const cream = paint(s, { thin: "#F3CDBB", thick: "#FFF6EE", scale: 0.2, depth: 0.7, rough: 0.42 });

    const edge = paint(s, { thin: "#7A1A2C", thick: "#A32B3C", scale: 0.2, depth: 0.6 });

    const posters = POSTERS.map((p) => {
      const [cx, cy] = cell(p), pic = { a: s.tex(p.a), b: s.tex(p.b), map: s.tex(p.map), n: p.n && s.tex(p.n) }, c = cover(3, 2, PW, PH, [p.view[0], p.view[1]], p.view[2]);
      const back = posterMaterial(s, pic, { tone: p.tone, crop: c, hole: p.ch === "r" });
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 0.4), [cream, cream, cream, cream, back, cream]);
      sheet.position.z = -0.2;
      sheet.castShadow = sheet.receiveShadow = true;
      // 字母按轮廓的外接框放到一样高
      const box = new THREE.Box2().setFromPoints(shapesOf(p.ch, "latin").flatMap((x) => x.getPoints(12))), size = Math.min(p.fit / (box.max.y - box.min.y), 12.6 / (box.max.x - box.min.x)), mid = box.getCenter(new THREE.Vector2()).multiplyScalar(size);
      const ox = p.shift[0] - mid.x, oy = p.shift[1] - mid.y, kx = c[2] / PW, ky = c[3] / PH;
      const face = posterMaterial(s, pic, { tone: p.tone, crop: [c[0] + (ox + PW / 2) * kx, c[1] + (oy + PH / 2) * ky, kx, ky], window: true });
      const w = word(p.ch, "latin", { size, depth: 1.15, bevel: 0.1 / size }, face, edge), pivot = new THREE.Group();
      w.position.set(-mid.x, -mid.y, 1.15);
      pivot.position.set(p.shift[0], p.shift[1], 0);
      pivot.add(w);
      const g = new THREE.Group();
      g.add(sheet, pivot);
      g.position.set(cx, cy, 0);
      scene.add(g);
      const touch = new THREE.Vector2(c[0] + ((p.shift[0] + p.tap[0]) / PW + 0.5) * c[2], c[1] + ((p.shift[1] + p.tap[1]) / PH + 0.5) * c[3]);
      for (const m of [back, face]) (m.u.uTouch.value as THREE.Vector2).copy(touch);
      return { p, g, pivot, back, face, cx, cy };
    });
    const coral = cutout(s, s.tex("cutCoral"), 13, { hinge: [0.56, 0.62, -1, 1] }), white = cutout(s, s.tex("cutCream"), 11, { hinge: [0.44, 0.5, -1, 1] });
    scene.add(coral, white);
    const petals = flakes(s, 260, [C.cream, "#FFC9B4", C.red, C.blue, "#DCEFF8"], 0.3);
    scene.add(petals);
    const dab = makeDab(s, 0.55);
    scene.add(dab);
    const last = posters[5], ring: [number, number] = [last.cx + 2.95, last.cy + 0.42];

    return (b, out) => {
      (wall.u.uCut.value as THREE.Vector4[])[0].set(-0.42, 0, 1, 2.6);
      wall.shift.set(0.5 + (b - 128) * 0.004, 0.5);
      const f = clamp01((b - 128) / 10) * 5, i = Math.min(5, Math.floor(f + 0.001)), whole = at(b, 139.55, 0.95, ease.inOut), dive = at(b, 142.75, 1.25, ease.in);

      posters.forEach((q, j) => {
        const on = arrive(j), tap = on + 1, flips = [tap, ...FLIPS[(q.p.at[0] + q.p.at[1]) % 2]].filter((t) => b >= t), n = flips.length, t = flips[n - 1] ?? tap;
        const sweep = n ? at(b, t, b < 139.5 ? 1.05 : 0.6, ease.soft) * 1.95 : -0.2, parity = Math.max(0, n - 1) % 2;
        for (const [m, own] of [[q.back, 0], [q.face, 1]] as const) {
          m.u.uBase.value = parity ? 1 - own : own;
          m.u.uSwap.value = sweep;
          m.u.uLife.value = at(b, tap + 0.1, 1, ease.line) * (j === 0 ? 1 : 1);
        }
        const pop = j === 0 ? 1 : spring(b, on - 0.3, 0.85, 3.6), slam = j === 0 ? at(b, 127.95, 0.7, ease.out) : 1, beatHop = b > 139.8 ? hit(b, t, 0.22) : hit(b, tap, 0.3);
        q.pivot.position.z = mix(-1.35, 0, pop) + mix(17, 0, slam) + beatHop * 0.7 - pressAt(b, tap) * 0.5;
        q.pivot.scale.setScalar(mix(0.8, 1, Math.min(1.2, pop)) * (1 + beatHop * 0.05));
        q.pivot.rotation.set(0, 0, mix(0.5, 0, slam) * -1 + (1 - pop) * (j % 2 ? 0.25 : -0.25) + Math.sin((b - on) * 1.4) * 0.012);
        q.g.position.z = b > 139.8 ? beatHop * 0.9 : 0;
        q.g.rotation.set(0, 0, b > 139.8 ? beatHop * (j % 2 ? 0.012 : -0.012) : 0);
      });

      // 天马从六张海报前面跃过
      const run = clamp01((b - 140.1) / 2.9), run2 = clamp01((b - 140.7) / 2.6);
      coral.visible = run > 0 && run < 1;
      coral.position.set(mix(-38, 40, run), 3.4 + Math.sin(run * Math.PI) * 4 - 1, 6.5);
      coral.rotation.z = Math.cos(run * Math.PI) * 0.3;
      coral.u.uFlap.value = 0.2 + 0.65 * Math.sin(b * Math.PI);
      coral.u.uWave.value = b * 2.2;
      white.visible = run2 > 0 && run2 < 1;
      white.position.set(mix(-36, 38, run2), -8.5 + Math.sin(run2 * Math.PI) * 4, 7.5);
      white.rotation.z = Math.cos(run2 * Math.PI) * 0.3;
      white.u.uFlap.value = 0.2 + 0.65 * Math.sin(b * Math.PI + 1.2);
      white.u.uWave.value = b * 2.2 + 2;

      // 镜头：每张停一拍半，半拍甩到下一张；停着时绕字母缓缓转，看得见厚度
      const move = i < 5 ? at(b, arrive(i + 1) - 0.5, 0.62, ease.inOut) : 0, A = posters[i], Z = posters[Math.min(5, i + 1)];
      const prog = clamp01((b - arrive(i)) / 2), yaw = (k: number, q: number) => (k % 2 ? 1 : -1) * mix(0.3, -0.12, q);
      const ang = mix(yaw(i, prog), yaw(i + 1, 0), move), far = Math.hypot(Z.cx - A.cx, Z.cy - A.cy);
      const x = mix(A.cx, Z.cx, move), y = mix(A.cy, Z.cy, move), tapHit = hit(b, arrive(i) + 1, 0.35), land = i === 0 ? hit(b, 128, 0.5) : 0;
      const d = 19.6 - prog * 0.9 + Math.sin(move * Math.PI) * far * 0.32 - tapHit * 0.7 + land * 3;
      const wx = Math.sin((b - 140) * 0.8) * 3.4, wz = 50 - (b - 140.5) * 0.9 - hit(b % 1, 0, 0.2) * 0.5;
      const ex = mix(x + Math.sin(ang) * d, wx, whole), ey = mix(y - 0.7 + (i % 2) * 1.2, -0.6, whole), ez = mix(Math.cos(ang) * d, wz, whole);
      const zoom = Math.exp(mix(Math.log(wz), Math.log(1.1), dive)), pull = 1 - (zoom - 1.1) / (wz - 1.1), slide = Math.max(pull, at(b, 142.6, 0.9, ease.inOut));
      cam.set(b < 142.6 ? [ex, ey, ez] : [mix(ex, ring[0], slide), mix(ey, ring[1], slide), dive > 0 ? zoom : ez], [mix(mix(x, 0, whole), ring[0], slide * (b < 142.6 ? 0 : 1)), mix(mix(y, 0, whole), ring[1], slide * (b < 142.6 ? 0 : 1)), 0.4 * (1 - whole)], Math.sin(move * Math.PI) * (i % 2 ? -0.12 : 0.12) * (1 - whole) + dive * 0.35, 30);
      const lx = mix(x, 0, whole), ly = mix(y, 0, whole), span = mix(13, 29, whole), sc = key.shadow.camera;
      key.position.set(lx - 7, ly + 9, 18);
      key.target.position.set(lx, ly, 0);
      if (sc.right !== span) {
        Object.assign(sc, { left: -span, right: span, top: span, bottom: -span });
        sc.updateProjectionMatrix();
      }

      petals.at(b - 139.9, (k, t, o) => {
        if (t < 0) return false;
        const sp = 9 + 14 * rnd(k, 1), life = 5;
        o.position.set(-30 + sp * t * 1.5 - rnd(k, 2) * 26, (rnd(k, 3) - 0.5) * 30 + Math.sin(t * 2 + k) * 1.2, 2 + rnd(k, 4) * 14);
        o.rotation.set(t * 4 * rnd(k, 5), t * 5 * rnd(k, 6), k);
        o.scale.multiplyScalar(1.7);
        return t < life;
      });

      const q = posters[i], on = arrive(i) + 1, from = at(b, on - 0.85, 0.8, ease.soft), press = pressAt(b, on);
      const tx = q.cx + q.p.shift[0] + q.p.tap[0], ty = q.cy + q.p.shift[1] + q.p.tap[1];
      dab.set(mix(tx + 7, tx, from), mix(ty - 7, ty, from), 1.35 + (1 - press) * 1.1, { press, since: b - on, show: at(b, on - 0.85, 0.25) * (1 - at(b, on + 0.45, 0.35)) });

      last.back.u.uOpen.value = at(b, 142.75, 0.35);
      last.back.u.uNext.value = b > 142.72 ? s.peek("garden", b) : null;
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
