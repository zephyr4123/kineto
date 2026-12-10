import { C, SANS } from "../theme";
import { Plane } from "./planes";

// 代码画的桌面小件：iPad 外形、Mac 桌面（叠印色板做壁纸）、一个通用窗口、鼠标指针。只用于「免费」那几镜。

/** iPad（横放）：黑边、铝边，children 是屏幕内容（屏幕坐标 0..sw × 0..sh） */
export const Tablet: React.FC<{ x: number; y: number; sw: number; sh: number; children?: React.ReactNode }> = ({ x, y, sw, sh, children }) => {
  const bezel = sw * 0.035;
  return (
    <div style={{ position: "absolute", left: x - sw / 2 - bezel, top: y - sh / 2 - bezel, width: sw + bezel * 2, height: sh + bezel * 2 }}>
      <div style={{ position: "absolute", inset: -3, borderRadius: bezel * 2.2, background: "linear-gradient(160deg, #d9dde3, #aeb4be)", boxShadow: "0 24px 50px rgba(25,35,70,0.16)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: bezel * 2, background: "#07080b" }} />
      <div style={{ position: "absolute", left: bezel, top: bezel, width: sw, height: sh, borderRadius: bezel * 0.9, overflow: "hidden", background: "#000" }}>{children}</div>
    </div>
  );
};

/** Mac 桌面：浅底 + 两块叠印色板，顶上一条菜单栏 */
export const Wallpaper: React.FC<{ w: number; h: number; on?: number; menu?: boolean }> = ({ w, h, on = 1, menu = true }) => (
  <div style={{ position: "absolute", inset: 0, background: "#EAF2FE", opacity: on }}>
    <Plane x={w * 0.36} y={h * 0.62} len={w * 0.9} thick={h * 0.5} rot={-18} color={C.cyan} radius={h * 0.06} />
    <Plane x={w * 0.7} y={h * 0.42} len={w * 0.8} thick={h * 0.46} rot={-18} color={C.blue} radius={h * 0.06} opacity={0.9} />
    {menu ? <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: Math.max(8, h * 0.045), background: "rgba(255,255,255,0.72)" }} /> : null}
  </div>
);

/** 通用窗口：标题栏三个圆点 + 一张柱状图 + 几行字（不是任何真实 App） */
export const Window: React.FC<{ w: number; h: number; title?: string; shadow?: number }> = ({ w, h, title = "季度报告", shadow = 0.18 }) => {
  const bar = h * 0.12;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: h * 0.05, background: "#FFFFFF", boxShadow: `0 ${h * 0.05}px ${h * 0.12}px rgba(10,30,70,${shadow})`, overflow: "hidden" }}>
      <div style={{ height: bar, background: "#F2F4F8", display: "flex", alignItems: "center", gap: bar * 0.18, paddingLeft: bar * 0.35 }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: bar * 0.28, height: bar * 0.28, borderRadius: "50%", background: c }} />
        ))}
        <div style={{ marginLeft: bar * 0.3, fontFamily: SANS, fontWeight: 600, fontSize: bar * 0.42, color: C.ink2 }}>{title}</div>
      </div>
      <div style={{ position: "absolute", left: w * 0.08, right: w * 0.08, top: bar + h * 0.08, height: h * 0.42, display: "flex", alignItems: "flex-end", gap: w * 0.035 }}>
        {[0.42, 0.66, 0.5, 0.82, 0.62, 1].map((v, k) => (
          <div key={k} style={{ flex: 1, height: `${v * 100}%`, borderRadius: w * 0.012, background: k === 5 ? C.blue : "#C9DBF7" }} />
        ))}
      </div>
      {[0.78, 0.6].map((v, k) => (
        <div key={k} style={{ position: "absolute", left: w * 0.08, top: bar + h * (0.6 + k * 0.11), width: w * 0.84 * v, height: h * 0.045, borderRadius: h * 0.02, background: "#E3E8F0" }} />
      ))}
    </div>
  );
};

/** macOS 风格的箭头指针，尖端在 (0,0) */
export const Cursor: React.FC<{ x: number; y: number; size?: number; press?: number }> = ({ x, y, size = 46, press = 0 }) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 20 28" style={{ position: "absolute", left: x - size * 0.12, top: y - size * 0.06, transform: `scale(${1 - press * 0.16})`, transformOrigin: "10% 5%", filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.3))" }}>
    <path d="M2 1.5 L2 22.5 L7.2 17.6 L10.6 25.6 L14 24.1 L10.7 16.3 L17.6 16.1 Z" fill="#0A0A0A" stroke="#FFFFFF" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);
