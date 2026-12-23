import * as THREE from "three";
import { makeCamera } from "../components/camera";
import type { Asset, SceneDef } from "../components/core";
import { type Flight, makeButterfly, pressAt, WINGS } from "../components/butterfly";
import { lights } from "../components/paint";
import { SITE, type Quad } from "../data/art";
import { at, B, clamp01, ease, mix, W, H } from "../theme";

// 第 96–112 拍（第二次落拍）：网站。首屏滚到第一幅画，蝴蝶飞进画里那块屏，里面是网站的下一处；
// 一屏套一屏一直往里走：胶片格 → 手机 → 笔记本 → 岸上的大屏 → 举起的手机 → 胶片格 → 树环，树环里是十六支影片。
// 每一层相对上一层只差一次平移、旋转与缩放，画面绕着不动点推进，因此永远没有接缝。

type Pt = readonly [number, number];
/** z ↦ a·z + b，a、b 为复数：平移、旋转、缩放合成一个 */
type Move = { a: Pt; b: Pt };
const mul = (p: Pt, q: Pt): Pt => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const inv = (p: Pt): Pt => {
  const n = p[0] * p[0] + p[1] * p[1];
  return [p[0] / n, -p[1] / n];
};
const then = (f: Move, g: Move): Move => ({ a: mul(f.a, g.a), b: add(mul(f.a, g.b), f.b) });
const undo = (f: Move): Move => {
  const a = inv(f.a), b = mul(a, f.b);
  return { a, b: [-b[0], -b[1]] };
};
/** 走到这次变换的 t 成：绕不动点等比推进 */
const part = (f: Move, t: number): Move => {
  const r = Math.hypot(...f.a) ** t, w = Math.atan2(f.a[1], f.a[0]) * t, a: Pt = [r * Math.cos(w), r * Math.sin(w)], fix = mul(f.b, inv([1 - f.a[0], -f.a[1]]));
  return { a, b: mul(fix, [1 - a[0], -a[1]]) };
};

type Page = { key: Asset; size: readonly [number, number]; quad?: Quad; /** 停下时镜头框住多宽（以本页宽为 1）与框的中心 */ view?: readonly [number, number, number] };
const PAGES: readonly Page[] = [
  { key: "siteKineto", ...SITE.siteKineto },
  { key: "siteSnug", ...SITE.siteSnug },
  { key: "siteSpeak", ...SITE.siteSpeak, view: [2.05, 0, 0.42] },
  { key: "siteVidoc", ...SITE.siteVidoc },
  { key: "siteWall", ...SITE.siteWall },
  { key: "siteKinetoTall", ...SITE.siteKinetoTall, view: [2.05, 0, 0.12] },
  { key: "siteRing", ...SITE.siteRing },
];
/** 点进第 n 页那块屏的拍；最后一页多停一会儿，再慢慢穿过树环 */
const TAPS = [98, 100, 102, 104, 106, 108, 110.5] as const, LAST = TAPS.length - 1;

export const site: SceneDef = {
  id: "site",
  from: B.site,
  to: B.films,
  images: ["groundH", "groundN", ...PAGES.map((p) => p.key), ...WINGS],
  clips: [{ key: "vHome", from: 96, to: 99, start: 0.3, rate: 1.7, hold: 4 }],
  peeks: { id: "films", from: 106 },
  build: (s) => {
    const scene = new THREE.Scene(), flat = new THREE.OrthographicCamera(-0.5, 0.5, H / W / 2, -H / W / 2, -10, 10);
    const sheet = (map: THREE.Texture | null, aspect: number, order: number, geometry = new THREE.PlaneGeometry(1, aspect)) => {
      const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      m.renderOrder = order;
      m.frustumCulled = false;
      scene.add(m);
      return m;
    };
    const sizes = [...PAGES.map((p) => p.size), [W, H] as const], aspect = sizes.map(([w, h]) => h / w);
    const pages = PAGES.map((p, i) => sheet(s.tex(p.key), aspect[i], 20 - i)), last = sheet(null, H / W, 1), home = sheet(s.clip("vHome").texture, 9 / 16, 21);
    // 页边之外按镜像接着铺，推进途中四周不露空
    const spread = (aspect: number) => {
      const g = new THREE.PlaneGeometry(3, aspect * 3, 3, 3), uv = g.attributes.uv, flip = [1, 0, 1, 0];
      for (let j = 0; j < uv.count; j++) uv.setXY(j, flip[j % 4], flip[3 - Math.floor(j / 4)]);
      return g;
    };
    scene.background = new THREE.Color("#E8B4C2");
    const skirts = PAGES.map((p, i) => sheet(s.tex(p.key), aspect[i], (PAGES.length - i) / 10, spread(aspect[i]))), under = sheet(s.tex("siteWall"), 9 / 16, -1, spread(9 / 16));
    // 第 n+1 页放进第 n 页那块屏里要做的变换
    const into = PAGES.map((p, i): Move => {
      const pts = p.quad!.map(([x, y]): Pt => [x - 0.5, (0.5 - y) * aspect[i]]), c: Pt = [pts.reduce((m, q) => m + q[0], 0) / 4, pts.reduce((m, q) => m + q[1], 0) / 4];
      const w = (Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]) + Math.atan2(pts[2][1] - pts[3][1], pts[2][0] - pts[3][0])) / 2, back: Pt = [Math.cos(w), -Math.sin(w)];
      const need = Math.max(...pts.map((q) => mul([q[0] - c[0], q[1] - c[1]], back)).map(([x, y]) => Math.max(Math.abs(x) * 2, (Math.abs(y) * 2) / aspect[i + 1]))) * 1.03;
      return { a: [need * Math.cos(w), need * Math.sin(w)], b: c };
    });
    const rest = [...PAGES, { view: undefined }].map((p): Move => ({ a: [p.view?.[0] ?? 1, 0], b: [p.view?.[1] ?? 0, p.view?.[2] ?? 0] }));
    /** 外框比里面那页离镜头近，里面那页铺满以后外框才继续往外退，露不出页外；里面是手机页时外框留在两侧。树环则一路往外退 */
    const near = PAGES.map((_, i) => (i === LAST ? 2.6 : PAGES[i + 1].view ? 1 : 2.1));
    const swell = (b: number, i: number): Move => ({ a: [1 + (near[i] - 1) * (i === LAST ? at(b, TAPS[i] + 0.3, 1.2, ease.even) : at(b, TAPS[i] + 0.84, 0.75, ease.soft)), 0], b: [0, 0] });
    const hop = into.map((t, i) => then(undo(rest[i]), then(t, rest[i + 1])));

    const front = new THREE.Scene(), cam = makeCamera(30), fly = makeButterfly(s, 0.86), span = 2 * 14 * Math.tan((15 * Math.PI) / 180) * (W / H);
    lights(front, { span: 9, key: 2.4, fill: 1.5 });
    front.add(fly);
    cam.set([0, 0, 14], [0, 0, 0]);

    /** 第 b 拍镜头在第几页、走了几成、取景在哪里 */
    const look = (b: number, k = Math.min(PAGES.length - 1, TAPS.filter((t) => b >= t + 1.25).length)) => {
      const tap = TAPS[k], go = 0.045 * ease.soft(clamp01((b - tap + 0.75) / 0.75)) + 0.955 * (k === LAST ? at(b, tap, 1.5, ease.even) : at(b, tap, 1.2, ease.inOut)), lean = 0.07 * Math.sin(go * Math.PI) * (k % 2 ? 1 : -1);
      return { k, go, eye: undo(then(then(rest[k], part(hop[k], go)), { a: [Math.cos(lean), Math.sin(lean)], b: [0, 0] })) };
    };
    /** 第 k 页那块屏在画面上的位置 */
    const door = (b: number, k: number): Pt => then(look(b, k).eye, into[k]).b;
    // 蝴蝶：在首屏上往上扬两下，落进画里那块屏，越飞越深；在里面那一页又从深处飞出来，绕半圈落进下一块屏
    const path: Flight = (b) => {
      const n = TAPS.filter((t) => b >= t).length;
      if (n === 0) {
        const t = clamp01((b - 95.6) / (TAPS[0] - 95.6)), e = ease.soft(t), to = door(Math.min(b, TAPS[0]), 0), wave = Math.sin(t * Math.PI);
        return [mix(-0.62, to[0], e) * span, (mix(-0.1, to[1], e) + 0.2 * wave * Math.sin(t * 7)) * span, 1.6 * wave + 0.3];
      }
      if (n > LAST) {
        const [x, y] = door(b, LAST);
        return [x * span, y * span, 0.3];
      }
      const from = door(TAPS[n - 1], n - 1), next = n, t0 = TAPS[n - 1] + 0.3, t = clamp01((b - t0) / (TAPS[next] - t0)), e = ease.soft(t), to = door(Math.max(Math.min(b, TAPS[next]), TAPS[next - 1] + 1.25), next), side = n % 2 ? 1 : -1, wave = Math.sin(t * Math.PI);
      const x = mix(mix(from[0], 0, clamp01(t * 2.5)), to[0], e) + side * 0.16 * wave * Math.sin(t * Math.PI * 1.5), y = mix(mix(from[1], 0, clamp01(t * 2.5)), to[1], e) + 0.12 * wave;
      return [x * span, y * span, 0.3 + 1.8 * wave];
    };
    /** 进屏后越来越小，再从里面那一页长回来 */
    const depth = (b: number) => TAPS.reduce((m, t, i) => Math.min(m, b < t ? 1 : 1 - at(b, t + 0.05, 0.5, ease.in) * (1 - (i === LAST ? 0 : 0.94 * at(b, t + 0.6, 0.9, ease.soft)))), 1);

    return (b, out) => {
      const { k, eye } = look(b), tap = TAPS[k];
      const show = (m: THREE.Mesh, g: Move) => {
        const f = then(eye, g);
        m.visible = true;
        m.position.set(f.b[0], f.b[1], 0);
        m.rotation.z = Math.atan2(f.a[1], f.a[0]);
        m.scale.setScalar(Math.hypot(...f.a));
      };
      [...pages, ...skirts, under].forEach((m) => (m.visible = false));
      last.visible = home.visible = false;
      const one: Move = { a: [1, 0], b: [0, 0] };
      // 正在走过的这一页，绕着入口多放大一些
      const grown = then(then(into[k], swell(b, k)), undo(into[k]));
      let g = one;
      for (let i = k; i <= Math.min(PAGES.length, k + 4); i++) {
        if (i === PAGES.length) {
          if (b > 106.05) {
            // 下一场的画面缩在树环里时往四周多画一圈，正好够铺满屏幕；走到时恰为原样
            const f = then(eye, g), scale = Math.hypot(...f.a), tilt = Math.abs(f.a[1]) / scale, wide = Math.min(4, ((1 + 2 * Math.max(Math.abs(f.b[0]), (Math.abs(f.b[1]) * W) / H)) * (1 + 1.8 * tilt)) / scale);
            (last.material as THREE.MeshBasicMaterial).map = s.peek("films", b, wide);
            show(last, then(g, { a: [wide, 0], b: [0, 0] }));
          }
        } else show(pages[i], i === k ? grown : g);
        // 这一页比外面那块屏窄一点时，由它自己的边接着铺满
        if (i === k && k < PAGES.length) show(skirts[k], grown);
        if (i < PAGES.length) g = then(g, into[i]);
        if (i === k && k + 1 < PAGES.length) show(skirts[k + 1], g);
        // 镜像接出去的页上也有屏，垫一层画，免得露出空屏
        if (i === k) show(under, g);
      }
      if (k > 0) {
        const up = (j: number) => then(swell(b, j), undo(into[j])), one1 = then(grown, up(k - 1));
        show(pages[k - 1], one1);
        if (k > 1) show(pages[k - 2], then(one1, up(k - 2)));
      }
      if (b < TAPS[0]) {
        show(home, one);
        (home.material as THREE.MeshBasicMaterial).opacity = 1 - at(b, TAPS[0] - 0.38, 0.3, ease.line);
      }
      s.r.setRenderTarget(out);
      s.r.render(scene, flat);

      const past = TAPS.filter((t) => b >= t).pop();
      fly.fly(b, path, { press: Math.max(pressAt(b, tap), k > 0 ? pressAt(b, TAPS[k - 1]) : 0), since: past && b - past < 0.4 ? b - past : 9, size: depth(b), show: depth(b) < 0.03 ? 0 : 1, turn: 0.25 });
      s.overlay(out, front, cam.c);
    };
  },
};
