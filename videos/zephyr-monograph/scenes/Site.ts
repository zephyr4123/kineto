import * as THREE from "three";
import { makeCamera } from "../components/camera";
import type { Asset, SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { lights } from "../components/paint";
import { SITE, type Quad } from "../data/art";
import { at, B, clamp01, ease, W, H } from "../theme";

// 第 96–112 拍（第二次落拍）：网站。首屏滚到第一幅画，触点点进画里那块屏，里面是网站的下一处；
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
/** 点进第 n 页那块屏的拍 */
const TAPS = [99, 101, 103, 105, 107, 109, 110.75] as const;

export const site: SceneDef = {
  id: "site",
  from: B.site,
  to: B.films,
  images: ["groundH", "groundN", ...PAGES.map((p) => p.key)],
  clips: [{ key: "vHome", from: 96.3, to: 100, start: 0, rate: 1.5, hold: 4 }],
  peeks: { id: "films", from: 108.6 },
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
    const skirts = PAGES.map((p, i) => sheet(s.tex(p.key), aspect[i], 0, spread(aspect[i]))), beyond = sheet(null, H / W, 0, spread(H / W));
    // 第 n+1 页放进第 n 页那块屏里要做的变换
    const into = PAGES.map((p, i): Move => {
      const pts = p.quad!.map(([x, y]): Pt => [x - 0.5, (0.5 - y) * aspect[i]]), c: Pt = [pts.reduce((m, q) => m + q[0], 0) / 4, pts.reduce((m, q) => m + q[1], 0) / 4];
      const w = (Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]) + Math.atan2(pts[2][1] - pts[3][1], pts[2][0] - pts[3][0])) / 2, back: Pt = [Math.cos(w), -Math.sin(w)];
      const need = Math.max(...pts.map((q) => mul([q[0] - c[0], q[1] - c[1]], back)).map(([x, y]) => Math.max(Math.abs(x) * 2, (Math.abs(y) * 2) / aspect[i + 1]))) * 1.03;
      return { a: [need * Math.cos(w), need * Math.sin(w)], b: c };
    });
    const rest = [...PAGES, { view: undefined }].map((p): Move => ({ a: [p.view?.[0] ?? 1, 0], b: [p.view?.[1] ?? 0, p.view?.[2] ?? 0] }));
    /** 外框比里面那页离镜头近，走过去时退得更快；里面是手机页时外框留在两侧 */
    const near = PAGES.map((_, i) => (PAGES[i + 1]?.view ? 1 : 2.1)), swell = (k: number): Move => ({ a: [k, 0], b: [0, 0] });
    const hop = into.map((t, i) => then(undo(rest[i]), then(t, rest[i + 1])));

    const front = new THREE.Scene(), cam = makeCamera(30), dab = makeDab(s, 0.42), span = 2 * 14 * Math.tan((15 * Math.PI) / 180) * (W / H);
    lights(front, { span: 9, key: 2.4, fill: 1.5 });
    front.add(dab);
    cam.set([0, 0, 14], [0, 0, 0]);

    return (b, out) => {
      const k = Math.min(PAGES.length - 1, TAPS.filter((t) => b >= t + 1.25).length), tap = TAPS[k], go = 0.045 * ease.soft(clamp01((b - tap + 0.75) / 0.75)) + 0.955 * at(b, tap, 1.2, ease.inOut);
      const lean = 0.07 * Math.sin(go * Math.PI) * (k % 2 ? 1 : -1), view = then(then(rest[k], part(hop[k], go)), { a: [Math.cos(lean), Math.sin(lean)], b: [0, 0] }), eye = undo(view);
      const show = (m: THREE.Mesh, g: Move) => {
        const f = then(eye, g);
        m.visible = true;
        m.position.set(f.b[0], f.b[1], 0);
        m.rotation.z = Math.atan2(f.a[1], f.a[0]);
        m.scale.setScalar(Math.hypot(...f.a));
      };
      [...pages, ...skirts, beyond].forEach((m) => (m.visible = false));
      last.visible = home.visible = false;
      const one: Move = { a: [1, 0], b: [0, 0] };
      // 正在走过的这一页，绕着入口多放大一些
      const grown = then(then(into[k], swell(1 + (near[k] - 1) * ease.soft(clamp01((go - 0.35) / 0.6)))), undo(into[k]));
      let g = one;
      for (let i = k; i <= Math.min(PAGES.length, k + 4); i++) {
        if (i === PAGES.length) {
          if (b > 108.7) {
            (last.material as THREE.MeshBasicMaterial).map = (beyond.material as THREE.MeshBasicMaterial).map = s.peek("films", b);
            show(last, g);
            if (k === PAGES.length - 1) show(beyond, g);
          }
        } else show(pages[i], i === k ? grown : g);
        if (i < PAGES.length) g = then(g, into[i]);
        if (i === k && k + 1 < PAGES.length) show(skirts[k + 1], g);
      }
      if (k > 0) {
        const up = (j: number) => then(swell(near[j]), undo(into[j])), one1 = then(grown, up(k - 1));
        show(pages[k - 1], one1);
        if (k > 1) show(pages[k - 2], then(one1, up(k - 2)));
      }
      if (b < 99) {
        show(home, one);
        (home.material as THREE.MeshBasicMaterial).opacity = 1 - at(b, 98.62, 0.3, ease.line);
      }
      s.r.setRenderTarget(out);
      s.r.render(scene, flat);

      // 触点：先在首屏上往上推两下，之后每次都落在下一块屏的正中
      const target = then(eye, into[k]).b, pr = Math.max(pressAt(b, tap), k > 0 ? pressAt(b, TAPS[k - 1]) : 0, b < 98.5 ? pressAt(b, 96.35) * 0.8 : 0);
      const from: Pt = k === 0 ? [0.3, 0.12 - 0.25 * (1 - at(b, 96.4, 1.6, ease.soft))] : [0.36, -0.24], come = at(b, tap - 0.72, 0.66, ease.soft), x = from[0] + (target[0] - from[0]) * come, y = from[1] + (target[1] - from[1]) * come;
      const seen = b < tap ? at(b, k === 0 ? 96.1 : tap - 0.75, 0.2) : 1 - at(b, tap + 0.28, 0.32);
      dab.set(x * span, y * span + Math.sin(come * Math.PI) * 0.5, 0.4 * (1 - pr), { press: pr, since: b - tap, show: seen });
      s.overlay(out, front, cam.c);
    };
  },
};
