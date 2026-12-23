import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { assets } from "./assets.gen";
import { Film } from "./components/Film";
import { SCORE_GAIN, SOUNDS } from "./sound";
import { C, FPS } from "./theme";

// 全片一块三维画布，一条配乐从头铺到底、不剪。每场的起止拍在 theme.ts 的 B，次序在 scenes/index.ts，音效在 sound.ts。

export const ZephyrMonograph: React.FC = () => (
  <AbsoluteFill style={{ background: C.redDeep }}>
    <Film />
    <Audio src={staticFile(assets.score)} volume={SCORE_GAIN} />
    {SOUNDS.map((s, i) => (
      <Sequence key={i} name={`音效 ${i + 1}`} from={s.from} durationInFrames={FPS * 2} layout="none">
        <Audio src={staticFile(s.src)} volume={s.gain} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
