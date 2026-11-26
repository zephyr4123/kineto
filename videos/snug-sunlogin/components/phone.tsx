import { FloorShadow, type Pose } from "../../../engine/snug/monitor";

// 手机：素材是在安卓旗舰上录的全屏画面（19.5:9，向日葵远控时不留状态栏），所以画一台不指明型号的直屏手机 ——
// 钛色中框、等宽的黑边、顶上居中的前摄开孔。不套前两支片子的 iPhone：灵动岛和状态栏会盖住画面里本来有的东西。
// 屏幕里的坐标是「屏幕点」：412×894，等于素材裁切出来的像素，量出来的点按位置可以直接用。

export const SW = 412;
export const SH = 894;
/** 黑边、中框的厚度（屏幕点） */
const BEZEL = 7;
const RAIL = 3.5;
const EDGE = BEZEL + RAIL;
export const BODY_W = SW + EDGE * 2;
export const BODY_H = SH + EDGE * 2;
// 屏幕圆角要比素材自带的圆角（约 20 点）大，才能把素材四角的黑边盖住
const R = 40;

const RAIL_BG = "linear-gradient(140deg, #f3f0ea 0%, #b9b3a8 22%, #e4dfd6 48%, #9d978c 74%, #d9d3c9 100%)";
const KEY_BG = "linear-gradient(90deg, #a8a297, #d6d0c6)";

/** 每屏幕点多少像素 */
export const scaleOf = (p: Pose) => p.w / BODY_W;

/** 屏幕点 (px, py) 在画面上的位置（不计立体旋转） */
export const onPhone = (p: Pose, px: number, py: number) => {
  const s = scaleOf(p);
  return { x: p.x + (px - SW / 2) * s, y: p.y + (py - SH / 2) * s };
};

/**
 * 手机：pose 的 x、y 是机身中心，w 是机身宽（像素）。children 铺在屏幕里（412×894 点，会被屏幕圆角裁掉）；
 * hand 用同一套点坐标，但画在屏幕外面一层、不裁切（手指要能伸出屏幕边）。dim 是屏幕压暗多少（0–1，息屏用）；
 * sheen 是一道扫过玻璃的光走到哪了（0–1，两头都是没有）。
 */
export const Phone: React.FC<{ pose: Pose; children?: React.ReactNode; hand?: React.ReactNode; dim?: number; shadow?: boolean; sheen?: number }> = ({
  pose,
  children,
  hand,
  dim = 0,
  shadow = true,
  sheen = 0,
}) => {
  const s = scaleOf(pose);
  const op = pose.op ?? 1;
  if (op <= 0.001) return null;
  // 侧着转过去时地上的影子也跟着变窄
  const facing = Math.cos(((pose.ry ?? 0) * Math.PI) / 180);
  return (
    <>
      {shadow ? <FloorShadow x={pose.x} y={pose.y + (BODY_H / 2) * s + 34 * s} w={pose.w * 0.92 * Math.abs(facing)} op={op * 0.85} /> : null}
      <div
        style={{
          position: "absolute",
          left: pose.x - BODY_W / 2,
          top: pose.y - BODY_H / 2,
          width: BODY_W,
          height: BODY_H,
          transform: `perspective(2600px) rotateX(${pose.rx ?? 0}deg) rotateY(${pose.ry ?? 0}deg) rotate(${pose.rot ?? 0}deg) scale(${s})`,
          transformOrigin: "50% 50%",
          opacity: op,
        }}
      >
        {/* 机身投在背景上的影子 */}
        <div style={{ position: "absolute", inset: 0, borderRadius: R + EDGE, boxShadow: "0 44px 80px rgba(70,46,20,0.22), 0 12px 26px rgba(70,46,20,0.16)" }} />
        {/* 右侧的音量键和电源键 */}
        <div style={{ position: "absolute", left: BODY_W - 1.5, top: 196, width: 4, height: 92, borderRadius: 2, background: KEY_BG }} />
        <div style={{ position: "absolute", left: BODY_W - 1.5, top: 316, width: 4, height: 56, borderRadius: 2, background: KEY_BG }} />
        {/* 钛色中框：斜着的几道明暗，外沿一道细高光 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: R + EDGE,
            background: RAIL_BG,
            boxShadow: "inset 0 0 0 0.6px rgba(255,255,255,0.7), inset 0 1.5px 1.5px rgba(255,255,255,0.75), inset 0 -1.5px 2px rgba(60,50,40,0.35)",
          }}
        />
        {/* 黑色玻璃边 */}
        <div style={{ position: "absolute", inset: RAIL, borderRadius: R + BEZEL, background: "#06070a" }} />
        {/* 屏幕 */}
        <div style={{ position: "absolute", left: EDGE, top: EDGE, width: SW, height: SH, borderRadius: R, overflow: "hidden", background: "#000" }}>
          {children}
          {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: "#04050a", opacity: dim }} /> : null}
          {/* 前摄开孔 */}
          <div style={{ position: "absolute", left: SW / 2 - 6.5, top: 14, width: 13, height: 13, borderRadius: 7, background: "#020203", boxShadow: "0 0 0 0.8px rgba(255,255,255,0.06)" }}>
            <div style={{ position: "absolute", left: 4, top: 3.5, width: 4, height: 4, borderRadius: 2, background: "radial-gradient(circle at 40% 35%, #27314a, #05070c 70%)" }} />
          </div>
          {sheen > 0 && sheen < 1 ? (
            <div
              style={{
                position: "absolute",
                left: -SW,
                top: -SH * 0.2,
                width: SW,
                height: SH * 1.4,
                background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 46%, rgba(255,255,255,0.7) 52%, rgba(255,255,255,0) 100%)",
                transform: `translateX(${sheen * SW * 2.4}px) rotate(18deg)`,
                opacity: Math.sin(sheen * Math.PI) * 0.75,
                mixBlendMode: "screen",
              }}
            />
          ) : null}
          {/* 玻璃上的一道斜光 */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 72%, rgba(255,255,255,0.04) 100%)" }} />
        </div>
        {hand ? <div style={{ position: "absolute", left: EDGE, top: EDGE, width: SW, height: SH }}>{hand}</div> : null}
      </div>
    </>
  );
};
