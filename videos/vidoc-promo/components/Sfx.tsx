import { Audio } from "@remotion/media";
import React from "react";
import { Sequence, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { beat, TIMELINE } from "../theme";

type Cue = {
  id: string;
  from: number;
  src: string;
  volume: number;
  durationInFrames?: number;
};

// 物理音效全片统一编排表：
// - 只用真实物理质感（机械快门/轻敲/风声/玻璃单击），不用廉价游戏电子音；
// - 峰值前置补偿（风声提前 ~16f 进，峰值正好压在视觉切点/穿窗上）；
// - 音量克制，与 Nora En Pure 主乐自然融为一体，不喧宾夺主。

const CUES: readonly Cue[] = [
  // 序：3 记闪切轻击 + 拍 5 展开亮场轻风
  { id: "open-f1", from: 0, src: assets.sfxKey, volume: 0.28 },
  { id: "open-f2", from: beat(1.5), src: assets.sfxKey, volume: 0.30 },
  { id: "open-f3", from: beat(3), src: assets.sfxKey, volume: 0.32 },
  { id: "open-bloom", from: beat(5) - 14, src: assets.sfxWhoosh, volume: 0.24 },

  // 段 1 痛点汇流：中枢吞并落位轻响
  { id: "pain-merge", from: TIMELINE.pain.from + Math.round(TIMELINE.pain.len * 0.72), src: assets.sfxLock, volume: 0.28 },

  // 段 2.1 browse：终端敲键 + 四次角标咬合轻咔
  { id: "browse-type", from: TIMELINE.browse.from + 18, src: assets.sfxType, volume: 0.26, durationInFrames: 75 },
  { id: "browse-lock-1", from: TIMELINE.browse.from + 235, src: assets.sfxLock, volume: 0.24 },
  { id: "browse-lock-2", from: TIMELINE.browse.from + 275, src: assets.sfxLock, volume: 0.26 },
  { id: "browse-lock-3", from: TIMELINE.browse.from + 340, src: assets.sfxLock, volume: 0.26 },
  { id: "browse-lock-4", from: TIMELINE.browse.from + 395, src: assets.sfxLock, volume: 0.28 },

  // 段 2.2 frame：拍 48 穿窗风声 + 准星咬合 + 拍 56 横甩风声
  { id: "frame-portal", from: TIMELINE.frame.from - 14, src: assets.sfxWhoosh, volume: 0.34 },
  { id: "frame-reticle", from: TIMELINE.frame.from + 76, src: assets.sfxLock, volume: 0.34 },
  { id: "frame-whip", from: TIMELINE.frame.from + beat(8) - 16, src: assets.sfxWhoosh, volume: 0.36 },
  { id: "frame-strip", from: TIMELINE.frame.from + beat(8) + 46, src: assets.sfxTick, volume: 0.24 },

  // 段 2.3 audio+speech：四处时间轴信号点亮极轻短滴
  { id: "audio-s1", from: TIMELINE.audio.from + 92, src: assets.sfxTick, volume: 0.24 },
  { id: "audio-s2", from: TIMELINE.audio.from + 158, src: assets.sfxTick, volume: 0.24 },
  { id: "audio-s3", from: TIMELINE.audio.from + 228, src: assets.sfxTick, volume: 0.26 },
  { id: "audio-s4", from: TIMELINE.audio.from + 292, src: assets.sfxTick, volume: 0.26 },

  // 段 2.4 loop：提示词敲出 + 闭环节点合拢
  { id: "loop-type", from: TIMELINE.loop.from + 108, src: assets.sfxType, volume: 0.22, durationInFrames: 90 },
  { id: "loop-done", from: TIMELINE.loop.from + 324, src: assets.sfxLock, volume: 0.28 },

  // 段 2.5 flip：亮转暗空间翻转风声
  { id: "flip-whoosh", from: TIMELINE.flip.from + 26, src: assets.sfxWhoosh, volume: 0.30 },

  // 四幕片名卡入场极轻机械拍点（给暗场切入一个干脆起点）
  { id: "c1-card", from: TIMELINE.case1.from + 4, src: assets.sfxKey, volume: 0.22 },
  { id: "c2-card", from: TIMELINE.case2.from + 4, src: assets.sfxKey, volume: 0.22 },
  { id: "c3-card", from: TIMELINE.case3.from + 4, src: assets.sfxKey, volume: 0.22 },
  { id: "c4-card", from: TIMELINE.case4.from + 4, src: assets.sfxKey, volume: 0.22 },

  // 尾段 12 agents：硬切回亮场轻风 + 生态连接落定
  { id: "agents-pop", from: TIMELINE.agents.from - 10, src: assets.sfxWhoosh, volume: 0.28 },
  { id: "agents-lock", from: TIMELINE.agents.from + 58, src: assets.sfxTick, volume: 0.26 },

  // 尾段 13 outro：GitHub 点 Star 关键交互（尾拍 20 = 场景内 beat(4) = 118f）+ 最终落版轻风
  { id: "outro-star", from: TIMELINE.outro.from + beat(4), src: assets.sfxStar, volume: 0.42 },
  { id: "outro-lockup", from: TIMELINE.outro.from + beat(8) - 12, src: assets.sfxWhoosh, volume: 0.26 },
];

export const SfxTrack: React.FC = () => (
  <>
    {CUES.map((c) => (
      <Sequence key={c.id} name={`sfx:${c.id}`} from={Math.max(0, c.from)} durationInFrames={c.durationInFrames ?? 60} layout="none">
        <Audio src={staticFile(c.src)} volume={c.volume} />
      </Sequence>
    ))}
  </>
);
