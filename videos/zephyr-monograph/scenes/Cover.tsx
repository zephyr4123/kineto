import React, { useLayoutEffect, useRef } from "react";
import { useDelayRender, useVideoConfig } from "remotion";
import * as THREE from "three";
import { art, cell } from "../components/art";
import { makeButterfly, WINGS } from "../components/butterfly";
import { makeCamera } from "../components/camera";
import { cutout } from "../components/cards";
import { type Asset, darkroom, rnd, Stage } from "../components/core";
import { flakes } from "../components/flakes";
import { tag, word } from "../components/letters";
import { lights, paint } from "../components/paint";
import { filmStrip } from "../components/strand";
import { C } from "../theme";

// 横竖两张封面：四匹天马从片名两侧冲出来，一条胶片从字后绕过，格子里是十六支影片，蝴蝶停在字上。
// 两张各自排布，竖版的字都收在中间 3:4 里，平台按 3:4 裁也完整。

type Spot = readonly [x: number, y: number, z: number];
type Layout = {
  /** 镜头多远 */
  far: number;
  sky: { high: number; at: Spot };
  /** 珊瑚、灰、奶白、淡紫四匹：高、位置、倾斜 */
  herd: readonly (readonly [high: number, at: Spot, tilt: number])[];
  name: { size: number; at: Spot };
  han: { size: number; at: Spot };
  note: { size: number; at: Spot };
  fly: { size: number; at: Spot; turn: number };
  /** 胶片的中线，u 从 0 到 1；high 是片宽 */
  film: { high: number; line: (u: number) => Spot };
  /** 字的上下左右各留多远，碎片不飘进去 */
  clear: readonly (readonly [x: number, y0: number, y1: number])[];
};

const WIDE: Layout = {
  far: 22,
  sky: { high: 34, at: [-1, 1, -11] },
  herd: [[9.6, [-6.6, 1.9, -2.2], 0.03], [8.8, [8.15, 3.25, -2.4], -0.03], [6.6, [-8.9, -4, 2.1], 0.02], [6.4, [9, -3.9, 2.3], -0.02]],
  name: { size: 5.3, at: [0, -0.7, 0] },
  han: { size: 1.7, at: [0, -3.75, 0.8] },
  note: { size: 0.62, at: [0, -4.95, 1.6] },
  fly: { size: 1.6, at: [1.3, 3.15, 1.9], turn: -0.25 },
  film: { high: 2.35, line: (u) => [-15 + 30 * u, -0.35 + 0.95 * Math.sin(u * 8.4 + 1.2) + 1.2 * (u - 0.5), -1.1 + 0.35 * Math.sin(u * 9)] },
  clear: [[9, -2.6, 4.4], [5, -5.9, -2]],
};

const TALL: Layout = {
  far: 58,
  sky: { high: 52, at: [-3, 2, -11] },
  herd: [[13, [-5.2, 5.2, -2.2], 0.05], [13, [4.6, 10.6, -3], -0.05], [10.5, [-5.6, -13.6, 2.1], 0.03], [10, [5.9, -14, 2.3], -0.03]],
  name: { size: 4.9, at: [0, -0.4, 0] },
  han: { size: 2.7, at: [0, -5.2, 3] },
  note: { size: 0.95, at: [0, -7.3, 3.8] },
  fly: { size: 2.7, at: [2.4, 4.6, 2.2], turn: -0.25 },
  film: { high: 2.7, line: (u) => [-13 + 26 * u, 0.1 + 1.3 * Math.sin(u * 7.2 + 1.4) + 1.6 * (u - 0.5), -1.1 + 0.35 * Math.sin(u * 8)] },
  clear: [[9, -2.4, 9], [6, -13, -2]],
};

const HERD = [
  { key: "cutCoral", dir: 1, hinge: [0.56, 0.62, -1, 1], flap: 0.42 },
  { key: "cutGrey", dir: -1, hinge: [0.47, 0.6, 1, 1], flap: 0.36 },
  { key: "cutCream", dir: 1, hinge: [0.44, 0.5, -1, 1], flap: 0.3 },
  { key: "cutLilac", dir: -1, hinge: [0.55, 0.55, 1, 1], flap: 0.3 },
] as const;
const IMAGES: readonly Asset[] = ["groundH", "groundN", "horsesPlate", ...HERD.map((h) => h.key), ...WINGS];
/** 胶片从左到右放第几支：深色的画面排到两头，不压字 */
const REEL = [2, 4, 15, 12, 0, 6, 14, 10, 3, 7, 5, 9, 1, 11, 13, 8] as const;
/** 翅膀半张的一刻 */
const OPEN = 1;
const SAMPLES = 24;

const develop = async (canvas: HTMLCanvasElement, w: number, h: number) => {
  const s = new Stage(canvas, w, h), o = w > h ? WIDE : TALL, all = s.clip("vAll");
  await Promise.all([s.load(IMAGES), all.seek(1.2)]);

  const scene = new THREE.Scene(), cam = makeCamera(30, w / h);
  lights(scene, { span: w > h ? 15 : 19, key: 2.5, fill: 1.5, from: [-9, 10, 15] });
  const sky = art(s, s.tex("horsesPlate"), o.sky.high, { cast: false, lit: 0.35, relief: 1.4 });
  sky.receiveShadow = false;
  sky.position.set(...o.sky.at);
  scene.add(sky);

  HERD.forEach((m, i) => {
    const [high, at, tilt] = o.herd[i], horse = cutout(s, s.tex(m.key), high, { hinge: [...m.hinge] });
    horse.position.set(...at);
    horse.rotation.set(0, m.dir * 0.08, tilt);
    horse.u.uFlap.value = m.flap;
    horse.u.uWave.value = i * 1.7;
    scene.add(horse);
  });

  // 格数按中线的实际长度算，每格保持影片自己的比例
  const line = Array.from({ length: 401 }, (_, i) => new THREE.Vector3(...o.film.line(i / 400))), long = line.reduce((sum, p, i) => sum + (i ? p.distanceTo(line[i - 1]) : 0), 0);
  const count = Math.round(long / (o.film.high * 1.33)), pitch = long / count;
  const strip = filmStrip(s, Array.from({ length: count }, (_, i) => ({ map: 0, window: cell(REEL[i % REEL.length]) })), [all.texture], { height: pitch / 1.33, pitch, segments: 700 });
  strip.shape((u, p) => p.set(...o.film.line(u)), (u) => 0.12 * Math.sin(u * 14));
  scene.add(strip.mesh);

  const plum = paint(s, { thin: "#33081C", thick: "#5B1432", scale: 0.16, depth: 0.8, rough: 0.36 }), coral = paint(s, { thin: "#CF3A2B", thick: "#FF8062", scale: 0.2, depth: 0.6 });
  const name = word("Zephyr", "latin", { size: o.name.size, depth: 0.95 }, plum, coral), han = word("作品集", "han", { size: o.han.size, depth: 0.32, track: 0.24 }, plum, coral);
  for (const [t, at] of [[name, o.name.at], [han, o.han.at]] as const) {
    t.position.set(at[0] - t.userData.width / 2, at[1], at[2]);
    t.userData.letters.forEach((l) => l.position.set(l.userData.x, 0, 0));
    scene.add(t);
  }
  const note = tag(s, "4 件软件 ·  16 支影片", o.note.size);
  note.position.set(o.note.at[0] - note.width / 2, o.note.at[1], o.note.at[2]);
  note.set(9, 0, 99);
  scene.add(note);

  const fly = makeButterfly(s, o.fly.size);
  fly.fly(OPEN, () => o.fly.at, { turn: o.fly.turn, pitch: -0.2 });
  scene.add(fly);

  const chips = flakes(s, 70, [C.red, C.cream, C.blue, "#FFC27A", C.redDeep], 0.16);
  chips.at(0, (i, _, m) => {
    const a = rnd(i, 7) * Math.PI * 2, d = 0.35 + 0.75 * rnd(i, 8), view = o.far * Math.tan(Math.PI / 12);
    m.position.set(Math.cos(a) * d * view * (w / h) * 1.05, Math.sin(a) * d * view * 1.05, 1 + 5 * rnd(i, 9));
    m.rotation.set(rnd(i, 10) * 6, rnd(i, 11) * 6, a);
    return !o.clear.some(([x, y0, y1]) => Math.abs(m.position.x) < x && m.position.y > y0 && m.position.y < y1);
  });
  scene.add(chips);

  cam.set([0, 0, o.far], [0, 0, 0]);
  // 每份挪不到一个像素再叠起来，边缘平滑
  darkroom(w, h)(s.r, SAMPLES, 0, (i, raw) => {
    cam.c.setViewOffset(w, h, ((i * 0.7549) % 1) - 0.5, ((i * 0.5698) % 1) - 0.5, w, h);
    s.r.setRenderTarget(raw);
    s.r.render(scene, cam.c);
  });
  return s;
};

export const Cover: React.FC = () => {
  const { width, height } = useVideoConfig(), canvas = useRef<HTMLCanvasElement>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useLayoutEffect(() => {
    const handle = delayRender("画封面", { timeoutInMilliseconds: 120_000 }), stage = develop(canvas.current!, width, height);
    stage.then(() => continueRender(handle), (e) => cancelRender(e));
    return () => {
      continueRender(handle);
      void stage.then((s) => s.dispose(), () => undefined);
    };
  }, [width, height, delayRender, continueRender, cancelRender]);
  return <canvas ref={canvas} width={width} height={height} style={{ width, height, display: "block" }} />;
};
