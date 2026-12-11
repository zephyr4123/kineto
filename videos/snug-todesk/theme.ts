import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { assets } from "./assets.gen";

// Snug × ToDesk 适配发布：竖屏 1080×1920、60 帧，约 88.7 秒。分镜见 storyboard.md，内容口径见 brief.md。

export const W = 1080;
export const H = 1920;
export const FPS = 60;

// 字：中文用思源黑体，拉丁字标和数字用 Bricolage Grotesque，代码和小号读数用 JetBrains Mono
export const SANS = `"Noto Sans SC", "PingFang SC", sans-serif`;
export const DISPLAY = `"Bricolage Grotesque", "Noto Sans SC", sans-serif`;
export const MONO = `"JetBrains Mono", "Noto Sans SC", monospace`;
await Promise.all([
  loadFont({ family: "Noto Sans SC", url: staticFile(assets.fontSans), weight: "100 900" }),
  loadFont({ family: "Bricolage Grotesque", url: staticFile(assets.fontDisplay), weight: "200 800" }),
  loadFont({ family: "JetBrains Mono", url: staticFile(assets.fontMono), weight: "100 800" }),
]);

// 配乐：ATOM《confused future》，135.003 拍/分。歌的第 b 拍在 0.0311 + 0.44443·b 秒（analysis/beat_data.json）。
// 片子只剪一刀：放到第 176 拍，接歌的第 432 拍（相差 256 拍，正好是 16 拍和弦循环的整数倍），
// 所以片子第 b 拍永远在 0.0311 + 0.44443·b 秒，第 176 拍以后对应歌的第 b + 256 拍。
// 歌从头到第 223 拍响度一直平稳（每 16 拍开头略低 1–2 dB），剪口挪到第 176 拍，接口两边仍是循环开头接循环开头。
export const BEAT_S = 60 / 135.00323;
export const BEAT0_S = 0.0311;
/** 片子第 b 拍（可带小数）落在第几帧 */
export const beat = (b: number) => Math.round((BEAT0_S + b * BEAT_S) * FPS);
/** 剪口：片子第 176 拍 = 歌的第 432 拍（相差 256 拍，16 拍和弦循环的整数倍） */
export const CUT_BEAT = 176;
export const CUT_JUMP_BEATS = 256;

/** 每一镜从第几拍起（分镜表）。第三版在转折和加上 Snug 之间插了 32 拍（Snug 简介、注入、iPad、实机演示字卡），之后各镜整体后移 32 拍 */
export const B = {
  open: 0,
  riso: 16,
  users: 24,
  stats: 32,
  hub: 44,
  extend: 52,
  quad: 60,
  unlock: 64,
  keys: 68,
  squeeze: 76,
  intro: 80,
  modes: 90,
  inject: 100,
  fill: 106,
  ipad: 113,
  demo: 122,
  claude: 128,
  web: 144,
  chat: 160,
  outro: 176,
  lockup: 188,
} as const;

/** 片尾：歌放完余音（歌长 202.67 秒，对应片子 88.9 秒），比歌尾早 0.17 秒收 */
export const END = Math.round((74.5 + (288 - CUT_JUMP_BEATS) * BEAT_S) * FPS);

// 配色「叠印」（主人 2026-12-10 选定）：白底上两块平涂的青、蓝色板叠在一起，相乘出深蓝；暗场就是这块叠色铺满整屏。
// 颜色全部取自两家产品：ToDesk 图标的青、ToDesk 官网的主蓝；两者 multiply 正好是叠色。
export const C = {
  paper: "#FAFBFD",
  cyan: "#00D8E0",
  blue: "#0070F9",
  /** 青 × 蓝 相乘的结果 */
  deep: "#005EDA",
  ink: "#0A1220",
  ink2: "#3D4656",
  mute: "#7B8494",
  line: "rgba(10,18,32,0.10)",
  /** 暗场上的字 */
  onDark: "#FFFFFF",
  onDark2: "rgba(255,255,255,0.72)",
} as const;

export const REPO_URL = "github.com/zephyr4123/snug";
