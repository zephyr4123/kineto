import { SW } from "../../../engine/snug/phone";
import type { Display } from "../../../engine/snug/desk/rig";

// ToDesk iOS 竖屏远控的界面，照主人 2026-12-10 的实机录屏量（录屏 1320×2868 = 手机屏 440×956 点）：
// 顶上 69 点黑边，下面 880 点是 Snug 的手机屏（2:1），一直到屏幕底；左上角压着信号 / 安全两格的胶囊，
// 右下角是收起状态的工具条（返回、切屏、键盘）。两个胶囊都是半透明深灰底，浮在远程画面上。

/**
 * Snug 手机屏在 ToDesk 里的位置。三屏实录的手机录像是 UU远程 时期的 1080×1900（1.76:1），这一条是 2:1。
 * 录像按屏宽放、纵向拉满（约拉高一成四），内容一点不裁。第五版曾按高度铺满、左右各裁 30 点，
 * 「App」标题和右边的按钮都被切掉，主人说「这是演示，不是科研，不需要一板一眼」：内容完整比比例精确要紧。
 */
export const TODESK_DISPLAY: Display = { top: 69, h: 880 };

/** 第 9–11 镜里那台手机竖拿、做主角时的位置（机身中心、每点多少像素） */
export const PHONE_J3 = { x: 540, y: 1010, s: 1.38 };
/** 实录里桌面挤在中间一条、没有任何弹窗的那一秒（转成竖拿时屏幕换成这一帧） */
export const REC_SQUEEZE = 8;

/** 实录 recTodesk.mp4（1080×2346）像素 → 手机屏点 */
export const recPt = (px: number, py: number) => ({ x: (px * SW) / 1080, y: (py * SW) / 1080 });

const PILL = "rgba(44,44,46,0.88)";

/** 远程画面以外的界面：顶上黑边，加两个浮在画面上的胶囊。用手机屏点坐标画 */
export const ToDeskChrome: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: TODESK_DISPLAY.top, background: "#000" }} />
    <div style={{ opacity }}>
      <div style={{ position: "absolute", left: 16, top: 62, width: 72, height: 28, borderRadius: 14, background: PILL, display: "flex" }}>
        <div style={{ width: 36, display: "flex", alignItems: "center", justifyContent: "center", borderRight: "0.5px solid rgba(255,255,255,0.35)" }}>
          <svg width={14} height={12} viewBox="0 0 14 12">
            {[0, 1, 2].map((i) => (
              <rect key={i} x={i * 5} y={8 - i * 4} width={3.2} height={4 + i * 4} rx={0.8} fill="#34C759" />
            ))}
          </svg>
        </div>
        <div style={{ width: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={14} height={16} viewBox="0 0 14 16">
            <path d="M7 0.8 13 3v4.6c0 3.8-2.6 6.4-6 7.6C3.6 14 1 11.4 1 7.6V3z" fill="#F7B500" />
            <path d="M7 4.6v6M4 7.6h6" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", left: 293, top: 867, width: 132, height: 40, borderRadius: 20, background: PILL, display: "flex" }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", borderLeft: k ? "0.5px solid rgba(255,255,255,0.18)" : "none" }}>
            <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="#E5E5EA" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              {k === 0 ? <path d="M12 4.5 7 10l5 5.5" /> : k === 1 ? <><rect x={3.5} y={4} width={7} height={12} rx={1.4} /><rect x={8} y={9} width={9} height={7} rx={1.2} /><path d="M12.5 3.5c2 .2 3.2 1.4 3.4 3.4m0 0 1.2-1.2m-1.2 1.2-1.3-1.1" /></> : <><rect x={2.5} y={5} width={15} height={10} rx={1.8} /><path d="M6 8.5h.01M10 8.5h.01M14 8.5h.01M6.5 12h7" /></>}
            </svg>
          </div>
        ))}
      </div>
    </div>
  </>
);
