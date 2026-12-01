import { type Act, createEdl } from "../../engine/snug/desk/edl";
import { ACTS, FPS } from "./theme";

// 这条片子的剪辑表：素材时间是粗剪 rough-v2（138.25 秒）里的秒数，三块屏同一条时间线。
// 每段给出素材起止和它在片子里占几秒；占的秒数比素材短就是加速。每段落最后一段写 null，自动填满到下一段落的起点，
// 这样段落的切换都落在小节头上。Mac 屏有变化的段（窗口飞走、飞回）一律原速。
// 素材本身的事实（关键时刻、窗口原位、手指操作）和换算的办法在 engine/snug/desk，这里只有「这条片子怎么剪」。

export { EVENTS, FREEZE_AT, WINDOWS } from "../../engine/snug/desk/footage";

/** 开场头 2 秒只有字标、三台设备还在画外，素材从这一秒起放 */
export const ROLL = ACTS.hook + 2;

const PLAN: readonly Act[] = [
  // 点题：手机连上 UU，Snug 手机屏出现、资源库读出来（7.1 秒素材占 7.09 秒，等于原速）
  { from: ROLL, to: ACTS.create, parts: [[0.4, 7.5, null]] },
  // 在 Ghostty 卡片上点「新建窗口」（原速：外接屏上新窗口出生、缩小、飞走，手机上铺满、字号 +2）→
  // 启动 Claude Code、发出「总结一下今天的提交」、跑 git log → 回复出来、单指往回翻、再翻回来（落在安静的主歌上，放慢一点）
  {
    from: ACTS.create,
    to: ACTS.swap,
    parts: [
      [7.5, 16.5, 9],
      [16.5, 25.5, 3],
      [25.5, 32, 4],
      [32, 36.5, 2.25],
      [36.5, 53, null],
    ],
  },
  // 上滑指示条回资源库、点 Safari（原速：Claude 回外接屏全屏，Safari 离开内建屏铺满手机）→ 在手机上看网页 → 点「还原」
  // （还原段放到 82.2 秒，Safari 回到原位后还能停 1.7 秒）
  {
    from: ACTS.swap,
    to: ACTS.apps,
    parts: [
      [53, 61.5, 8.5],
      [61.5, 78, null],
      [78, 82.2, 4.2],
    ],
  },
  // 「全部」里翻一翻、搜 chat、点开没在跑的 ChatGPT → 打字（粗剪里已是 4 倍速）、发出、看回复 → 连点两下退出
  {
    from: ACTS.apps,
    to: ACTS.model,
    parts: [
      [82.2, 86.9, 2],
      [86.9, 92.9, 4],
      [92.9, 98.25, 5.35],
      [98.25, 108, 3.9],
      [108, 111.5, 3.5],
      [111.5, 116, null],
    ],
  },
  // 右上角打开型号列表（116.77 秒点下，从 116 秒起放，免得这一下落在转场里）、从 Apple 一路翻到华为、点「完成」，
  // 停在 137.2 秒（之后是资源库里的一下拖动和粗剪的淡出），落版从这一帧定格
  { from: ACTS.model, to: ACTS.outro, parts: [[116, 137.2, null]] },
];

export const EDL = createEdl(PLAN, FPS);
/** 场景里对时用的几个换算，意思见 engine/snug/desk/edl 的 Edl */
export const { at, srcAt, speedAt, clockAt } = EDL;
