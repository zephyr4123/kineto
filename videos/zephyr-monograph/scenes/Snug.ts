import * as THREE from "three";
import { art, layer, spot } from "../components/art";
import { makeCamera } from "../components/camera";
import { rnd, type SceneDef } from "../components/core";
import { makeDab, pressAt } from "../components/dab";
import { flakes } from "../components/flakes";
import { nameplate, tag } from "../components/letters";
import { ground, lights } from "../components/paint";
import { CUTS } from "../data/art";
import { at, B, C, clamp01, ease, hit, hits, mix, spring, track } from "../theme";

// 第 48–64 拍：茅屋的门是一部手机，Mac 的画面在里面缩成一条；触点一按，茅屋立成神殿，画面铺满整屏。
// 镜头推到手机前，手机从此停在正中不动，四周的天地每两拍换一幅：举着它的手、向日葵、相触的两只手、铺红布的桌。

const FULL = 17.4;
/** 神殿一幅里手机的位置（占整幅） */
const GATE = [0.4931, 0.624, 0.1875, 0.5658] as const;
/** 换天地的拍 */
const TURN = [55, 57, 59, 61] as const;
/** 每幅天地旁的标签：[文字, 字高, 横、纵位置]，位置按手机与平板让出的空处排 */
const TAGS = [
  [["专属屏幕", 1.12, -7.35, 0.75], ["785 款手机", 0.72, -7.45, -0.95], ["46 款平板", 0.72, -7.45, -2.35]],
  [["向日葵", 1.12, 3.9, 0.55], ["官方适配", 0.72, 3.95, -1.15]],
  [["连连控", 1.12, -7.35, 0.55], ["两种模式", 0.72, -7.3, -1.15]],
  [["ToDesk 版", 1.12, -7.35, 3.05], ["App 资源库", 0.72, -0.85, 3.12]],
] as const;

export const snug: SceneDef = {
  id: "snug",
  from: B.snug,
  to: B.speakmore,
  images: ["groundH", "groundN", "artSnugA", "artSnugB", "artSnugMap", "artSea", "cutTemple", "cutOldMan", "cutOldWoman", "cutHandPhone", "cutSunflowers", "cutPhone", "cutHandUp", "cutHandDown", "cutTablet", "cutPhoneT", "cutCloth"],
  clips: [
    { key: "vPhPromo", from: 48, to: 57.6, start: 0, rate: 0.55 },
    { key: "vPhSun", from: 56.9, to: 59.6, start: 0.2 },
    { key: "vPhAsk", from: 58.9, to: 61.6, start: 0, rate: 0.6 },
    { key: "vPhTo", from: 60.9, to: 64, start: 0, rate: 0.5 },
    { key: "vTabTo", from: 60.9, to: 64, start: 0 },
  ],
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 17, key: 2.45, fill: 1.5, from: [-8, 10, 15] });
    const promo = s.clip("vPhPromo").texture;

    // 第一幕：同一幅画的前后两态，天地在后，屋与人在前
    const first = new THREE.Group();
    const hut = art(s, s.tex("artSnugA"), FULL, {
      relief: 1.4,
      lit: 0.45,
      into: { map: s.tex("artSnugB"), order: s.tex("artSnugMap") },
      panes: [{ quad: [[0.3993, 0.3411], [0.5868, 0.3411], [0.5868, 0.9069], [0.3993, 0.9069]], map: promo }],
      uniforms: { uFit: { value: 0 } },
      head: "uniform float uFit;",
      // 画面起初缩在中间一条，按下后撑满
      color: "{ vec3 h = uQuad0 * vec3(q, 1.); vec2 w = h.xy / h.z; float half_ = mix(.085, .52, uFit); if (screen > 0.) { vec2 z = vec2(w.x, mix((w.y - .5) / .17 + .5, w.y, uFit)); shot = abs(w.y - .5) < half_ ? texture2D(uShot0, clamp(z, .002, .998)).rgb * screen * uOn[0] : vec3(.012, .01, .012) * screen; P = mix(P, vec3(0.), screen * step(.5, uOn[0])); } }",
    });
    const sea = art(s, s.tex("artSea"), FULL * 1.12, { cast: false, relief: 1.4 });
    sea.position.z = -4.2;
    const temple = layer(s, s.tex("cutTemple"), FULL, { meta: CUTS.cutTemple, panes: [{ quad: CUTS.cutTemple.panes[0], map: promo }], relief: 1.5, lit: 0.45 });
    const man = layer(s, s.tex("cutOldMan"), FULL * 0.965, { meta: CUTS.cutOldMan, sway: 0.004 }), woman = layer(s, s.tex("cutOldWoman"), FULL * 0.965, { meta: CUTS.cutOldWoman, sway: 0.004 });
    man.position.z = woman.position.z = 0.75;
    first.add(sea, hut, temple, man, woman);
    scene.add(first);
    const plate = nameplate(s, "Snug", "远程 Mac 的显示与操作增强", { size: 2.5, note: 0.8 });
    scene.add(plate);

    // 第二幕：手机不动，天地更换。每组按“手机屏幕居中、屏高相同”对齐
    const wall = ground(s, { scale: 0.05 });
    scene.add(wall.mesh);
    const SCREEN = 7.3, world = (screenHeight: number, meta: { size: readonly [number, number] }, cx: number, cy: number) => {
      const full = SCREEN / screenHeight;
      return { full, off: spot(meta, full, cx, cy).multiplyScalar(-1) };
    };
    const w0 = world(0.5306, CUTS.cutHandPhone, 0.4995, 0.3285), w1 = world(0.42, CUTS.cutSunflowers, 0.4863, 0.3903), w2 = world(0.418, CUTS.cutPhone, 0.4946, 0.4538), w3 = world(0.2142, CUTS.cutPhoneT, 0.7715, 0.4723);
    const put = (g: THREE.Group, m: THREE.Mesh, w: typeof w0, z = 0) => {
      m.position.copy(w.off);
      m.position.z = z;
      g.add(m);
      return m;
    };
    const groups = [0, 1, 2, 3].map(() => {
      const g = new THREE.Group();
      scene.add(g);
      return g;
    });
    const held = layer(s, s.tex("cutHandPhone"), w0.full, { meta: CUTS.cutHandPhone, panes: [{ quad: CUTS.cutHandPhone.panes[0], map: promo }], relief: 1.4 });
    put(groups[0], held, w0);
    const bloom = layer(s, s.tex("cutSunflowers"), w1.full, { meta: CUTS.cutSunflowers, panes: [{ quad: CUTS.cutSunflowers.panes[0], map: s.clip("vPhSun").texture }], relief: 1.4 });
    put(groups[1], bloom, w1);
    const touch = layer(s, s.tex("cutPhone"), w2.full, { meta: CUTS.cutPhone, panes: [{ quad: CUTS.cutPhone.panes[0], map: s.clip("vPhAsk").texture }], relief: 1.2 }), handUp = layer(s, s.tex("cutHandUp"), w2.full, { meta: CUTS.cutHandUp }), handDown = layer(s, s.tex("cutHandDown"), w2.full, { meta: CUTS.cutHandDown });
    put(groups[2], touch, w2);
    put(groups[2], handUp, w2, 0.9);
    put(groups[2], handDown, w2, 0.9);
    const small = 0.74, tableTop = layer(s, s.tex("cutCloth"), w3.full * small, { meta: CUTS.cutCloth, sway: 0.002 }), tabletM = layer(s, s.tex("cutTablet"), w3.full * small, { meta: CUTS.cutTablet, panes: [{ quad: CUTS.cutTablet.panes[0], map: s.clip("vTabTo").texture }] }), phoneT = layer(s, s.tex("cutPhoneT"), w3.full * small, { meta: CUTS.cutPhoneT, panes: [{ quad: CUTS.cutPhoneT.panes[0], map: s.clip("vPhTo").texture }] });
    const w3s = { full: w3.full * small, off: spot(CUTS.cutPhoneT, w3.full * small, 0.6, 0.5).multiplyScalar(-1) };
    w3s.off.y -= 1.35;
    put(groups[3], tableTop, w3s);
    put(groups[3], tabletM, w3s, 0.3);
    put(groups[3], phoneT, w3s, 0.5);
    const tags = TAGS.map((group) =>
      group.map(([text, size, x, y]) => {
        const t = tag(s, text, size);
        scene.add(t);
        return { t, x, y };
      }),
    );
    const petals = flakes(s, 260, ["#F9B24A", "#F2644A", "#FFD27A", C.cream, "#CF3A2B", "#58B4DC"], 0.24), dab = makeDab(s, 0.46);
    scene.add(petals, dab);

    const gate = spot({ size: [2304, 1536] }, FULL, GATE[0], GATE[1]);
    return (b, out) => {
      // 第一幕
      const rise = at(b, 50, 1.9, ease.soft), full = spring(b, 50.6, 0.8, 4.6), first2 = b < TURN[0];
      first.visible = first2;
      hut.u.uLife.value = rise;
      hut.u.uOn.value[0] = 1;
      hut.u.uFit.value = clamp01(full);
      // 立柱成形后，换成能分层的那一组
      const split = b > 52.2;
      hut.visible = !split;
      sea.visible = temple.visible = man.visible = woman.visible = split;
      const bob = hits(b, [53, 54], 0.25);
      temple.position.z = -0.4 + bob * 0.2;
      man.u.uWave.value = b * 2;
      woman.u.uWave.value = b * 2 + 1.5;
      man.rotation.z = -0.012 * Math.sin(b * 3);
      woman.rotation.z = 0.012 * Math.sin(b * 3 + 1);

      // 第二幕：底色轮换，画从侧面或下方顶进来，把上一幅挤走
      wall.mesh.visible = b > TURN[0] - 0.02;
      wall.mesh.position.set(gate.x, gate.y, -4);
      const n = TURN.filter((t) => b >= t).length - 1, cut = wall.u.uCut.value as THREE.Vector4[], tap = (wall.u.uTap.value as THREE.Vector4[])[0];
      cut[0].set(0, n % 2 === 1 || n < 0 ? 90 : -90, 1, 1);
      tap.set(gate.x, gate.y, n > 0 ? at(b, TURN[n], 1.1, ease.soft) * 20 : 0, n > 0 ? 1 : 0);
      if (n > 0) cut[0].y = n % 2 === 1 ? -90 : 90;
      groups.forEach((g, i) => {
        const on = TURN[i], off = TURN[i + 1] ?? 63.1, k = i === 0 ? 1 : spring(b, on, 0.85, 5), gone = i === 3 ? 0 : at(b, off, 0.55, ease.in);
        g.visible = b >= on && b < off + (i === 3 ? 3 : 0.55);
        const from = [[0, 0], [0, -17], [19, 3], [0, 15]][i], to = [[0, -17], [-20, 2], [0, -16], [0, 0]][i];
        g.position.set(gate.x + (1 - k) * from[0] + gone * to[0], gate.y + (1 - k) * from[1] + gone * to[1], 0.2 + i * 0.25 + (1 - k) * 2.5);
        g.rotation.z = (1 - k) * [0, 0.25, -0.3, 0.1][i] + gone * [0.3, -0.35, 0.2, 0][i] + 0.012 * Math.sin(b * 1.7 + i);
      });
      // 两只手探向手机，指尖同时碰到
      const reach = spring(b, 59.35, 0.8, 4.2), knock = hit(b, 60, 0.25) * 0.35;
      handUp.position.set(w2.off.x + (1 - reach) * 7 + knock * 0.4, w2.off.y + (1 - reach) * 6 + knock * 0.4, 0.9);
      handDown.position.set(w2.off.x - (1 - reach) * 7 - knock * 0.4, w2.off.y - (1 - reach) * 6 - knock * 0.4, 0.9);
      // 红布被一把抽走，掀向镜头
      const yank = at(b, 63.05, 1.03, ease.in);
      tableTop.position.set(w3s.off.x, w3s.off.y + yank * 9, yank * 13);
      tableTop.rotation.set(-yank * 0.9, 0, yank * 0.5);
      tableTop.u.uWave.value = b * 1.5 + yank * 8;
      for (const [m, i] of [[tabletM, 0], [phoneT, 1]] as const) m.position.set(w3s.off.x + yank * (i ? 5 : -6), w3s.off.y + yank * yank * 6, 0.3 + i * 0.2 + yank * 3);

      tags.forEach((group, i) =>
        group.forEach(({ t, x, y }, j) => {
          t.set(b, TURN[i] + 0.08 + j * 0.12, (TURN[i + 1] ?? 62.95) + 0.06);
          cam.place(t, x, y, 17.4, [0, i === 1 ? -0.08 : 0.08, 0]);
        }),
      );

      // 触点：按亮门里的手机，拨一下画面，之后每次落在屏上换一幅天地
      const presses = [50, 52.6, 53.6, ...TURN], pr = Math.max(...presses.map((t) => pressAt(b, t))), last = presses.filter((t) => b >= t).pop() ?? 40;
      const swipe = (t: number) => (b > t && b < t + 0.6 ? ease.soft((b - t) / 0.6) * 2.4 : b >= t + 0.6 && b < t + 1 ? 2.4 * (1 - ease.soft((b - t - 0.6) / 0.4)) : 0);
      const inn = at(b, 48.9, 0.95, ease.soft), away = at(b, 62.2, 0.7, ease.in);
      dab.set(gate.x + mix(8, 0.35, inn) + away * 10, gate.y + mix(-7, -0.6, inn) + swipe(52.6) + swipe(53.6) - away * 5, 1.6 + (1 - pr) * 0.9, { press: pr, since: b - last, size: b > 54.4 ? mix(1, 0.8, at(b, 54.4, 0.5)) : 1, show: at(b, 48.9, 0.3) * (1 - away) });

      petals.at(b, (i, t, o) => {
        const c = i % 4, on = [50, TURN[1], TURN[2], 63.05][c], v = t - on;
        if (v < 0 || v > 2.2) return false;
        const a = rnd(i, 7) * Math.PI * 2, sp = 4 + 11 * rnd(i, 8), k = (1 - Math.exp(-v * 1.6)) / 1.6;
        o.position.set(gate.x + Math.cos(a) * sp * k * 1.5, gate.y + Math.sin(a) * sp * k - v * v * 0.9, -1.4 + 11 * rnd(i, 9) * k);
        o.rotation.set(v * 4 + i, v * 5 * rnd(i, 11), a);
        o.scale.multiplyScalar(1 - v / 2.5);
        return true;
      });

      // 镜头：从屋墙退开 → 看全 → 推向手机，停在正中
      const back = at(b, 48, 1.5, ease.out), push = at(b, 53.4, 1.62, ease.inOut), shake = hit(b, 51.5, 0.35) * 0.5, tick = TURN.reduce((m, t) => m + hit(b, t, 0.28), 0);
      const z = mix(mix(2.2, 23.6 - 0.35 * (b - 49), back), 19.6 - 0.07 * (b - 55), push) - tick * 0.7;
      const x = mix(mix(-6.2, 0.2, back), gate.x, push) + 0.5 * Math.sin((b - 55) * 0.6) * push, y = mix(mix(-1.6, -0.35, back), gate.y - 0.1, push) + 0.25 * Math.sin((b - 55) * 0.8) * push;
      cam.set([x + shake * Math.sin(b * 41) * 0.5, y + shake * Math.cos(b * 38) * 0.5, z], [mix(x, gate.x, push), mix(y, gate.y, push), 0], track(b, [[48, 0.2], [49.6, 0, ease.out], [55, 0], [57, 0.025], [59, -0.025], [61, 0.02], [64, -0.05]]), 30);
      key.position.set(x - 8, 10, 15);
      key.target.position.set(x, 0, 0);
      plate.set(b, 51, 53.7);
      cam.place(plate, -8.35, -2.5, 18.6, [0, 0.1, 0]);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
