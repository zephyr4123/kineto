import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { cutout } from "../components/cards";
import { rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { flakes } from "../components/flakes";
import { shapesOf, word } from "../components/letters";
import { ground, lights, paint } from "../components/paint";
import { at, B, C, clamp01, ease, hit, mix, spring } from "../theme";

// 第 16–32 拍：落拍。红蓝撞入，四匹天马跃过片名；触点三次按下，换色两回，最后穿过字母 p 的空腔。

const SIZE = 5.2, DEPTH = 0.75;
/** 天马：贴图、体高、落位、从哪边来、起跳拍 */
const HERD = [
  { key: "cutCoral", h: 8.4, x: -6.6, y: 1.5, z: -1.7, dir: 1, on: 16, hinge: [0.56, 0.62, -1, 1] },
  { key: "cutGrey", h: 8, x: 7.5, y: 2.1, z: -1.8, dir: -1, on: 16.25, hinge: [0.47, 0.6, 1, 1] },
  { key: "cutCream", h: 6.4, x: -7.7, y: -3.5, z: 2.1, dir: 1, on: 18, hinge: [0.44, 0.5, -1, 1] },
  { key: "cutLilac", h: 6.2, x: 8.3, y: -3.6, z: 2.3, dir: -1, on: 18.5, hinge: [0.55, 0.55, 1, 1] },
] as const;
const TAPS = [
  { b: 24, x: -4.6, y: 0.9 },
  { b: 26, x: 5.2, y: 0.5 },
  { b: 28, x: 0, y: 0 },
];

export const horses: SceneDef = {
  id: "horses",
  from: B.horses,
  to: B.prisms,
  images: ["groundH", "groundN", "cutCoral", "cutGrey", "cutCream", "cutLilac"],
  clips: [],
  peeks: { id: "prisms", from: 27.9 },
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    scene.environment = null;
    const { key } = lights(scene, { span: 15, key: 2.5, fill: 1.55, from: [-9, 10, 15] });
    key.target.position.set(0, 0, 0);
    const wall = ground(s, { scale: 0.045 });
    wall.mesh.position.z = -4.2;
    scene.add(wall.mesh);

    const cream = paint(s, { thin: "#F6DCCB", thick: "#FFF6EE", scale: 0.16, depth: 0.75, rough: 0.42 }), edge = paint(s, { thin: "#7A1A2C", thick: "#A32B3C", scale: 0.2, depth: 0.6 });
    const title = word("Zephyr", "latin", { size: SIZE, depth: DEPTH }, cream, edge);
    title.position.set(-title.userData.width / 2 + 0.1, -1.35, 0);
    scene.add(title);
    const small = word("作品集", "han", { size: 1.62, depth: 0.26, track: 0.24 }, cream, edge);
    small.position.set(-small.userData.width / 2 + 0.2, -4.5, 0.6);
    scene.add(small);

    // 字母 p 的空腔：从那里能看见下一场
    const p = title.userData.letters[2], hole = shapesOf("p", "latin").flatMap((x) => x.holes)[0], pts = hole.getPoints(24).map((v) => v.multiplyScalar(SIZE));
    const box = new THREE.Box2().setFromPoints(pts), eyeAt = box.getCenter(new THREE.Vector2()).add(new THREE.Vector2(title.position.x + p.userData.x, title.position.y));
    const view = new THREE.ShaderMaterial({
      uniforms: { t: { value: null }, k: { value: 0 }, c: { value: new THREE.Color(C.plum) } },
      vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "uniform sampler2D t; uniform float k; uniform vec3 c; void main(){ gl_FragColor = vec4(mix(c, texture2D(t, gl_FragCoord.xy / vec2(1920., 1080.)).rgb, k), 1.); }",
    });
    const plug = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)), view);
    plug.position.z = -DEPTH * 0.45;
    p.add(plug);
    TAPS[2].x = eyeAt.x + 1.05;
    TAPS[2].y = eyeAt.y - 0.2;

    const herd = HERD.map((h) => {
      const m = cutout(s, s.tex(h.key), h.h, { hinge: [...h.hinge] });
      scene.add(m);
      return { ...h, m };
    });
    const burst = flakes(s, 260, [C.red, C.redDeep, C.blue, C.cream, "#FFC9B4", C.blueDeep], 0.26);
    scene.add(burst);
    const dab = makeDab(s, 0.5);
    scene.add(dab);

    return (b, out) => {
      const dive = at(b, 28.6, 3.4, ease.in);
      // 红蓝分界：落拍时从右侧撞入，随后缓缓转动
      const cut = wall.u.uCut.value as THREE.Vector4[];
      cut[0].set(-0.42 + (b - 16) * 0.012, mix(26, 1.6, at(b, 15.9, 1.3, ease.out)) - (b - 16) * 0.12, 1, 2.6);
      (wall.u.uTap.value as THREE.Vector4[]).forEach((v, i) => v.set(TAPS[i].x, TAPS[i].y, at(b, TAPS[i].b, 2.4, ease.soft) * 24, i < 2 && b > TAPS[i].b ? 1 : 0));
      wall.shift.set(0.5 + (b - 16) * 0.004, 0.5 + (b - 16) * 0.0015);

      title.userData.letters.forEach((l, i) => {
        const inn = at(b, 15.92 + i * 0.05, 0.75, ease.out), wob = hit(b, 16.7 + i * 0.05, 0.5);
        const shock = TAPS.slice(0, 2).reduce((a, t) => {
          const d = Math.abs(title.position.x + l.userData.x + l.userData.w / 2 - t.x) * 0.085;
          return a + hit(b, t.b + d, 0.32) * Math.sin((b - t.b - d) * 9);
        }, 0);
        l.position.set(l.userData.x, shock * 0.28, mix(15, 0, inn) + shock * 0.9);
        l.rotation.set(shock * 0.16, mix(rnd(i, 5) - 0.5, 0, inn) * 1.6 + shock * 0.12, wob * 0.03 * Math.sin(b * 14 + i));
        if (i === 2) l.position.z -= pressAt(b, 28) * 0.45;
      });
      small.userData.letters.forEach((l, i) => {
        const k = spring(b, 20 + i * 0.25, 1, 3.6);
        l.position.set(l.userData.x, mix(-6, 0, k), 0);
        l.rotation.x = mix(-1.4, 0, k);
        l.visible = b > 20;
      });

      herd.forEach((h, i) => {
        const k = at(b, h.on, 1.7, ease.out), t = b - h.on, away = at(b, 29.2, 2.4, ease.in);
        const beatPhase = b * Math.PI + i * 0.9, rear = hit(b, 24 + (i % 2) * 2, 0.7) + hit(b, 26 - (i % 2) * 2 + 4, 0.7);
        h.m.position.set(h.x - h.dir * (mix(17, 0, k) - 0.05 * t) - h.dir * away * 9, h.y + Math.sin(k * Math.PI) * 1.8 + Math.sin(beatPhase) * 0.16 + rear * 0.55 + mix(-3.5, 0, k), h.z + mix(4, 0, k) + away * 7);
        h.m.rotation.set(0, h.dir * (0.16 - 0.1 * k), h.dir * (mix(-0.55, 0.02, k) + rear * 0.13 + Math.sin(beatPhase + 0.6) * 0.022));
        h.m.u.uFlap.value = 0.18 + 0.62 * Math.sin(b * Math.PI * 2 * 0.5 + i) * (0.55 + 0.45 * hit(b % 1, 0, 0.5)) + rear * 0.5;
        h.m.u.uWave.value = b * 2.2 + i;
        h.m.visible = b > h.on - 0.02;
      });

      burst.at(b - 15.95, (i, t, o) => {
        if (t < 0 || t > 6) return false;
        const a = rnd(i, 7) * Math.PI * 2, v = 5 + 20 * rnd(i, 8), k = (1 - Math.exp(-t * 1.5)) / 1.5;
        o.position.set(Math.cos(a) * v * k * 1.5, Math.sin(a) * v * k - 1.1 * t * t, -2 + (rnd(i, 9) * 15 - 2) * k);
        o.rotation.set(t * 5 * rnd(i, 10), t * 6 * rnd(i, 11), a + t * 2);
        return true;
      });

      // 触点：从右下进来，三次按下
      const px = b < 25 ? mix(9, TAPS[0].x, at(b, 22.6, 1.25, ease.soft)) : b < 27 ? mix(TAPS[0].x, TAPS[1].x, at(b, 25, 0.85, ease.soft)) : mix(TAPS[1].x, TAPS[2].x, at(b, 27, 0.85, ease.soft));
      const py = (b < 25 ? mix(-7, TAPS[0].y, at(b, 22.6, 1.25, ease.soft)) : b < 27 ? mix(TAPS[0].y, TAPS[1].y, at(b, 25, 0.85, ease.soft)) : mix(TAPS[1].y, TAPS[2].y, at(b, 27, 0.85, ease.soft))) + Math.sin(clamp01(((b - 25) % 2) / 0.85) * Math.PI) * (b > 25 ? 0.9 : 0);
      const press = Math.max(...TAPS.map((t) => pressAt(b, t.b))), last = TAPS.filter((t) => b >= t.b).pop();
      dab.set(px, py, 0.55 + (1 - press) * 0.75, { press, since: last ? b - last.b : 9, show: at(b, 22.6, 0.4) * (1 - at(b, 28.8, 0.6)) });

      // 镜头：落拍一震，缓推；最后钻进 p
      const shake = hit(b, 16, 0.5), sway = (b - 16) / 12;
      const px0 = Math.sin(sway * 1.5) * 1.6 + shake * Math.sin(b * 41) * 0.5, py0 = 0.5 - sway * 0.7 + shake * Math.cos(b * 37) * 0.4, pz = 23.4 - sway * 1.5 - hit(b, 16, 1.3) * 5;
      const z = Math.exp(mix(Math.log(pz), Math.log(0.62), dive));
      const kx = 1 - (z - 0.62) / (pz - 0.62), follow = at(b, 28.4, 2.2, ease.inOut);
      cam.set([mix(px0, eyeAt.x, Math.max(kx, follow)), mix(py0, eyeAt.y, Math.max(kx, follow)), z], [mix(0, eyeAt.x, follow), mix(-0.5, eyeAt.y, follow), mix(0, -DEPTH, follow)], -0.62 * at(b, 28.8, 3.1, ease.soft), 30);

      view.uniforms.k.value = at(b, 28, 0.5);
      view.uniforms.t.value = b > 27.95 ? s.peek("prisms", b) : null;
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
