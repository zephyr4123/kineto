import { Img, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { C, SANS, SERIF } from "../theme";
import { SH, SW } from "./phone";

// 桌面那两场用的两样东西：电脑上多出来的那块「Snug 手机屏」，和手机没连上时的样子（向日葵的图标）。

const RATIO = SH / SW;

/**
 * 一块屏幕点 412×894 的画面，按中心 (x, y)、宽 w 摆在画面上（不带机身）。children 用屏幕点坐标。
 * glow 是橙色描边和光晕的浓度（0–1）：电脑上那块虚拟屏靠它和真机区分开。
 */
export const Panel: React.FC<{ x: number; y: number; w: number; r?: number; glow?: number; op?: number; ry?: number; children: React.ReactNode }> = ({ x, y, w, r = 0.07, glow = 1, op = 1, ry = 0, children }) => {
  const h = w * RATIO;
  if (op <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: w * r,
        overflow: "hidden",
        background: "#000",
        opacity: op,
        transform: ry ? `perspective(2600px) rotateY(${ry}deg)` : undefined,
        boxShadow: `0 0 0 ${3 * glow}px rgba(255,111,26,${0.95 * glow}), 0 0 ${46 * glow}px rgba(255,150,50,${0.5 * glow}), 0 24px 50px rgba(70,46,20,0.2)`,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transform: `scale(${w / SW})`, transformOrigin: "0 0" }}>{children}</div>
    </div>
  );
};

/** 虚拟屏下面的名字 */
export const PanelTag: React.FC<{ x: number; y: number; op: number; text: string }> = ({ x, y, op, text }) =>
  op <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, ${(1 - op) * 10}px)`, opacity: op, fontFamily: SERIF, fontWeight: 800, fontSize: 32, letterSpacing: "0.02em", color: C.ink, whiteSpace: "nowrap" }}>{text}</div>
  );

/**
 * 手机没连上电脑时的样子：暗屏上一枚向日葵远程控制的图标和名字（不仿它的界面）。
 * pulse 是点下去之后过了几帧：图标身后漾开两圈，表示正在连
 */
export const Splash: React.FC<{ op?: number; pulse?: number }> = ({ op = 1, pulse = -1 }) => {
  if (op <= 0.001) return null;
  const rings = pulse < 0 ? [] : [0, 22].map((d) => (pulse - d) / 46).filter((t) => t > 0 && t < 1);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: op, background: "radial-gradient(circle at 50% 44%, #1d1e26 0%, #0b0c11 62%, #07080b 100%)" }}>
      {rings.map((t, i) => {
        const r = 70 + 150 * t;
        return <div key={i} style={{ position: "absolute", left: SW / 2 - r, top: 400 - r, width: r * 2, height: r * 2, borderRadius: r * 0.36, border: `${3 * (1 - t) + 0.5}px solid ${C.crimson}`, opacity: (1 - t) * 0.8 }} />;
      })}
      <Img src={staticFile(assets.sunloginIcon)} style={{ position: "absolute", left: SW / 2 - 82, top: 400 - 82, width: 164, height: 164 }} />
      <div style={{ position: "absolute", left: 0, width: SW, top: 494, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 23, letterSpacing: "0.04em", color: "rgba(255,255,255,0.92)" }}>向日葵远程控制</div>
    </div>
  );
};
