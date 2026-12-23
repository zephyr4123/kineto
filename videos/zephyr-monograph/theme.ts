import { Easing } from "remotion";

// Zephyr 作品集 · 颜色与节拍。全片只从这里取值。
// 配色（朱红对水蓝）与字体（Bodoni Moda 斜体、站酷小薇体）由主人 2026-12-22 选定。

export const W = 1920;
export const H = 1080;
export const FPS = 60;

export const C = {
  red: "#F2644A",
  redDeep: "#CF3A2B",
  blue: "#58B4DC",
  blueDeep: "#2F86B8",
  cream: "#FFF3E9",
  plum: "#3C0E21",
  shade: "#5A0F14",
  night: "#12365C",
} as const;

// ───────────────────────── 节拍 ─────────────────────────
// 配乐：DREAM FUNK（梦幻放克），整首 98.115 秒不剪。99.315 拍/分，第 0 拍在 0.008 秒，四拍一小节。
// 引子 0–16 拍 → 第一次落拍 16–64 → 退段 64–96 → 第二次落拍 96–144 → 收尾 144–162.4。

export const BEAT_S = 60 / 99.315;
const LEAD = 0.008;
/** 第 b 拍在第几帧 */
export const beat = (b: number) => Math.round((b * BEAT_S + LEAD) * FPS);
/** 第 f 帧（可带小数）是第几拍 */
export const toBeat = (f: number) => (f / FPS - LEAD) / BEAT_S;
/** 秒换成拍 */
export const secBeat = (s: number) => (s - LEAD) / BEAT_S;

export const B = {
  eye: 0, // 睁眼：蝴蝶起飞，虹膜里映出十六支影片
  title: 16, // 落拍：天马、片名与五个数字
  kineto: 32, // 石像活过来，胶片拉出画外
  snug: 48, // 屏幕立成神殿，手机不动、天地更换
  speakmore: 64, // 退段：口述的碎布缝成一句
  vidoc: 80, // 水面两侧，原片与复刻
  site: 96, // 第二次落拍：网站，一屏套一屏
  films: 112, // 十六支影片围成一圈
  crowd: 128, // 画中人物汇聚，四个名字
  close: 144, // 闭眼，落版
  end: 162.45,
} as const;

export const END = 5887;

/** 退段的底鼓时刻（拍）：0.453 秒四下加 0.605 秒一下，循环 */
export const KICKS = [40.207, 40.657, 41.118, 41.571, 42.023, 42.628, 43.065, 43.534, 43.987, 44.44, 45.04, 45.49, 45.951, 46.405, 46.857, 47.461, 47.906, 48.36, 48.81, 49.27, 49.87, 50.33, 50.78, 51.23, 51.69, 52.29, 52.74, 53.19, 53.65, 54.1, 54.71, 55.16, 55.61, 56.07, 56.52, 57.13].map(secBeat);

// ───────────────────────── 曲线 ─────────────────────────

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.72, 0, 0.18, 1),
  soft: Easing.bezier(0.45, 0, 0.2, 1),
  even: Easing.bezier(0.4, 0, 0.5, 1),
  in: Easing.bezier(0.6, 0, 0.9, 0.35),
  back: Easing.out(Easing.back(1.7)),
  line: (t: number) => t,
} as const;
/** 第 from 拍起、用 dur 拍，从 0 走到 1 */
export const at = (b: number, from: number, dur: number, e: (t: number) => number = ease.out) => e(clamp01((b - from) / dur));
/** 拍点上的一下，随后衰减 */
export const hit = (b: number, on: number, decay = 0.35) => (b < on ? 0 : Math.exp(-(b - on) / decay));
/** 多个时刻的一下，取最近的 */
export const hits = (b: number, ons: readonly number[], decay = 0.35) => ons.reduce((m, o) => Math.max(m, hit(b, o, decay)), 0);
/** 弹簧式落定：0 → 1，带回弹 */
export const spring = (b: number, from: number, freq = 1.1, damp = 3.2) => (b <= from ? 0 : 1 - Math.exp(-damp * (b - from)) * Math.cos(2 * Math.PI * freq * (b - from)));
/** 分段关键帧：[拍, 值, 缓动?]… */
export const track = (b: number, keys: readonly (readonly [number, number, ((t: number) => number)?])[]) => {
  if (b <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i], [t0, v0] = keys[i - 1];
    if (b < t1) return mix(v0, v1, (e ?? ease.soft)((b - t0) / (t1 - t0)));
  }
  return keys[keys.length - 1][1];
};
