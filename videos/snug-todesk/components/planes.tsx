import { useCurrentFrame } from "remotion";

// 叠印色板：全片的视觉母题。两家图标都是半透明色板叠在一起，这里把它做成平涂的大色板，
// 用 multiply 叠在白底上：青 × 蓝 正好相乘出叠色（C.deep）。没有渐变、发光、阴影。

/** 场景里的「成片帧」：场景组件在成片里从 from 帧起放，单独预览时从 0 起，两种情况拿到的都是成片帧 */
export const useG = (from: number) => useCurrentFrame() + from;

export type PlaneProps = {
  /** 色板中心（画面坐标） */
  x: number;
  y: number;
  /** 长、宽（沿自身方向） */
  len: number;
  thick: number;
  /** 旋转角（度） */
  rot: number;
  color: string;
  /** 沿长度方向画出来的比例 0–1（从 from 端长出） */
  draw?: number;
  /** 从哪一端长出 */
  from?: "start" | "end";
  radius?: number;
  opacity?: number;
  /** 默认 multiply；压在暗底上时用 normal */
  blend?: "multiply" | "normal" | "screen";
};

/**
 * 一块色板。mix-blend-mode 必须挂在带 transform 的那一层上：transform 自成层叠上下文，
 * 挂在里层只会和空的父层混合，叠不出颜色。
 */
export const Plane: React.FC<PlaneProps> = ({ x, y, len, thick, rot, color, draw = 1, from = "start", radius, opacity = 1, blend = "multiply" }) => {
  if (draw <= 0 || opacity <= 0) return null;
  const shown = len * Math.min(1, draw);
  const left = from === "start" ? -len / 2 : len / 2 - shown;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 0,
        height: 0,
        transform: `rotate(${rot}deg)`,
        mixBlendMode: blend,
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          left,
          top: -thick / 2,
          width: shown,
          height: thick,
          background: color,
          borderRadius: radius ?? Math.min(thick, shown) * 0.12,
        }}
      />
    </div>
  );
};
