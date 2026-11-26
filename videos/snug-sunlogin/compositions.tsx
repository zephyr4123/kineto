import { Composition } from "remotion";
import { solo } from "./components/stage";
import { Agent, AGENT_FROM, AGENT_LEN } from "./scenes/Agent";
import { Apps, APPS_FROM, APPS_LEN } from "./scenes/Apps";
import { Connect, CONNECT_FROM, CONNECT_LEN } from "./scenes/Connect";
import { CoverLandscape, CoverPortrait } from "./scenes/Cover";
import { Fit, FIT_FROM, FIT_LEN } from "./scenes/Fit";
import { Lockup, LOCKUP_FROM, LOCKUP_LEN } from "./scenes/Lockup";
import { Outro, OUTRO_FROM, OUTRO_LEN } from "./scenes/Outro";
import { Platforms, PLATFORMS_FROM, PLATFORMS_LEN } from "./scenes/Platforms";
import { Restore, RESTORE_FROM, RESTORE_LEN } from "./scenes/Restore";
import { FPS, H, W } from "./theme";
import { Video, VIDEO_FRAMES } from "./Video";

// 这条视频的全部 composition 都登记在这里：成片 + 每个场景（场景可在 Studio 里单独预览，垫着它在成片里那一段的底）+ 横竖两张封面。
// id 写成字符串字面量，等于视频 id 或以 "<视频 id>-" 开头——`kineto check` 会校验。
const LockupSolo = solo(Lockup, LOCKUP_FROM);
const FitSolo = solo(Fit, FIT_FROM);
const PlatformsSolo = solo(Platforms, PLATFORMS_FROM);
const AppsSolo = solo(Apps, APPS_FROM);
const AgentSolo = solo(Agent, AGENT_FROM);
const ConnectSolo = solo(Connect, CONNECT_FROM);
const RestoreSolo = solo(Restore, RESTORE_FROM);
const OutroSolo = solo(Outro, OUTRO_FROM);

export const Compositions: React.FC = () => {
  return (
    <>
      <Composition id="snug-sunlogin" component={Video} durationInFrames={VIDEO_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="snug-sunlogin-lockup" component={LockupSolo} durationInFrames={LOCKUP_LEN} fps={FPS} width={W} height={H} />
      <Composition id="snug-sunlogin-fit" component={FitSolo} durationInFrames={FIT_LEN} fps={FPS} width={W} height={H} />
      <Composition id="snug-sunlogin-platforms" component={PlatformsSolo} durationInFrames={PLATFORMS_LEN} fps={FPS} width={W} height={H} />
      <Composition id="snug-sunlogin-apps" component={AppsSolo} durationInFrames={APPS_LEN} fps={FPS} width={W} height={H} />
      <Composition id="snug-sunlogin-agent" component={AgentSolo} durationInFrames={AGENT_LEN} fps={FPS} width={W} height={H} />
      <Composition id="snug-sunlogin-connect" component={ConnectSolo} durationInFrames={CONNECT_LEN} fps={FPS} width={W} height={H} />
      <Composition id="snug-sunlogin-restore" component={RestoreSolo} durationInFrames={RESTORE_LEN} fps={FPS} width={W} height={H} />
      <Composition id="snug-sunlogin-outro" component={OutroSolo} durationInFrames={OUTRO_LEN} fps={FPS} width={W} height={H} />
      {/* 封面是只有一帧的 composition（kineto render 照样出 PNG）。不用 <Still>：它的帧率固定为 1，定格画面要按 60 帧取素材里的那一格 */}
      <Composition id="snug-sunlogin-cover" component={CoverLandscape} durationInFrames={1} fps={FPS} width={1920} height={1080} />
      <Composition id="snug-sunlogin-cover-portrait" component={CoverPortrait} durationInFrames={1} fps={FPS} width={W} height={H} />
    </>
  );
};
