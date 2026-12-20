import { useCurrentFrame } from "remotion";
import { beat, BEAT_S, FPS } from "../theme";

/** 场景里的当前拍：from 是场景从第几拍起 */
export const useBeat = (from: number) => (useCurrentFrame() + beat(from)) / FPS / BEAT_S;
