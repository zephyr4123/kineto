import type { SceneDef } from "../components/core";
import { eye } from "./Eye";
import { title } from "./Title";

/** 全部场景，按出场次序 */
export const SCENES: readonly SceneDef[] = [eye, title];
