import { Composition } from "remotion";
import { Brand, BRAND_LEN } from "./scenes/Brand";
import { Open, OPEN_LEN } from "./scenes/Open";
import { Stats, STATS_LEN } from "./scenes/Stats";
import { END, FPS, H, W } from "./theme";
import { Video } from "./Video";

// 这条视频的全部 composition：成片 + 每个场景（场景单独预览时从它在成片里的起点算帧）。
export const Compositions: React.FC = () => (
  <>
    <Composition id="snug-todesk" component={Video} durationInFrames={END} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-open" component={Open} durationInFrames={OPEN_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-brand" component={Brand} durationInFrames={BRAND_LEN} fps={FPS} width={W} height={H} />
    <Composition id="snug-todesk-stats" component={Stats} durationInFrames={STATS_LEN} fps={FPS} width={W} height={H} />
  </>
);
