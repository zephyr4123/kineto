import React from "react";
import { Composition, Still } from "remotion";
import { Agents, AGENTS_FROM } from "./scenes/Agents";
import { Case1, Case2, Case3, Case4 } from "./scenes/Cases";
import { Cover } from "./scenes/Cover";
import { Finale } from "./scenes/Finale";
import { Hook } from "./scenes/Hook";
import { Read } from "./scenes/Read";
import { Star } from "./scenes/Star";
import { World } from "./scenes/World";
import { B, beat, END, FPS, H, W } from "./theme";
import { VidocPromo } from "./Video";

const len = (from: number, to: number) => beat(to) - beat(from);

export const Compositions: React.FC = () => (
  <>
    <Composition id="vidoc-promo" component={VidocPromo} durationInFrames={END} fps={FPS} width={W} height={H} />
    <Still id="vidoc-promo-cover" component={Cover} width={1920} height={1080} />
    <Still id="vidoc-promo-cover-portrait" component={Cover} width={1080} height={1440} />
    <Composition id="vidoc-promo-hook" component={Hook} durationInFrames={len(B.hook, B.scatter)} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-world" component={World} durationInFrames={len(B.scatter, B.read)} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-read" component={Read} durationInFrames={len(B.read, B.case1)} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-case1" component={Case1} durationInFrames={len(B.case1, B.case2)} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-case2" component={Case2} durationInFrames={len(B.case2, B.case3)} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-case3" component={Case3} durationInFrames={len(B.case3, B.case4)} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-case4" component={Case4} durationInFrames={len(B.case4, B.agents)} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-agents" component={Agents} durationInFrames={len(AGENTS_FROM, B.star)} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-star" component={Star} durationInFrames={len(B.star, B.finale + 1)} fps={FPS} width={W} height={H} />
    <Composition id="vidoc-promo-finale" component={Finale} durationInFrames={len(B.finale, B.end)} fps={FPS} width={W} height={H} />
  </>
);
