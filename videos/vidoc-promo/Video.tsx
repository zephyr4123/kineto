import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { assets } from "./assets.gen";
import { Agents, AGENTS_FROM } from "./scenes/Agents";
import { Case1, Case2, Case3, Case4 } from "./scenes/Cases";
import { Finale } from "./scenes/Finale";
import { Hook } from "./scenes/Hook";
import { Read } from "./scenes/Read";
import { Star } from "./scenes/Star";
import { World } from "./scenes/World";
import { B, beat, C, FPS } from "./theme";

// 全片 253 拍，一条配乐从头铺到底。每场从第几拍到第几拍都写在 theme.ts 的 B 里；相邻两场有重叠的，后一场压在上面把前一场换走。

export const SCENES = [
  { id: "hook", from: B.hook, to: B.scatter, C: Hook },
  { id: "world", from: B.scatter, to: B.read, C: World },
  { id: "read", from: B.read, to: B.case1, C: Read },
  { id: "case1", from: B.case1, to: B.case2, C: Case1 },
  { id: "case2", from: B.case2, to: B.case3, C: Case2 },
  { id: "case3", from: B.case3, to: B.case4, C: Case3 },
  { id: "case4", from: B.case4, to: B.agents, C: Case4 },
  { id: "agents", from: AGENTS_FROM, to: B.star, C: Agents },
  { id: "star", from: B.star, to: B.finale + 1, C: Star },
  { id: "finale", from: B.finale, to: B.end, C: Finale },
] as const;

/** 配乐母带压得很满，降到约 −13 LUFS，给音效和真峰值留出余量 */
const SCORE_GAIN = 0.53;
/** 音效只跟动作走：at 是动作最重的那一拍，peak 是音效里最响处距开头的秒数 */
const SFX = [
  { src: assets.sfxScatter, at: B.scatter, peak: 0.06, gain: 0.26 },
  { src: assets.sfxClick, at: 47, peak: 0.004, gain: 0.28 },
  { src: assets.sfxDive, at: 65.4, peak: 0.62, gain: 0.22 },
  { src: assets.sfxClick, at: 67, peak: 0.004, gain: 0.42 },
  { src: assets.sfxSwing, at: 73.1, peak: 0.6, gain: 0.32 },
  { src: assets.sfxDive, at: 80, peak: 0.62, gain: 0.28 },
  { src: assets.sfxSwing, at: 105.4, peak: 0.6, gain: 0.38 },
  { src: assets.sfxClick, at: 232, peak: 0.004, gain: 0.62 },
  { src: assets.sfxChime, at: 232, peak: 0.02, gain: 0.3 },
] as const;

export const VidocPromo: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    {SCENES.map(({ id, from, to, C: Scene }) => (
      <Sequence key={id} name={id} from={beat(from)} durationInFrames={beat(to) - beat(from)} premountFor={FPS}>
        <Scene />
      </Sequence>
    ))}
    <Audio src={staticFile(assets.score)} volume={SCORE_GAIN} />
    {SFX.map((s, i) => (
      <Sequence key={i} name={`音效 ${i + 1}`} from={beat(s.at) - Math.round(s.peak * FPS)} durationInFrames={FPS * 3} layout="none">
        <Audio src={staticFile(s.src)} volume={s.gain} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
