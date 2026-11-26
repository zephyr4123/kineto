import { interpolate } from "remotion";
import { Glyph, type Icon } from "../../../engine/Glyph";
import { clamp, outExpo, outQuint, prog } from "../../../engine/motion";
import { C, SANS, SERIF, W } from "../theme";

// 画面上的字：一段一个标题（宋体，居中在顶上），需要时下面一句平实的说明。
// 直白地讲这是什么功能，不解说画面里一眼看得见的事；中文是主角。

/** 逐字浮现：每个字从下往上、由虚到实；退场时整行上浮、变虚 */
export const Chars: React.FC<{ text: string; g: number; at: number; out: number; step?: number }> = ({ text, g, at, out, step = 1.6 }) => (
  <>
    {[...text].map((ch, i) => {
      const k = prog(g, at + i * step, 22, outExpo);
      const o = prog(g, out - 12 + i * 0.4, 12, outQuint);
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            opacity: k * (1 - o),
            transform: `translateY(${(1 - k) * 0.34 + o * -0.14}em)`,
            filter: `blur(${(1 - k) * 7 + o * 5}px)`,
          }}
        >
          {ch}
        </span>
      );
    })}
  </>
);

/** 一句说明：整句淡入、上浮一点 */
export const Sub: React.FC<{ g: number; at: number; out: number; text: string; y: number; size?: number }> = ({ g, at, out, text, y, size = 44 }) => {
  if (g < at - 2 || g > out + 2) return null;
  const k = prog(g, at, 24, outExpo) * (1 - prog(g, out - 12, 12, outQuint));
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: W,
        top: y,
        textAlign: "center",
        fontFamily: SANS,
        fontSize: size,
        fontWeight: 500,
        letterSpacing: "0.02em",
        color: C.ink2,
        whiteSpace: "nowrap",
        opacity: k,
        transform: `translateY(${(1 - k) * 12}px)`,
      }}
    >
      {text}
    </div>
  );
};

/** 标题：一到两行宋体，居中；y 是第一行的顶。sub 跟在最后一行下面 */
export const Headline: React.FC<{ g: number; at: number; out: number; lines: readonly string[]; y?: number; size?: number; sub?: string; subAt?: number }> = ({
  g,
  at,
  out,
  lines,
  y = 196,
  size = 90,
  sub,
  subAt,
}) => {
  if (g < at - 2 || g > out + 2) return null;
  const lh = size * 1.22;
  return (
    <>
      <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center" }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: `${lh}px`, letterSpacing: "0.015em", color: C.ink, whiteSpace: "nowrap" }}>
            <Chars text={l} g={g} at={at + i * 7} out={out} />
          </div>
        ))}
      </div>
      {sub ? <Sub g={g} at={subAt ?? at + 14 + lines.length * 6} out={out} text={sub} y={y + lh * lines.length + size * 0.16} /> : null}
    </>
  );
};

/** 左对齐的几行说明：桌面那两场手机旁边的空处用，一行一行跟着出来 */
export const Note: React.FC<{ g: number; at: number; out: number; lines: readonly string[]; x: number; y: number; size?: number }> = ({ g, at, out, lines, x, y, size = 46 }) => {
  if (g < at - 2 || g > out + 2) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: SANS, fontSize: size, fontWeight: 500, lineHeight: 1.42, letterSpacing: "0.02em", color: C.ink2, whiteSpace: "nowrap" }}>
      {lines.map((l, i) => {
        const k = prog(g, at + i * 7, 24, outExpo) * (1 - prog(g, out - 12, 12, outQuint));
        return (
          <div key={i} style={{ opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
            {l}
          </div>
        );
      })}
    </div>
  );
};

/** 设备下面的名字：一个小标志加一行字，居中在 x */
export const Tag: React.FC<{ g: number; at: number; out: number; x: number; y: number; text: string; icon?: Icon; size?: number }> = ({ g, at, out, x, y, text, icon, size = 36 }) => {
  if (g < at - 2 || g > out + 2) return null;
  const k = prog(g, at, 24, outExpo) * (1 - prog(g, out - 10, 10, outQuint));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, ${(1 - k) * 14}px)`,
        display: "flex",
        alignItems: "center",
        gap: size * 0.3,
        fontFamily: SERIF,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: "0.02em",
        color: C.ink,
        whiteSpace: "nowrap",
        opacity: k,
      }}
    >
      {icon ? <Glyph icon={icon} size={size * 0.92} style={{ color: C.ink }} /> : null}
      {text}
    </div>
  );
};

/** 整块内容的出入场：返回 0–1，in 段先快后慢，out 段收得干脆 */
export const show = (g: number, at: number, out: number, din = 24, dout = 12) =>
  interpolate(g, [at, at + din], [0, 1], { ...clamp, easing: outExpo }) * (1 - interpolate(g, [out - dout, out], [0, 1], { ...clamp, easing: outQuint }));
