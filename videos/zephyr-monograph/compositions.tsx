import React from "react";
import { Composition } from "remotion";
import { Film } from "./components/Film";
import { B, beat, END, FPS, H, W } from "./theme";
import { ZephyrMonograph } from "./Video";

/** 单看一场：从第几拍到第几拍 */
const len = (from: number, to: number) => Math.min(END, beat(to)) - beat(from);

export const Compositions: React.FC = () => (
  <>
    <Composition id="zephyr-monograph" component={ZephyrMonograph} durationInFrames={END} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-paint" component={Film} defaultProps={{ from: beat(B.paint) }} durationInFrames={len(B.paint, B.horses)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-horses" component={Film} defaultProps={{ from: beat(B.horses) }} durationInFrames={len(B.horses, B.prisms)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-prisms" component={Film} defaultProps={{ from: beat(B.prisms) }} durationInFrames={len(B.prisms, B.temple)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-temple" component={Film} defaultProps={{ from: beat(B.temple) }} durationInFrames={len(B.temple, B.ribbon)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-ribbon" component={Film} defaultProps={{ from: beat(B.ribbon) }} durationInFrames={len(B.ribbon, B.water)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-water" component={Film} defaultProps={{ from: beat(B.water) }} durationInFrames={len(B.water, B.site)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-site" component={Film} defaultProps={{ from: beat(B.site) }} durationInFrames={len(B.site, B.wings)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-wings" component={Film} defaultProps={{ from: beat(B.wings) }} durationInFrames={len(B.wings, B.letters)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-letters" component={Film} defaultProps={{ from: beat(B.letters) }} durationInFrames={len(B.letters, B.garden)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-garden" component={Film} defaultProps={{ from: beat(B.garden) }} durationInFrames={len(B.garden, B.end)} fps={FPS} width={W} height={H} />
  </>
);
