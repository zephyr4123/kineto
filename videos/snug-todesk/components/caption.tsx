import { bezier, EASE, mix, ramp } from "./shotcraft";
import { C, DISPLAY, SANS } from "../theme";

// 「上手」三段顶上的字，照镜头卡 title-demote-to-label：App 名先在顶上居中站稳（大字、逐字升起），
// 再缩成左上角的门牌（bezier 0.6,0,0.18,1，先慢后快再稳）；门牌下面一行功能短语，跟着各自的动作一个个出现。
// 参照 video-shotcraft demos/typography/title-demote-to-label（Apache-2.0）。

export type Phrase = readonly [text: string, at: number];

const DEMOTE = bezier(0.6, 0, 0.18, 1);
const HOLD = 44;
const DEMOTE_DUR = 40;

export const TitleDemote: React.FC<{ g: number; at: number; out: number; title: string; latin?: boolean; items: readonly Phrase[] }> = ({ g, at, out, title, latin, items }) => {
  if (g < at - 2 || g > out + 20) return null;
  const fade = 1 - ramp(g, out, 16, EASE.out);
  const d = ramp(g, at + HOLD, DEMOTE_DUR, DEMOTE);
  const size = latin ? 120 : 112;
  // 居中大字 → 左上门牌：左缘锚在 x，平移掉自身宽度的 q 倍（0.5 = 居中，0 = 左齐），以左缘为原点缩放，全程连续
  const x = mix(540, 64, d);
  const y = mix(200, 118, d);
  const s = mix(1, 0.46, d);
  const q = 0.5 * (1 - d);
  const chars = title.split("");
  return (
    <div style={{ opacity: fade }}>
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(${(-q * 100).toFixed(2)}%, -50%) scale(${s.toFixed(4)})`, transformOrigin: "0% 50%", whiteSpace: "nowrap", fontFamily: latin ? DISPLAY : SANS, fontWeight: latin ? 800 : 900, fontSize: size, color: C.ink, letterSpacing: latin ? "-0.02em" : "0.04em" }}>
        {chars.map((ch, i) => {
          const k = ramp(g, at + i * 2, 22, EASE.out);
          return (
            <span key={i} style={{ display: "inline-block", opacity: k, transform: `translateY(${mix(0.4, 0, k) * size}px)` }}>
              {ch === " " ? " " : ch}
            </span>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 196, display: "flex", justifyContent: "center", gap: 40, whiteSpace: "nowrap" }}>
        {items.map(([text, t]) => {
          const k = ramp(g, Math.max(t, at + HOLD + 20), 18, EASE.out);
          return (
            <span key={text} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, color: C.ink, opacity: k, transform: `translateY(${mix(24, 0, k).toFixed(1)}px)`, display: "inline-block" }}>
              {text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
