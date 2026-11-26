import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { assets } from "./assets.gen";

// Snug × 向日葵 联合发布：竖屏 1080×1920、60 帧，53.1 秒。
// 向日葵官方做了 Snug 的适配版（Snug · 向日葵版，macOS 与 Windows），这支片子是双方一起发的那一条。
// 画面里的手机屏、电脑屏都是向日葵那边提供的实录，逐帧高清化后套进代码画的设备里；只剪、调速、推近、加字和手指，不改画面里发生的事。
// 结构：两家图标碰到一起（联合发布）→ 原版的落差（整块桌面缩进手机）→ 亮相（手机专属屏幕）→
// Mac 与 Windows → 任意 App → 终端里的 AI Agent → 连上自动就绪 → 断开自动还原 → 落版。每四小节讲一件事。

export const W = 1080;
export const H = 1920;
export const FPS = 60;

// 字：中文标题用思源宋体（粗），拉丁字标和数字用 Bricolage Grotesque，等宽用 JetBrains Mono，说明小字落到苹方；和前两支 Snug 片子同一组
export const SERIF = `"Noto Serif SC", "Songti SC", serif`;
export const DISPLAY = `"Bricolage Grotesque", system-ui, sans-serif`;
export const MONO = `"JetBrains Mono", "PingFang SC", monospace`;
export const SANS = `"PingFang SC", system-ui, sans-serif`;
await Promise.all([
  loadFont({ family: "Noto Serif SC", url: staticFile(assets.fontSerif), weight: "200 900" }),
  loadFont({ family: "Bricolage Grotesque", url: staticFile(assets.fontDisplay), weight: "200 800" }),
  loadFont({ family: "JetBrains Mono", url: staticFile(assets.fontMono), weight: "100 800" }),
]);

// 配乐：Toyos《Detour》，约 148 拍/分，一小节 1.6222 秒、半小节 0.8111 秒（踩镲走八分音符）；底鼓大多落在半小节头上。
// 歌的后半段：129.3–142.1 秒是安静的间奏（最后一小节半几乎无声），142.099 秒一记弱起的底鼓带回饱满段，
// 饱满段是三个八小节（142.3 / 155.3 / 168.3 秒起），181.2 秒起歌自己渐弱，194.4 秒收完。
// 片子从 134.6 秒起一刀不剪放到 187.7 秒：间奏里的几记底鼓垫着两家图标落位，无声的那一截留给原版的落差，
// 弱起那一下亮相；之后每四小节（6.49 秒）一个要点，每一场都在小节头上起步，落版用歌自己的渐弱收尾。
export const MUSIC_FROM = 134.6;
// 实测：渲出来的片子里，底鼓的起音比下面这张节拍表晚约 30 毫秒（两帧，解码器的起始延迟）。配乐多裁掉这两帧，鼓点就落在表里的帧上
const DECODE_LAG = 2;
export const HALF = 0.8111;
/** 饱满段第一个半小节头（歌的 142.302 秒）在成片里是第几秒 */
const GRID = 142.302 - MUSIC_FROM;

/** 秒 → 帧 */
export const sec = (s: number) => Math.round(s * FPS);
/** 配乐从歌的第几帧放起 */
export const MUSIC_TRIM = sec(MUSIC_FROM) + DECODE_LAG;
/** 歌的第 t 秒在成片里是第几帧 */
export const song = (t: number) => sec(t - MUSIC_FROM);
/** 饱满段第 k 个半小节头（可带小数、可为负）是第几帧；k = 8 的倍数是四小节的头 */
export const beat = (k: number) => sec(GRID + k * HALF);

// 段落的起点（帧）。间奏里的底鼓：歌的 134.999、135.609、136.015、136.215、137.838、138.236、139.048、139.635 秒
export const T = {
  lockup: 0,
  /** 两家图标落位的两记底鼓 */
  snugLand: song(134.999),
  sunLand: song(135.609),
  cross: song(136.015),
  name: song(136.215),
  /** 图标让开、手机升上来 */
  problem: song(137.838),
  phoneLand: song(138.236),
  say: song(139.048),
  pinch: song(139.635),
  /** 弱起的那记底鼓：亮相 */
  drop: song(142.099),
  platforms: beat(8),
  apps: beat(16),
  agent: beat(24),
  connect: beat(32),
  restore: beat(40),
  outro: beat(48),
  end: beat(56),
} as const;

// 配色：整片是亮的暖色，跟着向日葵版的橙黄走，不再只用蓝。字只用 ink / ink2，压在每一种底上都过 4.5:1。
export const C = {
  ink: "#1b1612",
  ink2: "#5a5046",
  /** 向日葵远控图标的洋红 */
  crimson: "#f0145a",
  /** 向日葵版的橙与黄 */
  orange: "#ff6f1a",
  amber: "#ffb31f",
  /** Snug 图标的蓝与青 */
  blue: "#1463ff",
  cyan: "#10c8ff",
} as const;

/** 手指接触印和涟漪的颜色（engine/snug/touch 默认是蓝，这支片子用橙） */
export const TOUCH = { color: C.orange, rgb: "255,111,26" } as const;

// 每段一种「影棚」底色：上浅下略深，设备身后一团柔光，两块很淡的品牌形状；rays 是日光纹的浓度（0 = 没有）
export type Palette = { top: string; mid: string; floor: string; glow: string; shape: string; rays: number };
export const PAL = {
  ivory: { top: "#fcf8f0", mid: "#f7f0e3", floor: "#eadbc2", glow: "#fffdf8", shape: "#f0cf9a", rays: 0.5 },
  stone: { top: "#f2f2f1", mid: "#eaeaea", floor: "#d9d9d8", glow: "#ffffff", shape: "#c6c8cc", rays: 0 },
  sun: { top: "#fff6dd", mid: "#ffecc0", floor: "#ffd58a", glow: "#fffbee", shape: "#ffb84a", rays: 1 },
  apricot: { top: "#fff2e8", mid: "#fde5d6", floor: "#f5ccb2", glow: "#fffaf5", shape: "#ffa474", rays: 0 },
  rose: { top: "#fdf2f1", mid: "#fae6e6", floor: "#efcbcd", glow: "#fffafa", shape: "#f79aae", rays: 0 },
  sand: { top: "#f7f4ee", mid: "#f0ebe1", floor: "#ddd2c0", glow: "#fffdf9", shape: "#cfbd9f", rays: 0 },
  sky: { top: "#eff5fc", mid: "#e4eef9", floor: "#cbdcf0", glow: "#ffffff", shape: "#9ac2f2", rays: 0 },
  peach: { top: "#fdf3ea", mid: "#fae8da", floor: "#efd0b8", glow: "#fffaf6", shape: "#f6b189", rays: 0 },
} satisfies Record<string, Palette>;

export const NAME = "Snug · 向日葵版";
// 字标下面那一句。口径是主人定的（2026-11-26），和 Snug 的 README 一致：「向日葵官方适配……由向日葵官方独立开发与维护」。
// 适配版自己的 README 和仓库简介写的是「个人作品，非向日葵官方产品」，两边说法不一，这里照主人的口径写
export const NOTE = "向日葵官方适配";
/** 落版上向日葵版那张仓库卡片的来历：谁做的、谁在维护 */
export const MAINTAINER = "向日葵官方独立开发与维护";
