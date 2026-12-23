import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { cover, livingPanel, panel } from "../components/cards";
import { rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { nameplate } from "../components/letters";
import { ground, lights, paint } from "../components/paint";
import { at, B, clamp01, ease, hit, mix, spring, track } from "../theme";

// 第 32–48 拍：一整面三棱柱。触点划过，竖条逐根翻面：石像 → 活人 → 影片。

const N = 14, WIDE = 20, TALL = 11.25, PITCH = WIDE / N, INNER = PITCH / (2 * Math.sqrt(3)), THIRD = (Math.PI * 2) / 3;
const xOf = (i: number) => (i + 0.5) * PITCH - WIDE / 2;

export const prisms: SceneDef = {
  id: "prisms",
  from: B.prisms,
  to: B.temple,
  images: ["groundH", "groundN", "stoneA", "stoneB", "stoneMap", "stoneN"],
  // 放慢一点，正好在这一场里放完、不循环；片中那次闪白藏在翻面的时候
  clips: [{ key: "vKineto", from: 37.5, to: 48, start: 1.1, rate: 0.78 }],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 15, key: 2.3, fill: 1.5, from: [-8, 7, 15] });
    key.target.position.set(0, 0, 0);
    const wall = ground(s, { scale: 0.045 });
    wall.mesh.position.z = -6;
    scene.add(wall.mesh);
    (wall.u.uCut.value as THREE.Vector4[])[0].set(-0.42, 3, 1, 2.6);

    const strip = (i: number) => {
      const g = new THREE.PlaneGeometry(PITCH * 0.995, TALL), uv = g.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / N);
      return g;
    };
    const picture = cover(3, 2, WIDE, TALL, [0.5, 0.6]), film = s.clip("vKineto").texture;
    const stone = { a: s.tex("stoneA"), b: s.tex("stoneB"), map: s.tex("stoneMap"), n: s.tex("stoneN") };
    const faceA = livingPanel(s, stone, WIDE, TALL, picture), faceB = livingPanel(s, stone, WIDE, TALL, picture), faceC = panel(s, film, WIDE, TALL, { rag: 0, lit: 0.3 });
    faceB.u.uLife.value = 1;
    const capMat = paint(s, { thin: "#F9D9C8", thick: "#FFF3E9", scale: 0.3 });
    const tri = new THREE.Shape([0, 1, 2].map((k) => new THREE.Vector2(Math.sin(k * THIRD + Math.PI), Math.cos(k * THIRD + Math.PI)).multiplyScalar(PITCH / Math.sqrt(3))));
    const columns = Array.from({ length: N }, (_, i) => {
      const g = new THREE.Group();
      [faceA, faceB, faceC].forEach((f, k) => {
        const m = new THREE.Mesh(strip(i), f.material), arm = new THREE.Group();
        m.position.z = INNER;
        m.castShadow = m.receiveShadow = true;
        arm.rotation.y = -k * THIRD;
        arm.add(m);
        g.add(arm);
      });
      for (const e of [-1, 1]) {
        const cap = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.1, bevelEnabled: false }), capMat);
        cap.rotation.x = Math.PI / 2;
        cap.position.y = (e * TALL) / 2 + 0.05;
        g.add(cap);
      }
      scene.add(g);
      return g;
    });

    const plate = nameplate(s, "Kineto", "Agent 影片制作");
    scene.add(plate);
    const dab = makeDab(s, 0.52);
    scene.add(dab);

    // 触点的横向位置：第 34 拍按住往右划，第 38 拍快速划回
    const HAND: [number, number] = [-1.9, -0.55];
    const dabX = (b: number) => (b < 37 ? mix(HAND[0], 11.5, at(b, 34.1, 2.1, ease.soft)) : mix(12, -13, at(b, 37.9, 1.25, ease.soft)));
    const passed = (x: number, second: boolean) => {
      // 触点走到 x 是第几拍：两次划动都是单调的，二分即可
      let lo = second ? 37.9 : 34.1, hi = second ? 39.2 : 36.3;
      for (let k = 0; k < 18; k++) {
        const m = (lo + hi) / 2;
        if (second ? dabX(m) > x : dabX(m) < x) lo = m;
        else hi = m;
      }
      return lo;
    };
    const start = Array.from({ length: N }, (_, i) => [xOf(i) < HAND[0] ? 34.1 + (HAND[0] - xOf(i)) * 0.07 : passed(xOf(i), false), passed(xOf(i), true)]);

    return (b, out) => {
      const open = at(b, 46.3, 1.9, ease.in), tilt = track(b, [[39.6, 0], [42, 1, ease.inOut], [46.4, 1.12]]);
      faceA.u.uLife.value = 0;
      (faceA.u.uTouch.value as THREE.Vector2).set(picture[0] + ((HAND[0] + WIDE / 2) / WIDE) * picture[2], picture[1] + ((HAND[1] + TALL / 2) / TALL) * picture[3]);
      faceA.u.uReach.value = mix(-0.15, 0.3, at(b, 33, 1.4, ease.out));
      columns.forEach((g, i) => {
        const k1 = spring(b, start[i][0], 0.62, 3.1), k2 = spring(b, start[i][1], 0.75, 3.4), going = hit(b, start[i][0] + 0.15, 0.4) + hit(b, start[i][1] + 0.12, 0.4);
        const wave = b > 41 ? Math.sin((b - 41) * Math.PI - i * 0.5) * 0.11 * at(b, 41, 1.5) * (0.35 + 0.65 * hit((b - i * 0.12) % 2, 0, 0.5)) : 0;
        const c = i - (N - 1) / 2;
        g.rotation.y = THIRD * (k1 + k2) + wave + open * (Math.PI / 3 + rnd(i) * 0.5) * Math.sign(c);
        g.position.set(xOf(i) + open * Math.sign(c) * (2.2 + Math.abs(c) * 0.75), 0, going * 0.75 + open * (3 - Math.abs(c)) * 1.1);
      });

      plate.set(b, 40, 46);

      const second = b >= 37, press = second ? clamp01((b - 37.6) / 0.25) * (1 - clamp01((b - 39.2) / 0.3)) : Math.max(pressAt(b, 33), clamp01((b - 33.2) / 0.3) * (1 - clamp01((b - 36.2) / 0.3)));
      const inX = mix(4, 0, at(b, 32.1, 0.85, ease.soft)), inY = mix(-7, 0, at(b, 32.1, 0.85, ease.soft));
      dab.set(dabX(b) + (second ? 0 : inX), (second ? 1.4 + Math.sin((b - 37.9) * 2) * 0.7 : HAND[1] + inY + at(b, 34.1, 2.1, ease.soft) * 1.6), INNER + 0.12 + (1 - press) * 0.9, { press, since: b < 34.6 ? b - 33 : 9, lean: [second ? -0.3 : 0.25, 0], show: at(b, 32.1, 0.3) * (1 - at(b, 39.2, 0.4)) });

      const z = track(b, [[27, 29], [30.6, 27.4], [33.2, 21.2, ease.out], [39.4, 20.4, ease.line], [42, 21.4, ease.inOut], [46.3, 20.6, ease.line], [48, 3.2, ease.in]]);
      const beatKick = b > 40 && b < 46 ? hit((b - 40) % 2, 0, 0.3) * 0.25 : 0, flip = hit(b, 34.4, 0.8) + hit(b, 38.3, 0.8);
      cam.set([mix(0, -13.5, tilt) * (1 - open), mix(0.1, -2.6, tilt) * (1 - open), z - beatKick - flip * 0.5], [mix(0, -1.6, tilt) * (1 - open), mix(0, -0.3, tilt), 0], mix(0, 0.04, tilt) * (1 - open), 30);
      cam.place(plate, -7.9, -1.95, 18, [0, 0.16, 0]);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
