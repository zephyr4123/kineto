import React from "react";
import { spring, useCurrentFrame } from "remotion";
import { C4, EASE, FONT, FPS, mix, ramp, softShadow } from "../theme";

type GitHubStarProps = {
  /** 光标开始滑向 Star 按钮的帧 */
  cursorStartFrame: number;
  /** 鼠标按下的帧 */
  pressFrame: number;
  /** 鼠标抬起、Star 变黄点亮的精确帧（对齐音乐拍点与音效） */
  clickFrame: number;
};

// 8 向极简几何星芒方向
const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  return { dx: Math.cos(a), dy: Math.sin(a), len: i % 2 === 0 ? 18 : 12 };
});

/**
 * 高仿真实 GitHub Primer 仓库顶栏与 README 卡片（zephyr4123 / vidoc，Mona Sans 字体）
 * 完整呈现三层物理点击反馈：
 * 1. 光标沿缓出弧线抵达 Star 按钮并触发悬停微亮；
 * 2. 按下瞬间按钮微缩 0.95×；
 * 3. 释放瞬间按钮转暖金（#FFF8C5 / #EAC54F），标签切换为 Starred，星标弹跳 + 8 向几何星芒轻绽。
 */
export const GitHubStarCard: React.FC<GitHubStarProps> = ({ cursorStartFrame, pressFrame, clickFrame }) => {
  const frame = useCurrentFrame();

  // 光标平滑沿弧线从右下向 Star 按钮移动
  const moveT = ramp(frame, cursorStartFrame, pressFrame - cursorStartFrame - 8, EASE.swift);
  // 按钮中心在卡片坐标系内约为 (1076, 62)
  const startX = 1230;
  const startY = 260;
  const endX = 1072;
  const endY = 64;
  const ctrlX = 1190;
  const ctrlY = 126;
  const u = 1 - moveT;
  const cx = u * u * startX + 2 * u * moveT * ctrlX + moveT * moveT * endX;
  const cy = u * u * startY + 2 * u * moveT * ctrlY + moveT * moveT * endY;

  const isHover = frame >= pressFrame - 10;
  const isPressed = frame >= pressFrame && frame < clickFrame;
  const isStarred = frame >= clickFrame;

  const btnScale = isPressed
    ? 0.94
    : isStarred
      ? 1 + 0.08 * Math.sin(Math.min(1, (frame - clickFrame) / 14) * Math.PI)
      : 1;

  const starPop = isStarred
    ? spring({ frame: frame - clickFrame, fps: FPS, config: { damping: 11, stiffness: 260, mass: 0.7 } })
    : 0;

  const sparkT = isStarred ? ramp(frame, clickFrame, 36, EASE.out) : 0;
  const countRoll = isStarred ? ramp(frame, clickFrame, 16, EASE.out) : 0;
  const cursorOp = ramp(frame, cursorStartFrame - 6, 12, EASE.out) * (1 - ramp(frame, clickFrame + 42, 18, EASE.smooth));

  return (
    <div
      style={{
        position: "relative",
        width: 1220,
        borderRadius: 16,
        background: "#FFFFFF",
        boxShadow: softShadow("lg"),
        fontFamily: FONT.ui,
        color: "#1F2328",
        overflow: "visible",
      }}
    >
      {/* 仓库页眉条（真实 GitHub Primer 结构） */}
      <div
        style={{
          padding: "28px 36px 24px",
          borderBottom: "1px solid #D1D9E0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#F6F8FA",
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
        }}
      >
        {/* 左侧仓库名与 Public 标 */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <svg width={26} height={26} viewBox="0 0 16 16" fill="#59636E">
            <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z" />
          </svg>
          <span style={{ fontSize: 28, color: "#0969DA", fontWeight: 450 }}>zephyr4123</span>
          <span style={{ fontSize: 28, color: "#59636E" }}>/</span>
          <span style={{ fontSize: 28, color: "#0969DA", fontWeight: 700 }}>vidoc</span>
          <span
            style={{
              marginLeft: 6,
              padding: "3px 12px",
              borderRadius: 999,
              border: "1px solid #D1D9E0",
              fontSize: 16,
              fontWeight: 550,
              color: "#59636E",
              background: "#FFFFFF",
            }}
          >
            Public
          </span>
        </div>

        {/* 右侧操作区：MIT · Watch · Star 按钮（视觉焦点） */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
          <div
            style={{
              height: 48,
              padding: "0 18px",
              borderRadius: 10,
              border: "1px solid #D1D9E0",
              background: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 19,
              fontWeight: 550,
              color: "#59636E",
            }}
          >
            MIT · v1.1.1
          </div>

          {/* Star 按钮本体 */}
          <div
            style={{
              position: "relative",
              height: 48,
              borderRadius: 10,
              border: `1.5px solid ${isStarred ? C4.goldBorder : isHover ? "#8C959F" : "#D1D9E0"}`,
              background: isStarred ? C4.goldBg : isHover ? "#EFF2F5" : "#FFFFFF",
              display: "flex",
              alignItems: "center",
              transform: `scale(${btnScale})`,
              boxShadow: isStarred
                ? "0 2px 12px rgba(212, 167, 44, 0.28)"
                : "0 1px 2px rgba(27, 31, 36, 0.05)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
              {/* 星星 SVG（未点空心灰，点亮填金 + 微弹） */}
              <div
                style={{
                  transform: `scale(${isStarred ? mix(0.75, 1, starPop) : 1}) rotate(${isStarred ? (1 - starPop) * -28 : 0}deg)`,
                }}
              >
                <svg width={22} height={22} viewBox="0 0 16 16" fill={isStarred ? C4.gold : "none"}>
                  <path
                    d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"
                    stroke={isStarred ? C4.goldBorder : "#59636E"}
                    strokeWidth={isStarred ? 0.6 : 1.25}
                  />
                </svg>
              </div>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 650,
                  color: isStarred ? C4.goldInk : "#1F2328",
                  minWidth: 74,
                }}
              >
                {isStarred ? "Starred" : "Star"}
              </span>
            </div>

            {/* 右侧滚动计数槽（+1 丝滑翻滚） */}
            <div
              style={{
                height: "100%",
                padding: "0 14px",
                borderLeft: `1px solid ${isStarred ? "rgba(212,167,44,0.45)" : "#D1D9E0"}`,
                display: "flex",
                alignItems: "center",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "relative",
                  height: 26,
                  width: 32,
                  overflow: "hidden",
                  fontSize: 19,
                  fontWeight: 650,
                  fontVariantNumeric: "tabular-nums",
                  color: isStarred ? C4.goldInk : "#59636E",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: -countRoll * 26,
                    textAlign: "center",
                    lineHeight: "26px",
                  }}
                >
                  <div>+</div>
                  <div style={{ color: C4.goldInk }}>+1</div>
                </div>
              </div>
            </div>

            {/* 8 向极简几何星芒（点亮瞬间向外绽放并自然消散） */}
            {sparkT > 0 && sparkT < 1 ? (
              <svg
                width={140}
                height={140}
                viewBox="-70 -70 140 140"
                style={{
                  position: "absolute",
                  left: 28 - 70,
                  top: 24 - 70,
                  pointerEvents: "none",
                  overflow: "visible",
                }}
              >
                {SPARKS.map((s, i) => {
                  const r0 = 16 + sparkT * 30;
                  const r1 = r0 + s.len * (1 - sparkT * 0.65);
                  return (
                    <line
                      key={i}
                      x1={s.dx * r0}
                      y1={s.dy * r0}
                      x2={s.dx * r1}
                      y2={s.dy * r1}
                      stroke={i % 2 === 0 ? C4.goldBorder : C4.blue}
                      strokeWidth={2.6 * (1 - sparkT * 0.5)}
                      strokeLinecap="round"
                      opacity={1 - sparkT}
                    />
                  );
                })}
              </svg>
            ) : null}
          </div>
        </div>
      </div>

      {/* 仓库正文预览（极简真实 README 摘要，不杂乱） */}
      <div style={{ padding: "34px 40px 38px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 40 }}>
        <div>
          <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em", color: "#1F2328" }}>
            Make Video the Agents&apos; Domain, Once Again.
          </div>
          <div style={{ fontSize: 22, color: "#59636E", marginTop: 12 }}>
            Video reading infrastructure for coding agents — browse, frame, audio &amp; speech on one timeline.
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
            {["CLI", "Agent Skill", "MIT License", "No Video LLM Required"].map((tag) => (
              <span
                key={tag}
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "#DDF4FF",
                  color: "#0969DA",
                  fontSize: 17,
                  fontWeight: 600,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div
          style={{
            padding: "16px 24px",
            borderRadius: 12,
            background: "#F6F8FA",
            border: "1px solid #D1D9E0",
            fontFamily: FONT.mono,
            fontSize: 19,
            color: "#1F2328",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: "#59636E" }}>$ </span>vidoc skill
        </div>
      </div>

      {/* 真实感 macOS 指针（纯黑填色 + 细白描边 + 轻投影） */}
      {cursorOp > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: cx,
            top: cy,
            opacity: cursorOp,
            transform: `scale(${isPressed ? 0.88 : 1})`,
            transformOrigin: "2px 2px",
            pointerEvents: "none",
            filter: "drop-shadow(0 6px 12px rgba(20, 20, 22, 0.28))",
          }}
        >
          <svg width={34} height={42} viewBox="0 0 24 30">
            <path
              d="M2 2 L2 23.5 L7.5 18.2 L11.5 26.8 L15.2 25 L11.2 16.5 L18.5 16.5 Z"
              fill="#141416"
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : null}
    </div>
  );
};
