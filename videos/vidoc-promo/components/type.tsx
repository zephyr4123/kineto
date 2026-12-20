import React from "react";
import { at, C, clamp01, ease, KAI, MONO, SOFT } from "../theme";

// 画面上的字只有三种：中文题（霞鹜文楷，大）、命令（等宽，一行）、数字（Fraunces）。
// 出现的方式也只有一种：每个字从自己的基线下面升上来，字与字错开一点；离开时整行往上收。

/** 一行字逐字升起。b 当前拍，on 第几拍开始，off 第几拍收走 */
export const Rise: React.FC<{ text: string; b: number; on: number; off?: number; size: number; color?: string; gap?: number; style?: React.CSSProperties }> = ({ text, b, on, off = 1e9, size, color = C.ink, gap = 0.07, style }) => {
  if (b < on || b > off + 0.8) return null;
  const out = at(b, off, 0.7, ease.in);
  return (
    <div style={{ fontFamily: KAI, fontSize: size, lineHeight: 1.22, color, whiteSpace: "pre", display: "flex", ...style }}>
      {[...text].map((ch, i) => {
        const p = at(b, on + i * gap, 1.1);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", padding: "0.12em 0", margin: "-0.12em 0" }}>
            <span style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${(1 - p) * 118 - out * 118}%)` }}>{ch}</span>
          </span>
        );
      })}
    </div>
  );
};

/** 命令行：Agent 正在跑的那一条，整段只有一个位置，换命令时旧的上去、新的上来。plain 用于网址和文件名，不带提示符 */
export const Cmd: React.FC<{ b: number; lines: readonly { on: number; off: number; text: string }[]; color?: string; accent?: string; size?: number; plain?: boolean; style?: React.CSSProperties }> = ({ b, lines, color = C.ink, accent = C.blue, size = 36, plain = false, style }) => (
  <div style={{ position: "absolute", fontFamily: MONO, fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0', fontSize: size, lineHeight: 1.3, height: size * 1.3, ...style }}>
    {lines.map((l) => {
      if (b < l.on || b > l.off + 0.6) return null;
      const p = at(b, l.on, 0.9), o = at(b, l.off, 0.6, ease.in);
      const [cmd, ...rest] = l.text.split(" ");
      return (
        <div key={l.text} style={{ position: "absolute", right: 0, whiteSpace: "pre", opacity: clamp01(p * 2) * (1 - o), transform: `translateY(${(1 - p) * 26 - o * 22}px)`, color }}>
          {plain ? null : <span style={{ color: accent, fontWeight: 700 }}>{"❯ "}</span>}
          <span style={{ fontWeight: 700 }}>{cmd}</span>
          <span style={{ fontWeight: 480 }}>{" " + rest.join(" ")}</span>
        </div>
      );
    })}
  </div>
);

export const Num: React.FC<{ children: React.ReactNode; size: number; color?: string; weight?: number; style?: React.CSSProperties }> = ({ children, size, color = C.ink, weight = 560, style }) => (
  <span style={{ ...SOFT, fontSize: size, fontWeight: weight, lineHeight: 1, letterSpacing: "-0.02em", color, fontVariantNumeric: "tabular-nums", ...style }}>{children}</span>
);
