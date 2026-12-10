import { createContext, useContext } from "react";
import { DISPLAY_H, DISPLAY_TOP } from "../phone";
import type { Edl } from "./edl";

// 一条片子接到三屏实录舞台上要给的东西。舞台的部件（设备、录像、手指、飞行图标）不认识任何一条片子的
// 素材表和剪辑表，全从这里读：换一条片子只是换一份 rig，部件本身不用改。
// rig 由 DeskScene 放进 context；不用 DeskScene、自己摆设备的地方（比如封面）用 DeskProvider 包一层。

export type Screen = "external" | "builtin" | "phone";

/** 一块屏的几档清晰度，从窄到宽：[这一档的宽度（像素）, 素材路径（给 staticFile 的）] */
export type Ladder = readonly (readonly [number, string])[];

/**
 * 远程画面在手机屏幕里占的那一条（点，手机屏 440×956）：顶边离屏幕顶多远、多高。
 * w 是手机录像铺开的宽度：不给就是屏宽 440，录像正好铺满；远控给的这一条比录像更瘦长时，按高度铺满、给 w > 440，
 * 录像左右居中、两边被屏幕边裁掉（cover）。手指、标注的点坐标跟着录像走，裁掉的那两条上的点落在屏幕外。
 */
export type Display = { top: number; h: number; w?: number };
/** UU远程 竖屏时远程画面的位置：上面是状态栏和标题，下面是它的工具栏 */
export const UU_DISPLAY: Display = { top: DISPLAY_TOP, h: DISPLAY_H };

export type Size = { w: number; h: number };

export type DeskRig = {
  /** 这条片子的剪辑表（createEdl 的结果）：三块屏的录像、手指、标注都按它对时 */
  edl: Edl;
  /** 片子的帧率 */
  fps: number;
  /** 片子的画面尺寸；版式（layouts.ts）是按 1080×1920 写的 */
  size: Size;
  /**
   * 三块屏各备几档清晰度（Lanczos 预先缩好，相邻两档差 2 倍），设备在画面上多宽就挑不小于这个宽度的最小一档：
   * 浏览器把 4K 画面硬缩到几百像素宽时只做双线性，细字会糊成一片、还会闪；这样挑，浏览器最多只缩 2 倍，字就清楚
   */
  sources: Record<Screen, Ladder>;
  /** 窗口飞行时带着的 App 图标：名字 → 素材路径，Flight 的 icon 写这里的名字 */
  icons: Record<string, string>;
  /** 远程画面在手机屏幕里的位置；不同的远控 App 上下留的边不一样。不给就是 UU远程 的 */
  display?: Display;
  /** 手机屏幕上远程画面以外的界面（工具栏、标题栏），用手机屏幕的点坐标（440×956）画。不给就是 UU远程 的工具栏 */
  chrome?: React.ReactNode;
  /** 手机状态栏的字色：远程画面上方是浅色的用深色字（默认），是黑底的用浅色字；远控全屏、把状态栏藏掉的给 "none"（只剩灵动岛） */
  statusBar?: "dark" | "light" | "none";
  /** 拖动前手指先按住停几帧再动（有的远控要长按才开始拖）。不给就是 0：落指即拖 */
  dragHold?: number;
};

const DeskContext = createContext<DeskRig | null>(null);

export const DeskProvider: React.FC<{ rig: DeskRig; children: React.ReactNode }> = ({ rig, children }) => (
  <DeskContext.Provider value={rig}>{children}</DeskContext.Provider>
);

export const useDesk = (): DeskRig => {
  const rig = useContext(DeskContext);
  if (!rig) throw new Error("useDesk：外面没有 rig。三屏实录的部件要放在 DeskScene 里，或者用 DeskProvider 包一层");
  return rig;
};
