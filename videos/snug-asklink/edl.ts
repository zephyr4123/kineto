import { type Act, createEdl } from "../../engine/snug/desk/edl";
import { FPS, T } from "./theme";

// 「上手」三个场景的剪辑表：素材是三屏实录的粗剪（engine/snug/desk/footage），时间是粗剪里的秒数，三块屏同一条时间线。
// 每个场景正好三小节：窗口在屏之间飞的那几秒接近原速，等待和打字的地方快进，手指滚动的地方不超过 1.5 倍（再快就不像跟手了）。

export { EVENTS, WINDOWS } from "../../engine/snug/desk/footage";

const s = (frame: number) => frame / FPS;

/** 三屏的桌面提前这么多帧入场（两块 Mac 屏从画外滑进来），之后多放这么多帧（下一步的终端在这期间接上） */
export const LEAD = 60;
export const TAIL = 12;
/** 第 10 小节头三块屏的录像从素材的这一秒开始；上一步交过来的手机定格在这一帧上 */
export const HANDOFF = 9.2;

const PLAN: readonly Act[] = [
  // 入场：资源库停着，外接屏和 MacBook 滑进来
  { from: s(T.claude - LEAD), to: s(T.claude), parts: [[HANDOFF - 1, HANDOFF, null]] },
  // Claude Code：资源库点「新建窗口」→ 外接屏上新窗口出生、缩小、飞到手机、铺满、字号放大（接近原速）→
  // 启动 Claude Code 并打出问题（快进）→ 回复出来（快进）→ 手指往回翻两下
  {
    from: s(T.claude),
    to: s(T.web),
    parts: [
      [HANDOFF, 15.2, 4.6],
      [16.5, 25.5, 0.75],
      [25.5, 32, 0.85],
      [42.6, 45.5, null],
    ],
  },
  // 网页：上滑回资源库、点 Safari → Claude 的窗口飞回外接屏、Safari 离开 MacBook 铺满手机（接近原速）→ 手指翻网页 → 点「还原」，Safari 回到 Mac 原位
  {
    from: s(T.web),
    to: s(T.chat),
    parts: [
      [53.2, 54, 0.5],
      [55.9, 61.5, 4.2],
      [62.2, 64.9, 1.6],
      [79.2, 82.2, null],
    ],
  },
  // ChatGPT：搜索、点开没在运行的 ChatGPT → 手机键盘打字（粗剪里已是 4 倍速）→ 发出、回复 → 连点两下退出 → 镜头回到外接屏上的 Claude Code
  {
    from: s(T.chat),
    to: s(T.mcp),
    parts: [
      [86.3, 92.9, 2.5],
      [92.9, 98.25, 1.8],
      [98.25, 104, 1.5],
      [108.7, 111.3, 1.6],
      [111.3, 113, null],
    ],
  },
  // 收尾：外接屏上的 Claude Code 停着，下一步代码画的终端在同一处接上
  { from: s(T.mcp), to: s(T.mcp + TAIL), parts: [[113, 113.2, null]] },
];

export const EDL = createEdl(PLAN, FPS);
/** 场景里对时用的几个换算，意思见 engine/snug/desk/edl 的 Edl */
export const { at, srcAt, speedAt } = EDL;
