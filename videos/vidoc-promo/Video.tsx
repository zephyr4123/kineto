import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile } from "remotion";
import { assets } from "./assets.gen";
import { SfxTrack } from "./components/Sfx";
import { SCENES } from "./scenes";
import { AUDIO_GAIN, C4, END, FRONT_END_F, OUTRO_MUSIC_TRIM_F, OUTRO_START_F } from "./theme";

// 成片主时间线：
// 1. 前半段（0..FRONT_END_F，55.08s = 112 拍）：Nora En Pure 主配乐清透起势至 112 拍柔和退场；
// 2. 四幕展映区（FRONT_END_F..OUTRO_START_F，74.11s）：主配乐退场，各片放真实原声；
// 3. 尾段（OUTRO_START_F..END，15.74s = 32 拍）：硬切进曲目第 404 拍（3:18.69 峰值高潮）推至全片最响，随曲目原尾音自然收干。

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Video: React.FC<{ bgm?: boolean }> = ({ bgm = true }) => (
  <AbsoluteFill style={{ background: C4.cinemaTop }}>
    {/* ── 主配乐（仅在 bgm=true 时启用） ── */}
    {bgm ? (
      <>
        {/* 前半段配乐：0:00.00 → 0:55.60，尾 36f（0.6s）自然柔淡交接给案例 01 片名卡 */}
        <Sequence name="配乐 前半段" durationInFrames={FRONT_END_F + 36} layout="none">
          <Audio
            src={staticFile(assets.music)}
            volume={(f) =>
              AUDIO_GAIN.frontMusic *
              interpolate(f, [0, 8, FRONT_END_F - 12, FRONT_END_F + 36], [0.65, 1, 1, 0], CLAMP)
            }
          />
        </Sequence>

        {/* 尾段配乐：曲目第 404 拍 (3:18.69) 硬切进场，推至全片最高响度，最后随原曲尾音自然淡尽 */}
        <Sequence name="配乐 尾段高潮" from={OUTRO_START_F} durationInFrames={END - OUTRO_START_F} layout="none">
          <Audio
            src={staticFile(assets.music)}
            trimBefore={OUTRO_MUSIC_TRIM_F}
            volume={(f) =>
              AUDIO_GAIN.outroMusic *
              interpolate(f, [0, 4, END - OUTRO_START_F - 24, END - OUTRO_START_F], [0.85, 1, 1, 0], CLAMP)
            }
          />
        </Sequence>
      </>
    ) : null}

    {/* ── 物理音效轨 ── */}
    <SfxTrack />

    {/* ── 13 幕画面序列 ── */}
    {SCENES.map(({ id, name, from, len, C }) => (
      <Sequence key={id} name={name} from={from} durationInFrames={len}>
        <C />
      </Sequence>
    ))}
  </AbsoluteFill>
);
