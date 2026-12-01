import { SH, SW } from "../../../engine/snug/phone";
import type { Display } from "../../../engine/snug/desk/rig";

// 连连控 iOS 远程会话的界面，照主人 2026-12-01 的实机录屏画（手机屏 440×956 点）：
// 整屏黑底，远程画面铺满宽度、上下居中；Snug 的手机屏是 540×950 点，等比放到 440 宽就是 774 高，上下各剩 91 点黑边。
// 右下角两个小按钮：键盘、设置（控制面板从设置按钮打开）。没有别的工具栏。

/** Snug 手机屏在连连控里占的位置 */
export const ASK_DISPLAY: Display = { top: (SH - 774) / 2, h: 774 };

/** 右下角两个按钮的中心（屏幕点） */
export const ASK_KEYBOARD = { x: 352, y: 923 };
export const ASK_GEAR = { x: 407, y: 923 };

const BTN = 30;
const Button: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x - BTN / 2, top: y - BTN / 2, width: BTN, height: BTN, borderRadius: 8, background: "#2a2a2d", boxShadow: "inset 0 0 0 0.5px rgba(255,255,255,0.12)" }}>
    <svg width={BTN} height={BTN} viewBox="0 0 30 30" fill="none" stroke="#d6d6db" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  </div>
);

/**
 * 远程画面以外的部分：上下两条黑边和右下角的按钮。children 用屏幕点坐标叠在整块屏幕上
 *（设备列表、控制面板这些盖住整屏的界面放这里）。
 */
export const AskLinkChrome: React.FC<{ children?: React.ReactNode; buttons?: number }> = ({ children, buttons = 1 }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: ASK_DISPLAY.top, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, top: ASK_DISPLAY.top + ASK_DISPLAY.h, width: SW, height: SH - ASK_DISPLAY.top - ASK_DISPLAY.h, background: "#000" }} />
    <div style={{ opacity: buttons }}>
      <Button {...ASK_KEYBOARD}>
        <rect x={6.5} y={9.5} width={17} height={11} rx={2.2} />
        <path d="M10 13h.01M13.3 13h.01M16.7 13h.01M20 13h.01M11.5 17h7" />
      </Button>
      <Button {...ASK_GEAR}>
        <circle cx={15} cy={15} r={2.6} />
        <path d="M15 7.2l1.3 2.1 2.4-.5.9 2.3 2.2 1-.6 2.4 1.6 1.9-1.6 1.9.6 2.4-2.2 1-.9 2.3-2.4-.5-1.3 2.1-1.3-2.1-2.4.5-.9-2.3-2.2-1 .6-2.4-1.6-1.9 1.6-1.9-.6-2.4 2.2-1 .9-2.3 2.4.5z" transform="translate(15 15) scale(0.62) translate(-15 -15.9)" />
      </Button>
    </div>
    {children}
  </>
);
