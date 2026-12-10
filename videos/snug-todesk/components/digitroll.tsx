// Adapted from video-shotcraft (https://github.com/Vincentwei1021/video-shotcraft, commit 24243ef),
// assets/lib/DigitRoll.tsx。Copyright the video-shotcraft authors, Apache License 2.0.
// 改动：帧号由调用方传入（成片帧），错峰和时长按 60 帧加倍，字体可换。
import { Easing, interpolate } from "remotion";

const DIGITS = "0123456789";

/** 里程表式数字滚动：每一位先滚过一整圈再落到目标数字；非数字字符原样显示 */
export const DigitRoll: React.FC<{
  value: string;
  g: number;
  start: number;
  fontSize: number;
  color: string;
  font: string;
  weight?: number;
}> = ({ value, g, start, fontSize, color, font, weight = 800 }) => {
  const lineH = fontSize * 1.08;
  return (
    <span style={{ display: "inline-flex", overflow: "hidden", height: lineH, verticalAlign: "bottom", fontFamily: font, fontWeight: weight }}>
      {value.split("").map((ch, i) => {
        const target = DIGITS.indexOf(ch);
        if (target < 0) {
          return (
            <span key={i} style={{ fontSize, lineHeight: `${lineH}px`, color }}>
              {ch}
            </span>
          );
        }
        const t = interpolate(g, [start + i * 8, start + i * 8 + 44], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.25, 0.8, 0.25, 1),
        });
        const offset = (10 + target) * t * lineH;
        return (
          <span key={i} style={{ display: "inline-block", height: lineH }}>
            <span style={{ display: "block", transform: `translateY(${(-offset).toFixed(2)}px)` }}>
              {(DIGITS + DIGITS).split("").map((d, j) => (
                <span key={j} style={{ display: "block", fontSize, lineHeight: `${lineH}px`, color, fontVariantNumeric: "tabular-nums" }}>
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};
