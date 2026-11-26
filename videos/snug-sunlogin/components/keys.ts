import { interpolate } from "remotion";
import { clamp, inOutQuint } from "../../../engine/motion";
import type { Pose } from "../../../engine/snug/monitor";

// 关键帧：一个数或一台设备的姿态按 [帧, 值, 走到这一帧用的缓动] 排开，中间逐项插值。
// 帧都用成片里的帧（场景里拿 useCurrentFrame() 加上场景起点），这样节拍表里的数可以直接用。

export type Ease = (t: number) => number;
export type Key = readonly [frame: number, value: number, ease?: Ease];
export type PoseKey = readonly [frame: number, pose: Pose, ease?: Ease];

/** 取第 frame 帧的值；两个关键帧同帧时取后一个（用来做跳变） */
export const kf = (frame: number, keys: readonly Key[], ease: Ease = inOutQuint): number => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1, e = ease] = keys[i];
    if (frame < f1) {
      const [f0, v0] = keys[i - 1];
      return interpolate(frame, [f0, f1], [v0, v1], { ...clamp, easing: e });
    }
  }
  return keys[keys.length - 1][1];
};

const FIELDS = ["x", "y", "w", "rot", "ry", "rx", "op"] as const;
const REST: Required<Pose> = { x: 0, y: 0, w: 0, rot: 0, ry: 0, rx: 0, op: 1 };

/** 取第 frame 帧的姿态 */
export const poseAt = (frame: number, keys: readonly PoseKey[], ease: Ease = inOutQuint): Required<Pose> => {
  const out = { ...REST };
  for (const k of FIELDS) {
    out[k] = kf(
      frame,
      keys.map(([f, p, e]) => [f, p[k] ?? REST[k], e] as const),
      ease,
    );
  }
  return out;
};

/** 在一个姿态上改几项 */
export const at = (p: Pose, patch: Partial<Pose>): Pose => ({ ...p, ...patch });

/** 两个姿态之间按 k（0–1）逐项混合 */
export const mixPose = (a: Pose, b: Pose, k: number): Required<Pose> => {
  const out = { ...REST };
  for (const f of FIELDS) out[f] = (a[f] ?? REST[f]) + ((b[f] ?? REST[f]) - (a[f] ?? REST[f])) * k;
  return out;
};
