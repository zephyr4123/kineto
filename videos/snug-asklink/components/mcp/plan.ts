import { REPO_AT, TERM0 } from "../../seams";
import { T, beat } from "../../theme";

// 「交给 AI」这一步的时间和版式。五小节（片子第 19–24 小节），一小节一类能力：
// 第 19 小节（没有低音）终端里敲 /mcp、asklink 连上、敲出那句指令；第 20 小节低音回来，设备一块块亮起；
// 第 21 小节文件分发；第 22 小节命令齐跑；第 23 小节（收着）打开一台的远程桌面，后半全部收拢到落版的卡片那里。

/** 这一段里的第 b 拍落在成片第几帧（第 19 小节头是第 0 拍，可带小数） */
export const B = (b: number) => beat(76 + b);

export const AT = {
  /** 终端在实录终端的位置上淡入接上 */
  in: T.mcp - 12,
  /** 终端往下让出标题的位置 */
  glide: T.mcp + 6,
  /** 敲 /mcp、回车 */
  slash: B(1),
  slashEnter: B(1) + 22,
  /** asklink 显示已连接（标题同时出现） */
  connected: B(2),
  /** 敲指令（按输入法一截一截上屏）、回车 */
  prompt: B(2.75),
  promptEnter: B(3.85),
  /** 设备：list_devices，六块屏每半拍亮一块，第 3 拍全部在线、连线画出来 */
  devices: B(4),
  devicesDone: B(7),
  /** 文件传输：upload_file */
  upload: B(8),
  uploadDone: B(11),
  /** 远程命令：开管道、写命令、读输出 */
  command: B(12),
  write: B(12.5),
  read: B(14),
  exit0: B(14.75),
  /** 日志收回来：download_file */
  logs: B(15),
  /** 远程桌面：connect_remote_channel，一拍后连上 */
  remote: B(16),
  remoteOn: B(17),
  /** 屏幕墙和窗口收拢 */
  gather: B(18.9),
  out: T.outro,
  /** 这一帧起这一步的东西全部清场 */
  clear: T.outro + 14,
} as const;

export type Rect = { x: number; y: number; w: number; h: number };
export const lerpRect = (a: Rect, b: Rect, k: number): Rect => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k });

/** 终端起手的位置（和上一步推到位的实录终端重合）和让出标题之后的位置 */
export const TERM_IN: Rect = TERM0;
export const TERM: Rect = { x: 60, y: 440, w: 960, h: 448 };

/** 屏幕墙：两列三行，中间留一道走线的缝 */
export const TILE = { w: 456, h: 252, label: 54, pitch: 300, x0: 60, y0: 944, gutter: 48 } as const;
export const tileRect = (i: number): Rect => ({ x: TILE.x0 + (i % 2) * (TILE.w + TILE.gutter), y: TILE.y0 + Math.floor(i / 2) * TILE.pitch, w: TILE.w, h: TILE.h });
/** 走线：从终端底边沿中缝往下，到每一行分出两小段 */
export const TRUNK_X = TILE.x0 + TILE.w + TILE.gutter / 2;
export const rowY = (row: number) => TILE.y0 + row * TILE.pitch + TILE.h / 2;

/** 远程桌面的窗口，和它最后收成的那张卡片（与落版的 GitHub 卡片同位置、同大小） */
export const WIN: Rect = { x: 60, y: 944, w: 960, h: 640 };
export const CARD: Rect = { x: REPO_AT.x - 450, y: REPO_AT.y - 125, w: 900, h: 250 };
/** 远程桌面打开后，其余五块屏缩成窗口下面的一排 */
export const STRIP = { scale: 0.34, y: 1660, x0: 100, pitch: 181 } as const;

export type Os = "mac" | "win" | "linux";
/** 账号下的六台测试机（名字是编的，系统各两台） */
export const DEVICES: readonly { name: string; os: Os; prompt: string }[] = [
  { name: "mac-ci-01", os: "mac", prompt: "%" },
  { name: "mac-ci-02", os: "mac", prompt: "%" },
  { name: "win-test-03", os: "win", prompt: "PS>" },
  { name: "win-test-04", os: "win", prompt: "PS>" },
  { name: "ubuntu-ci-05", os: "linux", prompt: "$" },
  { name: "ubuntu-ci-06", os: "linux", prompt: "$" },
];

/** 分发的安装包和在每台上跑的命令：三种系统都能原样执行的一条 */
export const PACKAGE = "build-2.4.0.zip";
export const COMMAND = "python install.py";
export const LOG = "install.log";
export const PROMPT = "把新版本装到所有测试机";
