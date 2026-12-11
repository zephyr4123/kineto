import { type Act, createEdl } from "../../engine/snug/desk/edl";
import { B, beat, FPS } from "./theme";

// 「上手」三件事的剪辑表：素材是 snug-demo 的三屏实录粗剪（engine/snug/desk/footage），时间是粗剪里的秒数，三块屏同一条时间线。
// 段落取法和 snug-asklink 一样，每件事正好 16 拍（7.1 秒，比连连控那支每件短约 13%）：窗口在屏之间飞的那几秒接近原速，
// 等待和打字的地方快进，手指滚动的地方不超过 1.5 倍。ChatGPT 一段不演退出（Safari 已经演过「换下归位」），把时间给回复。

export { EVENTS, WINDOWS } from "../../engine/snug/desk/footage";

const s = (frame: number) => frame / FPS;

/** 三屏舞台提前这么多帧就开始画：实机演示字卡的字形窗里透出的就是它（Demo.tsx）；之后多放这么多帧（落版的叠印铺满在这期间盖上来） */
export const LEAD = beat(B.claude) - (beat(B.demo) - 16);
export const TAIL = 40;
/** 三块屏的录像从素材的这一秒开始；上一镜交过来的手机在这之前停在资源库 */
export const HANDOFF = 9.2;

export const T = { claude: beat(B.claude), web: beat(B.web), chat: beat(B.chat), end: beat(B.outro) };

const PLAN: readonly Act[] = [
  // 字卡期间：资源库停着（字形窗里看得到）
  { from: s(T.claude - LEAD), to: s(T.claude), parts: [[HANDOFF - 1, HANDOFF, null]] },
  // Claude Code：点「新建窗口」→ 新窗口从外接屏飞到手机、铺满、字号放大 → 启动 Claude Code 打出问题（快进）→ 回复（快进）→ 手指往回翻
  {
    from: s(T.claude),
    to: s(T.web),
    parts: [
      [HANDOFF, 15.2, 4.0],
      [16.5, 25.5, 0.6],
      [25.5, 32, 0.6],
      [42.6, 45.5, null],
    ],
  },
  // Safari：回资源库点 Safari → Claude 的窗口飞回外接屏、Safari 离开 MacBook 铺满手机 → 翻网页 → 点「还原」，Safari 回到 Mac 原位
  {
    from: s(T.web),
    to: s(T.chat),
    parts: [
      [53.2, 54, 0.4],
      [55.9, 61.5, 3.7],
      [62.2, 64.9, 1.3],
      [79.2, 82.2, null],
    ],
  },
  // ChatGPT：搜索、点开没在运行的 ChatGPT → 手机键盘打字（粗剪里已是 4 倍速）→ 发出、回复
  {
    from: s(T.chat),
    to: s(T.end),
    parts: [
      [86.3, 92.9, 2.4],
      [92.9, 98.25, 1.9],
      [98.25, 104, null],
    ],
  },
  { from: s(T.end), to: s(T.end + TAIL), parts: [[104, 104.3, null]] },
];

export const EDL = createEdl(PLAN, FPS);
/** 场景里对时用的几个换算，意思见 engine/snug/desk/edl 的 Edl */
export const { at } = EDL;
