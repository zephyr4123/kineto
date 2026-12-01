import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../../engine/motion";
import { assets } from "./assets.gen";
import { Aurora } from "./components/backdrop";
import { Equation } from "./components/brand";
import { Chart, CHART_FROM, CHART_LEN } from "./scenes/Chart";
import { Hands, HANDS_FROM, HANDS_LEN } from "./scenes/Hands";
import { Link, LINK_FROM, LINK_LEN } from "./scenes/Link";
import { Mcp, MCP_FROM, MCP_LEN } from "./scenes/Mcp";
import { Outro, OUTRO_FROM, OUTRO_LEN } from "./scenes/Outro";
import { Open, OPEN_FROM, OPEN_LEN } from "./scenes/Open";
import { FPS, MUSIC_FROM, T } from "./theme";

// 成片时间线：全片的底 → 各步的场景（前后各搭着一点，衔接靠画面里的东西走位，不切）→ 顶上的等式 → 配乐。
// 配乐一刀不剪，从歌的第 24 小节头放到尾声的第 3 小节，最后 1.6 秒随画面淡出。

export const VIDEO_FRAMES = T.end;

const SCENES = [
  { name: "开场", Scene: Open, from: OPEN_FROM, len: OPEN_LEN },
  { name: "下载", Scene: Chart, from: CHART_FROM, len: CHART_LEN },
  // 三屏的桌面排在前面：入场时两块 Mac 屏从手机后面的两侧滑进来，手机这时还是上一步的那一台
  { name: "上手", Scene: Hands, from: HANDS_FROM, len: HANDS_LEN },
  { name: "连上 · 装进手机 · 加上 Snug", Scene: Link, from: LINK_FROM, len: LINK_LEN },
  { name: "交给 AI", Scene: Mcp, from: MCP_FROM, len: MCP_LEN },
  { name: "落版", Scene: Outro, from: OUTRO_FROM, len: OUTRO_LEN },
] as const;

const VOLUME = 0.62;
const FADE = Math.round(1.6 * FPS);
/** 起头 4 帧淡入（从歌中间的小节头起，免得咔一声），最后 1.6 秒淡出 */
const musicVolume = (f: number) => VOLUME * interpolate(f, [0, 4, VIDEO_FRAMES - FADE, VIDEO_FRAMES], [0, 1, 1, 0], clamp);

export const Video: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Aurora g={g} />
      {SCENES.map(({ name, Scene, from, len }) => (
        <Sequence key={name} name={name} from={from} durationInFrames={len} premountFor={60}>
          <Scene />
        </Sequence>
      ))}
      <Equation g={g} />
      <Audio src={staticFile(assets.music)} trimBefore={Math.round(MUSIC_FROM * FPS)} volume={musicVolume} />
    </AbsoluteFill>
  );
};
