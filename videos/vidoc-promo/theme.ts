import { loadFont } from "@remotion/fonts";
import { Easing, staticFile } from "remotion";
import { assets } from "./assets.gen";

// vidoc 宣传片 · 设计令牌与时间线（2026-12-20 定稿：C4 象牙影册 · B2 叠印斜切色板 · T3 温润人文风）
// 全片色值、字体、拍点与帧预算统一收口于此，不在场景中散落硬编码。

export const W = 1920;
export const H = 1080;
export const FPS = 60;

/** C4 象牙影册（Editorial Cinema）色彩令牌 */
export const C4 = {
  // 亮场画布：雪花石膏白微渐变（永不用纯平白底）
  paperTop: "#FAF9F6",
  paperBot: "#EFECE6",
  paperSurface: "#FFFFFF",
  paperTint: "#F3EFE8",
  // 墨色体系（对比度 ≥ 4.5:1）
  ink: "#141416",
  inkSub: "#52504C",
  inkMuted: "#76736C",
  // 品牌主色：群青钴蓝（亮场深群青，暗场提亮）
  blue: "#002FA7",
  blueMid: "#1B4ED8",
  blueDark: "#5E84FF",
  blueSoft: "rgba(0, 47, 167, 0.08)",
  // 信号打点：朱红（扫描线 / 准星 / 播放头 / 切点脉冲）
  crimson: "#B91C1C",
  crimsonBright: "#DC2626",
  crimsonSoft: "rgba(185, 28, 28, 0.10)",
  // 影院暗场（四幕展映与亮转暗）
  cinemaTop: "#111113",
  cinemaBot: "#1B1B1F",
  cinemaSurface: "#1F1F24",
  cinemaInk: "#F5F4F0",
  cinemaSub: "#B8B5AD",
  cinemaMuted: "#86837C",
  // 线条与分割
  hairline: "rgba(20, 20, 22, 0.11)",
  hairlineStrong: "rgba(20, 20, 22, 0.20)",
  hairlineDark: "rgba(245, 244, 240, 0.14)",
  // GitHub Primer Star 激活金
  gold: "#EAC54F",
  goldBg: "#FFF8C5",
  goldBorder: "#D4A72C",
  goldInk: "#7D4E00",
  // 终端深石板（与象牙亮场形成高对比出版物层次）
  termBg: "#17181C",
  termTop: "#1F2026",
  termInk: "#F4F2EC",
  termSub: "#9B9890",
} as const;

/** T3 温润人文风字体族（全部经 @remotion/fonts 离线加载） */
export const FONT = {
  display: `"Fraunces", "LXGW WenKai", serif`,
  kai: `"LXGW WenKai", serif`,
  ui: `"Mona Sans", "LXGW WenKai", sans-serif`,
  mono: `"Mona Sans Mono", "JetBrains Mono", monospace`,
} as const;

/** Fraunces 开启 SOFT & WONK 柔角人文轴 */
export const FRAUNCES_SOFT: React.CSSProperties = {
  fontFamily: FONT.display,
  fontVariationSettings: '"SOFT" 100, "WONK" 1',
};

/** 霞鹜文楷仅有单字重 400，禁止浏览器合成假粗体 */
export const WENKAI_STYLE: React.CSSProperties = {
  fontFamily: FONT.kai,
  fontWeight: 400,
};

await Promise.all([
  loadFont({ family: "Fraunces", url: staticFile(assets.fontFraunces), weight: "100 900" }),
  loadFont({ family: "LXGW WenKai", url: staticFile(assets.fontWenkai), weight: "400" }),
  loadFont({ family: "Mona Sans", url: staticFile(assets.fontMona), weight: "200 900", stretch: "75% 125%" }),
  loadFont({ family: "Mona Sans Mono", url: staticFile(assets.fontMonaMono), weight: "200 900" }),
  loadFont({ family: "JetBrains Mono", url: staticFile(assets.fontJetbrains), weight: "100 800" }),
]);

// ───────────────────────── 节拍与主时间线 ─────────────────────────
// 主配乐：Nora En Pure - Lake Arrowhead (Radio Mix)，精确 122.00 BPM（4 拍/小节）
// 第 0 拍相位 0.000 s；第 48 拍 (0:23.60) 准点进底鼓；第 404 拍 (3:18.69) 为全曲峰值重拍。

export const BPM = 122;
export const BEAT_S = 60 / BPM; // 0.4918032787 s
export const beat = (b: number) => Math.round(b * BEAT_S * FPS);
export const sec = (s: number) => Math.round(s * FPS);

/** 尾段主配乐起点（曲目第 404 拍，3:18.689） */
export const OUTRO_MUSIC_BEAT = 404;
export const OUTRO_MUSIC_TRIM_F = Math.round(OUTRO_MUSIC_BEAT * BEAT_S * FPS);

/** 前半段各镜拍位（全卡 4 拍小节线，共 112 拍 = 55.08 s） */
export const FRONT_BEATS = {
  open: 0,
  pain: 16,
  browse: 28,
  frame: 48, // 底鼓进场（冲击点 1）
  audio: 64,
  loop: 80,
  flip: 96,
  end: 112,
} as const;

export const FRONT_END_F = beat(FRONT_BEATS.end); // 3305 f

/** 案例片名卡时长：1.6 秒 */
export const CASE_CARD_F = 96;

/** 四幕案例展映帧长度（片名卡 + 连续播放片段） */
export const CASE_DUR = {
  case1Clip: 995, // 0:28.54 → 0:45.125 (16.58s，自然落于空晴天)
  case2Clip: 1160, // 0:14.75 → 0:34.08 (19.33s，自然落于 C 段黑场)
  case3Clip: 648, // 0:00.00 → 0:10.80 (10.80s，100% 全片)
  case4Clip: 1260, // 0:00.00 → 0:21.00 (21.00s，100% 全片，硬切进尾段高潮)
} as const;

const CASE1_FROM = FRONT_END_F;
const CASE1_LEN = CASE_CARD_F + CASE_DUR.case1Clip;
const CASE2_FROM = CASE1_FROM + CASE1_LEN;
const CASE2_LEN = CASE_CARD_F + CASE_DUR.case2Clip;
const CASE3_FROM = CASE2_FROM + CASE2_LEN;
const CASE3_LEN = CASE_CARD_F + CASE_DUR.case3Clip;
const CASE4_FROM = CASE3_FROM + CASE3_LEN;
const CASE4_LEN = CASE_CARD_F + CASE_DUR.case4Clip;

/** 尾段起点（硬切接曲目第 404 拍 3:18.69，共 32 拍 = 15.74 s） */
export const OUTRO_START_F = CASE4_FROM + CASE4_LEN;
const AGENTS_LEN = beat(16); // 472 f
const OUTRO_LEN = beat(16); // 472 f

export const TIMELINE = {
  open: { from: beat(FRONT_BEATS.open), len: beat(FRONT_BEATS.pain) - beat(FRONT_BEATS.open) },
  pain: { from: beat(FRONT_BEATS.pain), len: beat(FRONT_BEATS.browse) - beat(FRONT_BEATS.pain) },
  browse: { from: beat(FRONT_BEATS.browse), len: beat(FRONT_BEATS.frame) - beat(FRONT_BEATS.browse) },
  frame: { from: beat(FRONT_BEATS.frame), len: beat(FRONT_BEATS.audio) - beat(FRONT_BEATS.frame) },
  audio: { from: beat(FRONT_BEATS.audio), len: beat(FRONT_BEATS.loop) - beat(FRONT_BEATS.audio) },
  loop: { from: beat(FRONT_BEATS.loop), len: beat(FRONT_BEATS.flip) - beat(FRONT_BEATS.loop) },
  flip: { from: beat(FRONT_BEATS.flip), len: FRONT_END_F - beat(FRONT_BEATS.flip) },
  case1: { from: CASE1_FROM, len: CASE1_LEN },
  case2: { from: CASE2_FROM, len: CASE2_LEN },
  case3: { from: CASE3_FROM, len: CASE3_LEN },
  case4: { from: CASE4_FROM, len: CASE4_LEN },
  agents: { from: OUTRO_START_F, len: AGENTS_LEN },
  outro: { from: OUTRO_START_F + AGENTS_LEN, len: OUTRO_LEN },
} as const;

export const END = OUTRO_START_F + AGENTS_LEN + OUTRO_LEN; // 8696 f (~144.93s)

/** 响度标定（按 ebur128 实测校准）：前半段 ~-11.1 LUFS，四幕案例齐平 -10.8~-13.2 LUFS，尾段高潮 ~-8.8 LUFS（全片最高且峰值 < -1 dBFS 零削波） */
export const AUDIO_GAIN = {
  frontMusic: 0.56,
  outroMusic: 0.66,
  case1: 1.0,
  case2: 0.84,
  case3: 0.98,
  case4: 1.08,
} as const;

// ───────────────────────── 动效与物理曲线工具 ─────────────────────────

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const EASE = {
  linear: (t: number) => t,
  out: Easing.bezier(0.22, 1, 0.36, 1),
  smooth: Easing.bezier(0.4, 0, 0.2, 1),
  swift: Easing.bezier(0.16, 1, 0.3, 1),
  inCubic: Easing.bezier(0.55, 0.055, 0.675, 0.19),
  inOutCubic: Easing.bezier(0.645, 0.045, 0.355, 1),
  portal: Easing.bezier(0.7, 0, 0.3, 1),
  outBack: Easing.bezier(0.34, 1.56, 0.64, 1),
} as const;

/** 将帧区间 [start, start + dur] 映射到 [0, 1] 并套用缓动 */
export const ramp = (f: number, start: number, dur: number, ease: (t: number) => number = EASE.out) =>
  ease(clamp01((f - start) / Math.max(1e-6, dur)));

/** 将 [0, 1] 归一化进度切片 [a, b] 并套用缓动 */
export const seg = (t: number, a: number, b: number, ease: (x: number) => number = EASE.smooth) =>
  ease(clamp01((t - a) / Math.max(1e-6, b - a)));

/** 博物馆出版级多层暖炭投影（不用生硬黑块，不带霓虹发光） */
export const softShadow = (elev: "sm" | "md" | "lg" | "dark" = "md"): string => {
  switch (elev) {
    case "sm":
      return "0 1px 2px rgba(20, 20, 22, 0.05), 0 6px 18px -6px rgba(20, 20, 22, 0.09)";
    case "md":
      return "0 2px 4px rgba(20, 20, 22, 0.05), 0 18px 44px -14px rgba(20, 20, 22, 0.13), 0 36px 76px -28px rgba(20, 20, 22, 0.09)";
    case "lg":
      return "0 4px 10px rgba(20, 20, 22, 0.06), 0 28px 64px -18px rgba(20, 20, 22, 0.18), 0 56px 110px -36px rgba(0, 47, 167, 0.09)";
    case "dark":
      return "0 4px 12px rgba(0, 0, 0, 0.45), 0 30px 72px -18px rgba(0, 0, 0, 0.68)";
  }
};
