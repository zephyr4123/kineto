// 榜单卡片的版式（画面坐标，1080×1920）。卡片有两个样子：
// 列表（五行排行）和只剩连连控之后的大卡（图标居中放大，名称和按钮排在下面）。
// 两个样子用的是同一批东西（图标、名次、名称、按钮），场景里按进度在两组位置之间插值。

export const CARD = { x: 70, w: 940, r: 44 } as const;
/** 列表：卡片的顶边和高 */
export const LIST = { y: 520, h: 1030 } as const;
/** 大卡：卡片的顶边和高 */
export const HERO = { y: 560, h: 816 } as const;

/** 卡片顶到表头分隔线 */
export const HEAD = 196;
/** 卡片顶到第一行的顶 */
export const BODY = HEAD + 14;
/** 列表里一行的高 */
export const ROW = 160;

/** 列表里一行各样东西的横向位置（rank、icon、get 是中心，text 是左边） */
export const COL = { rank: 152, icon: 266, iconS: 104, text: 346, get: 892, getW: 140, getH: 62 } as const;

/** 筛选条（相对卡片顶）：两个胶囊并排 */
export const PILLS = { x: 706, y: 70, w: 276, h: 72, pad: 6 } as const;
export const PILL_W = (PILLS.w - PILLS.pad * 2) / 2;

/** 大卡里各样东西的位置（纵向相对卡片顶，都是中心） */
export const HERO_AT = { iconY: HEAD + 170, iconS: 240, nameY: HEAD + 352, barY: HEAD + 404, getY: HEAD + 514, getW: 320, getH: 96 } as const;

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
