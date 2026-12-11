import { Composition } from "remotion";
import { Brand, BRAND_LEN } from "./scenes/Brand";
import { CoverLandscape, CoverPortrait } from "./scenes/Cover";
import { Open, OPEN_LEN } from "./scenes/Open";
import { Outro, OUTRO_LEN } from "./scenes/Outro";
import { DemoCard, DEMO_LEN } from "./scenes/Demo";
import { Hands, HANDS_LEN } from "./scenes/Hands";
import { Intro, INTRO_LEN } from "./scenes/Intro";
import { Keys, KEYS_LEN } from "./scenes/Keys";
import { Quad, QUAD_LEN } from "./scenes/Quad";
import { Snug, SNUG_LEN } from "./scenes/Snug";
import { Unlock, UNLOCK_LEN } from "./scenes/Unlock";
import { Platform, PLATFORM_LEN } from "./scenes/Platform";
import { Stats, STATS_LEN } from "./scenes/Stats";
import { END, FPS, H, W } from "./theme";
import { Video } from "./Video";

// 这条视频的全部 composition：成片 + 每个场景（场景单独预览时从它在成片里的起点算帧）。
export const Compositions: React.FC = () => (
  <>
    <Composition id="snug-todesk" component={Video} durationInFrames={END} fps={FPS} width={W} height={H} defaultProps={{ bgm: true }} />
    {/* 不带配乐、只留音效的版本 */}
    <Composition id="snug-todesk-nobgm" component={Video} durationInFrames={END} fps={FPS} width={W} height={H} defaultProps={{ bgm: false }} />
    <Composition id="snug-todesk-open" component={Open} durationInFrames={OPEN_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-brand" component={Brand} durationInFrames={BRAND_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-stats" component={Stats} durationInFrames={STATS_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-platform" component={Platform} durationInFrames={PLATFORM_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-quad" component={Quad} durationInFrames={QUAD_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-unlock" component={Unlock} durationInFrames={UNLOCK_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-keys" component={Keys} durationInFrames={KEYS_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-snug" component={Snug} durationInFrames={SNUG_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-intro" component={Intro} durationInFrames={INTRO_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-demo" component={DemoCard} durationInFrames={DEMO_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-hands" component={Hands} durationInFrames={HANDS_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-outro" component={Outro} durationInFrames={OUTRO_LEN} fps={FPS} width={W} height={H} />
    {/* 封面是只有一帧的 composition（kineto render 照样出 PNG）。不用 <Still>：它的帧率固定为 1，手机里那一格要按 60 帧从录屏里取 */}
    <Composition id="snug-todesk-cover" component={CoverPortrait} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-cover-landscape" component={CoverLandscape} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  </>
);
