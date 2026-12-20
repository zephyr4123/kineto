import React from "react";
import { useCurrentFrame } from "remotion";
import { C4, FONT, softShadow } from "../theme";

type TerminalProps = {
  /** 命令行主体（不含 `$ `） */
  command: string;
  /** 打字起始帧 */
  startFrame: number;
  /** 每个字符耗时（帧，60fps 下约 1.8–2.4 帧/字） */
  framesPerChar?: number;
  /** 命令执行完成后在下方显示的极简输出行 */
  outputLines?: readonly { text: string; accent?: "blue" | "crimson" | "muted" }[];
  /** 输出行出现的起始帧 */
  outputStartFrame?: number;
  /** 窗口宽度 */
  width?: number;
  /** 右上角极简元标（如样本名或目录） */
  meta?: string;
  style?: React.CSSProperties;
};

/**
 * 确定性逐字敲击函数（含空格与选项微顿，呈现真实输入节奏而非匀速机器打印）。
 */
export const typedLength = (text: string, frame: number, startFrame: number, framesPerChar = 2.0): number => {
  if (frame <= startFrame) return 0;
  let elapsed = frame - startFrame;
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const step = ch === " " ? framesPerChar * 1.55 : ch === "-" || ch === "." ? framesPerChar * 1.25 : framesPerChar;
    if (elapsed >= step) {
      elapsed -= step;
      count++;
    } else {
      break;
    }
  }
  return count;
};

/** 出版级深石板终端条：与 C4 象牙亮场形成利落反差，对比度 > 14:1 */
export const Terminal: React.FC<TerminalProps> = ({
  command,
  startFrame,
  framesPerChar = 2.0,
  outputLines = [],
  outputStartFrame,
  width = 1040,
  meta,
  style,
}) => {
  const frame = useCurrentFrame();
  const n = typedLength(command, frame, startFrame, framesPerChar);
  const shown = command.slice(0, n);
  const doneTyping = n >= command.length;
  const showCursor = !doneTyping || Math.floor(frame / 18) % 2 === 0;
  const outAt = outputStartFrame ?? startFrame + Math.ceil(command.length * framesPerChar * 1.15) + 10;

  return (
    <div
      style={{
        width,
        borderRadius: 14,
        background: C4.termBg,
        boxShadow: softShadow("lg"),
        overflow: "hidden",
        ...style,
      }}
    >
      {/* 极简顶栏 */}
      <div
        style={{
          height: 40,
          padding: "0 18px",
          background: C4.termTop,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ width: 10, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.22)" }} />
          <span style={{ width: 10, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.16)" }} />
          <span style={{ width: 10, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.12)" }} />
        </div>
        {meta ? (
          <span style={{ fontFamily: FONT.mono, fontSize: 16, color: C4.termSub, letterSpacing: "0.02em" }}>{meta}</span>
        ) : null}
      </div>

      {/* 命令与实时输出 */}
      <div style={{ padding: "18px 24px 20px", fontFamily: FONT.mono }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 24, lineHeight: 1.45, color: C4.termInk }}>
          <span style={{ color: C4.blueDark, marginRight: 12, fontWeight: 600 }}>$</span>
          <span style={{ whiteSpace: "pre" }}>{shown}</span>
          <span
            style={{
              display: "inline-block",
              width: 11,
              height: 26,
              marginLeft: 3,
              background: C4.crimsonBright,
              opacity: showCursor ? 0.92 : 0,
              verticalAlign: "middle",
            }}
          />
        </div>

        {outputLines.length > 0 && frame >= outAt ? (
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
            {outputLines.map((line, i) => {
              const lineAt = outAt + i * 7;
              if (frame < lineAt) return null;
              const col =
                line.accent === "blue"
                  ? "#8BA8FF"
                  : line.accent === "crimson"
                    ? "#F87171"
                    : line.accent === "muted"
                      ? C4.termSub
                      : "#DEDBD2";
              return (
                <div key={i} style={{ fontSize: 19, lineHeight: 1.4, color: col, whiteSpace: "pre" }}>
                  {line.text}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
};
