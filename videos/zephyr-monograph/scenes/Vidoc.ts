import * as THREE from "three";
import { art, layer, project, spot } from "../components/art";
import { makeCamera } from "../components/camera";
import type { Asset, SceneDef } from "../components/core";
import { type Flight, makeButterfly, pressAt, route, type Stop, WINGS } from "../components/butterfly";
import { nameplate, tag } from "../components/letters";
import { ground, lights, paint, swatch } from "../components/paint";
import { CUTS, PAINTINGS, WAVE } from "../data/art";
import { at, B, C, clamp01, ease, hits, KICKS, mix, spring, track } from "../theme";

// 第 80–96 拍：从水里的倒影倒着进场，翻过身来才看见岸上是原片、水中是复刻，两边同步放着；蝴蝶每点一下指尖下的水面换一对。
// 随后岸上那支按秒剥成四十五张，摊成一墙；抽出一张看原画面；再排成一条，底下是它的声音。镜头沿这条走到头，进入网站。

const FULL = 18.6;
const PAIRS = [
  { a: "pairZjcA", b: "pairZjcB", on: 80, title: "紫禁城", from: "原片 @一方禁行X", to: "复刻" },
  { a: "pairZhandiA", b: "pairZhandiB", on: KICKS[23], title: "战地 1", from: "原片 @超级无敌权限大王", to: "复刻" },
  { a: "pairDyzA", b: "pairDyzB", on: KICKS[25], title: "大远征", from: "原片 @大贤者贝利萨留考尔", to: "复刻" },
  { a: "pairByrA", b: "pairByrB", on: KICKS[27], title: "冰与熔", from: "参考片 @一帧宇宙", to: "新作" },
] as const satisfies readonly { a: Asset; b: Asset; on: number; title: string; from: string; to: string }[];
/** 剥成一墙、抽出一张、排成一条 */
const PEEL = KICKS[29], PICK = KICKS[31], ROW = KICKS[33];
const COLS = 9, ROWS = 5, N = COLS * ROWS, CHOSEN = 31;
/** 时间线上一秒多宽 */
const SEC = 2.5;

export const vidoc: SceneDef = {
  id: "vidoc",
  from: B.vidoc,
  to: B.site,
  images: ["groundH", "groundN", "artVidoc", "sheetSeconds", "cutLady", ...WINGS],
  clips: PAIRS.flatMap((p, i) => [p.a, p.b].map((key) => ({ key, from: p.on, to: (PAIRS[i + 1]?.on ?? PEEL) + 1, start: 0.3, hold: 1 }))),
  peeks: { id: "site", from: 93.4 },
  build: (s) => {
    const scene = new THREE.Scene(), cam = makeCamera(30);
    const { key } = lights(scene, { span: 18, key: 2.4, fill: 1.55, from: [-7, 9, 15] });

    // 画心之外按镜像接着铺，镜头翻身时四角不会露空
    const water = s.tex("artVidoc"), big = new THREE.PlaneGeometry(FULL * 1.5 * 2, FULL * 2), uv = big.attributes.uv;
    water.wrapS = water.wrapT = THREE.MirroredRepeatWrapping;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 - 0.5, uv.getY(i) * 2 - 0.5);
    const [top, low] = PAINTINGS.artVidoc.panes, tip = new THREE.Vector2(0.463, 0.452), clip = (k: Asset) => ({ value: s.clip(k).texture });
    const lake = art(s, water, FULL, {
      geometry: big,
      relief: 1.4,
      lit: 0.4,
      cast: false,
      uniforms: {
        uTop: { value: project(top) },
        uLow: { value: project(low) },
        uTip: { value: tip },
        uRip: { value: PAIRS.map(() => -1) },
        uNow: { value: 0 },
        uWipe: { value: 9 },
        uSoft: { value: 0 },
        ...Object.fromEntries(PAIRS.flatMap((p, i) => [[`uA${i}`, clip(p.a)], [`uB${i}`, clip(p.b)]])),
      },
      head: `uniform mat3 uTop, uLow; uniform vec2 uTip; uniform float uRip[4]; uniform float uNow, uWipe; ${PAIRS.map((_, i) => `uniform sampler2D uA${i}, uB${i};`).join(" ")}
        vec3 filmA(float k, vec2 p){ ${PAIRS.map((_, i) => `if (k < ${i}.5) return texture2D(uA${i}, p).rgb;`).join(" ")} return vec3(0.); }
        vec3 filmB(float k, vec2 p){ ${PAIRS.map((_, i) => `if (k < ${i}.5) return texture2D(uB${i}, p).rgb;`).join(" ")} return vec3(0.); }`,
      warp: `if (q.y < .452) { float deep = smoothstep(0., .25, .452 - q.y);
        q.x += (sin(q.y * 118. + uWave * 4.) * .0011 + sin(q.y * 43. - uWave * 2.6) * .0016) * (.35 + deep);
        for (int i = 0; i < 4; i++) if (uRip[i] > 0.) { vec2 e = (q - uTip) * vec2(1.5, 2.4); float r = length(e) + 1e-4, front = uRip[i] * .42, k = exp(-pow((r - front) / .09, 2.)) * exp(-uRip[i] * .9); q += e / r * sin((r - front) * 70.) * k * .016; } }`,
      color: `{ float n = texture2D(uGH, q * vec2(2.2, 4.)).r - .5, d = length((q - uTip) * vec2(1.5, 1.2)) + n * .12, k = d < uWipe ? uNow : max(0., uNow - 1.); bool water = q.y < .452;
        vec3 h = (water ? uLow : uTop) * vec3(q, 1.); vec2 w = h.xy / h.z;
        if (w.x > -.02 && w.x < 1.02 && w.y > -.02 && w.y < 1.02) { screen = smoothstep(.26, .1, ink); vec2 c = clamp(w, .002, .998);
          shot = (water ? filmB(k, vec2(c.x, .5 + (.5 - c.y) * .8387)) * .93 : filmA(k, c)) * screen; P *= 1. - screen; }
        P += vec3(1., .85, .75) * exp(-pow((d - uWipe) / .012, 2.)) * .5 * step(uWipe, 2.);
        if (water) for (int i = 0; i < 4; i++) if (uRip[i] > 0.) { float r = length((q - uTip) * vec2(1.5, 2.4)); P += vec3(.5) * exp(-pow((r - uRip[i] * .42) / .012, 2.)) * exp(-uRip[i] * 1.3); } }`,
    });
    scene.add(lake);
    const paneAt = spot(PAINTINGS.artVidoc, FULL, 0.3229, 0.2904), reflect = spot(PAINTINGS.artVidoc, FULL, 0.3229, 0.7386), finger = spot(PAINTINGS.artVidoc, FULL, tip.x, 1 - tip.y);
    const captions = PAIRS.map((p) => {
      const g = { title: tag(s, p.title, 1.1), from: tag(s, p.from, 0.82), to: tag(s, p.to, 0.95) };
      g.title.position.set(-12.6, 5.45, 0.5);
      g.from.position.set(-12.6, 0.95, 0.5);
      g.to.position.set(-12.6, -6.45, 0.5);
      scene.add(g.title, g.from, g.to);
      return g;
    });
    const plate = nameplate(s, "Vidoc", "Agent 视频精读", { size: 2.7, note: 0.8 });
    scene.add(plate);

    // 一秒一张
    const wall = ground(s, { width: 90, height: 46, scale: 0.05 });
    (wall.u.uCut.value as THREE.Vector4[])[0].set(0, -999, 1, 1);
    scene.add(wall.mesh);
    const TW = 2.36, TH = TW / 1.7778, tileGeo = new THREE.BoxGeometry(TW, TH, 0.09), slot = new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: N }, (_, i) => [(i % COLS) / COLS, 1 - (Math.floor(i / COLS) + 1) / ROWS]).flat()), 2);
    tileGeo.setAttribute("slot", slot);
    const sheet = s.tex("sheetSeconds"), tileMat = new THREE.MeshStandardMaterial({ roughness: 0.6, envMap: s.env, envMapIntensity: 0.25 });
    tileMat.onBeforeCompile = (sh) => {
      sh.uniforms.uSheet = { value: sheet };
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 slot; varying vec2 vT; varying float vFace; varying vec2 vRaw;").replace("#include <begin_vertex>", `#include <begin_vertex>\n vRaw = uv; vT = slot + (uv * .984 + .008) / vec2(${COLS}., ${ROWS}.); vFace = normal.z;`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D uSheet; varying vec2 vT, vRaw; varying float vFace; float gEdge = 0.;")
        .replace("#include <map_fragment>", "vec3 pic = texture2D(uSheet, vT).rgb; float front = step(.5, vFace); vec2 ed = min(vRaw, 1. - vRaw) * vec2(1.7778, 1.); gEdge = front * smoothstep(.03, .04, min(ed.x, ed.y)); diffuseColor.rgb = mix(vec3(1., .86, .76), vec3(0.), gEdge);")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = pic * gEdge;");
    };
    const tiles = new THREE.InstancedMesh(tileGeo, tileMat, N);
    tiles.castShadow = true;
    tiles.frustumCulled = false;
    scene.add(tiles);

    // 声音：160 根颜料柱，与上面的画面按时间对齐
    const BARS = WAVE.length, LONG = N * SEC, bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), paint(s, { thin: "#D9CFCF", thick: "#FFFFFF", scale: 0.25, depth: 0.7 }), BARS);
    bars.castShadow = bars.receiveShadow = true;
    bars.frustumCulled = false;
    scene.add(bars);
    const cream = new THREE.Color(C.cream), hot = new THREE.Color("#F2543A"), tint = new THREE.Color();
    const marks = Array.from({ length: 7 }, (_, i) => {
      const sec = CHOSEN - 6 + i * 3, t = tag(s, `0:${String(sec).padStart(2, "0")}`, 0.6), line = swatch(s, 4.4 - 1.3 * ((i * 0.618) % 1), 0.5, "#E8D3CB", "#FFF3E9");
      scene.add(t, line);
      return { sec, t, line };
    });
    const labels = [tag(s, "逐秒拼图", 1.15), tag(s, "原画面取帧", 0.9), tag(s, "声音图表", 1.05), tag(s, "语音转写", 1.05)];
    scene.add(...labels);

    const baseX = paneAt.x - CHOSEN * SEC, endX = baseX + LONG, lady = layer(s, s.tex("cutLady"), 11.4, { meta: CUTS.cutLady, relief: 1.4 }), hold = spot(CUTS.cutLady, 11.4, 0.706, 0.4);
    const DOOR = 4.6, doorAt = new THREE.Vector3(endX + 6.2, paneAt.y + 0.4, 1), door = new THREE.Mesh(new THREE.PlaneGeometry(DOOR * 1.77778, DOOR), new THREE.MeshBasicMaterial({ toneMapped: false })), frame = new THREE.Mesh(new THREE.BoxGeometry(DOOR * 1.77778 + 0.42, DOOR + 0.42, 0.3), paint(s, { thin: "#7A1A2C", thick: "#B23A44", scale: 0.2, depth: 0.7 }));
    frame.castShadow = true;
    frame.position.copy(doorAt).setZ(doorAt.z - 0.17);
    door.position.copy(doorAt);
    lady.position.set(doorAt.x + (DOOR * 1.7778) / 2 - hold.x - 0.5, doorAt.y - hold.y - 0.3, doorAt.z + 0.25);
    scene.add(lady, door, frame);
    const fly = makeButterfly(s, 1.25);
    scene.add(fly);
    /** 时间线走到哪一秒 */
    const second = (b: number) => track(b, [[ROW, CHOSEN + 0.5], [ROW + 1.1, CHOSEN + 3.2, ease.line], [94.75, N + 0.2, ease.inOut], [96, N + 1]]);
    // 停在指尖，每换一对点一下水；飞到岸上那块屏；躲开抽出的那张；末了沿着时间线飞，走到哪儿柱子染到哪儿
    const TOUCH = [82.54, ...PAIRS.slice(1).map((x) => x.on)], shore = route([
      [81.4, finger.x + 9, finger.y + 7, 6],
      ...TOUCH.flatMap((t, i): Stop[] => [[t, finger.x + 0.1, finger.y + 0.1, 0.9, 0.5], ...(i < 3 ? ([[t + 1.05, finger.x + (i % 2 ? -1.3 : 1.6), finger.y + 2.1, 2.2]] as const) : [])]),
      [PEEL, paneAt.x, paneAt.y, 1.5, 0.12],
      [PEEL + 0.9, paneAt.x + 5.2, paneAt.y - 2.4, 4.4],
      [PICK, paneAt.x + 0.9, paneAt.y - 1.9, 2.4, 0.05],
      [PICK + 0.7, paneAt.x + 5.4, paneAt.y - 1.6, 8.6],
      [ROW, paneAt.x + 1.25, paneAt.y - 0.6, 3.4, 0],
    ]);
    const path: Flight = (b) => {
      const p0 = shore(b), read = at(b, ROW + 0.05, 0.85, ease.soft);
      return [mix(p0[0], baseX + second(b) * SEC + 0.5, read), mix(p0[1], paneAt.y - 1.05 + 0.35 * Math.sin(b * 3.1), read), mix(p0[2], 2.6, read)];
    };

    const o = new THREE.Object3D(), p = new THREE.Vector3();
    return (b, out) => {
      const now = PAIRS.filter((x) => b >= x.on).length - 1, wet = b < PEEL + 1.2;
      lake.visible = wet;
      lake.u.uWave.value = b;
      lake.u.uNow.value = now;
      lake.u.uWipe.value = now === 0 ? 9 : at(b, PAIRS[now].on, 0.85, ease.soft) * 1.7;
      PAIRS.forEach((x, i) => ((lake.u.uRip.value as number[])[i] = i === 0 ? b - 82.54 : b - x.on));
      const drop = at(b, PEEL + 0.05, 1.1, ease.in);
      lake.position.set(0, -26 * drop, -8 * drop);
      lake.rotation.x = -0.5 * drop;
      captions.forEach((g, i) => {
        const on = i === 0 ? 82.1 : PAIRS[i].on + 0.05, off = (PAIRS[i + 1]?.on ?? PEEL - 0.1) - 0.02;
        g.title.set(b, on, off);
        g.from.set(b, on + 0.08, off);
        g.to.set(b, on + 0.16, off);
      });

      // 四十五张：岸上那块屏 → 一墙 → 一条
      const peel = b >= PEEL;
      wall.mesh.visible = peel;
      tiles.visible = peel;
      const row = at(b, ROW, 0.95, ease.inOut), beatHit = hits(b, KICKS, 0.2);
      if (peel) {
        for (let i = 0; i < N; i++) {
          const c = i % COLS, r = Math.floor(i / COLS), gx = c - (COLS - 1) / 2, gy = (ROWS - 1) / 2 - r, far = Math.hypot(gx, gy);
          const open = spring(b, PEEL + far * 0.045, 0.7, 4.4), pw = 14.07 / COLS, k = i === CHOSEN ? spring(b, PICK, 0.75, 4.8) * (1 - row) : 0, wave = Math.sin(b * 1.7 + gx * 0.7 + gy * 0.9);
          p.set(paneAt.x + gx * mix(pw, TW + 0.22, open), paneAt.y + gy * mix(7.92 / ROWS, TH + 0.24, open), 0.2 + open * (1.1 + 0.035 * gx * gx + 0.12 * wave));
          const push = b > PICK ? (1 - row) * spring(b, PICK, 0.75, 4.8) * Math.exp(-far * 0.35) * 0.9 : 0;
          if (far > 0) p.add(o.position.set((gx / far) * push, (gy / far) * push, -push));
          o.position.set(mix(p.x, baseX + (i + 0.5) * SEC, row), mix(p.y, paneAt.y + 1.95, row) + Math.sin(row * Math.PI) * gy * 0.7, mix(p.z, 1.2, row) + Math.sin(row * Math.PI) * (2 + (i % 3)));
          o.rotation.set(0.05 * wave * open, -gx * 0.045 * open * (1 - row) + Math.sin(row * Math.PI) * 0.9, 0.018 * wave * open);
          o.scale.set(mix(pw / TW, 1, open), mix(7.92 / ROWS / TH, 1, open), 1);
          if (k > 0) {
            o.position.lerp(p.set(paneAt.x, paneAt.y - 0.2, 7.5), k);
            o.scale.setScalar(mix(1, 3.3, k));
            o.rotation.set(0, 0.06 * Math.sin(b * 1.8) * k + Math.PI * 2 * at(b, PICK, 0.75, ease.soft), 0);
          }
          o.updateMatrix();
          tiles.setMatrixAt(i, o.matrix);
        }
        tiles.instanceMatrix.needsUpdate = true;
      }

      // 时间线：走到哪一秒，柱子染到哪一秒
      const go = second(b), head = baseX + go * SEC;
      bars.visible = b > ROW;
      if (bars.visible) {
        for (let i = 0; i < BARS; i++) {
          const sec = ((i + 0.5) / BARS) * N, near = Math.abs(sec - go), k = spring(b, ROW + 0.25 + Math.abs(sec - CHOSEN) * 0.022, 0.9, 5), h = Math.max(0.03, WAVE[i] ** 0.8 * 3.7 * k * (1 + 0.22 * beatHit * Math.exp(-near * 0.3)));
          o.position.set(baseX + sec * SEC, paneAt.y - 3 + h / 2, 0.9);
          o.rotation.set(0, 0, 0);
          o.scale.set(0.44, h, 0.5);
          o.updateMatrix();
          bars.setMatrixAt(i, o.matrix);
          bars.setColorAt(i, tint.copy(cream).lerp(hot, clamp01((go - sec) * 2 + 0.5)));
        }
        bars.instanceMatrix.needsUpdate = true;
        bars.instanceColor!.needsUpdate = true;
      }
      marks.forEach(({ sec, t, line }, i) => {
        const on = ROW + 0.45 + Math.max(0, i * 0.12), x = baseX + sec * SEC;
        t.position.set(x, paneAt.y - 4.35, 1);
        t.set(b, on, 97);
        line.position.set(x + 4.6, paneAt.y - 4.13, 0.95);
        line.grow(at(b, on + 0.12, 0.6, ease.soft));
      });
      labels[0].set(b, PEEL + 0.35, PICK - 0.05);
      labels[1].set(b, PICK + 0.2, ROW - 0.05);
      labels[2].set(b, ROW + 0.5, 94.4);
      labels[3].set(b, ROW + 0.72, 94.4);

      const portal = b > 93.4;
      lady.visible = door.visible = frame.visible = portal;
      if (portal) (door.material as THREE.MeshBasicMaterial).map = s.peek("site", Math.max(b, B.site));

      const taps = [...TOUCH, PEEL, PICK, ROW], last = taps.filter((t) => b >= t).pop() ?? 60;
      fly.fly(b, path, { press: Math.max(...taps.map((t) => pressAt(b, t))), since: b - last, show: b > 81.4 ? 1 - at(b, 94.7, 0.35) : 0, turn: 0.4, pitch: b < PEEL ? -0.7 : -0.2 });

      // 镜头：倒着看倒影 → 翻身退远 → 推向岸上的屏 → 沿时间线走 → 进门
      const land = at(b, 80, 0.75, ease.out), flip = at(b, 81.1, 1.45, ease.inOut), lean = at(b, 87.9, 1.1, ease.inOut), line = at(b, ROW, 1, ease.inOut), enter = at(b, 94.55, 1.45, ease.inOut), k = hits(b, KICKS, 0.2);
      const drift = clamp01((b - 82.5) / 5.5);
      let x = mix(mix(9.5, reflect.x, land), mix(-0.4, -1.4, drift), flip), y = mix(mix(-6.4, reflect.y, land), 0, flip), z = mix(mix(6.5, 12.6 - 0.5 * (b - 80.7), land), 27.6 - 0.7 * drift, flip);
      x = mix(x, paneAt.x, lean);
      y = mix(y, paneAt.y, lean);
      z = mix(z, 21.8, lean) - k * 0.3;
      if (b > ROW) {
        x = mix(x, head + 1.6, line);
        y = mix(y, paneAt.y - 0.45, line);
        z = mix(z, 21.6, line);
      }
      const fit = DOOR / 2 / Math.tan((15 * Math.PI) / 180) + doorAt.z;
      x = mix(x, doorAt.x, enter) + 4.2 * Math.sin(enter * Math.PI) ** 2;
      y = mix(y, doorAt.y, enter);
      z = mix(z, fit, enter);
      const yaw = line * (1 - enter) * 1.6 * Math.sin((b - ROW) * 1.3);
      cam.set([x - yaw, y + (1 - enter) * 0.15 * Math.sin(b), z], [x, y, b > ROW ? 0 : 0], track(b, [[80, 1.75], [80.75, Math.PI, ease.out], [81.1, Math.PI + 0.02], [82.55, Math.PI * 2, ease.inOut]]) + (b > 82.55 ? 0.012 * Math.sin(b * 1.1) * (1 - enter) : 0), 30);
      key.position.set(x - 7, y + 9, 15);
      key.target.position.set(x, y, 0);
      wall.mesh.position.set(x, y, -3.4);
      plate.set(b, 82.3, 84.75);
      cam.place(plate, 1.5, -2.3, 18.6, [0, -0.1, 0]);
      cam.place(labels[0], -7.4, 3.3, 17.4, [0, 0.08, 0]);
      cam.place(labels[1], -5.75, 2.45, 13.6, [0, 0.08, 0]);
      cam.place(labels[2], -7.4, 3.3, 17.4, [0, 0.08, 0]);
      cam.place(labels[3], -0.9, 3.3, 17.4, [0, 0.08, 0]);
      s.r.setRenderTarget(out);
      s.r.render(scene, cam.c);
    };
  },
};
