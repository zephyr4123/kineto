import * as THREE from "three";
import { makeCamera } from "../components/camera";
import { cutout, panel } from "../components/cards";
import { type Asset, rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { flakes } from "../components/flakes";
import { word } from "../components/letters";
import { ground, lights, paint, swatch } from "../components/paint";
import { at, B, C, ease, hit, mix, spring } from "../theme";

// 第 112–128 拍：十六支影片一片片展开成两扇翅膀，随拍子扇动；触点拨哪片，哪片就飞到眼前。

type Feather = { key: Asset; tall?: boolean };
const LEFT: Feather[] = [{ key: "vSnugPromo", tall: true }, { key: "vSnugDemo", tall: true }, { key: "vSnugSun", tall: true }, { key: "vKineto" }, { key: "vSpeak1" }, { key: "vSpeak2" }, { key: "vZjcB" }, { key: "vZhandiB" }];
const RIGHT: Feather[] = [{ key: "vSnugAsk", tall: true }, { key: "vSnugTo", tall: true }, { key: "vSnug2k" }, { key: "vVidoc" }, { key: "vSpeak3" }, { key: "vSpeak4" }, { key: "vDyzB" }, { key: "vByrB" }];
/** 被点到眼前的四支：哪一侧、第几片、哪一拍 */
const PICKS = [{ side: 1, i: 2, b: 117 }, { side: -1, i: 6, b: 119 }, { side: 1, i: 6, b: 121 }, { side: -1, i: 3, b: 123 }] as const;

export const wings: SceneDef = {
  id: "wings",
  from: B.wings,
  to: B.letters,
  images: ["groundH", "groundN", "cutCoral", "cutGrey"],
  clips: [...LEFT, ...RIGHT].map((f, i) => ({ key: f.key, from: 111.5, to: 128.3, start: (i * 0.37) % 1.5 })),
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(32);
    const { key } = lights(scene, { span: 18, key: 2.45, fill: 1.5, from: [-7, 10, 17] });
    key.target.position.set(0, 0, 0);
    const wall = ground(s, { width: 130, height: 70, scale: 0.04 });
    wall.mesh.position.z = -7;
    scene.add(wall.mesh);
    const back = paint(s, { thin: "#F3CDBB", thick: "#FFF6EE", scale: 0.2 });
    const make = (list: Feather[], side: 1 | -1) =>
      list.map((f, i) => {
        const w = f.tall ? 3.9 : 7.4, h = f.tall ? 6.93 : 4.16, m = panel(s, s.clip(f.key).texture, w, h, { rag: 0.09, lit: 0.34 });
        const slab = new THREE.Mesh(new THREE.BoxGeometry(w * 0.975, h * 0.96, 0.1), back), g = new THREE.Group();
        slab.position.z = -0.07;
        slab.castShadow = true;
        g.add(m, slab);
        scene.add(g);
        return { g, side, i, tall: f.tall === true, h, n: list.length };
      });
    const feathers = [...make(LEFT, -1), ...make(RIGHT, 1)];
    const coral = cutout(s, s.tex("cutCoral"), 9.6, { hinge: [0.56, 0.62, -1, 1] }), grey = cutout(s, s.tex("cutGrey"), 9.4, { hinge: [0.47, 0.6, 1, 1] });
    scene.add(coral, grey);
    const cream = paint(s, { thin: "#F6DCCB", thick: "#FFF6EE", scale: 0.16, depth: 0.7, rough: 0.42 }), edge = paint(s, { thin: "#7A1A2C", thick: "#A32B3C", scale: 0.2, depth: 0.6 });
    const title = word("十六支影片", "han", { size: 2.1, depth: 0.34, track: 0.2 }, cream, edge);
    const band = swatch(s, title.userData.width + 2.2, 3.1);
    scene.add(title, band);
    const dust = flakes(s, 300, [C.cream, "#FFC9B4", C.red, C.blue, "#DCEFF8"], 0.2);
    scene.add(dust);
    const dab = makeDab(s, 0.42);
    scene.add(dab);
    const home = new THREE.Vector3(), front = new THREE.Vector3(), qh = new THREE.Quaternion(), eu = new THREE.Euler();

    return (b, out) => {
      const flap = Math.sin((b - 112) * Math.PI - 0.6), snap = hit((b - 112) % 2, 0, 0.55), rush = at(b, 126, 2, ease.in), spread = spring(b, 111.7, 0.55, 2.6);
      const cut = wall.u.uCut.value as THREE.Vector4[];
      cut[0].set(-0.42 + (b - 112) * 0.03, Math.sin((b - 112) * 0.4) * 2.5, 1, 2.6);
      wall.shift.set(0.5 + (b - 112) * 0.004, 0.5);
      cam.set([Math.sin((b - 112) * 0.42) * 2.6, -0.4 + Math.sin((b - 112) * 0.3) * 0.8, mix(33, 26.5, at(b, 111.8, 1.8)) - (b - 114) * 0.12 - snap * 0.35 - rush * 21], [0, 0.35 + rush * 0.8, 0], Math.sin((b - 112) * 0.42) * -0.025, 32);

      const lift = Math.sin((b - 112) * Math.PI) * 0.22 + rush * 1.5;
      coral.position.set(-3.4 - rush * 4, -1.1 + lift + mix(-14, 0, at(b, 111.6, 1.1)), 1.3);
      grey.position.set(3.7 + rush * 4, -1 - lift * 0.6 + rush * 2.4 + mix(-14, 0, at(b, 111.72, 1.1)), 1.1);
      coral.rotation.z = 0.07 + flap * 0.035;
      grey.rotation.z = -0.07 - flap * 0.035;
      coral.u.uFlap.value = 0.2 + flap * 0.6;
      grey.u.uFlap.value = 0.2 + flap * 0.6;
      coral.u.uWave.value = b * 2.2;
      grey.u.uWave.value = b * 2.2 + 2;

      feathers.forEach((f) => {
        // 角度从近乎竖直排到斜下，像翅膀的飞羽；越外侧越滞后
        const t = f.i / (f.n - 1), lag = Math.sin((b - 112) * Math.PI - 0.6 - t * 1.1), grow = spring(b, 111.65 + f.i * 0.05, 0.55, 2.6);
        const ang = mix(1.42, mix(1.36, -0.62, t) + lag * 0.1, Math.min(1.15, spread) * grow), reach = (f.tall ? 6.6 : 7.1) * grow + (1 - t) * 0.6;
        const fold = f.side * (0.12 + 0.3 * lag * (0.5 + t * 0.5) - rush * 1.05);
        home.set(f.side * (2.5 + Math.cos(ang) * reach), -0.6 + Math.sin(ang) * reach, -1.6 - t * 1.9 + f.i * 0.12 + Math.abs(Math.sin(fold)) * 2.4 + rush * 6);
        eu.set(0, -fold, f.side * (f.tall ? ang - Math.PI / 2 : ang) * (f.tall ? 1 : 0.92));
        qh.setFromEuler(eu);
        f.g.position.copy(home);
        f.g.quaternion.copy(qh);
        f.g.scale.setScalar(Math.max(0.001, Math.min(1, grow)));
        const pick = PICKS.find((p) => p.side === f.side && p.i === f.i);
        if (pick) {
          const on = at(b, pick.b, 0.75, ease.inOut), off = at(b, pick.b + 1.72, 0.62, ease.in), k = on * (b > pick.b + 2.4 ? 0 : 1);
          front.set(0, 0.35, 9.4).add(new THREE.Vector3(cam.c.position.x * 0.36, 0, 0));
          if (b <= pick.b + 2.35) {
            f.g.position.lerp(front, k);
            f.g.position.y += Math.sin(on * Math.PI) * 1.6;
            f.g.position.x += off * f.side * -19;
            f.g.position.z += off * 5;
            f.g.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.sin((b - pick.b) * 1.1) * 0.12, off * f.side * -0.7)), k);
            f.g.scale.setScalar(1 + 0.24 * k);
          } else f.g.scale.setScalar(spring(b, pick.b + 2.4, 0.8, 3));
        }
      });

      title.position.set(-title.userData.width / 2 + 0.2, -4.75, 5.2);
      title.userData.letters.forEach((l, i) => {
        const k = spring(b, 113 + i * 0.12, 0.95, 3.6), off = at(b, 116.2 + i * 0.05, 0.7, ease.in);
        l.position.set(l.userData.x, mix(-6, 0, k) - off * 6, 0);
        l.rotation.x = mix(-1.3, 0, k);
        l.visible = b > 113 + i * 0.12 && b < 117.4;
      });

      band.position.set(0, -4.05, 4.7);
      band.grow(at(b, 112.75, 0.8, ease.soft) * (1 - at(b, 116.5, 0.5, ease.in)));

      dust.at(b - 111.95, (i, t, o) => {
        if (t < 0) return false;
        const life = 5 + 3 * rnd(i, 3), w = (t + rnd(i, 4) * life * (t > 3 ? 1 : 0)) % life, a = rnd(i, 7) * Math.PI * 2, sp = 6 + 16 * rnd(i, 8), k = (1 - Math.exp(-w * 1.2)) / 1.2;
        o.position.set(Math.cos(a) * sp * k * 1.6, Math.sin(a) * sp * k - 0.5 * w * w, -3 + rnd(i, 9) * 15 * k);
        o.rotation.set(w * 4 * rnd(i, 10), w * 5 * rnd(i, 11), a + w * 2);
        o.scale.multiplyScalar(Math.min(1, (life - w) * 1.5));
        return true;
      });

      const next = PICKS.find((p) => b < p.b + 0.5) ?? PICKS[3], tgt = feathers.find((f) => f.side === next.side && f.i === next.i)!;
      const arrive = at(b, next.b - 0.95, 0.9, ease.soft), prev = PICKS[PICKS.indexOf(next) - 1];
      const fx = prev ? -prev.side * -9 : 0, tp = tgt.g.position;
      dab.set(mix(prev ? fx : 0, tp.x, arrive), mix(prev ? -3 : -9, tp.y, arrive), tp.z + 0.3 + (1 - pressAt(b, next.b)) * 1.6, { press: pressAt(b, next.b), since: b - next.b, size: 1.2, show: at(b, next.b - 0.95, 0.25) * (1 - at(b, next.b + 0.35, 0.3)) });
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
