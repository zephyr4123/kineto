import { loadFont } from "@remotion/fonts";
import { Easing, staticFile } from "remotion";
import { assets } from "./assets.gen";

// vidoc 宣传片 · 色彩、字体与节拍。全片只从这里取值。
// 配色（C4）与字体（T3）沿用主人 2026-12-20 的选定；背景改为「慢扫」：把影片每一帧的中缝排成一张图，颜色来自影片本身。

export const W = 1920;
export const H = 1080;
export const FPS = 60;

export const C = {
  paper: "#F7F5F0",
  paperDeep: "#E9E5DC",
  ink: "#141416",
  inkSub: "#55524B",
  blue: "#002FA7",
  red: "#B91C1C",
  night: "#0E0E11",
  white: "#FFFFFF",
} as const;

/** 数字与西文用 Fraunces（软角衬线），中文用霞鹜文楷，命令用 Mona Sans Mono，GitHub 界面用 Mona Sans */
export const SERIF = `"Fraunces", "LXGW WenKai", serif`;
export const KAI = `"LXGW WenKai", serif`;
export const MONO = `"Mona Sans Mono", monospace`;
export const UI = `"Mona Sans", "LXGW WenKai", sans-serif`;
export const SOFT: React.CSSProperties = { fontFamily: SERIF, fontVariationSettings: '"SOFT" 100, "WONK" 1' };

await Promise.all([
  loadFont({ family: "Fraunces", url: staticFile(assets.fontFraunces), weight: "100 900" }),
  loadFont({ family: "LXGW WenKai", url: staticFile(assets.fontWenkai), weight: "400" }),
  loadFont({ family: "Mona Sans", url: staticFile(assets.fontMona), weight: "200 900", stretch: "75% 125%" }),
  loadFont({ family: "Mona Sans Mono", url: staticFile(assets.fontMonaMono), weight: "200 900" }),
]);

// ───────────────────────── 节拍 ─────────────────────────
// 配乐：Nora En Pure《Lake Arrowhead (Radio Mix)》，122.00 拍/分，第 0 拍在 0 秒，四拍一小节。
// 从头一条铺到底，只有一处接缝：歌的第 45 小节头直接进第 91 小节（同一段和弦循环里的同一位置，
// 接缝前后两小节的梅尔谱相关 0.985 / 0.983，相位差 0 毫秒），所以高潮一口气接到全曲最响的收尾。
// 片子第 b 拍永远在 b × 0.4918 秒：0 钢琴 → 48 底鼓进来 → 112 镲片退场 → 136 抽空 → 144 高潮 → 240 最响 → 248 尾音。

export const BEAT_S = 60 / 122;
export const beat = (b: number) => Math.round(b * BEAT_S * FPS);

/** 每一段从第几拍起 */
export const B = {
  hook: 0, // 序：对照，巨掌攥紧
  scatter: 16, // 散开：Agent 看视频的现状
  logo: 32, // 五帧收成标志
  browse: 48, // 底鼓：全部归位成一条时间轴
  frame: 64, // 扎进一格：原画面、裁切
  run: 72, // 连续帧
  fly: 80, // 沿时间轴穿行：声音、台词
  side: 104, // 转到侧面：同一条时间轴
  read: 112, // 读片：画面读成词
  doc: 124, // 词落成提示词
  turn: 136, // 抽空：字散开，聚成新画面
  case1: 144, // 高潮：四支对照
  case2: 160,
  case3: 176,
  case4: 192,
  agents: 208, // 任意 Agent
  star: 223, // GitHub Star
  finale: 234.5, // 五扇圆窗合影，拍 240 收成标志
  end: 253,
} as const;

export const END = beat(B.end);

// ───────────────────────── 曲线 ─────────────────────────

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.7, 0, 0.2, 1),
  soft: Easing.bezier(0.45, 0, 0.2, 1),
  in: Easing.bezier(0.6, 0, 0.9, 0.35),
  back: Easing.out(Easing.back(1.6)),
  line: (t: number) => t,
} as const;
/** 第 from 拍起、用 dur 拍，从 0 走到 1 */
export const at = (b: number, from: number, dur: number, e: (t: number) => number = ease.out) => e(clamp01((b - from) / dur));
/** 拍点上的一下，随后衰减；b 是当前拍 */
export const hit = (b: number, on: number, decay = 0.5) => (b < on ? 0 : Math.exp(-(b - on) / decay));
