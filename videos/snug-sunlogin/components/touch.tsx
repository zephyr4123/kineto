import { interpolate } from "remotion";
import { clamp, inOutQuint } from "../../../engine/motion";
import { Contact, Finger, Ripple } from "../../../engine/snug/touch";
import { TOUCH } from "../theme";

// 手机上的手指：素材里看不见手，按逐帧量出来的时刻和位置补上 —— 点按、拖动、连着划几下、双指张开。
// 一根手指 = 一串关键帧 [成片帧, x, y, 这一帧起是否按着]；按着的那几段照关键帧直线走（跟画面逐帧对上），
// 抬着的那几段是手指在空中挪到下一个落点。坐标是屏幕点（412×894），画在 Phone 的 hand 层里，跟着手机一起缩放、倾斜。

type P = { x: number; y: number };
export type Touch = readonly [frame: number, x: number, y: number, down: 0 | 1];

/** 点一下：at 帧按下，按住 hold 帧 */
export const tap = (at: number, x: number, y: number, hold = 6): Touch[] => [
  [at, x, y, 1],
  [at + hold, x, y, 0],
];

/** 按住拖一段：from 帧在 a 按下，to 帧拖到 b 抬手。path 给出中途走到几成（0–1），默认匀速 */
export const drag = (from: number, to: number, a: P, b: P, path: (t: number) => number = (t) => t): Touch[] => {
  const n = Math.max(1, Math.round((to - from) / 2));
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = path(i / n);
    return [from + ((to - from) * i) / n, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, i < n ? 1 : 0] as const;
  });
};

/**
 * 跟着画面滚动走的一划：cum 是素材里逐帧量出来的累计位移（屏幕点），at 是 cum[0] 那一帧在成片里的帧，
 * 每个值占 step 帧（片段原速是 2，两倍速是 1）。手指在 (x, y0) 按下，内容往上滚多少它就往上走多少
 */
export const follow = (at: number, cum: readonly number[], x: number, y0: number, step = 2): Touch[] => [
  [at - 2, x, y0, 1],
  ...cum.map((d, i) => [at + i * step, x, y0 - d, i < cum.length - 1 ? 1 : 0] as const),
];

/** 按着的每一段：[按下的帧, 抬起的帧, 是不是原地点按] */
const presses = (keys: readonly Touch[]) => {
  const out: { a: number; b: number; still: boolean; p: P }[] = [];
  let start = -1;
  keys.forEach(([f, x, y, down], i) => {
    if (down && start < 0) start = i;
    if (!down && start >= 0) {
      const [f0, x0, y0] = keys[start];
      out.push({ a: f0, b: f, still: Math.hypot(x - x0, y - y0) < 4, p: { x: x0, y: y0 } });
      start = -1;
    }
  });
  return out;
};

const posAt = (keys: readonly Touch[], g: number): P => {
  if (g <= keys[0][0]) return { x: keys[0][1], y: keys[0][2] };
  for (let i = 1; i < keys.length; i++) {
    const [f1, x1, y1] = keys[i];
    if (g < f1) {
      const [f0, x0, y0, down] = keys[i - 1];
      const k = interpolate(g, [f0, f1], [0, 1], { ...clamp, easing: down ? undefined : inOutQuint });
      return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last[1], y: last[2] };
};

/** 一根手指照 keys 走一遍。mirror 是从左下伸进来的另一根手指；trail 是拖动时留一小段轨迹 */
export const Hand: React.FC<{ g: number; keys: readonly Touch[]; mirror?: boolean; trail?: boolean }> = ({ g, keys, mirror, trail = true }) => {
  const first = keys[0][0];
  const last = keys[keys.length - 1][0];
  if (g < first - 18 || g > last + 20) return null;
  const downs = presses(keys);
  const on = interpolate(g, [first - 18, first - 9, last + 8, last + 20], [0, 1, 1, 0], clamp);
  // 每一段按压前后手指都要贴近屏幕：取各段里最贴近的那个，两下划得近时手指就悬在屏幕上不走远
  const lift = Math.min(...downs.map(({ a, b }) => interpolate(g, [a - 16, a - 2, b, b + 14], [1, 0, 0, 0.9], { ...clamp, easing: inOutQuint })));
  const press = Math.max(...downs.map(({ a, b }) => Math.min(interpolate(g, [a - 3, a], [0, 1], clamp), interpolate(g, [b, b + 4], [1, 0], clamp))));
  const p = posAt(keys, g);
  const cur = downs.find(({ a, b }) => g >= a && g <= b + 4);
  const dots = trail && cur && !cur.still ? Array.from({ length: 8 }, (_, i) => posAt(keys, Math.max(cur.a, Math.min(cur.b, g) - i * 2))) : null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", opacity: on }}>
      {dots ? (
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
          <polyline points={dots.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke={`rgba(${TOUCH.rgb},0.30)`} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={press} />
        </svg>
      ) : null}
      {downs.map(({ a, still, p: q }) => (still ? <Ripple key={a} x={q.x} y={q.y} t={g - a} color={TOUCH.color} /> : null))}
      <Contact x={p.x} y={p.y} press={press} rgb={TOUCH.rgb} />
      {/* 悬着的时候离落点远一点，按下时才贴上来 */}
      <div style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(${(mirror ? -34 : 34) * lift}px, ${46 * lift}px) scaleX(${mirror ? -1 : 1})` }}>
        <Finger lift={lift} press={press} />
      </div>
    </div>
  );
};

/** 双指张开：两根手指从 c 两侧相距 r0 处按下，沿 angle（度）方向张到相距 r1。path 同 drag */
export const Pinch: React.FC<{ g: number; from: number; to: number; c: P; r0: number; r1: number; angle: number; path?: (t: number) => number }> = ({ g, from, to, c, r0, r1, angle, path }) => {
  const rad = (angle * Math.PI) / 180;
  const off = (r: number, sign: number): P => ({ x: c.x + Math.cos(rad) * r * sign, y: c.y + Math.sin(rad) * r * sign });
  return (
    <>
      <Hand g={g} keys={drag(from, to, off(r0, 1), off(r1, 1), path)} />
      <Hand g={g} keys={drag(from, to, off(r0, -1), off(r1, -1), path)} mirror />
    </>
  );
};

/** 画面上（不在手机里）要点的一处：at 帧按下，坐标是成片的像素 */
export type Stop = { at: number; x: number; y: number };

/**
 * 画在整幅画面上的一根手指，依次点 stops 里的几处：点系统标志、点仓库卡片上的 Star 这些不在手机屏幕里的东西。
 * 第一处之前 lead 帧从右下伸进来，两处之间悬着挪过去，点完最后一处往右下收走。相邻两处至少隔 16 帧。
 */
export const Poke: React.FC<{ g: number; stops: readonly Stop[]; lead?: number; scale?: number }> = ({ g, stops, lead = 44, scale = 1.25 }) => {
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (g < first.at - lead || g > last.at + 40) return null;
  const frames = [first.at - lead, ...stops.flatMap((s) => [s.at - 2, s.at + 10]), last.at + 40];
  const xs = [first.x + 560, ...stops.flatMap((s) => [s.x, s.x]), last.x + 260];
  const ys = [first.y + 400, ...stops.flatMap((s) => [s.y, s.y]), last.y + 300];
  const x = interpolate(g, frames, xs, { ...clamp, easing: inOutQuint });
  const y = interpolate(g, frames, ys, { ...clamp, easing: inOutQuint });
  const lift = Math.min(...stops.map((s) => interpolate(g, [s.at - 26, s.at - 2, s.at + 10, s.at + 26], [1, 0, 0, 1], { ...clamp, easing: inOutQuint })));
  const press = Math.max(...stops.map((s) => interpolate(g, [s.at - 3, s.at, s.at + 8, s.at + 12], [0, 1, 1, 0], clamp)));
  const on = interpolate(g, [first.at - lead, first.at - lead + 10, last.at + 24, last.at + 40], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: on }}>
      {stops.map((s) => (
        <Ripple key={s.at} x={s.x} y={s.y} t={g - s.at} size={1.5} color={TOUCH.color} />
      ))}
      <Contact x={x} y={y} press={press} size={1.3} rgb={TOUCH.rgb} />
      <div style={{ position: "absolute", left: x, top: y, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        <Finger lift={lift} press={press} />
      </div>
    </div>
  );
};
