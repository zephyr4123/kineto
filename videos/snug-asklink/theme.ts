import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { assets } from "./assets.gen";

// Snug × 连连控 适配发布：竖屏 1080×1920、60 帧，27 小节，73.6 秒。
// 一条使用路径走到底：下载 → 连上 → 装进手机 → 加上 Snug → 上手 → 交给 AI → 落版（方案见 brief.md）。

export const W = 1080;
export const H = 1920;
export const FPS = 60;

// 字：中文标题用思源宋体（粗），拉丁字标和数字用 Bricolage Grotesque，终端和工具名用 JetBrains Mono，界面小字落到苹方
export const SERIF = `"Noto Serif SC", "Songti SC", serif`;
export const DISPLAY = `"Bricolage Grotesque", system-ui, sans-serif`;
export const MONO = `"JetBrains Mono", "PingFang SC", monospace`;
export const SANS = `"PingFang SC", system-ui, sans-serif`;
await Promise.all([
  loadFont({ family: "Noto Serif SC", url: staticFile(assets.fontSerif), weight: "200 900" }),
  loadFont({ family: "Bricolage Grotesque", url: staticFile(assets.fontDisplay), weight: "200 800" }),
  loadFont({ family: "JetBrains Mono", url: staticFile(assets.fontMono), weight: "100 800" }),
]);

// 配乐：ADTurnUp《Late Night Drive》，88 拍/分，一拍 0.6818 秒，一小节 2.7273 秒；歌的第 k 小节头在 0.521 + 2.72727k 秒。
// 正歌是三轮 16 小节（第 0–47 小节）：每 8 小节的最后一小节（7、15、23…）鼓和贝斯都收着，是一口气；
// 第 43 小节整小节没有低音；第 48 小节起镲停了，歌自己淡出到 147 秒。
// 片子从歌的第 24 小节头（65.98 秒）起放，一刀不剪：片子第 k 小节 = 歌的第 k + 24 小节。于是
//   片子第 7 小节 = 收着的一小节 → 桌面缩进手机、画面压暗；第 8 小节头新一轮起 → Snug 落位；
//   第 15 小节收着 → 网页那段的还原；第 19 小节没有低音 → 终端里敲 /mcp；第 23 小节收着 → 屏幕墙收拢；
//   第 24 小节起是歌的尾声 → 落版。
export const BPM = 88;
const BEAT = (60 / BPM) * FPS;
/** 片子第 b 拍（从 0 数，可带小数）落在第几帧 */
export const beat = (b: number) => Math.round(b * BEAT);
/** 片子第 k 小节头（可带小数）落在第几帧 */
export const bar = (k: number) => beat(k * 4);
/** 配乐从歌的这一秒起放 */
export const MUSIC_FROM = 0.5213 + 24 * (240 / BPM);

/** 每一步从第几帧起（都在小节头上） */
export const T = {
  open: bar(0),
  chart: bar(2),
  connect: bar(4),
  fit: bar(7),
  snug: bar(8),
  claude: bar(10),
  web: bar(13),
  chat: bar(16),
  mcp: bar(19),
  outro: bar(24),
  end: bar(27),
} as const;

// 配色「极光」：瓷白底上蓝、紫、薄荷绿的色晕，靛蓝主色；暗场只在桌面缩进手机的那一下出现。
// 字只用 ink / ink2（暗场上用 paper），压在各步的底上都过 4.5:1。
export const C = {
  paper: "#F8F7FE",
  ink: "#15122E",
  ink2: "#514D73",
  mute: "#8A86A8",
  line: "rgba(21,18,46,0.10)",
  indigo: "#3F55FF",
  violet: "#8B5CFF",
  mint: "#12C2A1",
  night: "#0C0A22",
  hazeBlue: "#BCD0FF",
  hazeViolet: "#DCCBFF",
  hazeMint: "#BFF2E4",
  hazeRose: "#FFD6EA",
  /** 两家图标的蓝 */
  asklink: "#3F67E0",
  snug: "#1557F0",
} as const;

export const REPO_URL = "github.com/zephyr4123/snug";
