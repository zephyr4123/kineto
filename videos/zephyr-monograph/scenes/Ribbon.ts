import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { cutout, panel } from "../components/cards";
import { rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { flakes } from "../components/flakes";
import { nameplate } from "../components/letters";
import { ground, lights } from "../components/paint";
import { strand } from "../components/strand";
import { at, B, clamp01, ease, hits, KICKS, mix, spring, track } from "../theme";

// 第 64–80 拍：退段，满屏水蓝。声音随底鼓荡开，打结的飘带被触点一把拉直，四支影片挂在飘带上，最后飘带绷成一条水平线。

const LONG = 46, FILMS = ["vSpeak1", "vSpeak2", "vSpeak3", "vSpeak4"] as const;
const HANG = [71, 72, 73, 74], FX = [3.6, 9.4, 15.2, 21];
const MOUTH = { x: -5.35, y: 2.35 };

export const ribbon: SceneDef = {
  id: "ribbon",
  from: B.ribbon,
  to: B.water,
  images: ["groundH", "groundN", "cutEcho"],
  clips: FILMS.map((key, i) => ({ key, from: HANG[i] - 0.4, to: 80, start: 0.3 })),
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 17, key: 2.4, fill: 1.55, from: [-8, 10, 14] });
    const wall = ground(s, { width: 130, scale: 0.04 });
    wall.mesh.position.z = -4.5;
    scene.add(wall.mesh);

    const her = cutout(s, s.tex("cutEcho"), 13, { hinge: [0.42, 0.55, -1, 0.5], sway: 0.012 });
    scene.add(her);
    const band = strand(s, LONG, 1.25);
    scene.add(band.mesh);
    const films = FILMS.map((k) => {
      const m = panel(s, s.clip(k).texture, 5.2, 2.93, { rag: 0.07, lit: 0.3, bend: true });
      const pivot = new THREE.Group();
      m.position.y = -2.93 / 2 - 0.45;
      pivot.add(m);
      scene.add(pivot);
      return { m, pivot };
    });
    const plate = nameplate(s, "Speakmore", "语音输入 · 语音翻译 · 划词翻译", { size: 2.9, note: 1 });
    scene.add(plate);
    const leaves = flakes(s, 260, ["#F2644A", "#E8836B", "#CF3A2B", "#DDE6D8", "#8C1F3C", "#F7A58C"], 0.2);
    scene.add(leaves);
    const dab = makeDab(s, 0.42);
    scene.add(dab);

    const a = new THREE.Vector3(), tie = new THREE.Vector3(), knotAt = (u: number, out: THREE.Vector3) => {
      const t = 0.6 + u * Math.PI * 2 * 1.68, r = 1.45;
      out.set(4.6 + r * (Math.sin(t) + 2 * Math.sin(2 * t)) * 0.98, 1.1 + r * (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.86, 1.6 - 1.25 * Math.sin(3 * t));
    };
    /** 飘带中线：k 是结的松紧（1 打结，0 理顺），flat 是绷直的程度 */
    const line = (b: number, k: number, flat: number) => {
      const beats = KICKS.filter((o) => o <= b && o > b - 3.2);
      return (u: number, out: THREE.Vector3) => {
        const x = MOUTH.x + 0.35 + u * LONG, d = u * LONG, soft = clamp01(d / 5);
        const wave = (Math.sin(d * 0.42 - b * 1.5) * 0.85 + Math.sin(d * 0.21 + b * 0.8) * 0.5) * soft * (1 - flat);
        const pulse = beats.reduce((m, o) => m + Math.exp(-(((d - (b - o) * 12) / 1.5) ** 2)) * Math.exp(-(b - o) * 0.55), 0) * (1 - flat) * 0.75;
        out.set(x, mix(MOUTH.y - 0.15 * soft * 6 * (1 - k) * 0.5, 0, flat) + wave + pulse, (0.9 + Math.cos(d * 0.42 - b * 1.5) * 0.7 * soft) * (1 - flat) + 0.4 * flat);
        if (k > 0.001) {
          const e = clamp01((u - 0.03) / 0.09), f = 1 - clamp01((u - 0.3) / 0.06), w = e * e * (3 - 2 * e) * f * f * (3 - 2 * f) * k;
          knotAt(clamp01((u - 0.04) / 0.31), tie);
          tie.y += Math.sin(b * 1.7 + u * 9) * 0.1;
          tie.z += u * 3;
          out.lerp(tie, w);
        }
      };
    };

    return (b, out) => {
      const pull = at(b, 68.2, 2.1, ease.inOut), k = (1 - pull) * (1 + 0.05 * Math.sin(b * 2)), flat = at(b, 77.6, 1.9, ease.inOut), kick = hits(b, KICKS, 0.28);
      const cut = wall.u.uCut.value as THREE.Vector4[];
      cut[0].set(0, -90, 1, 1); // 整面水蓝
      cut[1].set(Math.PI / 2, mix(14, 0, at(b, 77.9, 1.7, ease.inOut)), 1, 0.5); // 飘带绷直时，水平线以上翻回朱红
      wall.shift.set(0.5 - b * 0.006, 0.5);
      const rings = wall.u.uRing.value as THREE.Vector4[], recent = KICKS.filter((o) => o <= b).slice(-6);
      rings.forEach((r, i) => (recent[i] === undefined ? r.set(0, 0, 0, 0) : r.set(MOUTH.x + 0.6, MOUTH.y, 0.6 + (b - recent[i]) * 6.6, 0.42 * Math.exp(-(b - recent[i]) * 0.42) * (1 - flat))));

      const c = line(b, k, flat);
      band.shape(c, (u) => (Math.sin(u * 13 - b * 0.9) * 0.75 + Math.sin(u * 31 + b) * 0.2 + k * Math.sin(u * 44) * 0.9) * (1 - flat) * (0.35 + 0.65 * k) + u * 0.2 * (1 - flat), (u) => mix(0.35, 1, clamp01(u * 12)) * mix(1, 0.16, flat));

      her.position.set(-8.3 - at(b, 71, 4, ease.in) * 4, -1.95 + Math.sin(b * 1.1) * 0.08 + kick * 0.1 - flat * 14, 0.2);
      her.rotation.z = -0.015 + kick * 0.018;
      her.u.uFlap.value = Math.sin(b * 1.6) * 0.55 + kick * 0.3;
      her.u.uWave.value = b * 2;

      films.forEach(({ m, pivot }, i) => {
        c((FX[i] - MOUTH.x) / LONG, a);
        const o = spring(b, HANG[i], 0.55, 2.2), drop = at(b, 77 + i * 0.12, 1.1, ease.in);
        pivot.position.copy(a);
        pivot.position.y -= drop * 15;
        pivot.rotation.set(mix(-2.9, 0, o) + Math.sin(b * 1.7 + i) * 0.05, Math.sin(b * 1.1 + i * 1.3) * 0.12, Math.sin(b * 1.4 + i) * 0.035 + drop * (i % 2 ? 0.7 : -0.7));
        m.u.uWave.value = 0.5 * Math.sin(b * 1.9 + i) + kick * 0.25;
        pivot.visible = b > HANG[i] - 0.05;
      });

      // 上一场的叶子顺着风飘完
      leaves.at(b - 64, (i, t, o) => {
        if (t > 4.5) return false;
        o.position.set(-13 + rnd(i, 1) * 26 + t * (7 + 6 * rnd(i, 2)), 7 - rnd(i, 3) * 13 - t * 0.9 + Math.sin(t * 3 + i) * 0.6, 1 + rnd(i, 4) * 9);
        o.rotation.set(t * 4 + i, t * 3 * rnd(i, 5), t * 3 + i);
        return true;
      });

      // 触点：捏住飘带末端，往右一拉
      const inn = at(b, 66.1, 1.1, ease.soft), drag = at(b, 68.2, 1.8, ease.inOut);
      c(0.355 + drag * 0.3, a);
      const grab = clamp01((b - 67.05) / 0.2) * (1 - at(b, 70.4, 0.4));
      dab.set(mix(17, a.x, inn), mix(-7, a.y, inn), a.z + 0.25 + (1 - grab) * 1.1, { press: Math.max(pressAt(b, 67.2), grab * 0.55), since: b - 67.2, size: 1.15, lean: [0.3 * pull * (1 - at(b, 70, 0.4)), 0], show: inn * (1 - at(b, 70.5, 0.5)) });

      const x = track(b, [[64, -3.6], [67, 1.4, ease.inOut], [70.4, 2.2], [71.2, 3.4], [76.2, 17.5, ease.line], [78.2, 14, ease.soft], [80, 13.5]]);
      const y = track(b, [[64, 1.7], [67, 0.6, ease.inOut], [71, -1.15], [77, -1.15], [79.2, 0, ease.inOut]]);
      const z = track(b, [[64, 12.5], [67, 24.5, ease.inOut], [70, 24.5], [72, 21], [77, 21], [80, 20, ease.soft]]);
      cam.set([x, y, z - kick * 0.22], [x + track(b, [[64, 0.6], [70, 0], [72, 0.6], [77, 0.6], [79, 0]]), y, 0], track(b, [[64, -0.05], [67, 0.02], [72, -0.025], [77, -0.025], [79.2, 0]]), 30);
      key.position.set(x - 8, 10, 14);
      key.target.position.set(x, 0, 0);
      plate.set(b, 71.4, 76.9);
      cam.place(plate, -7.9, -2.35, 17.6, [0, 0.1, 0]);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
