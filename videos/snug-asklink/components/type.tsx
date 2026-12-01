import { outExpo, outQuint, prog } from "../../../engine/motion";
import { C, SANS, SERIF } from "../theme";

// 画面上的字。只有两种：一行宋体的标题（功能名），和它下面一行短语（全角空格隔开，一个短语对一个动作）。
// 短语各有各的出场时刻，跟着画面里的那一下动作亮起来，不是整行一起贴上去。写法的规矩见 brief.md 的 K。

/** 逐字浮现：每个字从下往上、由虚到实；退场时整体往上淡出 */
export const Chars: React.FC<{ text: string; g: number; at: number; out: number; step?: number }> = ({ text, g, at, out, step = 1.6 }) => (
  <>
    {[...text].map((ch, i) => {
      const k = prog(g, at + i * step, 22, outExpo);
      const o = prog(g, out - 14 + i * 0.5, 14, outQuint);
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            opacity: k * (1 - o),
            transform: `translateY(${(1 - k) * 0.34 - o * 0.14}em)`,
            filter: `blur(${(1 - k) * 7 + o * 5}px)`,
          }}
        >
          {ch}
        </span>
      );
    })}
  </>
);

type Align = "left" | "center" | "right";
const shift = (a: Align) => (a === "left" ? "0" : a === "right" ? "-100%" : "-50%");

/** 标题：一行宋体。x、y 是锚点（y 是字的顶边） */
export const Title: React.FC<{ g: number; at: number; out: number; text: string; y: number; x?: number; align?: Align; size?: number; color?: string; font?: string; weight?: number }> = ({
  g,
  at,
  out,
  text,
  y,
  x = 540,
  align = "center",
  size = 116,
  color = C.ink,
  font = SERIF,
  weight = 900,
}) => {
  if (g < at - 2 || g > out + 2) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateX(${shift(align)})`, fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.1, letterSpacing: "0.02em", color, whiteSpace: "nowrap" }}>
      <Chars text={text} g={g} at={at} out={out} />
    </div>
  );
};

/** 一个短语和它出场的帧 */
export type Phrase = readonly [text: string, at: number];

/** 标题下面的一行短语：各自在自己的时刻浮现，之间空一个字宽 */
export const Phrases: React.FC<{ g: number; out: number; items: readonly Phrase[]; y: number; x?: number; align?: Align; size?: number; color?: string }> = ({
  g,
  out,
  items,
  y,
  x = 540,
  align = "center",
  size = 40,
  color = C.ink2,
}) => {
  if (g < items[0][1] - 2 || g > out + 2) return null;
  const o = prog(g, out - 14, 14, outQuint);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translateX(${shift(align)})`,
        display: "flex",
        gap: size,
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.2,
        letterSpacing: "0.04em",
        color,
        whiteSpace: "nowrap",
        opacity: 1 - o,
      }}
    >
      {items.map(([text, at]) => {
        const k = prog(g, at, 24, outExpo);
        return (
          <span key={text} style={{ display: "inline-block", opacity: k, transform: `translateY(${(1 - k) * 18}px)`, filter: `blur(${(1 - k) * 5}px)` }}>
            {text}
          </span>
        );
      })}
    </div>
  );
};
