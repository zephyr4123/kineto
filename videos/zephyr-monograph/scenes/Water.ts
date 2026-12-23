import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { cutout, panel } from "../components/cards";
import { pass, target, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { nameplate } from "../components/letters";
import { ground, lights, paint } from "../components/paint";
import { at, B, C, clamp01, ease, H, hits, KICKS, mix, spring, track, W } from "../theme";

// 第 80–96 拍：水面。上半朱红，下半水蓝；指尖一点，倒影变成另一样东西。
// 四组对照片上面是原片、水里是复刻，画面整个翻过来，水里的那一半成了正的。

const PAIRS = [["vZjcA", "vZjcB"], ["vZhandiA", "vZhandiB"], ["vDyzA", "vDyzB"], ["vByrA", "vByrB"]] as const;
const RISE = [84.4, 85.4, 86.4, 87.4], PX = [6.2, 13.6, 21, 28.4], FW = 6.7, FH = (FW * 9) / 16;
const TOUCH = { x: -3.3, b: 82, again: 83.5 };
const FOV = 30;

export const water: SceneDef = {
  id: "water",
  from: B.water,
  to: B.site,
  images: ["groundH", "groundN", "cutBoy", "cutFlowers"],
  clips: PAIRS.flatMap((p, i) => p.map((key) => ({ key, from: RISE[i] - 0.4, to: 96, start: 0.2 }))),
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(FOV), raw = target(4);
    const { key } = lights(scene, { span: 16, key: 2.3, fill: 1.6, from: [-7, 9, 14] });
    const wall = ground(s, { width: 130, scale: 0.042 });
    wall.mesh.position.z = -3.5;
    scene.add(wall.mesh);

    // 岸：一笔厚颜料
    const bankShape = new THREE.Shape([[-60, 0], [-60, 0.5], [-20, 0.42], [-6, 0.36], [-1.4, 0.3], [0.8, 0.5], [3, 0.58], [9, 0.5], [20, 0.62], [44, 0.5], [80, 0.6], [80, 0]].map(([x, y]) => new THREE.Vector2(x, y))), rock = paint(s, { thin: "#8E1F1C", thick: "#D8452F", scale: 0.13, depth: 1 });
    const bank = new THREE.Mesh(new THREE.ExtrudeGeometry(bankShape, { depth: 1.6, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 }), rock);
    bank.receiveShadow = true;
    const thread = new THREE.Mesh(new THREE.PlaneGeometry(130, 0.07), new THREE.MeshBasicMaterial({ color: C.cream }));
    thread.position.z = 0.1;
    scene.add(thread);
    const bh = 5.05, bw = (bh * 1903) / 655, boy = cutout(s, s.tex("cutBoy"), bh, { sway: 0.004 }), echo = cutout(s, s.tex("cutBoy"), bh, { sway: 0.004 });
    const fh = 4.9, flowers = cutout(s, s.tex("cutFlowers"), fh, { sway: 0.012 }), bloom = cutout(s, s.tex("cutFlowers"), fh, { sway: 0.012 });
    const shore = new THREE.Group(), under = new THREE.Group();
    boy.position.set(-0.163 * bw + bw / 2, bh / 2 + 0.02, 0.5);
    bank.position.set(1.4, 0, -1.3);
    bloom.position.set(4.6, fh / 2 - 0.45, 0.52);
    shore.add(boy, bloom, bank);
    echo.position.set(-0.163 * bw + bw / 2, -bh / 2 - 0.02, 0.5);
    echo.scale.y = -1;
    flowers.position.set(1.4, -fh / 2 + 0.45, 0.52);
    flowers.rotation.z = Math.PI;
    under.add(echo, flowers);
    scene.add(shore, under);

    const pairs = PAIRS.map(([a, b], i) => {
      const up = panel(s, s.clip(a).texture, FW, FH, { rag: 0.06, lit: 0.28 }), down = panel(s, s.clip(b).texture, FW, FH, { rag: 0.06, lit: 0.28 });
      up.position.set(PX[i], 0, 0.3);
      down.position.set(PX[i], 0, 0.3);
      down.rotation.z = Math.PI;
      scene.add(up, down);
      return { up, down };
    });
    const plate = nameplate(s, "Vidoc", "Agent 视频精读", { size: 3.2, note: 1.02 });
    const front = new THREE.Scene();
    const lamp = lights(front, { span: 12, key: 2.3, fill: 1.6 }).key;
    front.add(plate);
    const dab = makeDab(s, 0.36);
    scene.add(dab);

    // 水面：只搅动作为倒影的那一半；翻转之后换另一半
    const post = pass(
      `uniform sampler2D t, uH; uniform vec2 uC, uHalf; uniform float uRoll, uT, uWa, uWb, uCalm; uniform vec3 uRip[5]; uniform vec3 uTint;
       void main(){
         vec2 q = (v - .5) * 2. * uHalf; float cs = cos(uRoll), sn = sin(uRoll); vec2 p = uC + vec2(q.x * cs - q.y * sn, q.x * sn + q.y * cs);
         float below = step(p.y, 0.), w = mix(uWb, uWa, below), d = abs(p.y);
         vec2 g = vec2(0.);
         for (int i = 0; i < 5; i++) { vec3 r = uRip[i]; if (r.z > .001) { vec2 e = (p - vec2(r.x, 0.)) * vec2(1., 2.5); float l = length(e), x = l - r.y; float f = sin(x * 5.2) * exp(-x * x * .32) * r.z; g += (e / max(l, .2)) * f; } }
         float n = texture2D(uH, vec2(p.x * .022 + uT * .004, d * .19 - uT * .02)).r - .5, n2 = texture2D(uH, vec2(p.x * .05 - uT * .006, d * .46 + uT * .03)).r - .5;
         float depth = smoothstep(0., .5, d);
         vec2 off = (vec2(n * .42 + n2 * .16, n2 * .1) * (.35 + d * .09) * uCalm + g * vec2(.3, .2)) * w * depth;
         vec2 o = vec2(off.x * cs + off.y * sn, -off.x * sn + off.y * cs) / (2. * uHalf);
         vec3 c = texture2D(t, v + o).rgb;
         float glint = smoothstep(.16, .5, n + n2 * .6 + (g.x + g.y) * .8) * w * depth;
         c = mix(c, c * uTint, .5 * w * depth * uCalm); c += vec3(1., .9, .82) * glint * .16;
         gl_FragColor = vec4(c, 1.); }`,
      { t: { value: null }, uH: { value: s.tex("groundH") }, uC: { value: new THREE.Vector2() }, uHalf: { value: new THREE.Vector2() }, uRoll: { value: 0 }, uT: { value: 0 }, uWa: { value: 1 }, uWb: { value: 0 }, uCalm: { value: 1 }, uRip: { value: Array.from({ length: 5 }, () => new THREE.Vector3()) }, uTint: { value: new THREE.Color("#8FCBE6") } },
    );

    return (b, out) => {
      const roll = Math.PI * at(b, 88.4, 2.6, ease.inOut), kick = hits(b, KICKS, 0.3), sink = at(b, 93.4, 1.5, ease.in);
      const cut = wall.u.uCut.value as THREE.Vector4[];
      cut[0].set(-Math.PI / 2, 0, 1, 0.16);
      wall.shift.set(0.5 + b * 0.003, 0.5);

      const turned = Math.max(0.001, (b - TOUCH.b) * 10), mask = b > TOUCH.b ? 1 : 0;
      shore.position.set(TOUCH.x + at(b, 80, 5, ease.line) * -0.5, mix(7, 0, at(b, 79.9, 1.5, ease.out)), 0);
      under.position.set(shore.position.x, -shore.position.y, 0);
      echo.u.uMask.value.set(TOUCH.x, 0, turned, mask ? -1 : 0);
      flowers.u.uMask.value.set(TOUCH.x, 0, turned, 1);
      flowers.visible = b > TOUCH.b;
      // 第二下：岸上的人也化成水仙
      const above = Math.max(0.001, (b - TOUCH.again) * 15);
      boy.u.uMask.value.set(TOUCH.x, 0, above, b > TOUCH.again ? -1 : 0);
      bloom.u.uMask.value.set(TOUCH.x, 0, above, 1);
      bloom.visible = b > TOUCH.again;
      // 影子不受遮罩管，化开的一刻换过来
      echo.castShadow = b < TOUCH.b + 0.35;
      flowers.castShadow = !echo.castShadow;
      boy.castShadow = b < TOUCH.again + 0.3;
      bloom.castShadow = !boy.castShadow;
      bloom.u.uWave.value = b * 1.8 + 1;
      flowers.u.uWave.value = b * 1.8;

      pairs.forEach(({ up, down }, i) => {
        const k = spring(b, RISE[i], 0.62, 2.9), y = mix(-FH / 2 - 0.2, FH / 2 + 0.42, k) - sink * (FH + 0.9), sway = Math.sin(b * 1.2 + i) * 0.02;
        up.visible = down.visible = b > RISE[i] && sink < 1;
        up.position.y = y;
        down.position.y = -y;
        up.rotation.set(0, sway * 3, sway);
        down.rotation.set(0, sway * 3, Math.PI + sway);
        // 从水面里长出来：没出水的部分不画
        for (const [m, sign] of [[up, 1], [down, -1]] as const) {
          m.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, sign, 0), 0)];
          m.material.clipShadows = true;
        }
      });

      const x = track(b, [[80, -0.5], [83, -0.6], [84.2, 0.6, ease.in], [88.2, 24.2, ease.line], [91, 21.5, ease.inOut], [93.4, 10.5, ease.line], [95.6, 8, ease.out]]);
      const z = track(b, [[80, 20.2], [82, 19.2], [84.5, 18.6], [88, 18], [90, 23, ease.inOut], [91.4, 18.4, ease.inOut], [93.6, 18], [95.9, 13.5, ease.soft]]) - kick * 0.2;
      cam.set([x, 0, z], [x, 0, 0], roll, FOV);
      key.position.set(x - 7 * Math.cos(roll), 9 * Math.cos(roll), 14);
      key.target.position.set(x, 0, 0);
      lamp.position.copy(key.position);
      lamp.target.position.copy(key.target.position);

      // 触点：点在指尖处的水面；最后独自浮在水线上
      const press = Math.max(pressAt(b, TOUCH.b), pressAt(b, TOUCH.again)), last = b > 93;
      const dx = last ? x : TOUCH.x + 0.05, dy = last ? Math.sin(b * 2) * 0.06 : mix(9, 0.12, at(b, 80.8, 1.2, ease.in));
      dab.set(dx, dy, 1, { press: last ? pressAt(b, 95.67) : press, since: last ? 9 : b > TOUCH.again ? b - TOUCH.again : b - TOUCH.b, size: last ? 1.3 : 1, show: last ? at(b, 93.9, 0.8) : at(b, 80.8, 0.2) * (1 - at(b, 84, 0.6)) });

      plate.set(b, 89.9, 93.8);
      cam.place(plate, -7.6, -1.55, 17, [0, 0.1, 0]);

      const half = Math.tan((FOV * Math.PI) / 360) * z, rip = post.u.uRip.value as THREE.Vector3[];
      const drops = [{ x: TOUCH.x, b: TOUCH.b, a: 1.5 }, { x: TOUCH.x, b: TOUCH.again, a: 1.3 }, ...RISE.map((r, i) => ({ x: PX[i], b: r, a: 0.8 })), { x, b: 94.5, a: 0.55 }, { x, b: 95.67, a: 1.6 }].filter((d) => b > d.b && b < d.b + 5).slice(-5);
      rip.forEach((r, i) => (drops[i] ? r.set(drops[i].x, (b - drops[i].b) * 5.5, drops[i].a * Math.exp(-(b - drops[i].b) * 0.75)) : r.set(0, 0, 0)));
      s.r.localClippingEnabled = true;
      s.r.setRenderTarget(raw);
      s.r.render(scene, cam.c);
      const u = post.u, turnedOver = at(b, 88.9, 1.6, ease.soft);
      u.t.value = raw.texture;
      (u.uC.value as THREE.Vector2).set(x, 0);
      (u.uHalf.value as THREE.Vector2).set((half * W) / H, half);
      u.uRoll.value = roll;
      u.uT.value = b;
      u.uWa.value = 1 - turnedOver;
      u.uWb.value = turnedOver;
      u.uCalm.value = clamp01(0.75 + kick * 0.3);
      post.run(s.r, out);
      if (plate.visible) s.overlay(out, front, cam.c);
    };
  },
};
