import React from "react";
import { Composition, Still } from "remotion";
import { SCENES } from "./scenes";
import { CoverLandscape, CoverPortrait } from "./scenes/Cover";
import { END, FPS, H, W } from "./theme";
import { Video } from "./Video";

const scene = (id: (typeof SCENES)[number]["id"]) => {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`未找到场景 ${id}`);
  return s;
};

// 全片 composition 清单：成片、无配乐版、横竖双封面、以及 13 个单幕预览（id 一律字面量以通过 kineto check）。
export const Compositions: React.FC = () => (
  <>
    <Composition
      id="vidoc-promo"
      component={Video}
      durationInFrames={END}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{ bgm: true }}
    />
    <Composition
      id="vidoc-promo-nobgm"
      component={Video}
      durationInFrames={END}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{ bgm: false }}
    />
    <Still id="vidoc-promo-cover" component={CoverLandscape} width={1920} height={1080} />
    <Still id="vidoc-promo-cover-portrait" component={CoverPortrait} width={1080} height={1920} />

    <Composition id="vidoc-promo-open" component={scene("open").C} durationInFrames={scene("open").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-pain" component={scene("pain").C} durationInFrames={scene("pain").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-browse" component={scene("browse").C} durationInFrames={scene("browse").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-frame" component={scene("frame").C} durationInFrames={scene("frame").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-audio" component={scene("audio").C} durationInFrames={scene("audio").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-loop" component={scene("loop").C} durationInFrames={scene("loop").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-flip" component={scene("flip").C} durationInFrames={scene("flip").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-case1" component={scene("case1").C} durationInFrames={scene("case1").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-case2" component={scene("case2").C} durationInFrames={scene("case2").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-case3" component={scene("case3").C} durationInFrames={scene("case3").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-case4" component={scene("case4").C} durationInFrames={scene("case4").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-agents" component={scene("agents").C} durationInFrames={scene("agents").len} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-outro" component={scene("outro").C} durationInFrames={scene("outro").len} fps={FPS} width={W} height={H} />
  </>
);
