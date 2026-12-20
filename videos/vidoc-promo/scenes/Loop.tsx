// 段 2.4 · 闭环复刻（拍 80–96，472f = 7.87s）
// 范式借鉴（Apache-2.0）：shot-library/shots/present/action/canvas-materialize-moves.md (diagram-cascade)
// 连线先行（带彗星头）→ 节点逐层弹出 → 中央流式写出《战地 1》真实逆向提示词 prompt/B1.txt → 闭环回指逐帧验收。
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { C4, EASE, FONT, FPS, FRAUNCES_SOFT, WENKAI_STYLE, clamp01, mix, ramp, softShadow } from "../theme";

// 左侧 ~/.vidoc/ 单目录真实四类产物
const DIR_NODES = [
  { key: "main", label: "main/", sub: "m0000-p1.jpg · 逐秒拼图", y: 264, at: 18 },
  { key: "detail", label: "detail/", sub: "4K 单帧 · 裁切 · 连续帧", y: 444, at: 30 },
  { key: "audio", label: "audio/", sub: "m0000.png · 130 BPM 拍格", y: 624, at: 42 },
  { key: "speech", label: "speech/", sub: "6 句 Whisper 精准时间戳", y: 804, at: 54 },
] as const;

// 真实《战地 1》逆向提示词节选（直取自 zhandi1-zuihou-gongshi/prompt/B1.txt）
const PROMPT_LINES = [
  { tag: "SHOT B1", text: "9s, 16:9 live-action · WWI Royal Navy dreadnought" },
  { tag: "OPTICS", text: "35mm anamorphic · fine film grain · low sun halation" },
  { tag: "[0.00 s]", text: "Open sea, low skim straight toward glittering reflections" },
  { tag: "[1.10 s]", text: "Iron Duke bow emerges from haze, pushing white bow wave" },
  { tag: "[2.20 s]", text: "Long grey hull, thick black coal smoke, backlit silhouette" },
  { tag: "[3.70 s]", text: "Track steadily toward stern · central third framing" },
] as const;

// 左侧节点右沿 x=440 → 中央提示词稿 x=538..1336 → 右侧工作流节点 x=1444..1824
const LEFT_X0 = 440;
const MID_X0 = 538;
const MID_X1 = 1336;
const RIGHT_X0 = 1444;

export const Loop: React.FC = () => {
  const frame = useCurrentFrame();

  const headIn = ramp(frame, 4, 22, EASE.out);

  // 连线先行 14f，然后中央提示词稿弹出（f=90）
  const lineL = ramp(frame, 52, 42, EASE.swift);
  const docPop =
    frame >= 86
      ? spring({ frame: frame - 86, fps: FPS, config: { damping: 15, stiffness: 210, mass: 0.8 } })
      : 0;

  // 右侧两级联节点：生成精剪（f=236）→ 逐帧验收（f=296）→ 闭环回指弧线（f=324）
  const lineR1 = ramp(frame, 206, 36, EASE.swift);
  const genPop =
    frame >= 232
      ? spring({ frame: frame - 232, fps: FPS, config: { damping: 14, stiffness: 210, mass: 0.8 } })
      : 0;

  const lineR2 = ramp(frame, 266, 34, EASE.swift);
  const verPop =
    frame >= 292
      ? spring({ frame: frame - 292, fps: FPS, config: { damping: 14, stiffness: 210, mass: 0.8 } })
      : 0;

  // 闭环回指弧线（验收 → 修订提示词 / 补拍）
  const loopBack = ramp(frame, 322, 44, EASE.swift);
  // 成树后温和呼吸一拍（f=384..432）
  const breath = Math.sin(ramp(frame, 384, 52, EASE.smooth) * Math.PI) * 0.022;

  return (
    <AbsoluteFill>
      <Backdrop tone="light" angle={-8} blueTint={1.0} crimsonTint={0.65} phase={1900} />

      {/* 顶部眉题 */}
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 96,
          right: 96,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * 16}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <span style={{ ...FRAUNCES_SOFT, fontSize: 44, fontWeight: 620, color: C4.blue }}>04</span>
          <span style={{ ...WENKAI_STYLE, fontSize: 46, color: C4.ink }}>从读透到闭环复刻</span>
        </div>
        <span style={{ fontFamily: FONT.mono, fontSize: 22, color: C4.inkMuted }}>
          ~/.vidoc/ → 逆向提示词 → 生成精剪 → 逐帧验收
        </span>
      </div>

      {/* 主级联画布（末段带温和整体呼吸） */}
      <AbsoluteFill style={{ transform: `scale(${1 + breath})`, transformOrigin: "50% 54%" }}>
        {/* SVG 折角连接线与闭环弧线 */}
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* 左 4 路 → 中央提示词稿 */}
          {DIR_NODES.map((n, i) => {
            const p = clamp01((lineL - i * 0.1) / 0.7);
            const midX = (LEFT_X0 + MID_X0) / 2;
            const targetY = 534;
            const d = `M ${LEFT_X0} ${n.y} L ${midX} ${n.y} L ${midX} ${targetY} L ${MID_X0} ${targetY}`;
            return (
              <path
                key={n.key}
                d={d}
                fill="none"
                stroke={C4.blue}
                strokeWidth={2.4}
                strokeOpacity={0.55}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={`${p} 1.05`}
              />
            );
          })}

          {/* 中央提示词稿 → 右上「视频模型生成 · 代码精剪」 */}
          {lineR1 > 0.01 ? (
            <path
              d={`M ${MID_X1} 450 L ${RIGHT_X0} 450`}
              fill="none"
              stroke={C4.blue}
              strokeWidth={3}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={`${lineR1} 1.05`}
            />
          ) : null}

          {/* 右上 → 右下「vidoc 逐帧验收」 */}
          {lineR2 > 0.01 ? (
            <path
              d={`M ${RIGHT_X0 + 190} 532 L ${RIGHT_X0 + 190} 668`}
              fill="none"
              stroke={C4.crimson}
              strokeWidth={3}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={`${lineR2} 1.05`}
            />
          ) : null}

          {/* 闭环回指线：逐帧验收 → 提示词 / 补拍 */}
          {loopBack > 0.01 ? (
            <g>
              <path
                d={`M ${RIGHT_X0 + 190} 846 L ${RIGHT_X0 + 190} 934 L 937 934 L 937 854`}
                fill="none"
                stroke={C4.crimson}
                strokeWidth={2.8}
                strokeDasharray={`${loopBack} 1.05`}
                pathLength={1}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* 箭头尖（连线完成瞬间亮出） */}
              {loopBack > 0.92 ? (
                <path
                  d="M 927 868 L 937 852 L 947 868"
                  fill="none"
                  stroke={C4.crimson}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
            </g>
          ) : null}
        </svg>

        {/* 左栏：~/.vidoc/ 目录四节点 */}
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 162,
            fontFamily: FONT.mono,
            fontSize: 21,
            fontWeight: 650,
            color: C4.blue,
            letterSpacing: "0.02em",
            opacity: headIn,
          }}
        >
          ~/.vidoc/videos/75564583…/
        </div>

        {DIR_NODES.map((n) => {
          const p = ramp(frame, n.at, 20, EASE.out);
          return (
            <div
              key={n.key}
              style={{
                position: "absolute",
                left: 96,
                top: n.y - 52,
                width: 344,
                height: 104,
                borderRadius: 12,
                background: C4.paperSurface,
                boxShadow: softShadow("md"),
                padding: "16px 22px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                opacity: p,
                transform: `translateX(${(1 - p) * -22}px)`,
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 24, fontWeight: 700, color: C4.ink }}>{n.label}</div>
              <div style={{ ...WENKAI_STYLE, fontSize: 20, color: C4.inkSub, marginTop: 6, whiteSpace: "nowrap" }}>
                {n.sub}
              </div>
            </div>
          );
        })}

        {/* 中央主角：真实《战地 1》逆向提示词稿（prompt/B1.txt 流式打出） */}
        <div
          style={{
            position: "absolute",
            left: MID_X0,
            top: 214,
            width: MID_X1 - MID_X0,
            height: 636,
            borderRadius: 16,
            background: C4.termBg,
            boxShadow: softShadow("lg"),
            overflow: "hidden",
            opacity: clamp01(docPop * 1.4),
            transform: `scale(${mix(0.92, 1, docPop)})`,
            transformOrigin: "left center",
          }}
        >
          {/* 文件头 */}
          <div
            style={{
              height: 56,
              padding: "0 26px",
              background: C4.termTop,
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontFamily: FONT.mono, fontSize: 20, fontWeight: 650, color: C4.blueDark }}>
              prompt/B1.txt · 逆向提示词
            </span>
            <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C4.termSub }}>
              实测镜头表 → 可灵 4.5 输入
            </span>
          </div>

          {/* 真实提示词逐行流式展开 */}
          <div style={{ padding: "26px 30px", display: "flex", flexDirection: "column", gap: 22 }}>
            {PROMPT_LINES.map((line, i) => {
              const lineStart = 104 + i * 24;
              const chars = Math.max(0, Math.min(line.text.length, Math.floor((frame - lineStart) * 1.8)));
              const visible = frame >= lineStart;
              if (!visible) return null;
              const isTime = line.tag.startsWith("[");
              return (
                <div key={line.tag} style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                  <span
                    style={{
                      fontFamily: FONT.mono,
                      fontSize: 19,
                      fontWeight: 700,
                      color: isTime ? C4.crimsonBright : C4.blueDark,
                      minWidth: 102,
                      flexShrink: 0,
                    }}
                  >
                    {line.tag}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT.mono,
                      fontSize: 21,
                      lineHeight: 1.45,
                      color: C4.termInk,
                    }}
                  >
                    {line.text.slice(0, chars)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* 底部说明条 */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: "16px 30px",
              background: "rgba(94, 132, 255, 0.12)",
              borderTop: "1px solid rgba(94, 132, 255, 0.24)",
              display: "flex",
              justifyContent: "space-between",
              fontFamily: FONT.ui,
              fontSize: 21,
              color: "#C5D4FF",
              opacity: ramp(frame, 224, 20, EASE.out),
            }}
          >
            <span>机位 · 光源 · 材质 · 秒级动作</span>
            <span style={{ fontFamily: FONT.mono }}>零臆想 · 全凭实测</span>
          </div>
        </div>

        {/* 右上节点：生成与代码精剪 */}
        <div
          style={{
            position: "absolute",
            left: RIGHT_X0,
            top: 342,
            width: 380,
            height: 190,
            borderRadius: 16,
            background: C4.paperSurface,
            boxShadow: softShadow("md"),
            padding: "24px 28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            opacity: clamp01(genPop * 1.4),
            transform: `scale(${mix(0.88, 1, genPop)})`,
            transformOrigin: "left center",
          }}
        >
          <div style={{ fontFamily: FONT.mono, fontSize: 18, fontWeight: 700, color: C4.blue, letterSpacing: "0.06em" }}>
            GENERATE + CUT
          </div>
          <div style={{ ...WENKAI_STYLE, fontSize: 33, color: C4.ink, marginTop: 10, whiteSpace: "nowrap" }}>
            视频生成 · 代码精剪
          </div>
          <div style={{ fontFamily: FONT.ui, fontSize: 21, color: C4.inkSub, marginTop: 10, whiteSpace: "nowrap" }}>
            可灵 4.5 + FFmpeg 分屏对拍
          </div>
        </div>

        {/* 右下节点：vidoc 逐帧验收 */}
        <div
          style={{
            position: "absolute",
            left: RIGHT_X0,
            top: 668,
            width: 380,
            height: 178,
            borderRadius: 16,
            background: C4.paperSurface,
            boxShadow: softShadow("lg"),
            borderTop: `4px solid ${C4.crimson}`,
            padding: "22px 28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            opacity: clamp01(verPop * 1.4),
            transform: `scale(${mix(0.88, 1, verPop)})`,
            transformOrigin: "top center",
          }}
        >
          <div style={{ fontFamily: FONT.mono, fontSize: 18, fontWeight: 700, color: C4.crimson, letterSpacing: "0.06em" }}>
            VERIFY LOOP
          </div>
          <div style={{ ...WENKAI_STYLE, fontSize: 33, color: C4.ink, marginTop: 8, whiteSpace: "nowrap" }}>
            vidoc 逐帧验收
          </div>
          <div style={{ fontFamily: FONT.ui, fontSize: 21, color: C4.inkSub, marginTop: 8, whiteSpace: "nowrap" }}>
            偏差定位 · 局部补拍收口
          </div>
        </div>

        {/* 闭环回指说明文字 */}
        <div
          style={{
            position: "absolute",
            left: 1080,
            top: 948,
            fontFamily: FONT.mono,
            fontSize: 20,
            fontWeight: 650,
            color: C4.crimson,
            opacity: ramp(frame, 352, 20, EASE.out),
          }}
        >
          ↻ 成片回检 · 拍点画幅闭环校准
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
