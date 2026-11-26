import { interpolate } from "remotion";
import { clamp, outExpo } from "../motion";

// 触屏上的手指：一根半透明的手指、指腹的接触印、点按的涟漪。snug-demo 和 snug-sunlogin 都用。
// 接触印和涟漪默认是 Snug 的品牌蓝，别的片子可以传自己的颜色。

const BLUE = "#2f6bff";
const BLUE_RGB = "47,107,255";

/**
 * 一根手指：半透明的白色指头，指尖圆、往指根略宽，指根渐隐（不画整只手，免得挡画面）。
 * 自己的坐标里指腹中心在 (30, 32)、指尖朝上；绕指腹转个角度，从右下伸进来。lift 1 = 抬起悬空，press 1 = 按实
 */
export const Finger: React.FC<{ lift: number; press: number }> = ({ lift, press }) => {
  const sx = 1 + 0.05 * lift - 0.03 * press;
  return (
    <svg
      width={60}
      height={230}
      viewBox="0 0 60 230"
      style={{
        position: "absolute",
        left: -30,
        top: -32,
        overflow: "visible",
        transformOrigin: "30px 32px",
        transform: `translate(${10 * lift}px, ${15 * lift}px) rotate(-24deg) scale(${sx})`,
        filter: `drop-shadow(${4 + 10 * lift}px ${7 + 16 * lift}px ${9 + 10 * lift}px rgba(16,24,40,${0.22 - 0.07 * lift}))`,
      }}
    >
      <defs>
        <linearGradient id="fingerFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9edf3" />
        </linearGradient>
        <linearGradient id="fingerFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="fingerMask" maskUnits="userSpaceOnUse" x="-10" y="-10" width="80" height="250">
          <rect x="-10" y="-10" width="80" height="250" fill="url(#fingerFade)" />
        </mask>
      </defs>
      <g mask="url(#fingerMask)">
        <path d="M6 46 C6 10 54 10 54 46 L58 230 L2 230 Z" fill="url(#fingerFill)" fillOpacity={0.95} stroke="rgba(20,24,33,0.22)" strokeWidth={1.4} />
        <rect x={17} y={15} width={26} height={31} rx={12} fill="rgba(255,255,255,0.8)" stroke="rgba(20,24,33,0.13)" strokeWidth={1.2} />
        <path d="M11 116 Q30 123 49 116" fill="none" stroke="rgba(20,24,33,0.12)" strokeWidth={1.4} strokeLinecap="round" />
        <path d="M9 172 Q30 180 51 172" fill="none" stroke="rgba(20,24,33,0.09)" strokeWidth={1.4} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** 点按的涟漪：按下后 26 帧内一圈环扩开、变淡；t 是按下后的第几帧 */
export const Ripple: React.FC<{ x: number; y: number; t: number; size?: number; color?: string }> = ({ x, y, t, size = 1, color = BLUE }) => {
  if (t < 0 || t > 26) return null;
  const k = interpolate(t, [0, 26], [0, 1], { ...clamp, easing: outExpo });
  const r = (12 + 34 * k) * size;
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        border: `${(2.5 * (1 - k) + 0.3) * size}px solid ${color}`,
        opacity: 1 - k,
      }}
    />
  );
};

/** 指腹压在屏幕上的接触印 */
export const Contact: React.FC<{ x: number; y: number; press: number; size?: number; rgb?: string }> = ({ x, y, press, size = 1, rgb = BLUE_RGB }) => (
  <div
    style={{
      position: "absolute",
      left: x - 17 * size,
      top: y - 17 * size,
      width: 34 * size,
      height: 34 * size,
      borderRadius: "50%",
      background: `radial-gradient(closest-side, rgba(${rgb},0.45), rgba(${rgb},0.12) 70%, rgba(${rgb},0))`,
      opacity: press,
      transform: `scale(${0.7 + 0.3 * press})`,
    }}
  />
);
