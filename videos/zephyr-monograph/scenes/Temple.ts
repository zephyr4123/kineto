import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { cover, cutout, panel } from "../components/cards";
import { rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { flakes } from "../components/flakes";
import { nameplate } from "../components/letters";
import { ground, lights, paint } from "../components/paint";
import { at, B, C, clamp01, ease, hit, mix, spring, track } from "../theme";

// 第 48–64 拍：神殿。触点一拍提起一支竖版影片，立在柱间；山墙砸下，双树长满画面，叶子吹向下一场。

const GAP = 3.7, COL = 6, FW = 3.02, FH = FW * (16 / 9);
const FILMS = ["vSnugPromo", "vSnugDemo", "vSnugSun", "vSnugAsk", "vSnugTo"] as const;
const LIFT = 49;
const colX = (i: number) => (i - 2.5) * GAP, filmX = (i: number) => (i - 2) * GAP;

export const temple: SceneDef = {
  id: "temple",
  from: B.temple,
  to: B.ribbon,
  images: ["groundH", "groundN", "cutColumn", "cutPediment", "cutTree"],
  clips: [...FILMS.map((key, i) => ({ key, from: LIFT + i - 0.4, to: 64, start: 0.4 })), { key: "vSnug2k", from: 55, to: 64, start: 1.5 }],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(38);
    const { key } = lights(scene, { span: 17, key: 2.5, fill: 1.5, from: [-10, 13, 13] });
    key.target.position.set(0, 3, 0);
    const sky = ground(s, { width: 120, height: 60, scale: 0.032, depth: 0.7 }), floor = ground(s, { width: 120, height: 60, scale: 0.075, depth: 0.95 });
    sky.mesh.position.set(0, 12, -15);
    (sky.u.uCut.value as THREE.Vector4[])[0].set(-0.42, -60, 1, 2.6); // 整面水蓝
    floor.mesh.rotation.x = -Math.PI / 2;
    scene.add(sky.mesh, floor.mesh);

    // 立柱：画里的柱子贴到一根有收分的圆柱上
    const profile = [[0.6, 0], [0.6, 0.18], [0.5, 0.26], [0.44, 0.42], [0.42, 2.4], [0.37, 5.2], [0.44, 5.42], [0.56, 5.66], [0.6, 5.72], [0.6, COL]].map(([r, y]) => new THREE.Vector2(r, y));
    const turned = new THREE.LatheGeometry(profile, 40), uv = turned.attributes.uv, pos = turned.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (pos.getX(i) / 0.6) * 0.46, 0.01 + (pos.getY(i) / COL) * 0.98);
    const marble = new THREE.MeshStandardMaterial({ map: s.tex("cutColumn"), roughness: 0.6, envMap: s.env, envMapIntensity: 0.4 });
    const columns = Array.from({ length: 6 }, (_, i) => {
      const m = new THREE.Mesh(turned, marble);
      m.castShadow = m.receiveShadow = true;
      m.position.x = colX(i);
      scene.add(m);
      return m;
    });
    const films = FILMS.map((k, i) => {
      const m = panel(s, s.clip(k).texture, FW, FH, { rag: 0.05, lit: 0.3 });
      m.position.set(filmX(i), FH / 2, -0.15);
      scene.add(m);
      return m;
    });
    const steps = new THREE.Mesh(new THREE.BoxGeometry(GAP * 5 + 3.4, 0.3, 3.4), paint(s, { thin: "#F3C3B4", thick: "#FFEADF", scale: 0.1, space: "world" }));
    steps.position.set(0, 0.05, -0.2);
    steps.castShadow = steps.receiveShadow = true;
    scene.add(steps);

    const roof = new THREE.Group(), RW = GAP * 5 + 2.7, RH = (RW * 422) / 1428, stone = cutout(s, s.tex("cutPediment"), RH, { sway: 0 });
    const block = new THREE.Mesh(
      new THREE.ExtrudeGeometry(new THREE.Shape([[-0.462, -0.46], [0.462, -0.46], [0.462, -0.38], [0.492, -0.12], [0.492, -0.09], [0, 0.485], [-0.492, -0.09], [-0.492, -0.12], [-0.462, -0.38]].map(([x, y]) => new THREE.Vector2(x * RW, y * RH))), { depth: 2.2, bevelEnabled: false }),
      paint(s, { thin: "#E8A9B4", thick: "#FBD9D6", scale: 0.1 }),
    );
    block.position.z = -2.24;
    block.castShadow = true;
    // 山墙里的三角：横版影片从这里放出来
    const tri = new THREE.Shape([[-0.385, -0.122], [0.392, -0.122], [0.002, 0.345]].map(([x, y]) => new THREE.Vector2(x * RW, y * RH))), triGeo = new THREE.ShapeGeometry(tri), tw = 0.777 * RW, th = 0.467 * RH, tuv = triGeo.attributes.uv, tp = triGeo.attributes.position;
    for (let i = 0; i < tuv.count; i++) tuv.setXY(i, (tp.getX(i) + 0.385 * RW) / tw, (tp.getY(i) + 0.122 * RH) / th);
    const gable = panel(s, s.clip("vSnug2k").texture, tw, th, { rag: 0, lit: 0.25, crop: cover(16, 9, tw, th, [0.5, 0.5]), geometry: triGeo, shadow: false });
    gable.position.z = 0.04;
    roof.add(block, stone, gable);
    scene.add(roof);

    const plate = nameplate(s, "Snug", "远程 Mac 的显示与操作增强", { size: 2.7, note: 1 });
    const front = new THREE.Scene(), lamp = lights(front, { span: 14, key: 2.4, fill: 1.6 }).key;
    front.add(plate);

    const tree = cutout(s, s.tex("cutTree"), 9);
    scene.add(tree);
    const dust = flakes(s, 180, [C.cream, "#F7C9BC", "#FFE3D6", C.red], 0.17), leaves = flakes(s, 1500, ["#F2644A", "#E8836B", "#CF3A2B", "#A9CBC9", "#DDE6D8", "#8C1F3C", "#F7A58C"], 0.2);
    scene.add(dust, leaves);
    const dab = makeDab(s, 0.4);
    scene.add(dab);
    const slam = 56, grow = 60;

    return (b, out) => {
      const shake = hit(b, slam, 0.4), up = FILMS.map((_, i) => spring(b, LIFT + i - 0.25, 0.8, 3.4));
      columns.forEach((m, i) => (m.position.y = mix(-COL - 0.5, 0.18, at(b, 47.6 + Math.max(0, i - 1) * 0.55, 1.1, ease.out)) + shake * 0.14 * Math.sin(b * 30 + i)));
      films.forEach((m, i) => {
        m.position.y = mix(-FH / 2 - 0.4, FH / 2 + 0.26, up[i]) + shake * 0.1 * Math.sin(b * 26 + i * 2);
        m.visible = b > LIFT + i - 0.3;
      });
      const fall = at(b, 54.7, slam - 54.7, (t) => t * t * t);
      roof.position.set(0, mix(27, COL + 0.18 + RH * 0.46, fall) + (b > slam ? Math.sin(clamp01((b - slam) / 0.5) * Math.PI) * 0.35 : 0), 0.72);
      block.castShadow = stone.castShadow = fall > 0.6;
      roof.rotation.z = (1 - fall) * 0.18 + shake * 0.012 * Math.sin(b * 28);
      dust.at(b - slam, (i, t, o) => {
        if (t < 0 || t > 5) return false;
        const k = (1 - Math.exp(-t * 2)) / 2, side = rnd(i, 21) - 0.5;
        o.position.set(side * RW + side * 14 * k, COL + 0.2 + (rnd(i, 22) * 7 - 1) * k - 3.2 * t * t, 1 + rnd(i, 23) * 12 * k);
        o.rotation.set(t * 6 * rnd(i, 24), t * 5 * rnd(i, 25), i);
        return o.position.y > 0.1;
      });

      plate.set(b, 56.25, 60.35);

      // 双树：触点落下的地方长出来，一直长到盖住画面
      const g = spring(b, grow, 0.55, 2.4) * 0.92 + at(b, grow + 0.4, 3.6, ease.in) * 1.5;
      tree.scale.setScalar(Math.max(0.0001, g));
      tree.position.set(0, 4.5 * g + 0.1 - at(b, 61.8, 2.2, ease.in) * 5, 7.2);
      tree.rotation.z = Math.sin(b * 2.4) * 0.018 - at(b, 62, 2, ease.in) * 0.1;
      tree.visible = b > grow;
      leaves.at(b - 61.4, (i, t, o) => {
        const w = t - rnd(i, 31) * 1.5;
        if (w < 0) return false;
        const a = rnd(i, 32) * 6.28, r = Math.sqrt(rnd(i, 33)) * 5.5;
        o.position.set(Math.cos(a) * r - 3 + w * (3 + 13 * w) * (0.6 + 0.6 * rnd(i, 34)) * 0.62, 8.2 + Math.sin(a) * r * 0.75 + Math.sin(w * 4 + i) * 0.7 - w * 1.5, 7 + rnd(i, 35) * 11.5);
        o.rotation.set(w * 5 + i, w * 4 * rnd(i, 36), w * 3 + i);
        return true;
      });

      // 触点：挨个提起影片，跳到地面按下
      const n = clamp01((b - LIFT + 0.6) / 5) * 5, i = Math.min(4, Math.floor(n)), f = n - i, hop = ease.soft(clamp01((f - 0.62) / 0.38)), ni = Math.min(4, i + 1);
      const topY = (k: number) => mix(-0.2, FH + 0.3, up[k]);
      let x = mix(filmX(i), filmX(ni), hop), y = mix(topY(i), 0.2, hop) + Math.sin(hop * Math.PI) * 1.2, z = 0.35 + Math.sin(hop * Math.PI) * 1.1;
      const d = at(b, 58.9, 1.1, ease.soft);
      if (b > 58) [x, y, z] = [0, mix(13, 0.35, d * d), 8.4];
      dab.set(x, y, z, { press: b > 58 ? pressAt(b, grow) : 0.55 * (1 - Math.sin(hop * Math.PI)), since: b > grow ? b - grow : b > 55 ? 9 : (n - i) * 1.1, size: b > 58 ? 1.5 : 1, show: b < 58 ? at(b, 48.4, 0.3) * (1 - at(b, 54.2, 0.4)) : 1 - at(b, 60.6, 0.6) });

      // 镜头：贴地沿柱列横移，山墙落下时退到正面
      const back = at(b, 55, 2.6, ease.inOut), run = track(b, [[47, -13], [48, -10.6, ease.line], [55, 7.2, ease.line], [57.6, 0, ease.inOut]]), push = at(b, 61, 3, ease.in);
      const j = shake * 0.3;
      cam.set([run + Math.sin(b * 43) * j, mix(1.35, 7.8, back) + Math.cos(b * 39) * j - push * 1.5, mix(8.2 + 4 * (1 - at(b, 48, 1.2)), 36, back) - at(b, 57.6, 4, ease.line) * 1.2 - push * 21.5], [mix(run + 2.1, 0, back), mix(2.75, 2.5, back) + push * 4.5, 0], mix(-0.05, 0, back), mix(46, 33, back));
      cam.place(plate, -plate.width / 2, -3.6, 22);
      lamp.position.set(-8, 14, 26);
      lamp.target.position.set(0, 2, 6);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
      if (plate.visible) s.overlay(out, front, cam.c);
    };
  },
};
