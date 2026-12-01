import type { DeskRig } from "../../engine/snug/desk/rig";
import { assets } from "./assets.gen";
import { ASK_DISPLAY, AskLinkChrome } from "./components/asklink";
import { EDL } from "./edl";
import { FPS, H, W } from "./theme";

// 这条片子接到三屏实录舞台（engine/snug/desk）上的东西：自己的剪辑表、三块屏各几档清晰度的录像、窗口飞行时带的图标，
// 以及手机上连连控自己的样子：远程画面上下居中、四周黑底、右下角两个按钮，状态栏是白字。
export const RIG: DeskRig = {
  edl: EDL,
  fps: FPS,
  size: { w: W, h: H },
  sources: {
    external: [
      [480, assets.external480],
      [960, assets.external960],
      [1920, assets.external1920],
      [3840, assets.external],
    ],
    builtin: [
      [756, assets.builtin756],
      [1512, assets.builtin1512],
      [3024, assets.builtin],
    ],
    phone: [
      [540, assets.phoneScreen540],
      [1080, assets.phoneScreen],
    ],
  },
  icons: { ghostty: assets.iconGhostty, safari: assets.iconSafari, chatgpt: assets.iconChatgpt, claude: assets.iconClaude },
  display: ASK_DISPLAY,
  chrome: <AskLinkChrome />,
  statusBar: "light",
};
