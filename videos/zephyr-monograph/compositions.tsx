import React from "react";
import { Composition, Still } from "remotion";
import { Film } from "./components/Film";
import { Cover } from "./scenes/Cover";
import { B, beat, END, FPS, H, W } from "./theme";
import { ZephyrMonograph } from "./Video";

/** 单看一场：从第几拍到第几拍 */
const len = (from: number, to: number) => Math.min(END, beat(to)) - beat(from);

export const Compositions: React.FC = () => (
  <>
    <Composition id="zephyr-monograph" component={ZephyrMonograph} durationInFrames={END} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-eye" component={Film} defaultProps={{ from: beat(B.eye) }} durationInFrames={len(B.eye, B.title)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-title" component={Film} defaultProps={{ from: beat(B.title) }} durationInFrames={len(B.title, B.kineto)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-kineto" component={Film} defaultProps={{ from: beat(B.kineto) }} durationInFrames={len(B.kineto, B.snug)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-snug" component={Film} defaultProps={{ from: beat(B.snug) }} durationInFrames={len(B.snug, B.speakmore)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-speakmore" component={Film} defaultProps={{ from: beat(B.speakmore) }} durationInFrames={len(B.speakmore, B.vidoc)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-vidoc" component={Film} defaultProps={{ from: beat(B.vidoc) }} durationInFrames={len(B.vidoc, B.site)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-site" component={Film} defaultProps={{ from: beat(B.site) }} durationInFrames={len(B.site, B.films)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-films" component={Film} defaultProps={{ from: beat(B.films) }} durationInFrames={len(B.films, B.crowd)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-crowd" component={Film} defaultProps={{ from: beat(B.crowd) }} durationInFrames={len(B.crowd, B.close)} fps={FPS} width={W} height={H} />
    <Composition id="zephyr-monograph-close" component={Film} defaultProps={{ from: beat(B.close) }} durationInFrames={len(B.close, B.end)} fps={FPS} width={W} height={H} />
    <Still id="zephyr-monograph-cover" component={Cover} width={W} height={H} />
    <Still id="zephyr-monograph-cover-portrait" component={Cover} width={H} height={W} />
  </>
);
