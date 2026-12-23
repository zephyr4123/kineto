import * as THREE from "three";
import { address } from "../components/address";
import { art, type Pane } from "../components/art";
import { makeCamera } from "../components/camera";
import { rnd, type Asset, type SceneDef, type Stage } from "../components/core";
import { makeButterfly, pressAt, route, WINGS } from "../components/butterfly";
import { eyeball } from "../components/eyeball";
import { flakes } from "../components/flakes";
import { word } from "../components/letters";
import { FRAME, makeLids } from "../components/lids";
import { lights, paint } from "../components/paint";
import { type Art, CUTS } from "../data/art";
import { at, B, ease, hit, mix, spring, track } from "../theme";

// 第 144–162 拍：全家福缩进瞳孔，眼皮合成两色底，蝴蝶抹出网址、按下「打开网站」；眼皮再次睁开，里面就是网站本身：
// 首页往下滚，点开一支影片。镜头退出来，那块屏原来是画里的笔记本，画里的手又举起一部手机。蝴蝶落回按钮上，网站回到首页。

/** 虹膜里最后映出的几支 */
const LAST = [6, 0, 14] as const;
const SHUT = 147, BAR = 147.1, KEY = 148.05, OPEN = 149.5, TAP = 152.25, BACK = 153.45, HAND = 154.35, NAME = 154.95, SWIPE = 155.6, HOME = 157.5, AGAIN = 160.25;
/** 网站已经盖满画面，眼皮在它背后换成落版的样子 */
const HIDE = BACK - 0.6;
/** 网站录像从第几拍录起；录像里的滚动、点开与关闭按上面这些拍排好 */
const DESK = 149.4, PHONE = 153.9;

/** 画里的一件设备：组的原点挪到屏幕中心。height 是抠图的高 */
const device = (s: Stage, key: Asset, meta: Art, height: number, map: THREE.Texture) => {
  const [x0, y0, x1, y1] = meta.box ?? [0, 0, 1, 1], full = height / (y1 - y0), wide = (full * meta.size[0]) / meta.size[1], quad = (meta.panes as readonly Pane["quad"][])[0];
  const m = art(s, s.tex(key), height, { meta, panes: [{ quad, map }], lit: 0.5, relief: 1.2 }), g = new THREE.Group(), mid = (i: 0 | 1) => (quad[0][i] + quad[2][i]) / 2;
  m.position.set(((x0 + x1) / 2 - mid(0)) * wide, (mid(1) - (y0 + y1) / 2) * full, 0);
  g.add(m);
  return Object.assign(g, { w: (quad[1][0] - quad[0][0]) * wide, h: (quad[3][1] - quad[0][1]) * full });
};

export const close: SceneDef = {
  id: "close",
  from: B.close,
  to: B.end + 1,
  images: ["groundH", "groundN", "coverByrA", "coverByrB", "cutLap", "cutHandPhone", ...WINGS],
  // 第一支与全家福同一条时间线，瞳孔内外的画面接得上
  clips: [
    { key: "vAll", from: 128, to: 147.4, start: 0, rate: 0.38 },
    { key: "vVisit", from: DESK, to: B.end + 0.2, hold: 1.4 },
    { key: "vVisitTall", from: PHONE, to: B.end + 0.2, hold: 1 },
  ],
  peeks: { id: "crowd", from: 144 },
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 15, key: 2.5, fill: 1.4, from: [-6, 11, 13] });
    const ball = eyeball(s, 15.2), u = ball.u;
    ball.position.z = -0.2;
    const lids = makeLids(s, { half: 19, reach: 16, red: ["#A8261A", "#DE4C34"] });
    lids.position.z = -0.35;
    const lap = device(s, "cutLap", CUTS.cutLap, 5.4, s.clip("vVisit").texture), hand = device(s, "cutHandPhone", CUTS.cutHandPhone, 9.4, s.clip("vVisitTall").texture);
    scene.add(ball, lids, lap, hand);

    const cream = paint(s, { thin: "#F9E3D5", thick: "#FFF8F1", scale: 0.16, depth: 0.7, rough: 0.42 }), wine = paint(s, { thin: "#4A0F2A", thick: "#7A1838", scale: 0.2, depth: 0.6 });
    const name = word("Zephyr", "latin", { size: 2.2, depth: 0.42 }, cream, wine), han = word("作品集", "han", { size: 1.42, depth: 0.24, track: 0.16 }, cream, wine), bar = address(s);
    name.position.set(-8.75, 1.95, 0);
    han.position.set(-8.55, -0.35, 0);
    scene.add(name, han, bar);
    /** 蝴蝶停在按钮上沿，不挡字；颜色从那里漫开 */
    const perch = [1.1, 0.6] as const, foot = -3.72;
    const first = [bar.key[0] + perch[0], perch[1] + 0.95] as const, rest = [bar.key[0] + perch[0], foot + perch[1] + 0.95] as const, half = bar.width / 2;
    const chips = flakes(s, 150, ["#FFF3E9", "#F2644A", "#FFC27A", "#58B4DC", "#CFEBF7"], 0.16), fly = makeButterfly(s, 1.15);
    const path = route([
      [145, 0, 0, 0.5],
      [145.75, 3.4, 1.7, 2.6],
      [146.45, -2.6, 2.2, 3.4],
      [BAR, -half - 0.6, 0.5, 3.4],
      [BAR + 0.8, half - 0.4, 0.6, 3.4],
      [148.6, 5, 3.3, 4],
      [OPEN, first[0], first[1], 3, 0.12],
      [150.25, 6.4, 2.9, 4.4],
      [150.85, 4.8, -1.7, 4.6],
      [151.5, -4.4, -2.1, 4.4],
      [TAP, 2.6, 0.5, 3.6, 0.16],
      [153.2, 7.2, 3.3, 4.8],
      [154.2, -2, 4.9, 5],
      [155, 3.6, -1.6, 4.6],
      [SWIPE, 6.7, 0.1, 3.4, 0.05],
      [SWIPE + 0.45, 7, 2.9, 3.6],
      [156.7, 3.4, 2.4, 4.4],
      [HOME, rest[0], rest[1], 3.4, 20],
    ]);
    /** 按下时往按钮上沉一点 */
    const flight = (t: number) => {
      const [x, y, z] = path(t);
      return [x, y - 0.24 * Math.max(pressAt(t, OPEN), pressAt(t, HOME), pressAt(t, AGAIN)), z] as const;
    };
    scene.add(chips, fly);

    return (b, out) => {
      const back = at(b, 144, 1.4, ease.out), zed = track(b, [[144, 2.2], [145.6, 17.4, ease.out], [SHUT + 0.3, 20.6, ease.inOut], [BACK, 20.6], [BACK + 1.6, 22, ease.even], [B.end, 21.2, ease.line]]);
      ball.visible = b < SHUT + 0.3;
      if (ball.visible) {
        u.uDoor.value = b < 145.6 ? 1 - at(b, 145.2, 0.4) : 0;
        if (b < 145.6) u.uNext.value = s.peek("crowd", b);
        u.uPupil.value = mix(3.7, 0.224, back) - 0.05 * hit(b, 146, 0.3);
        const n = Math.min(LAST.length - 1, Math.max(0, Math.floor((b - 145.4) * 2))), seen = path(b - 0.12), calm = at(b, 145.4, 0.4);
        u.uGaze.value.set(Math.max(-0.2, Math.min(0.2, (seen[0] / ball.iris) * 0.2)) * calm, Math.max(-0.12, Math.min(0.12, (seen[1] / ball.iris) * 0.15)) * calm);
        ball.heat(1, 0, 0, at(b, 145.7, 1.4, ease.soft) * 4.6, 1 - at(b, 146.4, 0.7));
        ball.film(LAST[n], at(b, 145.4 + n / 2, 0.3, ease.out) * 1.5, at(b, 145.3, 0.3), LAST[Math.max(0, n - 1)]);
      }

      // 眼皮：合成底，按下按钮就睁开露出网站；等屏幕盖满画面，再在它背后合上，退出来时已是落版的底，缝往下挪给片名让地方
      const open = b < HIDE ? track(b, [[144, 3.2], [145.4, 1.04, ease.out], [146.35, 1], [SHUT, 0, ease.in], [OPEN + 0.04, 0], [OPEN + 1, 3.4, ease.even]]) : 0;
      lids.position.z = b < HIDE ? -0.35 : -2.6;
      lids.visible = open < 3.3;
      lids.set(open, b, { ...FRAME, y: b < HIDE ? 0 : -1.35, tilt: 0.02 * Math.sin(b * 0.4), waves: [[0, SHUT, 0.6], [first[0], OPEN - 0.1, 0.5], [2, BACK + 1.15, 0.6], [rest[0], HOME, 0.6], [rest[0], AGAIN, 0.4]] });

      // 笔记本：先铺满画面当作网站本身，录像比画面高一点，首页看中间偏下、影片看中间偏上；再退成画里的一件东西
      lap.visible = b > OPEN - 0.05;
      const near = mix(-1, 1.7, at(b, 151, 1.6, ease.soft)), dist = zed - near, view = 2 * dist * Math.tan(Math.PI / 12), fill = ((view * 16) / 9 / lap.w) * mix(1.015, 1.05, at(b, OPEN, 4, ease.line)), away = at(b, BACK, 1.6, ease.even);
      const size = Math.exp(mix(Math.log(fill), 0, away)), lift = mix(0.034, -0.042, at(b, 150.5, 1.6, ease.soft)) * lap.h * fill;
      lap.scale.setScalar(size);
      lap.position.set(mix(0, 2.28, away), mix(lift, 1.42, away) + 0.05 * Math.sin(b * 0.9) * away, near);
      lap.rotation.set(0, mix(0, 0.13 + 0.03 * Math.sin(b * 0.5), away) + 0.22 * Math.sin(Math.PI * away), -0.05 * Math.sin(Math.PI * away) - 0.012 * away);

      const up = spring(b, HAND, 0.62, 3.6), nudge = hit(b, SWIPE, 0.3);
      hand.visible = b > HAND;
      hand.position.set(6.72, mix(-9.5, 1.12, up) - 0.12 * nudge + 0.05 * Math.sin(b * 1.1 + 1), 2.45);
      hand.rotation.set(0.1 * nudge, -0.1 + 0.03 * Math.sin(b * 0.6), mix(-0.5, -0.03, up) + 0.012 * Math.sin(b * 0.8));

      // 地址条：头一次压在缝上，随下眼皮一起落下去；末了从画面下方回来
      const later = b > BACK, sink = open < 1 ? open * FRAME.h : FRAME.h * (1 + (open - 1) * 1.9), press = Math.max(pressAt(b, OPEN), pressAt(b, HOME), 0.7 * pressAt(b, AGAIN));
      if (later) {
        bar.position.set(0, mix(-8, foot, spring(b, NAME, 0.7, 4)), 2.9);
        bar.set(b, NAME - 9, NAME - 9, { press, taps: [HOME, AGAIN], from: perch });
        bar.visible = b > NAME;
      } else {
        bar.position.set(0, -sink, 2.2);
        bar.set(b, BAR, KEY, { press, taps: [OPEN], from: perch });
        bar.visible = b > BAR && sink < 9 && b < HIDE;
      }

      [...name.userData.letters, ...han.userData.letters].forEach((l, i) => {
        const on = NAME + i * 0.08, k = spring(b, on, 0.85, 4.4);
        l.position.set(l.userData.x, mix(7, 0, k) + 0.12 * hit(b, HOME + 0.1 + i * 0.05, 0.3), mix(9, 0, k));
        l.rotation.set(mix(1.2, 0, k), 0, (1 - k) * (rnd(i, 5) - 0.5));
        l.visible = b > on;
      });

      const since = [OPEN, TAP, SWIPE, HOME, AGAIN].reduce((v, t) => (b >= t ? b - t : v), -1);
      fly.fly(b, flight, { press: Math.max(press, pressAt(b, TAP), pressAt(b, SWIPE)), since, size: mix(0.8, 1, at(b, 145, 1, ease.soft)) * mix(1, 0.8, at(b, 148.7, 0.7, ease.soft) * (1 - at(b, OPEN + 0.2, 0.8, ease.soft))) * mix(1, 0.8, at(b, 155.8, 1.4, ease.soft)), show: b > 145 ? 1 : 0, turn: 0.12 });

      const bursts = [[145.9, 0, 0, 1], [OPEN, first[0], first[1] - 0.7, 0.5], [TAP, 2.6, 0.5, 0.5], [HOME, rest[0], rest[1] - 0.7, 0.55]] as const;
      chips.at(b, (i, t, o) => {
        const n = bursts.filter((q) => t >= q[0]).length - 1;
        if (n < 0) return false;
        const [on, x, y, k] = bursts[n], v = t - on;
        if (v > 1.7) return false;
        const a = rnd(i, 7 + n) * Math.PI * 2, sp = (4 + 7 * rnd(i, 8)) * k, q = (1 - Math.exp(-v * 1.8)) / 1.8;
        o.position.set(x + Math.cos(a) * sp * q * 1.4, y + Math.sin(a) * sp * q - v * v * 1.1, (n ? 3.2 : 0.6) + 5 * k * rnd(i, 9) * q);
        o.rotation.set(v * 5, v * 5 * rnd(i, 10), a);
        o.scale.multiplyScalar((1 - v / 1.8) * (n ? 0.6 : 1) * Math.min(1, v / 0.25));
        return true;
      });

      const roll = track(b, [[144, -0.32], [145.6, 0, ease.out]]), sway = at(b, BACK + 1, 3);
      cam.set([0.35 * Math.sin((b - 154) * 0.35) * sway, 0.16 * Math.sin((b - 154) * 0.27) * sway, zed + 0.3 * hit(b, SHUT, 0.3)], [0, 0, 0], roll, 30);
      key.position.set(-6 + 3 * Math.sin((b - 149) * 0.22), 11, 13);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
