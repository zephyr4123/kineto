import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { FPS } from "../theme";

// 音效表：每个场景用自己的时间常量写一张 Cue 表（*_SFX），钉在画面上那个动作的帧上（shotcraft 审美准则 S1/S2/S4：
// 音效跟着画面里的因果走，表上写死帧号，不靠耳朵对）。at 是「这一声最响的那一刻」落在成片哪一帧：
// 每个音效文件的能量峰不在第 0 秒（嗖声、上扬、低频轰都要先起势），所以开始帧 = at − 峰值偏移。
// 偏移是对每个文件实测的（8 kHz 单声道、50 ms 窗的能量最大处），素材都是 Freesound 上的 CC0 音效，来源记在 assets/manifest.jsonl。

export type SfxName = Extract<keyof typeof assets, `sfx${string}`>;
export type Cue = { at: number; src: SfxName; vol?: number };

const PEAK_S: Record<SfxName, number> = {
  sfxChop: 0.1,
  sfxClick: 0,
  sfxEnter: 0,
  sfxFlip: 0.5,
  sfxHit: 0,
  sfxKeyboard: 0,
  sfxKick: 0.05,
  sfxPop: 0.15,
  sfxRiser: 2.75,
  sfxShutter: 0.05,
  sfxSnap: 0.05,
  sfxSub: 1.15,
  sfxTap: 0,
  sfxThump: 0.2,
  sfxType1: 0,
  sfxType2: 0.05,
  sfxUnlock: 0,
  sfxWhoosh: 0.2,
  sfxWhooshShort: 0.25,
  sfxWipe: 0.4,
  sfxWoosh: 0.75,
};

/** 一声落在 at 帧：开始帧往前让出它的起势 */
export const startOf = (c: Cue) => c.at - Math.round(PEAK_S[c.src] * FPS);

export const SfxTrack: React.FC<{ cues: readonly Cue[]; gain?: number }> = ({ cues, gain = 1 }) => (
  <>
    {cues.map((c, i) => (
      <Sequence key={`${c.src}-${c.at}-${i}`} from={Math.max(0, startOf(c))} layout="none" name={c.src}>
        <Audio src={staticFile(assets[c.src])} volume={(c.vol ?? 0.5) * gain} trimBefore={startOf(c) < 0 ? -startOf(c) : undefined} />
      </Sequence>
    ))}
  </>
);
