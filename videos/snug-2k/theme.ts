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
