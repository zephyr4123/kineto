import { PEOPLE } from "./people";

// 由 people.ts 推出的数：第几颗 Star 是谁、每天新增多少。时刻都是北京时间 11-13 0 点起的分钟数。
// 第 N 颗按点 Star 的先后数，含作者本人在 11-13 点的第 1 颗（brief 总1 的口径）。

const DAY = 24 * 60;

/** 点了 Star 的人，按点 Star 的先后排好：STAR_ORDER[n - 1] 是第 n 颗的人（PEOPLE 的下标） */
export const STAR_ORDER: readonly number[] = PEOPLE.map((p, i) => [p[2], i] as const)
  .filter(([t]) => t >= 0)
  .sort((a, b) => a[0] - b[0] || a[1] - b[1])
  .map(([, i]) => i);

/** 某一刻为止累计多少颗 */
export const starsAt = (minute: number) => {
  let lo = 0;
  let hi = STAR_ORDER.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (PEOPLE[STAR_ORDER[mid]][2] <= minute) lo = mid + 1;
    else hi = mid;
  }
  return lo;
};

/** 第 k 天（0 = 11-13 开源那天）写成「11-19」 */
export const dayLabel = (k: number) => (k <= 17 ? `11-${13 + k}` : `12-${String(k - 17).padStart(2, "0")}`);

/** 11-13 到 12-15（第 33 天）每天新增，照录 brief Z1（北京时间）。名单会因有人取消 Star 而微变，片中数字以 brief 为准 */
export const DAILY_ADD: readonly number[] = [1, 47, 75, 124, 63, 527, 234, 48, 93, 114, 60, 29, 45, 35, 28, 35, 16, 75, 30, 63, 38, 20, 16, 21, 29, 16, 34, 17, 14, 12, 15, 13, 27];
export const DAYS = DAILY_ADD.length;
export const DAILY: readonly { day: number; add: number; total: number }[] = DAILY_ADD.map((add, day) => ({
  day,
  add,
  total: DAILY_ADD.slice(0, day + 1).reduce((a, b) => a + b, 0),
}));

/**
 * 安装包下载累计（每天结束时，北京时间），三条渠道合在一起：GitHub Release（Homebrew 装的包也从这里下）和国内源。
 * 来源：snug 仓库的 `snug ops stats`（12-19 13:42 取，合计 8005，已扣除自测和发版核对）。国内源按 CDN 日志逐日计；
 * GitHub 只有每个版本的总数，按「这一版是最新版」的那几天平摊到每一天，所以中间的累计是估算，合计是实数。
 */
export const DL_CUM: readonly number[] = [15, 236, 543, 1009, 1448, 2544, 3507, 3744, 3995, 4254, 4508, 4746, 4916, 5055, 5201, 5348, 5470, 5692, 5933, 6146, 6324, 6462, 6583, 6699, 6833, 6955, 7073, 7193, 7281, 7376, 7487, 7587, 7681];
/** 第 p 天（可带小数）开头时的下载累计 */
export const downloadsAt = (p: number) => {
  if (p <= 0) return 0;
  const k = Math.floor(p);
  const a = DL_CUM[Math.min(k, DAYS) - 1];
  const b = DL_CUM[Math.min(k, DAYS - 1)];
  return a + (p - k) * (b - a);
};

/** 里程碑，照录 brief 一节（点6、点8、点11、点23、点30、点45、点63）：第 n 颗是谁、哪一刻 */
export const MILESTONES = {
  first: { n: 1, login: "qinmenghua", when: "11-14 15:33", label: "第一颗社区 Star" },
  m100: { n: 100, login: "detailyang", when: "11-15 20:42", label: "第 100 颗" },
  m500: { n: 500, login: "vfffz", when: "11-18 10:43", label: "第 500 颗" },
  m1000: { n: 1000, login: "linghua-ai", when: "11-19 13:44", label: "第 1000 颗" },
  m1500: { n: 1500, login: "cage1016", when: "11-27 07:28", label: "第 1500 颗" },
  m2000: { n: 2000, login: "akmha0", when: "12-15 12:03", label: "第 2000 颗" },
} as const;

/** 用户名找 PEOPLE 下标 */
const INDEX = new Map(PEOPLE.map((p, i) => [p[0], i]));
export const personOf = (login: string) => {
  const i = INDEX.get(login);
  if (i === undefined) throw new Error(`people.ts 里没有 ${login}`);
  return i;
};

/** 分钟数写成「11-19 13:44」 */
export const stamp = (minute: number) => {
  const h = Math.floor((minute % DAY) / 60);
  const m = minute % 60;
  return `${dayLabel(Math.floor(minute / DAY))} ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

/** 参与方式的位 */
export const ROLE_BIT = { star: 1, fork: 2, issue: 4, pr: 8, comment: 16, discussion: 32, code: 64 } as const;
