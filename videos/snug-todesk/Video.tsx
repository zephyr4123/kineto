import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { assets } from "./assets.gen";
import { SfxTrack } from "./components/sfx";
import { Brand, BRAND_FROM, BRAND_LEN, BRAND_SFX } from "./scenes/Brand";
import { DemoCard, DemoMask, DEMO_FROM, DEMO_LEN, DEMO_SFX } from "./scenes/Demo";
import { Hands, HANDS_FROM, HANDS_LEN, HANDS_SFX } from "./scenes/Hands";
import { Intro, INTRO_FROM, INTRO_LEN, INTRO_SFX } from "./scenes/Intro";
import { Keys, KEYS_FROM, KEYS_LEN, KEYS_SFX } from "./scenes/Keys";
import { Open, OPEN_FROM, OPEN_LEN, OPEN_SFX } from "./scenes/Open";
import { Outro, OUTRO_FROM, OUTRO_LEN, OUTRO_SFX } from "./scenes/Outro";
import { Platform, PLATFORM_FROM, PLATFORM_LEN, PLATFORM_SFX } from "./scenes/Platform";
import { Quad, QUAD_FROM, QUAD_LEN, QUAD_SFX } from "./scenes/Quad";
import { brandShift, Stats, STATS_FROM, STATS_LEN, STATS_SFX } from "./scenes/Stats";
import { Snug, SNUG_FROM, SNUG_LEN, SNUG_SFX } from "./scenes/Snug";
import { Unlock, UNLOCK_FROM, UNLOCK_LEN, UNLOCK_SFX } from "./scenes/Unlock";
import { BEAT0_S, BEAT_S, beat, CUT_BEAT, CUT_JUMP_BEATS, END, FPS } from "./theme";

// 成片时间线：只排场景。每个场景自己知道从成片第几帧起（*_FROM），相邻场景有重叠，转场由后一个场景盖住前一个来完成；
// 「顶出去」这种要动前一个场景的转场，由后一个场景给出位移函数，这里套在前一个场景外面。
// 叠放顺序就是 JSX 顺序（后写的在上），年末限免排在四格下面：四格飞散时露出它。
//
// 配乐 ATOM《confused future》只剪一刀（storyboard.md「配乐与拍子」）：从头放到第 176 拍，接歌的第 432 拍放到完。
// 两处差 256 拍、是 16 拍和弦循环的整数倍；接口处两段交叉 8 帧，免得咔哒一声。片尾 1 秒淡出。
// bgm=false 是不带配乐的版本（只留音效），给想自己配乐的平台。

const MUSIC_VOL = 0.85;
const CUT = beat(CUT_BEAT);
/** 片子第 CUT 帧在歌里是第几秒：第 432 拍的时刻，再补上 CUT 取整帧带来的零头 */
const SONG_AT_CUT = BEAT0_S + (CUT_BEAT + CUT_JUMP_BEATS) * BEAT_S + (CUT / FPS - (BEAT0_S + CUT_BEAT * BEAT_S));
const XF = 8;
const FADE = 60;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const SFX = [OPEN_SFX, BRAND_SFX, STATS_SFX, PLATFORM_SFX, QUAD_SFX, UNLOCK_SFX, KEYS_SFX, SNUG_SFX, INTRO_SFX, DEMO_SFX, HANDS_SFX, OUTRO_SFX].flat();

export const Video: React.FC<{ bgm?: boolean }> = ({ bgm = true }) => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#FAFBFD" }}>
      {bgm ? (
        <>
          <Sequence name="配乐 前半" durationInFrames={CUT + XF / 2} layout="none">
            <Audio src={staticFile(assets.music)} volume={(f) => MUSIC_VOL * interpolate(f, [CUT - XF / 2, CUT + XF / 2], [1, 0], clamp)} />
          </Sequence>
          <Sequence name="配乐 结尾" from={CUT - XF / 2} layout="none">
            <Audio
              src={staticFile(assets.music)}
              trimBefore={Math.round(SONG_AT_CUT * FPS) - XF / 2}
              volume={(f) => MUSIC_VOL * interpolate(f, [0, XF, END - FADE - (CUT - XF / 2), END - (CUT - XF / 2)], [0, 1, 1, 0], clamp)}
            />
          </Sequence>
        </>
      ) : null}
      <SfxTrack cues={SFX} />
      <Sequence name="开场" from={OPEN_FROM} durationInFrames={OPEN_LEN}>
        <Open />
      </Sequence>
      <Sequence name="国民级远控" from={BRAND_FROM} durationInFrames={BRAND_LEN}>
        <AbsoluteFill style={{ transform: `translateY(${-brandShift(g).toFixed(2)}px)` }}>
          <Brand />
        </AbsoluteFill>
      </Sequence>
      <Sequence name="三个数" from={STATS_FROM} durationInFrames={STATS_LEN}>
        <Stats />
      </Sequence>
      <Sequence name="全平台 → 扩展屏" from={PLATFORM_FROM} durationInFrames={PLATFORM_LEN}>
        <Platform />
      </Sequence>
      <Sequence name="年末限免" from={UNLOCK_FROM} durationInFrames={UNLOCK_LEN}>
        <Unlock />
      </Sequence>
      <Sequence name="四项免费" from={QUAD_FROM} durationInFrames={QUAD_LEN}>
        <Quad />
      </Sequence>
      <Sequence name="移动端外接键鼠" from={KEYS_FROM} durationInFrames={KEYS_LEN}>
        <Keys />
      </Sequence>
      <Sequence name="转折 → 注入 → 原生屏适配" from={SNUG_FROM} durationInFrames={SNUG_LEN}>
        <Snug />
      </Sequence>
      <Sequence name="Snug 简介" from={INTRO_FROM} durationInFrames={INTRO_LEN}>
        <Intro />
      </Sequence>
      <Sequence name="实机演示字卡" from={DEMO_FROM} durationInFrames={DEMO_LEN}>
        <DemoCard />
      </Sequence>
      <Sequence name="上手" from={HANDS_FROM} durationInFrames={HANDS_LEN}>
        <DemoMask from={HANDS_FROM}>
          <Hands />
        </DemoMask>
      </Sequence>
      <Sequence name="落版" from={OUTRO_FROM} durationInFrames={OUTRO_LEN}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
