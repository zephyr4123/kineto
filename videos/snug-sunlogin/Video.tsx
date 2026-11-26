import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../../engine/motion";
import { assets } from "./assets.gen";
import { Backdrop } from "./components/backdrop";
import { BACK } from "./components/stage";
import { Agent, AGENT_FROM, AGENT_LEN } from "./scenes/Agent";
import { Apps, APPS_FROM, APPS_LEN } from "./scenes/Apps";
import { Connect, CONNECT_FROM, CONNECT_LEN } from "./scenes/Connect";
import { Fit, FIT_FROM, FIT_LEN } from "./scenes/Fit";
import { Lockup, LOCKUP_FROM, LOCKUP_LEN } from "./scenes/Lockup";
import { Outro, OUTRO_FROM, OUTRO_LEN } from "./scenes/Outro";
import { Platforms, PLATFORMS_FROM, PLATFORMS_LEN } from "./scenes/Platforms";
import { Restore, RESTORE_FROM, RESTORE_LEN } from "./scenes/Restore";
import { MUSIC_TRIM, sec, T } from "./theme";

// 成片时间线：底色、场景和配乐。场景是透明的，相邻两个叠着出入场；配乐一刀不剪，用歌自己的渐弱收尾。

export const VIDEO_FRAMES = T.end;

const SCENES = [
  { name: "联合发布", Scene: Lockup, from: LOCKUP_FROM, len: LOCKUP_LEN },
  { name: "落差与亮相", Scene: Fit, from: FIT_FROM, len: FIT_LEN },
  { name: "双平台", Scene: Platforms, from: PLATFORMS_FROM, len: PLATFORMS_LEN },
  { name: "任意 App", Scene: Apps, from: APPS_FROM, len: APPS_LEN },
  { name: "AI Agent", Scene: Agent, from: AGENT_FROM, len: AGENT_LEN },
  { name: "连上就绪", Scene: Connect, from: CONNECT_FROM, len: CONNECT_LEN },
  { name: "断开还原", Scene: Restore, from: RESTORE_FROM, len: RESTORE_LEN },
  { name: "落版", Scene: Outro, from: OUTRO_FROM, len: OUTRO_LEN },
] as const;

const VOLUME = 0.6;
/** 起头 8 帧淡入（从间奏中间起，免得咔一声），最后一秒半在歌自己的渐弱上再收干净 */
const musicVolume = (f: number) => VOLUME * interpolate(f, [0, 8, VIDEO_FRAMES - sec(1.5), VIDEO_FRAMES], [0, 1, 1, 0], clamp);

const Back: React.FC = () => <Backdrop g={useCurrentFrame()} keys={BACK} />;

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: "#f7f0e3" }}>
    <Back />
    {SCENES.map(({ name, Scene, from, len }) => (
      <Sequence key={name} name={name} from={from} durationInFrames={len} premountFor={60}>
        <Scene />
      </Sequence>
    ))}
    <Audio src={staticFile(assets.music)} trimBefore={MUSIC_TRIM} volume={musicVolume} />
  </AbsoluteFill>
);
