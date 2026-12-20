import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { assets } from "../assets.gen";
import { MARK } from "../components/Brand";
import { Cell } from "../components/Cell";
import { Silk, PAPER, type SilkLook } from "../components/silk";
import { C, H, KAI, MONO, SOFT, W } from "../theme";

// 封面：标志的五个圆装着影片画面，越往右上越实，最后一个是旗蓝。横版左字右图，竖版上图下字。

const land = (): SilkLook => ({ blend: 0.15, ink: 0.96, y: 0.36, half: 0.5, tilt: -0.5, flow: 5.2, paper: PAPER });
const port = (): SilkLook => ({ blend: 0.15, ink: 0.96, y: 0.62, half: 0.34, tilt: -0.34, flow: 5.2, paper: PAPER });

const FRAMES = [
  { src: assets.strip4B, cols: 4, rows: 4, cell: 0 },
  { src: assets.strip4B, cols: 4, rows: 4, cell: 13 },
  { src: assets.strip4A, cols: 4, rows: 4, cell: 1 },
  { src: assets.atlasMix, cols: 8, rows: 8, cell: 12 },
] as const;

export const Cover: React.FC = () => {
  const { width, height } = useVideoConfig();
  const tall = height > width;
  const markW = tall ? 900 : 940, k = markW / MARK.w, d = MARK.r * 2 * k;
  const left = tall ? (width - markW) / 2 : width - markW - 50, top = tall ? 90 : 44;
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      {/* 绸面画布固定是 1920×1080，竖版等比放大到铺满高度，否则下沿会露出一道接缝 */}
      <div style={{ position: "absolute", left: tall ? -420 : 0, top: 0, width: W, height: H, transform: `scale(${height / H})`, transformOrigin: "0 0" }}>
        <Silk a="zj" b="br" look={tall ? port : land} from={0} />
      </div>
      {MARK.dots.map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: left + x * k - d / 2, top: top + y * k - d / 2, width: d, height: d, borderRadius: d / 2, overflow: "hidden", boxShadow: "0 30px 80px rgba(20,10,30,.45)", background: C.blue }}>
          {i < 4 ? <Cell {...FRAMES[i]} w={d} h={d} /> : null}
        </div>
      ))}
      <div style={{ position: "absolute", left: 84, bottom: tall ? 96 : 84, color: C.ink }}>
        <div style={{ ...SOFT, fontSize: tall ? 250 : 260, lineHeight: 0.95, fontWeight: 660, letterSpacing: "-0.04em", marginLeft: -8 }}>vidoc</div>
        <div style={{ fontFamily: KAI, fontSize: tall ? 112 : 124, lineHeight: 1.25, whiteSpace: "nowrap" }}>Agent 视频精读</div>
        <div style={{ fontFamily: KAI, fontSize: tall ? 53 : 64, lineHeight: 1.4, whiteSpace: "nowrap" }}>提示词逆向 · 无需视频模型 · 开源免费</div>
        <div style={{ fontFamily: MONO, fontWeight: 640, fontSize: 34, marginTop: 14, color: C.blue }}>github.com/zephyr4123/vidoc</div>
      </div>
    </AbsoluteFill>
  );
};
