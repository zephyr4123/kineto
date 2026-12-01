// Mac App Store「排行榜」页面的版式，单位是点（pt），照本机 App Store 窗口的截图逐项量的（2026-12-01，macOS 27）：
// 侧栏宽 220，工具栏高 52，一行高 81，图标框 64（图标本身占其中 80%），「获取」胶囊 65.5×26。
// 真实窗口右边还有一栏付费榜；这里窗口只画到免费榜这一栏的右缘。

export const WIN = { w: 692, h: 567, r: 14 } as const;
export const SIDEBAR = { w: 220, bg: "#F3F2F3" } as const;
export const TOOLBAR = { h: 52 } as const;
/** 返回按钮：圆心和直径 */
export const BACK = { x: 245.75, y: 25.75, d: 36.5 } as const;
/** 大标题、标题下的分隔线、栏目名（y 都是这一行字的中线） */
export const HEAD = { x: 262.5, titleY: 80, titleSize: 34, ruleY: 108, ruleX: 260, sectionY: 133, sectionSize: 22 } as const;
/** 一行：first 是第 1 行的中线，往下每行加 pitch。icon、rank、get 的 x 是中心，text 的 x 是左边 */
export const ROW = {
  first: 193.75,
  pitch: 81,
  icon: { x: 292, s: 64 },
  rank: { x: 345.5, size: 17 },
  text: { x: 370.5, w: 230, nameDy: -9, nameSize: 15, subDy: 10.75, subSize: 13 },
  get: { x: 646, w: 65.5, h: 26 },
  iap: { dy: 23.25, size: 7 },
  rule: { x0: 334, x1: 679.5, dy: 40.5 },
} as const;
export const rowY = (i: number) => ROW.first + i * ROW.pitch;

/** 颜色：都是从截图上取的 */
export const INK = "#272727";
export const GRAY = "#808080";
export const BLUE = "#3478F6";
export const PILL = "#F2F2F7";
export const RULE = "#E6E6E6";

/** 画面上的窗口和镜头：s 是一点画成几个像素，ox 是窗口从第几点开始露出来（左边的部分推出画外），x、y 是窗口在画面上的左上角 */
export type View = { s: number; ox: number; x: number; y: number };
/** 先看到整扇窗口（带侧栏） */
export const WIDE: View = { s: 1000 / WIN.w, ox: 0, x: 40, y: 560 };
/** 再推近到榜单这一栏：侧栏推出画外，一行的字放大到手机上看得清 */
export const NEAR: View = { s: 1000 / (WIN.w - 224), ox: 224, x: 40, y: 456 };
/** 窗口里的点落在画面哪里 */
export const onScreen = (v: View, px: number, py: number) => ({ x: v.x + (px - v.ox) * v.s, y: v.y + py * v.s });

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
