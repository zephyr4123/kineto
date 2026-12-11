// Snug 仓库（github.com/zephyr4123/snug）每天收盘时的 Star 累计数：2026-11-13 开源 → 2026-12-10，共 28 天。
// 2026-12-10 用 GitHub API 拉的每个 Star 的时间（stargazers，Accept: application/vnd.github.star+json）按天累计，
// 最后一天取拉数时的总数 1946。片子里只说「1900+」：发片时只会更多，不会说错。
/** 第 k 天（0 = 11 月 13 日开源那天）的日期，写成「11.19」 */
export const starDate = (k: number) => (k <= 17 ? `11.${13 + k}` : `12.${String(k - 17).padStart(2, "0")}`);
export const STARS: readonly number[] = [
  1, 56, 149, 256, 410, 900, 1080, 1124, 1235, 1337, 1391, 1428, 1467, 1505, 1537, 1569, 1584, 1659, 1699, 1755, 1790, 1811, 1827, 1849, 1878, 1896, 1925, 1946,
];
/** 片子里写的数：取整到百位往下，再加「+」 */
export const STARS_SHOWN = 1900;
