import { Day1, DAY1_FROM, DAY1_LEN, Day2, DAY2_FROM, DAY2_LEN, Day3, DAY3_FROM, DAY3_LEN, Day4, DAY4_FROM, DAY4_LEN } from "./Days";
import { Firsts, FIRSTS_FROM, FIRSTS_LEN } from "./Firsts";
import { Night, NIGHT_FROM, NIGHT_LEN } from "./Night";
import { Open, OPEN_FROM, OPEN_LEN } from "./Open";
import { Ranks, RANKS_FROM, RANKS_LEN } from "./Ranks";
import { Recs, RECS_FROM, RECS_LEN } from "./Recs";
import { Surge, SURGE_FROM, SURGE_LEN } from "./Surge";

// 全部场景，按成片里出现的先后排；后写的叠在上面（后一镜盖住前一镜完成转场）
export const SCENES: readonly { name: string; id: string; from: number; len: number; C: React.FC }[] = [
  { name: "镜1 亮题", id: "open", from: OPEN_FROM, len: OPEN_LEN, C: Open },
  { name: "镜2 → 11-13", id: "day1", from: DAY1_FROM, len: DAY1_LEN, C: Day1 },
  { name: "镜4 头四天的第一次", id: "firsts", from: FIRSTS_FROM, len: FIRSTS_LEN, C: Firsts },
  { name: "镜2 → 11-17", id: "day2", from: DAY2_FROM, len: DAY2_LEN, C: Day2 },
  { name: "镜8 X 上的推荐", id: "recs", from: RECS_FROM, len: RECS_LEN, C: Recs },
  { name: "镜5+6 那一晚", id: "night", from: NIGHT_FROM, len: NIGHT_LEN, C: Night },
  { name: "镜7 一天 527 颗", id: "surge", from: SURGE_FROM, len: SURGE_LEN, C: Surge },
  { name: "镜9 上榜", id: "ranks", from: RANKS_FROM, len: RANKS_LEN, C: Ranks },
  { name: "镜2 → 11-20", id: "day3", from: DAY3_FROM, len: DAY3_LEN, C: Day3 },
  { name: "镜2 → 12-11", id: "day4", from: DAY4_FROM, len: DAY4_LEN, C: Day4 },
];
