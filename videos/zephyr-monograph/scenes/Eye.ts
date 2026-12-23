import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { eyeball, saccade } from "../components/eyeball";
import { flakes } from "../components/flakes";
import { makeLids } from "../components/lids";
import { lights } from "../components/paint";
import { at, B, clamp01, ease, hit, mix, spring, track } from "../theme";

// 第 0–16 拍：朱红与水蓝两片眼皮合着，睁开是一只冰蓝的眼。瞳孔跳出来成了触点，落一下，冰变熔岩；
// 随后每半拍虹膜里映出一支影片，正好十六支；触点落回瞳孔，镜头钻进去，里面是天马的天空。

/** 触点每次落在虹膜上的位置（以虹膜半径计），落下即换一次冰与熔 */
const TAPS = [[7, 0.1, -0.42], [8, -0.5, 0.1], [10, 0.52, 0.18], [12, -0.3, -0.5], [14, 0.4, -0.36]] as const;

export const eye: SceneDef = {
  id: "eye",
  from: B.eye,
  to: B.title,
  images: ["groundH", "groundN", "coverByrA", "coverByrB"],
  clips: [{ key: "vAll", from: 7.9, to: 16, start: 0.4, rate: 0.9 }],
  peeks: { id: "title", from: 14.6 },
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 17, key: 2.5, fill: 1.4, from: [-6, 11, 13] });
    const ball = eyeball(s, 15.2);
    ball.position.z = -0.2;
    scene.add(ball);
    const u = ball.u, R = ball.iris;
    const lids = makeLids(s, { half: 19, reach: 16 });
    scene.add(lids);
    const dab = makeDab(s, 1, { thin: "#2A0616", thick: "#5E1132" });
    scene.add(dab);
    const chips = flakes(s, 220, ["#CFEBF7", "#8CC9E4", "#FFFFFF", "#F2644A", "#FF9A5C"], 0.15);
    scene.add(chips);

    return (b, out) => {
      const door = at(b, 15.02, 1.02, ease.in);
      if (b > 14.6) u.uNext.value = s.peek("title", b);
      // 眼皮：先颤一下，漏一道缝，第 5 拍节奏进来时全睁
      const twitch = 0.045 * hit(b, 1, 0.3) + 0.06 * hit(b, 2, 0.35);
      const open = track(b, [[2.6, 0], [3.4, 0.16, ease.out], [4.45, 0.13], [5.02, 1.12, ease.inOut], [5.8, 1], [6.2, 1.04], [7.6, 1.3], [12, 1.34], [15.1, 1.5], [15.9, 2.6, ease.in]]) + twitch - 0.22 * hit(b, 5.5, 0.08);
      lids.set(open, b, { tilt: 0.035 * Math.sin(b * 0.4) });
      lids.position.z = -0.35;

      // 眼珠：每拍扫一下；触点落处发生冷热交换
      const half = Math.min(15, Math.floor((b - 8) * 2)), gaze = saccade(b, 8, 0.5), calm = 1 - at(b, 14.9, 0.5, ease.inOut), glance = 0.16 * (at(b, 5.5, 0.14) - at(b, 6.05, 0.14));
      u.uGaze.value.set((gaze[0] + glance) * calm, gaze[1] * calm);
      const past = TAPS.filter(([t]) => t <= b), last = past[past.length - 1];
      if (last) ball.heat((past.length - 1) % 2, last[1], last[2], at(b, last[0], 1.7, ease.soft) * 4.6, 1 - at(b, last[0] + 0.9, 0.8));
      else ball.heat(0, 0, 0, -1, 0);
      if (half >= 0) ball.film(half, at(b, 8 + half / 2, 0.3, ease.out) * 1.5, clamp01((b - 8) / 0.2) * (1 - at(b, 15.75, 0.25)));
      else ball.film(0, 0, 0);

      // 瞳孔：见光一缩；跳走后收拢成一点；最后张开成门
      const leave = at(b, 6, 0.3, ease.out), home = at(b, 14.62, 0.42, ease.in);
      u.uPupil.value = b < 6 ? 0.224 + 0.12 * (1 - at(b, 4.6, 0.7)) - 0.09 * at(b, 5.05, 0.25) * (1 - at(b, 5.7, 0.3, ease.in)) : Math.max(0.012, mix(0.224, 0.03, leave) + home * 0.2 + door * 3.4);
      u.uDoor.value = b > 15.02 ? 1 : 0;

      // 触点：从瞳孔里跳出来，逐处落下，最后回到瞳孔
      const stops = [[6, 0, 0], ...TAPS, [15, 0, 0]] as const;
      let x = 0, y = 0, z = 0.1, press = 0, since = 9;
      for (let i = 0; i < stops.length - 1; i++) {
        const [t0, x0, y0] = stops[i], [t1, x1, y1] = stops[i + 1];
        if (b < t0) break;
        const t = clamp01((b - t0) / (t1 - t0)), e = ease.soft(clamp01((t - 0.12) / 0.8));
        x = mix(x0, x1, e) * R;
        y = mix(y0, y1, e) * R;
        z = 0.1 + Math.sin(Math.PI * clamp01(t)) ** 0.8 * (i === 0 ? 4.4 : 2.6);
        press = Math.max(pressAt(b, t1), i > 0 ? pressAt(b, t0) : 0);
        since = i > 0 ? b - t0 : 9;
      }
      const size = 0.224 * R * (b < 6 ? 0 : 1) * mix(0.96, 0.62, at(b, 6.3, 0.7)) * (1 + 0.45 * home) * (1 + 0.25 * Math.sin(Math.min(1, spring(b, 6, 1.4, 4)) * Math.PI));
      dab.set(x, y, z, { press, since, size, show: 1 - at(b, 15, 0.08), lean: [0.35 * Math.sin(b * 1.3), -0.2] });

      // 冰屑与火星：每次落下溅起一把
      chips.at(b, (i, t, o) => {
        const c = Math.floor(i / 44), tap = TAPS[c], v = t - tap[0];
        if (v < 0 || v > 1.6) return false;
        const a = rnd(i, 6) * Math.PI * 2, sp = 2.4 + 5.2 * rnd(i, 7);
        o.position.set(tap[1] * R + Math.cos(a) * sp * v, tap[2] * R + Math.sin(a) * sp * v - v * v * 1.6, 0.2 + (4.5 + 5 * rnd(i, 8)) * v - 3.4 * v * v);
        o.rotation.set(t * 5 + i, t * 4, i);
        o.scale.multiplyScalar(1 - v / 1.7);
        return true;
      });

      const zed = track(b, [[0, 23.5], [2.6, 21.2, ease.line], [4.4, 20.4], [5.4, 22.4, ease.inOut], [8, 19.2], [15, 16.6, ease.line], [16, 2.2, ease.in]]), bump = hit(b, 5.02, 0.4) * 0.5 + TAPS.reduce((m, [t]) => m + hit(b, t, 0.2) * 0.22, 0);
      const roll = track(b, [[0, -0.045], [5, 0], [15, 0.03], [16, 0.32, ease.in]]);
      cam.set([track(b, [[0, 1.6], [5, 0.2], [10, -0.7], [15, 0]]), track(b, [[0, 0.7], [5, 0], [11, 0.5], [15, 0]]), zed + bump], [0, 0, 0], roll, 30);
      key.position.set(-6 + 2.5 * Math.sin(b * 0.35), 11, 13);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
