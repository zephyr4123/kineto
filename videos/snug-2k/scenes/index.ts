import { Bento, BENTO_FROM, BENTO_LEN } from "./Bento";
import { Brew, BREW_FROM, BREW_LEN } from "./Brew";
import { Cast, CAST_FROM, CAST_LEN } from "./Cast";
import { Day1, DAY1_FROM, DAY1_LEN, Day2, DAY2_FROM, DAY2_LEN, Day3, DAY3_FROM, DAY3_LEN, Day4, DAY4_FROM, DAY4_LEN } from "./Days";
import { Feedback, FEEDBACK_FROM, FEEDBACK_LEN } from "./Feedback";
import { Firsts, FIRSTS_FROM, FIRSTS_LEN } from "./Firsts";
import { K1000, K1000_FROM, K1000_LEN } from "./K1000";
import { K2000, K2000_FROM, K2000_LEN } from "./K2000";
import { Night, NIGHT_FROM, NIGHT_LEN } from "./Night";
import { Open, OPEN_FROM, OPEN_LEN } from "./Open";
import { Press, PRESS_FROM, PRESS_LEN } from "./Press";
import { Outro, OUTRO_FROM, OUTRO_LEN } from "./Outro";
import { Proof, PROOF_FROM, PROOF_LEN } from "./Proof";
import { Ranks, RANKS_FROM, RANKS_LEN } from "./Ranks";
import { Recs, RECS_FROM, RECS_LEN } from "./Recs";
import { Remotes, REMOTES_FROM, REMOTES_LEN } from "./Remotes";
import { Surge, SURGE_FROM, SURGE_LEN } from "./Surge";
import { Tree, TREE_FROM, TREE_LEN } from "./Tree";
import { Wall, WALL_FROM, WALL_LEN } from "./Wall";

// 全部场景，按成片里出现的先后排；后写的叠在上面（后一镜盖住前一镜完成转场）
export const SCENES: readonly { name: string; id: string; from: number; len: number; C: React.FC }[] = [
  { name: "镜1 亮题", id: "open", from: OPEN_FROM, len: OPEN_LEN, C: Open },
  { name: "镜2 → 11-13", id: "day1", from: DAY1_FROM, len: DAY1_LEN, C: Day1 },
  { name: "镜4 开源之初的第一次", id: "firsts", from: FIRSTS_FROM, len: FIRSTS_LEN, C: Firsts },
  { name: "镜2 → 11-17", id: "day2", from: DAY2_FROM, len: DAY2_LEN, C: Day2 },
  { name: "镜8 X 上的推荐", id: "recs", from: RECS_FROM, len: RECS_LEN, C: Recs },
  { name: "镜5+6 那一晚", id: "night", from: NIGHT_FROM, len: NIGHT_LEN, C: Night },
  { name: "镜7 一天 527 颗", id: "surge", from: SURGE_FROM, len: SURGE_LEN, C: Surge },
  { name: "镜9 上榜", id: "ranks", from: RANKS_FROM, len: RANKS_LEN, C: Ranks },
  { name: "镜10 榜单与日报", id: "wall", from: WALL_FROM, len: WALL_LEN, C: Wall },
  { name: "镜11 第 1000 颗", id: "k1000", from: K1000_FROM, len: K1000_LEN, C: K1000 },
  { name: "镜2 → 11-20", id: "day3", from: DAY3_FROM, len: DAY3_LEN, C: Day3 },
  { name: "镜12 总起", id: "bento", from: BENTO_FROM, len: BENTO_LEN, C: Bento },
  { name: "镜14 6 家远控", id: "remotes", from: REMOTES_FROM, len: REMOTES_LEN, C: Remotes },
  { name: "镜15 反馈变成功能", id: "feedback", from: FEEDBACK_FROM, len: FEEDBACK_LEN, C: Feedback },
  { name: "镜16 + 镜17 贡献者与全量", id: "cast", from: CAST_FROM, len: CAST_LEN, C: Cast },
  { name: "镜18 14 个项目", id: "tree", from: TREE_FROM, len: TREE_LEN, C: Tree },
  { name: "镜19 README 里的 Snug", id: "proof", from: PROOF_FROM, len: PROOF_LEN, C: Proof },
  { name: "镜20 文章与帖子", id: "press", from: PRESS_FROM, len: PRESS_LEN, C: Press },
  { name: "镜2 → 12-11", id: "day4", from: DAY4_FROM, len: DAY4_LEN, C: Day4 },
  { name: "镜21 Homebrew 收录", id: "brew", from: BREW_FROM, len: BREW_LEN, C: Brew },
  { name: "镜22 第 2000 颗", id: "k2000", from: K2000_FROM, len: K2000_LEN, C: K2000 },
  { name: "镜23 合影", id: "outro", from: OUTRO_FROM, len: OUTRO_LEN, C: Outro },
];
