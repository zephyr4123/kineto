// Adapted from video-shotcraft (https://github.com/Vincentwei1021/video-shotcraft, commit 24243ef),
// demos/_fixtures/Polish.tsx 和 demos/_fixtures/Motion.tsx。Copyright the video-shotcraft authors,
// licensed under the Apache License 2.0 (http://www.apache.org/licenses/LICENSE-2.0).
// 改动：只留下这条片子用到的缓动、分段进度、软阴影、按速度的方向性模糊和确定性随机；注释改写成中文。
import React from "react";

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

/** cubic-bezier(x1,y1,x2,y2)，与 CSS 同义；y 可越界（预备、过冲） */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  if (x1 === y1 && x2 === y2) return (t: number) => clamp01(t);
  const ax = 1 - 3 * x2 + 3 * x1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;
  const ay = 1 - 3 * y2 + 3 * y1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  const solve = (x: number) => {
    let u = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(u) - x;
      if (Math.abs(err) < 1e-7) return u;
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0;
    let hi = 1;
    u = x;
    for (let i = 0; i < 40; i++) {
      const v = sx(u);
      if (Math.abs(v - x) < 1e-7) break;
      if (v < x) lo = u;
      else hi = u;
      u = (lo + hi) / 2;
    }
    return u;
  };
  return (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : sy(solve(t)));
};

/** shotcraft 的命名缓动：入场 snappy / 次要入场 out / 换位 smooth / 通用位移 swift / 出场 exit / 预备 anticip / 过冲 overshoot */
export const EASE = {
  snappy: bezier(0.16, 1, 0.3, 1),
  out: bezier(0.22, 1, 0.36, 1),
  smooth: bezier(0.65, 0, 0.35, 1),
  swift: bezier(0.4, 0, 0.2, 1),
  exit: bezier(0.7, 0, 0.84, 0),
  anticip: bezier(0.5, -0.32, 0.25, 1),
  overshoot: bezier(0.34, 1.45, 0.64, 1),
  inCubic: bezier(0.55, 0.055, 0.675, 0.19),
  outCubic: (t: number) => 1 - (1 - clamp01(t)) ** 3,
  outBack: (t: number, s = 1.70158) => {
    const u = clamp01(t);
    return 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2;
  },
  linear: (t: number) => clamp01(t),
};

/** 分段进度：frame 在 [start, start + dur] 内归一化后过缓动，越界钳位 */
export const ramp = (frame: number, start: number, dur: number, ease: (t: number) => number = EASE.snappy) =>
  ease(clamp01((frame - start) / Math.max(1e-6, dur)));

/** 线性混合 a→b（t 不钳位，配合过冲缓动的越界值） */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** 每帧位移（中心差分），喂给 SpeedBlur */
export const velocity = (f: (frame: number) => number, frame: number) => f(frame + 0.5) - f(frame - 0.5);

/** 确定性伪随机（同种子跨帧、跨渲染一致） */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const rgb = (hex: string) => {
  const h = hex.replace("#", "");
  const n = Number.parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};
const r1 = (x: number) => Math.round(x * 10) / 10;

/** 两层软阴影：近地接触影（随抬高变淡）+ 远地环境影（随抬高变大变深）。elevation ≈ 离地像素 */
export const softShadow = (elevation: number, opts: { color?: string; strength?: number } = {}) => {
  const e = Math.max(0, elevation);
  const c = rgb(opts.color ?? "#10121a");
  const s = opts.strength ?? 1;
  const contactA = (0.12 * s) / (1 + e / 24);
  const ambientA = (0.08 + (Math.min(e, 64) / 64) * 0.22) * s;
  return (
    `0 ${r1(0.5 + e * 0.06)}px ${r1(1 + e * 0.18)}px rgba(${c},${contactA.toFixed(3)}), ` +
    `0 ${r1(e * 0.55)}px ${r1(e * 1.3)}px ${r1(-e * 0.22)}px rgba(${c},${ambientA.toFixed(3)})`
  );
};

/**
 * 按速度的方向性运动模糊：铺满父级的一层，vx/vy 是每帧位移（用 velocity 求），只在快速段生效。
 * amount = 每 1px/帧 给多少模糊，max 封顶。
 */
export const SpeedBlur: React.FC<{
  vx: number;
  vy?: number;
  amount?: number;
  max?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ vx, vy = 0, amount = 0.45, max = 36, children, style }) => {
  const rid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const sd = Math.min(max, Math.hypot(vx, vy) * amount);
  const fill: React.CSSProperties = { position: "absolute", inset: 0 };
  if (sd < 0.35) return <div style={{ ...fill, ...style }}>{children}</div>;
  const deg = (Math.atan2(vy, vx) * 180) / Math.PI;
  const id = `speedblur-${rid}`;
  return (
    <div style={{ ...fill, ...style }}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sd.toFixed(2)} 0`} edgeMode="none" />
        </filter>
      </svg>
      <div style={{ ...fill, transform: `rotate(${deg}deg)`, filter: `url(#${id})` }}>
        <div style={{ ...fill, transform: `rotate(${-deg}deg)` }}>{children}</div>
      </div>
    </div>
  );
};
