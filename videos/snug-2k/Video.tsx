import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile } from "remotion";
import { assets } from "./assets.gen";
import { SCENES } from "./scenes";
import { beat, END, JUMP, SEAM, SONG } from "./theme";

// 成片时间线：只排场景。每个场景自己知道从成片第几帧起（*_FROM），相邻场景有重叠，转场由后一个场景盖住前一个来完成。
// 配乐只剪一处（theme.ts）：放到 SEAM 帧，接回歌里早 JUMP 帧的位置，两段交叉 2 帧；第 144 拍起淡出到片尾。

const MUSIC_VOL = 0.9;
const XF = 2;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Video: React.FC<{ bgm?: boolean }> = ({ bgm = true }) => (
  <AbsoluteFill style={{ background: "#FFFFFF" }}>
    {bgm ? (
      <>
        <Sequence name="配乐 前段" durationInFrames={SEAM + XF} layout="none">
          <Audio src={staticFile(assets.music)} volume={(f) => MUSIC_VOL * interpolate(f, [SEAM - XF, SEAM + XF], [1, 0], clamp)} />
        </Sequence>
        <Sequence name="配乐 接缝后" from={SEAM - XF} layout="none">
          <Audio
            src={staticFile(assets.music)}
            trimBefore={SEAM - XF - JUMP}
            volume={(f) => MUSIC_VOL * interpolate(f + SEAM - XF, [SEAM - XF, SEAM + XF, beat(SONG.fade), END], [0, 1, 1, 0], clamp)}
          />
        </Sequence>
      </>
    ) : null}
    {SCENES.map(({ name, from, len, C }) => (
      <Sequence key={name} name={name} from={from} durationInFrames={len}>
        <C />
      </Sequence>
    ))}
  </AbsoluteFill>
);
