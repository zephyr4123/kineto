import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { rnd, type SceneDef } from "../components/core";
import { makeButterfly, pressAt, route, WINGS } from "../components/butterfly";
import { eyeball } from "../components/eyeball";
import { flakes } from "../components/flakes";
import { FRAME, makeLids, seam } from "../components/lids";
import { lights } from "../components/paint";
import { at, B, clamp01, ease, hit, hits, mix, spring, track } from "../theme";

// 第 0–16 拍：朱红与水蓝两片眼皮合着，一只蝴蝶停在缝上，翅膀一扇，缝上走一道水波。它一起飞，眼睛就睁开，目光跟着它走。
// 它在眼前每扇一下，冰变熔岩、熔岩变冰；每半拍虹膜里映出一支影片，正好十六支。最后它飞进瞳孔深处，镜头跟进去，里面是天马的天空。

/** 蝴蝶每次扇翅时在虹膜前的位置（以虹膜半径计），冰与熔从那里交换。它始终飞在眼前，不碰到眼睛 */
const TAPS = [[7, 0.1, -0.42], [8, -0.5, 0.1], [10, 0.52, 0.18], [12, -0.3, -0.5], [14, 0.4, -0.36]] as const;

export const eye: SceneDef = {
  id: "eye",
  from: B.eye,
  to: B.title,
  images: ["groundH", "groundN", "coverByrA", "coverByrB", ...WINGS],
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
    const fly = makeButterfly(s, 1.5), path = route([
      [0, 0, seam(0, 0) - 0.1, 1.75, 2.72],
      [4, 5.6, 3.1, 3.2],
      [5.4, -1.6, 2.9, 3.4],
      ...TAPS.map(([t, x, y]) => [t, x * R, y * R, 2.3] as const),
      [15.2, 0, 0, 0.7, 0],
    ]);
    scene.add(fly);
    const chips = flakes(s, 220, ["#CFEBF7", "#8CC9E4", "#FFFFFF", "#F2644A", "#FF9A5C"], 0.15);
    scene.add(chips);

    return (b, out) => {
      const door = at(b, 15.02, 1.02, ease.in);
      if (b > 14.6) u.uNext.value = s.peek("title", b);
      // 眼皮：蝴蝶扇两下，缝上走两道水波；它起飞时漏出一线风景，第 5 拍节奏进来时全睁；睁开后停在画里的睫毛以内
      const open = track(b, [[2.6, 0], [3.4, 0.16, ease.out], [4.45, 0.13], [5.02, 1, ease.inOut], [15.1, 1], [15.9, 2.6, ease.in]]);
      lids.set(open, b, { ...FRAME, tilt: 0.035 * Math.sin(b * 0.4), waves: [[0, 1, 0.55], [0, 2, 0.75]] });
      lids.position.z = -0.35;

      // 目光慢半步跟着蝴蝶；它扇翅的地方冷热交换
      const half = Math.min(15, Math.floor((b - 8) * 2)), seen = path(b - 0.12), calm = at(b, 4.9, 0.5) * (1 - at(b, 14.7, 0.5, ease.inOut));
      u.uGaze.value.set((seen[0] / R) * 0.2 * calm, (seen[1] / R) * 0.15 * calm);
      const past = TAPS.filter(([t]) => t <= b), last = past[past.length - 1];
      if (last) ball.heat((past.length - 1) % 2, last[1], last[2], at(b, last[0], 1.7, ease.soft) * 4.6, 1 - at(b, last[0] + 0.9, 0.8));
      else ball.heat(0, 0, 0, -1, 0);
      if (half >= 0) ball.film(half, at(b, 8 + half / 2, 0.3, ease.out) * 1.5, clamp01((b - 8) / 0.2) * (1 - at(b, 15.75, 0.25)));
      else ball.film(0, 0, 0);

      // 瞳孔：眼睛全睁后才长出来，缝里只见风景；影片亮起时收小，每次扇翅跟着一缩；最后张开成门
      const home = at(b, 14.5, 0.55, ease.inOut);
      u.uPupil.value = Math.max(0.012, mix(0.224, 0.07, at(b, 6.8, 0.9, ease.inOut)) * spring(b, 5, 1.1, 5) + 0.03 * hits(b, TAPS.map(([t]) => t), 0.25) + home * 0.2 + door * 3.4);
      u.uDoor.value = b > 15.02 ? 1 : 0;

      // 蝴蝶：停在缝上扇两下，起飞，在眼前一路飞过，末了越飞越远，没入瞳孔
      const deep = at(b, 14.3, 1.05, ease.in);
      fly.fly(b, path, { press: Math.max(...[1, 2, ...TAPS.map(([t]) => t)].map((t) => pressAt(b, t))), size: mix(1, 0.08, deep), show: 1 - at(b, 15.25, 0.12), turn: 0.24 });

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
