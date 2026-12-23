import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { eyeball, saccade } from "../components/eyeball";
import { flakes } from "../components/flakes";
import { word } from "../components/letters";
import { makeLids } from "../components/lids";
import { lights, paint, swatch } from "../components/paint";
import { at, B, clamp01, ease, hit, mix, spring, track } from "../theme";

// 第 144–162 拍：全家福缩进瞳孔，还是开头那只眼睛；虹膜里又过了几支影片，眼皮合上，成为落版的两色底。
// 触点从瞳孔跳出来，落在网址里，就是那个点。

const URL = "monograph.zephyrxiang.com";
/** 虹膜里最后映出的几支，由亮到暗，合眼时正好最暗 */
const LAST = [3, 1, 5, 12, 11, 14, 15] as const;
const SHUT = 149.05, NAME = 149.7, LINK = 151, DOT = 152.6;

export const close: SceneDef = {
  id: "close",
  from: B.close,
  to: B.end + 1,
  images: ["groundH", "groundN", "coverByrA", "coverByrB"],
  // 与全家福同一条时间线，瞳孔内外的画面接得上
  clips: [{ key: "vAll", from: 128, to: 149.4, start: 0, rate: 0.38 }],
  peeks: { id: "crowd", from: 144 },
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 15, key: 2.5, fill: 1.4, from: [-6, 11, 13] });
    const ball = eyeball(s, 15.2), u = ball.u;
    ball.position.z = -0.2;
    const lids = makeLids(s, { half: 19, reach: 16, red: ["#A8261A", "#DE4C34"] });
    lids.position.z = -0.35;
    scene.add(ball, lids);

    const cream = paint(s, { thin: "#F9E3D5", thick: "#FFF8F1", scale: 0.16, depth: 0.7, rough: 0.42 }), wine = paint(s, { thin: "#4A0F2A", thick: "#7A1838", scale: 0.2, depth: 0.6 });
    const name = word("Zephyr", "latin", { size: 3, depth: 0.5 }, cream, wine), han = word("作品集", "han", { size: 1.44, depth: 0.25, track: 0.16 }, cream, wine), gap = 0.72, all = name.userData.width + gap + han.userData.width;
    name.position.set(-all / 2, 1.75, 2);
    han.position.set(-all / 2 + name.userData.width + gap, 1.82, 2);
    const ink = paint(s, { thin: "#33081C", thick: "#5B1432", scale: 0.2, depth: 0.5, rough: 0.36 }), link = word(URL, "latin", { size: 1, depth: 0.12, track: 0.014 }, ink, ink), strip = swatch(s, link.userData.width + 1.5, 1.6, "#F1D6C6", "#FFF5EC");
    link.position.set(-link.userData.width / 2, -3.98, 2.16);
    strip.position.set(0, -3.7, 1.95);
    scene.add(name, han, link, strip);
    const dot = link.userData.letters[URL.indexOf(".")];
    dot.geometry.computeBoundingBox();
    const box = dot.geometry.boundingBox!, spot = new THREE.Vector3(link.position.x + dot.userData.x + (box.min.x + box.max.x) / 2, link.position.y + (box.min.y + box.max.y) / 2 + 0.05, 2.2);
    const dab = makeDab(s, 1, { thin: "#7E1236", thick: "#C62F55" }), chips = flakes(s, 120, ["#FFF3E9", "#F2644A", "#FFC27A", "#58B4DC", "#CFEBF7"], 0.16);
    scene.add(dab, chips);

    return (b, out) => {
      const back = at(b, 144, 1.5, ease.out);
      u.uDoor.value = b < 145.6 ? 1 - at(b, 145.2, 0.4) : 0;
      if (b < 145.6) u.uNext.value = s.peek("crowd", b);
      u.uPupil.value = mix(3.7, 0.224, back) - 0.07 * hit(b, 146, 0.3) - 0.05 * hit(b, 147, 0.3);

      // 合上之后偶尔掀开一道缝，看一眼网址里的点
      const peep = at(b, 156, 0.5, ease.inOut) * (1 - at(b, 157.4, 0.4, ease.inOut));
      const open = track(b, [[144, 3.2], [145.6, 1.5, ease.out], [147, 1.12], [147.35, 0.2, ease.in], [147.8, 1.08, ease.out], [148.4, 1], [SHUT, 0, ease.in]]) + 0.13 * peep + 0.02 * hit(b, 153, 0.3);
      lids.set(open, b, { tilt: 0.02 * Math.sin(b * 0.4) });
      const half = Math.min(LAST.length - 1, Math.max(0, Math.floor((b - 145.5) * 2))), gaze = saccade(b, 145.5, 0.5, 4);
      const look = peep;
      u.uGaze.value.set(mix(gaze[0], 0.0, look) * at(b, 145.5, 0.3), mix(gaze[1], -0.2, look) * at(b, 145.5, 0.3));
      ball.heat(1, 0, 0, at(b, 146, 1.6, ease.soft) * 4.6, 1 - at(b, 146.9, 0.8));
      ball.film(LAST[half], at(b, 145.5 + half / 2, 0.3, ease.out) * 1.5, at(b, 145.4, 0.3) * (1 - at(b, 149.4, 0.2)), LAST[Math.max(0, half - 1)]);

      // 片名与网址
      [...name.userData.letters, ...han.userData.letters].forEach((l, i) => {
        const on = NAME + i * 0.085, k = spring(b, on, 0.85, 4.4);
        l.position.set(l.userData.x, mix(7, 0, k), mix(9, 0, k) + 0.12 * hit(b, 156 + i * 0.05, 0.3));
        l.rotation.set(mix(1.2, 0, k), 0, (1 - k) * (rnd(i, 5) - 0.5));
        l.visible = b > on;
      });
      strip.grow(at(b, LINK, 0.8, ease.soft));
      link.userData.letters.forEach((l, i) => {
        const on = LINK + 0.25 + i * 0.028, k = spring(b, on, 1, 5);
        l.position.set(l.userData.x, mix(1, 0, k), mix(3, 0, k));
        l.visible = b > on && l !== dot;
      });

      // 触点：从合上的眼缝里弹出来，落成网址里的点
      const go = clamp01((b - 151.35) / (DOT - 151.35)), pop = at(b, 151.1, 0.3), land = pressAt(b, DOT), sit = b > DOT ? 1 : 0;
      dab.set(mix(0, spot.x, ease.soft(go)), mix(-0.1, spot.y, go) + Math.sin(go * Math.PI) * 2.6, mix(1.9, spot.z, go) + Math.sin(go * Math.PI) * 3.4, { press: land, since: b - DOT, size: mix(0.75, 0.24, ease.soft(go)) * (1 + 0.16 * sit * (hit(b, 154, 0.3) + hit(b, 156.2, 0.3) + hit(b, 158, 0.3))), show: pop });

      chips.at(b, (i, t, o) => {
        const n = i % 2, v = t - (n ? DOT : 146);
        if (v < 0 || v > 1.7) return false;
        const a = rnd(i, 7) * Math.PI * 2, sp = (n ? 1.6 : 4) + (n ? 3 : 7) * rnd(i, 8), q = (1 - Math.exp(-v * 1.8)) / 1.8;
        o.position.set((n ? spot.x : 0) + Math.cos(a) * sp * q * 1.4, (n ? spot.y : 0) + Math.sin(a) * sp * q - v * v * 1.1, (n ? 2.4 : 0.6) + 5 * rnd(i, 9) * q);
        o.rotation.set(v * 5, v * 5 * rnd(i, 10), a);
        o.scale.multiplyScalar((1 - v / 1.8) * (n ? 0.6 : 1));
        return true;
      });

      const zed = track(b, [[144, 2.2], [145.7, 17.4, ease.out], [147.2, 19], [SHUT + 0.4, 20.6, ease.inOut], [B.end, 19.7, ease.line]]), roll = track(b, [[144, -0.32], [145.7, 0, ease.out]]);
      cam.set([0.35 * Math.sin((b - 149) * 0.35) * at(b, 149, 3), 0.18 * Math.sin((b - 149) * 0.27) * at(b, 149, 3), zed + 0.35 * hit(b, SHUT, 0.3)], [0, 0, 0], roll, 30);
      key.position.set(-6 + 3 * Math.sin((b - 149) * 0.22), 11, 13);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
