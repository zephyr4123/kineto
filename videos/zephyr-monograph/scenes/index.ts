import type * as THREE from "three";
import { type SceneDef, type Stage } from "../components/core";
import { garden } from "./Garden";
import { horses } from "./Horses";
import { letters } from "./Letters";
import { paintScene } from "./Paint";
import { prisms } from "./Prisms";
import { ribbon } from "./Ribbon";
import { site } from "./Site";
import { temple } from "./Temple";
import { water } from "./Water";
import { wings } from "./Wings";

export type Transition = { from: number; to: number; scenes: readonly [string, string]; mix: (s: Stage, b: number, a: THREE.Texture, c: THREE.Texture, out: THREE.WebGLRenderTarget) => void };

/** 全部场景，按出场次序 */
export const SCENES: readonly SceneDef[] = [paintScene, horses, prisms, temple, ribbon, water, site, wings, letters, garden];
/** 需要两场同时在画面上的过渡 */
export const TRANSITIONS: readonly Transition[] = [];
