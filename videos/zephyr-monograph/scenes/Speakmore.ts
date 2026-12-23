import * as THREE from "three";
import { art, layer, spot } from "../components/art";
import { makeCamera } from "../components/camera";
import { lin, rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { nameplate, tag, word } from "../components/letters";
import { lights, paint, swatch } from "../components/paint";
import { ribbon } from "../components/ribbon";
import { CUTS } from "../data/art";
import { at, B, C, clamp01, ease, hits, KICKS, mix, spring, track } from "../theme";

// 第 64–80 拍（退段）：她朝海上开口，每一声是一片写着字的碎布；说到橘色，云就橘了，改口说玫瑰色，云跟着变。
// 触点弹走口头禅与说错的词，剩下三片首尾相接成一句，流进电脑；三只鹦鹉随即各衔出一条外文长幅。

const FULL = 20, SHIFT = [-3.5, -2.9] as const, S = 0.98;
/** [文字, 开口的拍, 停在哪里 x、y, 倾斜, 去处]：去处为数字的是整句里的第几段，否则为被弹走的拍 */
const K = KICKS;
const SAID = [
  { text: "嗯", on: K[0], x: 0.6, y: 3.9, tilt: 0.12, off: 70.95 },
  { text: "那个", on: K[0] + 0.38, x: 3.1, y: 4.05, tilt: -0.08, off: 71.08 },
  { text: "就是", on: K[1], x: 6.4, y: 3.8, tilt: 0.1, off: 71.21 },
  { text: "今天傍晚", on: K[2], x: 2, y: 2.2, tilt: 0.05, part: 0 },
  { text: "海上的云是", on: K[3], x: 2.75, y: 0.35, tilt: -0.035, part: 1 },
  { text: "橘色", on: K[3], x: 7.03, y: 0.2, tilt: -0.035, off: 71.62 },
  { text: "哦不对", on: K[4], x: 6.6, y: 2.05, tilt: 0.1, off: 71.5 },
  { text: "玫瑰色的", on: K[5], x: 3.6, y: -1.6, tilt: 0.06, part: 2 },
] as const;
/** 缝成一句、流进电脑、鹦鹉开口的拍 */
const SEW = K[7], POUR = K[10], CRY = [K[12], K[13], K[14]] as const;
const ABROAD = [
  { text: "The clouds over the sea are rose this evening.", beak: [0.345, 0.137], y: 5.3, right: true },
  { text: "Ce soir, les nuages sur la mer sont roses.", beak: [0.411, 0.222], y: 3.55, right: false },
  { text: "Esta tarde, las nubes del mar son rosas.", beak: [0.647, 0.164], y: 1.85, right: false },
] as const;

export const speakmore: SceneDef = {
  id: "speakmore",
  from: B.speakmore,
  to: B.vidoc,
  images: ["groundH", "groundN", "artDusk", "cutHer", "cutParrots"],
  clips: [],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 15, key: 2.4, fill: 1.55, from: [-6, 9, 15] });

    // 海与云：按明暗重新上色，三种天光从她口中一圈圈漾开
    const tones = [["#4C7FB4", "#A9C6E6", "#FFF1EC"], ["#2F7F9E", "#F58A3C", "#FFE6A8"], ["#7A4A92", "#EE6C8E", "#FFDCD6"]].map((t) => t.map(lin));
    const sky = art(s, s.tex("artDusk"), 30, {
      cast: false,
      relief: 1.5,
      lit: 0.3,
      uniforms: { uTone: { value: tones.flat() }, uSpread: { value: new THREE.Vector2(0, 0) }, uFrom: { value: new THREE.Vector2(0.42, 0.52) } },
      head: "uniform vec3 uTone[9]; uniform vec2 uSpread, uFrom; vec3 toneAt(int i, float l){ return l < .5 ? mix(uTone[i], uTone[i + 1], l * 2.) : mix(uTone[i + 1], uTone[i + 2], l * 2. - 1.); }",
      color: `{ float g = texture2D(uGH, q * vec2(2.6, 5.)).r, l = smoothstep(.06, .6, lumaOf(P) + (g - .5) * .13); float d = length((q - uFrom) * vec2(1.5, 1.)) + (texture2D(uGH, q * vec2(1.3, 2.4) + .3).r - .5) * .3;
        P = toneAt(0, l); float a = 1. - smoothstep(uSpread.x - .05, uSpread.x, d), c = 1. - smoothstep(uSpread.y - .05, uSpread.y, d);
        P = mix(P, toneAt(3, l), a); P = mix(P, toneAt(6, l), c); P *= mix(.82, 1., smoothstep(.17, .24, q.y));
        P += vec3(1., .72, .5) * .35 * (exp(-pow((d - uSpread.x) / .03, 2.)) * step(.01, uSpread.x) + exp(-pow((d - uSpread.y) / .03, 2.)) * step(.01, uSpread.y)); }`,
    });
    sky.position.set(1, 3.4, -13);
    sky.receiveShadow = false;
    scene.add(sky);

    const her = layer(s, s.tex("cutHer"), FULL, { meta: CUTS.cutHer, sway: 0.012, relief: 1.5, lit: 0.45 }), mouth = spot(CUTS.cutHer, FULL, 0.516, 0.284).add(new THREE.Vector3(...SHIFT, 0.4));
    scene.add(her);
    const rings = SAID.map(() => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 8, 60, 1.5), new THREE.MeshStandardMaterial({ color: C.cream, transparent: true, roughness: 0.4 }));
      m.geometry.rotateZ(-0.75 + 0.05);
      m.position.copy(mouth);
      scene.add(m);
      return m;
    });

    const pieces = SAID.map((p) => {
      const r = ribbon(s, p.text, "han", S, { pad: p.text === "橘色" ? [0.12, 0.6] : p.text === "海上的云是" ? [0.6, 0.12] : [0.6, 0.6] });
      scene.add(r);
      return r;
    });
    // 整句落在布条的哪一段；标点随后补上
    const stops = [0, 1, 2].map((n) => pieces[SAID.findIndex((p) => "part" in p && p.part === n)].length), starts = [0, stops[0] + 0.12, stops[0] + stops[1] + 0.12], total = stops[0] + stops[1] + stops[2] + 0.6;

    // 电脑与三只鹦鹉
    const F = 11.4, perch = new THREE.Group(), paper = new THREE.DataTexture(new Uint8Array([255, 246, 238, 255]), 1, 1);
    paper.colorSpace = THREE.SRGBColorSpace;
    paper.needsUpdate = true;
    const birds = layer(s, s.tex("cutParrots"), F, { meta: CUTS.cutParrots, panes: [{ quad: CUTS.cutParrots.panes[0], map: paper }], relief: 1.4 });
    const page = new THREE.Group(), mid = spot(CUTS.cutParrots, F, 0.4929, 0.6314), pw = 0.4935 * 1.5 * F, ph = 0.3955 * F;
    page.position.copy(mid).setZ(0.06);
    const bar = swatch(s, pw * 0.96, 0.62, "#EFA48F", "#F8C4B0");
    bar.position.y = ph / 2 - 0.42;
    bar.grow(1);
    page.add(bar);
    const ink = paint(s, { thin: "#4A0F2A", thick: "#6E1735", scale: 0.2, depth: 0.4 }), title = word("海边手记", "han", { size: 0.36, depth: 0.03, track: 0.12 }, ink, ink);
    title.position.set(-title.userData.width / 2, ph / 2 - 0.55, 0.06);
    page.add(title);
    [C.red, "#F6B94F", C.blue].forEach((c, i) => {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
      d.position.set(-pw / 2 + 0.55 + i * 0.32, ph / 2 - 0.42, 0.05);
      page.add(d);
    });
    const lines = ["今天傍晚，", "海上的云是玫瑰色的。"].map((t, i) => {
      const w = word(t, "han", { size: 0.7, depth: 0.05, track: 0.05 }, ink, ink);
      w.position.set(-pw / 2 + 0.42, 0.42 - i * 1.18, 0.04);
      page.add(w);
      return w;
    });
    const typed = lines.flatMap((w) => w.userData.letters), caret = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.05), ink);
    page.add(caret);
    perch.add(birds, page);
    scene.add(perch);

    // 外文长幅：一头在喙里，一头伸到画面边上
    const abroad = ABROAD.map((a) => {
      const size = 0.75, bare = ribbon(s, a.text, "latin", size, { pad: a.right ? [7.3, 0.6] : [0.6, 7.3], width: 1.26, detail: 9 });
      scene.add(bare);
      return bare;
    });
    const plate = nameplate(s, "Speakmore", "语音输入 · 语音翻译 · 划词翻译", { size: 2.9, note: 0.82 }), offline = tag(s, "离线识别", 0.95), foreign = tag(s, "中文口述 外文写入", 0.95), dab = makeDab(s, 0.44);
    scene.add(plate, offline, foreign, dab);

    const pour = new THREE.CatmullRomCurve3([[-9.4, 4.2, 1.2], [-5, 4.7, 1.6], [0, 4.2, 1.8], [4.5, 4.7, 1.6], [8.8, 4.2, 1.6], [10.8, 1.4, 1.6], [9.2, -2.4, 1.6], [5.6, -3.9, 1.1], [3.8, -4.4, 0.4]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
    pour.arcLengthDivisions = 400;
    const run = pour.getLength(), CLOTH = 0.84, lead = 9.4 + 1.05 - (total * CLOTH) / 2;
    const p = new THREE.Vector3(), q = new THREE.Vector3(), e = new THREE.Euler(), m = new THREE.Quaternion(), beak = new THREE.Vector3();

    return (b, out) => {
      const shout = hits(b, SAID.map((x) => x.on), 0.3);
      her.position.set(SHIFT[0] + shout * 0.22, SHIFT[1] + shout * 0.1 + 0.06 * Math.sin(b * 1.4), 0);
      her.rotation.z = -0.018 * shout;
      her.u.uWave.value = b * 2.4;
      const spread = sky.u.uSpread.value as THREE.Vector2;
      spread.set(at(b, K[3] + 0.15, 1.5, ease.soft) * 2, at(b, K[5] + 0.1, 1.5, ease.soft) * 2);
      rings.forEach((r, i) => {
        const v = b - SAID[i].on + 0.05, k = clamp01(v / 1.5);
        r.visible = v > 0 && k < 1 && SAID[i].text !== "橘色";
        r.scale.setScalar(0.5 + 9 * ease.out(k));
        (r.material as THREE.MeshStandardMaterial).opacity = (1 - k) * 0.85;
      });

      // 碎布：出口、悬着、被弹走，或缝成一句
      const sew = at(b, SEW, 0.75, ease.inOut), flow = at(b, POUR, 1.15, ease.in) * (run - lead + 1);
      SAID.forEach((x, i) => {
        const r = pieces[i], v = b - x.on, gone = "off" in x ? b - x.off : -1;
        r.visible = v > 0 && gone < 1.4 && b < POUR + 1.3;
        if (!r.visible) return;
        const t = spring(b, x.on, 0.75, 4.6), fly = at(b, x.on, 0.5, ease.out), size = mix(0.12, 1, clamp01(v / 0.42));
        p.set(mix(mouth.x, x.x, t), mix(mouth.y, x.y, fly) + 0.09 * Math.sin(b * 1.9 + i * 2), mix(0.4, 1.4 + 0.25 * (i % 3), t));
        e.set(0.08 * Math.sin(b * 1.6 + i), 0.1 * Math.sin(b * 1.3 + i * 1.7), x.tilt + (1 - t) * 0.7);
        if (gone > 0) {
          p.x += gone * (3.2 + rnd(i, 1) * 5);
          p.y += gone * (4.5 + rnd(i, 2) * 3) - gone * gone * 9;
          p.z += gone * 5.5;
          e.x += gone * 5;
          e.z -= gone * (2 + 3 * rnd(i, 3));
        }
        m.setFromEuler(e);
        const s0 = "part" in x ? starts[x.part] : 0, cx = p.x, cy = p.y, cz = p.z;
        r.lay(
          (d, o) => {
            const c = d - r.length / 2;
            o.set(c * size, 0.07 * Math.sin(d * 1.5 + b * 2.2 + i), 0.16 * Math.sin(d * 1.1 + b * 2.6 + i)).applyQuaternion(m);
            o.x += cx;
            o.y += cy;
            o.z += cz;
            if (sew > 0 && "part" in x) {
              pour.getPointAt(clamp01((lead + (s0 + d) * CLOTH + flow) / run), q);
              q.y += 0.08 * Math.sin(d * 0.8 + b * 2);
              o.lerp(q, sew);
              o.z += Math.sin(sew * Math.PI) * 1.2;
            }
          },
          (d) => 0.16 * Math.sin(d * 0.9 + b * 1.8 + i) * (1 - sew * 0.6),
          (d) => size * (sew > 0 ? mix(1, CLOTH, sew) * (1 - 0.96 * clamp01((lead + (s0 + d) * CLOTH + flow - run + 6.5) / 6)) : 1),
        );
      });

      // 电脑从下方升起，字一个个写上去；鹦鹉开口时整个一顿
      const rise = spring(b, SEW + 0.1, 0.55, 4.4), lift = at(b, POUR - 0.1, 1.3, ease.inOut), up = at(b, CRY[0] - 0.12, 0.95, ease.inOut), cry = hits(b, CRY, 0.22);
      perch.visible = b > SEW;
      perch.position.set(4.3 - 0.9 * lift, mix(-13, -4.4, rise) + 1.2 * lift, -0.6);
      perch.scale.set(1 - 0.015 * cry, 1 + 0.035 * cry, 1);
      perch.rotation.z = 0.02 * Math.sin(b * 8) * cry;
      typed.forEach((l, i) => {
        const t = spring(b, POUR + 0.5 + i * 0.036, 1.2, 6);
        l.scale.setScalar(Math.max(0.001, t));
        l.visible = t > 0;
      });
      const n = Math.min(typed.length, Math.max(0, Math.floor((b - POUR - 0.5) / 0.036))), last = typed[Math.max(0, n - 1)], row = n > 5 ? lines[1] : lines[0];
      caret.position.set(row.position.x + (n ? last.userData.x + last.userData.w : 0) + 0.12, row.position.y + 0.26, 0.05);
      caret.visible = n < typed.length || b % 1 < 0.55;

      ABROAD.forEach((a, i) => {
        const r = abroad[i], on = CRY[i], k = at(b, on, 0.95, ease.out), away = at(b, 79.2, 0.8, ease.in);
        r.visible = b > on;
        if (!r.visible) return;
        beak.copy(spot(CUTS.cutParrots, F, a.beak[0], a.beak[1])).add(perch.position);
        const tail = 6.4, text = r.length - tail, x0 = 3.4 - text / 2 + (a.right ? -0.5 : -0.35), far = 2.2 + i * 0.35;
        // 长幅所在的横线，喙到横线之间是一段弯
        const line = (d: number, o: THREE.Vector3) => {
          const over = a.right ? tail - d : d - (r.length - tail), w = clamp01(over / tail), edge = a.right ? x0 : x0 + text;
          if (over <= 0) o.set(x0 + d - (a.right ? tail : 0), a.y + 0.2 * Math.sin(d * 0.42 + b * 1.6 + i * 2), far + 0.25 * Math.sin(d * 0.5 + b * 1.9));
          else {
            const u = 1 - w, side = a.right ? -1 : 1, bow = edge + side * 2.4;
            o.set(u * u * u * edge + 3 * u * u * w * bow + 3 * u * w * w * bow + w * w * w * beak.x, u * u * u * a.y + 3 * u * u * w * a.y + 3 * u * w * w * (beak.y + 0.2) + w * w * w * beak.y, u * u * u * far + 3 * u * u * w * far + 3 * u * w * w * 1.2 + w * w * w * -0.2);
            o.y += 0.2 * Math.sin(d * 0.42 + b * 1.6 + i * 2) * u;
          }
        };
        const hide = (1 - k) * r.length, dir = a.right ? -1 : 1;
        r.lay(
          (d, o) => {
            line(Math.min(r.length, Math.max(0, d + dir * hide)), o);
            o.x += dir * -away * 6;
            o.y += away * (4 + i * 2);
          },
          (d) => 0.22 * Math.sin(d * 0.5 + b * 1.7 + i),
          (d) => {
            const g = d + dir * hide, toBeak = a.right ? g : r.length - g;
            return clamp01(toBeak / 3.2) ** 0.8;
          },
        );
      });

      // 触点：扫过口头禅，拨掉说错的词，再点一下把句子缝上
      const px = track(b, [[70.4, 11], [70.85, 0, ease.soft], [71.3, 7.4, ease.line], [71.48, 7.2], [71.72, 6.2, ease.soft], [72.05, 3.2, ease.soft], [72.4, 3.2], [73.1, 13, ease.in]]), py = track(b, [[70.4, 6.5], [70.85, 3.7, ease.soft], [71.3, 3.7, ease.line], [71.48, 2.1], [71.72, 0.1, ease.soft], [72.05, 0.5, ease.soft], [72.4, 0.2], [73.1, -4, ease.in]]);
      const pr = Math.max(...[70.95, 71.08, 71.21, 71.5, 71.62, SEW].map((t) => pressAt(b, t)));
      dab.set(px, py, 3 + (1 - pr) * 0.5, { press: pr * (b > SEW - 0.3 ? 1 : 0.45), since: b > SEW ? b - SEW : b > 71.5 ? b - 71.5 : b - 70.95, show: at(b, 70.4, 0.25) * (1 - at(b, 73, 0.2)) });

      // 镜头：从红裙退开 → 听她说 → 看句子落进电脑 → 随长幅抬头 → 翻身扎进云里
      const back = at(b, 64, 1.7, ease.out), listen = at(b, 66.1, 1.2, ease.inOut), end = at(b, 79.1, 0.92, ease.in), kick = hits(b, KICKS.filter((k) => k < 79), 0.18);
      const x = mix(mix(-6.4, -1.7, back), 0.5, listen) + 1.3 * at(b, SEW, 1, ease.inOut) * (1 - lift) * 0.42 + 2.9 * lift, y = mix(mix(-5.4, -0.3, back), 0.9, listen) - 3.1 * lift + 4.7 * up;
      const z = mix(mix(3.4, 20.5, back), 19.4, listen) - 2.9 * lift * (1 - up) + 0.4 * up - 0.14 * (b - 66) * (1 - lift) - kick * 0.16;
      cam.set([x + 0.18 * Math.sin(b * 0.7), mix(y, 7, end), mix(z, -6.5, end)], [x, mix(y, 8.4, end), mix(0, -13, end)], track(b, [[64, -0.16], [65.7, 0, ease.out], [68, 0.012], [72, -0.012], [76, 0.02], [79.1, 0], [80, 1.6, ease.in]]), 30);
      key.position.set(x - 6, y + 9, 15);
      key.target.position.set(x, y, 0);
      plate.set(b, 64.75, 67.2);
      cam.place(plate, -8.2, -2.2, 18.6, [0, 0.1, 0]);
      offline.set(b, SEW + 0.45, POUR + 0.5);
      cam.place(offline, -7.4, -3.6, 17.4, [0, 0.08, 0]);
      foreign.set(b, CRY[0] + 0.35, 79.05);
      cam.place(foreign, -7.4, -3.75, 17.4, [0, 0.08, 0]);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
