import { Composition, Still } from "remotion";
import { CoverLandscape, CoverPortrait } from "./scenes/Cover";
import { SCENES } from "./scenes";
import { END, FPS, H, W } from "./theme";
import { Video } from "./Video";

const scene = (id: string) => {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`没有场景 ${id}`);
  return s;
};

// 这条视频的全部 composition：成片、不带配乐的版本，以及每个场景（场景单独预览时从它在成片里的起点算帧）。
export const Compositions: React.FC = () => (
  <>
    <Composition id="snug-2k" component={Video} durationInFrames={END} fps={FPS} width={W} height={H} defaultProps={{ bgm: true }} />
    {/* 封面：横版给 B 站、X，竖版给抖音、小红书、视频号 */}
    <Still id="snug-2k-cover" component={CoverLandscape} width={1920} height={1080} />
    <Still id="snug-2k-cover-portrait" component={CoverPortrait} width={1080} height={1920} />
    <Composition id="snug-2k-nobgm" component={Video} durationInFrames={END} fps={FPS} width={W} height={H} defaultProps={{ bgm: false }} />
    {/* 每个场景单独一条，id 写成字面量（kineto check 要求） */}
    <Composition id="snug-2k-open" component={scene("open").C} durationInFrames={scene("open").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-day1" component={scene("day1").C} durationInFrames={scene("day1").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-firsts" component={scene("firsts").C} durationInFrames={scene("firsts").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-day2" component={scene("day2").C} durationInFrames={scene("day2").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-recs" component={scene("recs").C} durationInFrames={scene("recs").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-night" component={scene("night").C} durationInFrames={scene("night").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-surge" component={scene("surge").C} durationInFrames={scene("surge").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-ranks" component={scene("ranks").C} durationInFrames={scene("ranks").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-wall" component={scene("wall").C} durationInFrames={scene("wall").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-k1000" component={scene("k1000").C} durationInFrames={scene("k1000").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-day3" component={scene("day3").C} durationInFrames={scene("day3").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-bento" component={scene("bento").C} durationInFrames={scene("bento").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-remotes" component={scene("remotes").C} durationInFrames={scene("remotes").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-feedback" component={scene("feedback").C} durationInFrames={scene("feedback").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-cast" component={scene("cast").C} durationInFrames={scene("cast").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-tree" component={scene("tree").C} durationInFrames={scene("tree").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-proof" component={scene("proof").C} durationInFrames={scene("proof").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-press" component={scene("press").C} durationInFrames={scene("press").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-day4" component={scene("day4").C} durationInFrames={scene("day4").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-brew" component={scene("brew").C} durationInFrames={scene("brew").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-k2000" component={scene("k2000").C} durationInFrames={scene("k2000").len} fps={FPS} width={W} height={H} />
    <Composition id="snug-2k-outro" component={scene("outro").C} durationInFrames={scene("outro").len} fps={FPS} width={W} height={H} />
  </>
);
