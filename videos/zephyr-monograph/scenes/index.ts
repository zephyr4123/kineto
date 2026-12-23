import type { SceneDef } from "../components/core";
import { close } from "./Close";
import { crowd } from "./Crowd";
import { eye } from "./Eye";
import { films } from "./Films";
import { kineto } from "./Kineto";
import { site } from "./Site";
import { snug } from "./Snug";
import { speakmore } from "./Speakmore";
import { title } from "./Title";
import { vidoc } from "./Vidoc";

/** 全部场景，按出场次序 */
export const SCENES: readonly SceneDef[] = [eye, title, kineto, snug, speakmore, vidoc, site, films, crowd, close];
