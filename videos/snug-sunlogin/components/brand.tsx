import { Img, staticFile } from "remotion";
import { outExpo, prog } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { C, DISPLAY, NAME, SANS, SERIF } from "../theme";

// 两家的图标和字标：Snug 用自己的 App 图标（三屏叠片），向日葵用远控软件的 App 图标（洋红底、白色标志）。
// 两张图都是 1024 画布、底板约占八成，所以按同一个边长摆出来一样大。

export type Brand = "snug" | "sunlogin";
const SRC: Record<Brand, string> = { snug: assets.snugIcon, sunlogin: assets.sunloginIcon };
/** 图标投影的颜色跟着各自的品牌色 */
const SHADOW: Record<Brand, string> = { snug: "rgba(20,99,255,0.26)", sunlogin: "rgba(240,20,90,0.30)" };

/** 一枚 App 图标：(x, y) 是中心，size 是整张图的边长（底板约占 0.81） */
export const AppIcon: React.FC<{ brand: Brand; x: number; y: number; size: number; rot?: number; scale?: number; op?: number }> = ({ brand, x, y, size, rot = 0, scale = 1, op = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      transform: `rotate(${rot}deg) scale(${scale})`,
      opacity: op,
      filter: `drop-shadow(0 ${size * 0.07}px ${size * 0.09}px ${SHADOW[brand]})`,
    }}
  >
    <Img src={staticFile(SRC[brand])} style={{ width: size, height: size, display: "block" }} />
  </div>
);

/** 两枚图标中间的乘号：两道细杠从中心长出来，k 是 0–1 的进度。plus 时画成加号；weight 是杠的粗细占边长的几成 */
export const Cross: React.FC<{ x: number; y: number; size: number; k: number; op?: number; plus?: boolean; weight?: number }> = ({
  x,
  y,
  size,
  k,
  op = 1,
  plus = false,
  weight = 0.11,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: op }}>
    {(plus ? [0, 90] : [45, -45]).map((a) => (
      <div
        key={a}
        style={{
          position: "absolute",
          left: -size / 2,
          top: (-size * weight) / 2,
          width: size,
          height: size * weight,
          borderRadius: (size * weight) / 2,
          background: C.ink,
          transform: `rotate(${a * k}deg) scaleX(${k})`,
        }}
      />
    ))}
  </div>
);

/**
 * 字标「Snug · 向日葵版」：Snug 用 Bricolage，中文用宋体，逐字从一道横线下面升上来；下面一行小字是 note。
 * 居中排，at 是开始入场的帧，leave 是 0–1 的退场进度（整块下沉、淡出）。
 */
export const Wordmark: React.FC<{ g: number; at: number; note?: string; leave?: number; size?: number }> = ({ g, at, note, leave = 0, size = 112 }) => {
  const [latin, zh] = NAME.split(" · ");
  const rise = (i: number) => prog(g, at + i * 2.4, 34, outExpo);
  const n = [...latin].length;
  const dot = prog(g, at + n * 2.4, 26, outExpo);
  const small = prog(g, at + 30, 28, outExpo);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", color: C.ink, whiteSpace: "nowrap", opacity: 1 - leave, transform: `translateY(${leave * 40}px)`, filter: leave > 0 ? `blur(${leave * 8}px)` : undefined }}>
      <div style={{ display: "flex", alignItems: "baseline", overflow: "hidden", padding: `${size * 0.06}px ${size * 0.04}px ${size * 0.16}px`, marginBottom: -size * 0.1 }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size * 1.16, letterSpacing: "-0.045em", lineHeight: 1 }}>
          {[...latin].map((ch, i) => (
            <span key={i} style={{ display: "inline-block", opacity: rise(i) > 0 ? 1 : 0, transform: `translateY(${(1 - rise(i)) * 115}%)` }}>
              {ch}
            </span>
          ))}
        </span>
        <span style={{ display: "inline-block", width: size * 0.56, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1, opacity: dot, color: C.orange }}>·</span>
        <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: size, letterSpacing: "0.02em", lineHeight: 1 }}>
          {[...zh].map((ch, i) => (
            <span key={i} style={{ display: "inline-block", opacity: rise(n + 1 + i) > 0 ? 1 : 0, transform: `translateY(${(1 - rise(n + 1 + i)) * 130}%)` }}>
              {ch}
            </span>
          ))}
        </span>
      </div>
      {note ? (
        <div style={{ marginTop: size * 0.3, fontFamily: SANS, fontWeight: 500, fontSize: size * 0.4, letterSpacing: "0.05em", color: C.ink2, opacity: small, transform: `translateY(${(1 - small) * 12}px)` }}>{note}</div>
      ) : null}
    </div>
  );
};
