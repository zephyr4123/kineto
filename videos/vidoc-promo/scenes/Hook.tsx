import React from "react";
import { AbsoluteFill } from "remotion";
import { assets } from "../assets.gen";
import { onFilm, Split } from "../components/Split";
import { useBeat } from "../components/useBeat";
import { at, B, ease, hit, KAI, mix, W } from "../theme";

// 序（第 0–16 拍）：第一帧就是满屏动作。两拍之后分割线滑进来，线右边是 Agent 的复刻；拍 16 巨掌攥紧。

export const Hook: React.FC = () => {
  const b = useBeat(B.hook);
  const x = [[2, 2.6, W / 2], [9.6, 1.9, -90], [12.6, 1.7, W / 2]].reduce((v, [on, d, to]) => mix(v, to, at(b, on, d, ease.inOut)), W + 90);
  const last = at(b, 15.3, 0.6, ease.line);
  return (
    <AbsoluteFill>
      <Split a={assets.hookA} b={assets.hookB} line={{ x, y: 830, angle: 90, show: 1 - last }} size={78} nameOpacity={1 - last} press={hit(b, 4.6, 0.3) + hit(b, 14.3, 0.3)} zoom={1 + 0.012 * hit(b, 8, 0.4)} />
      <div style={{ position: "absolute", left: 64, top: 48, fontFamily: KAI, fontSize: 34, ...onFilm, opacity: at(b, 3, 1) * (1 - last) }}>原片 · 抖音 @一方禁行X</div>
    </AbsoluteFill>
  );
};
