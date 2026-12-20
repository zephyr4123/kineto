import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { GL, type Setup } from "../components/gl";
import { makeSilk, PAPER, type SilkLook } from "../components/silk";
import { makeBars, makeTiles } from "../components/tiles";
import { at, B, beat, BEAT_S, ease, FPS, mix } from "../theme";
import { WorldType } from "./WorldType";
import { barsAt, beatsAt, camAt, cameraFor, floorY, FLY, sideAt, tilesAt } from "./world-model";

// 第 16–112 拍：一个不断的长镜头。散开 → 归位成时间轴 → 扎进一格 → 连续帧 → 沿时间飞行 → 转到侧面看全。

const FROM = beat(B.scatter);
const toBeat = (frame: number) => (frame + FROM) / FPS / BEAT_S;

const look = (b: number): SilkLook => {
  const run = at(b, B.run, 4, ease.soft), fly = at(b, B.fly - 1, 4, ease.soft), side = sideAt(b), logo = at(b, B.logo - 2, 5, ease.soft), browse = at(b, B.browse, 10, ease.soft);
  return {
    blend: at(b, B.logo + 4, 14, ease.soft), // 紫禁城的赤金换成战地的蓝灰
    ink: 0.66 - 0.14 * logo + 0.12 * browse - 0.06 * run + 0.14 * fly - 0.18 * side,
    y: mix(mix(0.42, 0.16, logo), mix(0.86, 0.78, fly), browse) - side * 0.62,
    half: mix(0.42, 0.26, logo) + 0.02 * browse + 0.05 * run,
    tilt: mix(mix(-0.34, 0.1, logo), mix(-0.12, 0.2, run), browse) * (1 - side * 0.8),
    flow: b * 0.2 + 2 + (b > B.fly ? (b - B.fly) * 0.10 : 0),
    paper: PAPER,
  };
};

const TEX = { a: assets.slitZj, b: assets.slitBf, t0: assets.atlasMain, t1: assets.atlasExtra, t2: assets.atlasRun, t3: assets.atlasShots, t4: assets.atlasMix, t5: assets.bf1Dreadnought, t6: assets.fist } as const;

const setup: Setup<keyof typeof TEX> = (r, t) => {
  const silk = makeSilk(t.a, t.b), tiles = makeTiles([t.t0, t.t1, t.t2, t.t3, t.t4, t.t5, t.t6]), bars = makeBars();
  return (frame) => {
    const b = toBeat(frame);
    const cam = cameraFor(camAt(b));
    silk.render(r, look(b));
    bars(r, cam, barsAt(b), beatsAt(b), floorY(b), FLY[0], (sideAt(b) * Math.PI) / 2);
    tiles(r, cam, tilesAt(b));
  };
};

export const World: React.FC = () => {
  const b = toBeat(useCurrentFrame());
  return (
    <AbsoluteFill>
      <GL textures={TEX} setup={setup} />
      <WorldType b={b} />
    </AbsoluteFill>
  );
};
