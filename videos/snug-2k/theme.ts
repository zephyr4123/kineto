import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { assets } from "./assets.gen";

// Snug 2000 Star 的色彩令牌（主人 2026-12-18 选定「Primer 四色」）。全片的颜色只从这里取，不在场景里写死色值。
// 色阶：GitHub 设计系统 Primer，@primer/primitives 11.10.1 浅色主题（dist/figma/scales/light.json），0 最浅、9 最深。
// 用法：一段一色，合影四色齐出；底用该色 0→1 的渐变，投影用该色第 8 级，次要文字用第 8 级，正文一律用 INK。

/** 十级色阶，下标 0–9 */
export type Ramp = readonly [string, string, string, string, string, string, string, string, string, string];

export const RAMP = {
  yellow: ["#FFF8C5", "#FAE17D", "#EAC54F", "#D4A72C", "#BF8700", "#9A6700", "#7D4E00", "#633C01", "#4D2D00", "#3B2300"],
  green: ["#DAFBE1", "#ACEEBB", "#6FDD8B", "#4AC26B", "#2DA44E", "#1A7F37", "#116329", "#044F1E", "#003D16", "#002D11"],
  purple: ["#FBEFFF", "#ECD8FF", "#D8B9FF", "#C297FF", "#A475F9", "#8250DF", "#6639BA", "#512A97", "#3E1F79", "#2E1461"],
  blue: ["#DDF4FF", "#B6E3FF", "#80CCFF", "#54AEFF", "#218BFF", "#0969DA", "#0550AE", "#033D8B", "#0A3069", "#002155"],
  neutral: ["#FFFFFF", "#F6F8FA", "#EFF2F5", "#E6EAEF", "#E0E6EB", "#DAE0E7", "#D1D9E0", "#C8D1DA", "#818B98", "#59636E"],
} as const satisfies Record<string, Ramp>;

/** 四种语义：每段只取其中一种当主色 */
export const ROLE = {
  /** Star 与里程碑 */
  star: RAMP.yellow,
  /** 社区：Issue、PR、贡献者 */
  community: RAMP.green,
  /** 参考与下游 */
  derived: RAMP.purple,
  /** 推荐、榜单、文章、远控 */
  outreach: RAMP.blue,
} as const;
export type Role = keyof typeof ROLE;

/** 每种语义的主色：做图形、色块、图标；Star 金就是 GitHub Star 按钮的图标色，绿是 Primer 的 success 按钮色 */
export const MAIN: Record<Role, string> = {
  star: "#EAC54F",
  community: "#1F883D",
  derived: "#8250DF",
  outreach: "#0969DA",
};

/** 文字：正文用 INK，次要文字用该段色阶第 8 级（压在 0–2 级的底上都过 4.5:1） */
export const INK = "#1F2328";
export const INK_MUTED = "#59636E";

/** 暗场：只在 11-17 那一晚出现一次。GitHub 深色模式的底，加蓝阶的晕 */
export const NIGHT = {
  bg: "#0D1117",
  haze: "#0A3069",
  ink: "#FFFFFF",
  muted: "#C9D1D9",
  accent: "#58A6FF",
  star: "#E3B341",
} as const;

// ───────────────────────── 画幅、字体、拍子 ─────────────────────────

// 横版 1920×1080、60 帧（story.md 定2 建议横版：主角是 GitHub 页面、时间轴和大量头像）
export const W = 1920;
export const H = 1080;
export const FPS = 60;

// 字（T3 人文，主人从对比页选定）：数字与西文用 Fraunces（软角衬线，打开 SOFT 与 WONK），中文用霞鹜文楷。
// 两款都只取一个字重：Fraunces 用可变轴，霞鹜文楷只有 Medium，不再要求 700/900，免得浏览器硬加粗。
export const SERIF = `"Fraunces", "LXGW WenKai", serif`;
export const KAI = `"LXGW WenKai", serif`;
/** 仿 GitHub 界面（按钮、计数）的字：GitHub 自家的 Mona Sans，和页面截图里的系统字最接近 */
export const UI = `"Mona Sans", sans-serif`;
await Promise.all([
  loadFont({ family: "Mona Sans", url: staticFile(assets.fontMona), weight: "200 900", stretch: "75% 125%" }),
  loadFont({ family: "Fraunces", url: staticFile(assets.fontFraunces), weight: "100 900" }),
  loadFont({ family: "LXGW WenKai", url: staticFile(assets.fontWenKai), weight: "400" }),
]);

// 配乐：kokou《Time to Pretend[Slowed]》，73.40 拍/分。歌的第 b 拍在 0.0074 + 0.81744·b 秒（鼓点进来后 147 拍拟合，残差中位 3.6 ms）。
// 四拍一个单位，和弦四个单位一循环。用开头到第 128 拍（1:44.64，这一段最满的结尾），只剪一处：
// 鼓点稳段里把歌的第 72–87 拍（第 18–21 单位）多放一遍：片子放到第 88 拍前 10 ms，接回歌的第 72 拍前 10 ms，两段交叉 2 帧。
// 插入正好 16 拍，所以片子的第 b 拍永远在 0.0074 + 0.81744·b 秒；第 88 拍以后对应歌的第 b − 16 拍。
// 实测接缝两侧单位的梅尔谱相关 0.999，接缝处采样跳变 0.26，低于正常重拍处的中位 0.30（story.md 第六节）。
// 片子在第 144 拍（歌的第 128 拍，最满一段的结尾）之后淡出一个单位，第 148 拍结束。
export const BEAT_S = 0.81744;
export const BEAT0_S = 0.0074;
/** 片子第 b 拍（可带小数）落在第几帧 */
export const beat = (b: number) => Math.round((BEAT0_S + b * BEAT_S) * FPS);
/** 接缝：片子第 SEAM 帧起，放歌里往回 JUMP 帧的位置 */
export const SEAM = Math.round((BEAT0_S + 88 * BEAT_S - 0.01) * FPS);
export const JUMP = Math.round(16 * BEAT_S * FPS);
export const END = beat(148);

/** 歌在片子里的形状（片子拍号）：0 只有低音 → 20 高频铺层 → 32 旋律 → 56 起势 → 63 鼓点 → 108 最满 → 144 淡出 */
export const SONG = { shimmer: 20, melody: 32, riser: 56, drums: 63, groove: 64, full: 108, fade: 144 } as const;

/**
 * 每一镜从片子第几拍起（storyboard.md 的镜号）。相邻两镜有重叠：转场由后一镜盖住前一镜完成。
 * 序 0–12 · 段1 12–44 · 段2 44–92（56 起势转暗，63 鼓点进来）· 段3 92–126（108 进最满的一段）· 段4 126–136 · 尾 136–148
 */
export const B = {
  open: 0, // 镜1 亮题
  day1: 11, // 镜2 → 11-13
  firsts: 15, // 镜4 开源之初的第一次（含镜3 第一颗、第 100 颗）
  day2: 43, // 镜2 → 11-17
  recs: 47, // 镜8 七条推荐
  night: 55, // 镜5 转进那一晚 + 镜6 nexmoe
  surge: 67, // 镜7 一夜涨起来（含镜3 第 500 颗）
  ranks: 75, // 镜9 榜单
  wall: 81, // 镜10 榜单与日报全量
  k1000: 85, // 镜11 第 1000 颗
  day3: 91, // 镜2 → 11-20
  bento: 94, // 镜12 总起
  remotes: 97, // 镜13 + 镜14 远控（「官方邀请」要读得清，多给一拍）
  feedback: 102, // 镜15 反馈变成功能（两对翻牌要读得清，到 107）
  cast: 107, // 镜16 贡献者
  deal: 109.5, // 镜17 Issue、PR 全量
  tree: 112, // 镜18 14 个项目
  proof: 116, // 镜19 证据成对
  press: 122, // 镜20 文章（出处三对各 2 拍，文章作配角压到 2.5 拍）
  day4: 124.5, // 镜2 → 12-11（途经第 1500 颗）
  brew: 128, // 镜21 Homebrew
  k2000: 131, // 镜22 第 2000 颗
  outro: 136, // 镜23 合影
  end: 148,
} as const;
