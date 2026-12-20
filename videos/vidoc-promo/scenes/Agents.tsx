// 尾段 1 · Agent 生态中枢与一行安装（尾拍 0–16，冲击点 2，472f = 7.87s）
// 范式借鉴（Apache-2.0）：shot-library/upstream/demos/ui-entrance/integration-hub-map/IntegrationHubMap.tsx
// 借鉴中枢连线生长与持续定向脉冲输送机制；视觉按 C4 + B2 + T3 象牙亮场 100% 原创重做。
// 图标规范：四家 Agent 图标一律品牌原色、粗体名称居图标下方、无外框方格。
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { AgentBadge, type AgentId, VidocMark } from "../components/Brand";
import { C4, EASE, FONT, FPS, FRAUNCES_SOFT, TIMELINE, WENKAI_STYLE, clamp01, mix, ramp, softShadow } from "../theme";

const LEN = TIMELINE.agents.len; // 472f

// 中枢中心 (960, 476)；四家 Agent 分落四角、对称平衡，无外框
const CX = 960;
const CY = 476;

type HubNode = {
  id: AgentId;
  x: number;
  y: number;
  cx1: number;
  cy1: number;
  cx2: number;
  cy2: number;
  color: string;
};

const NODES: readonly HubNode[] = [
  { id: "claude", x: 356, y: 318, cx1: 600, cy1: 318, cx2: 710, cy2: 446, color: "#D97757" },
  { id: "codex", x: 1564, y: 318, cx1: 1320, cy1: 318, cx2: 1210, cy2: 446, color: "#141416" },
  { id: "antigravity", x: 356, y: 634, cx1: 600, cy1: 634, cx2: 710, cy2: 506, color: "#3186FF" },
  { id: "pi", x: 1564, y: 634, cx1: 1320, cy1: 634, cx2: 1210, cy2: 506, color: "#4D9ABF" },
];

const bezierPt = (n: HubNode, u: number) => {
  const v = 1 - u;
  const x0 = n.x < CX ? n.x + 110 : n.x - 110;
  const x3 = n.x < CX ? CX - 148 : CX + 148;
  return {
    x: v * v * v * x0 + 3 * v * v * u * n.cx1 + 3 * v * u * u * n.cx2 + u * u * u * x3,
    y: v * v * v * n.y + 3 * v * v * u * n.cy1 + 3 * v * u * u * n.cy2 + u * u * u * CY,
  };
};

const conduitPath = (n: HubNode) => {
  const x0 = n.x < CX ? n.x + 110 : n.x - 110;
  const x3 = n.x < CX ? CX - 148 : CX + 148;
  return `M ${x0} ${n.y} C ${n.cx1} ${n.cy1}, ${n.cx2} ${n.cy2}, ${x3} ${CY}`;
};

export const Agents: React.FC = () => {
  const frame = useCurrentFrame();

  // 暗场 → 象牙亮场 10f 清透闪切（踩在 3:18.69 全曲峰值底鼓上）
  const flashOut = 1 - ramp(frame, 0, 12, EASE.out);

  const headIn = ramp(frame, 8, 22, EASE.out);
  const hubSp = spring({ frame: Math.max(0, frame - 6), fps: FPS, config: { damping: 14, stiffness: 200, mass: 0.85 } });
  // 四家 Agent 同拍略微错峰弹出
  const iconsIn = spring({ frame: Math.max(0, frame - 22), fps: FPS, config: { damping: 13, stiffness: 220, mass: 0.78 } });
  const lineDraw = ramp(frame, 36, 38, EASE.swift);
  const installIn = ramp(frame, 92, 30, EASE.swift);

  // 持续定向脉冲（Agent → vidoc 双向呼吸循环，保持全段动态鲜活）
  const pulsePhase = ((frame - 68) / 72) % 1;
  const stageCreep = mix(1.0, 1.02, ramp(frame, 40, LEN - 40, EASE.linear));

  return (
    <AbsoluteFill>
      <Backdrop tone="light" angle={-14} blueTint={1.15} crimsonTint={0.65} phase={3100} />

      <AbsoluteFill style={{ transform: `scale(${stageCreep})` }}>
        {/* 顶栏主标题：直接宣告基础设施格局 */}
        <div
          style={{
            position: "absolute",
            top: 64,
            left: 96,
            right: 96,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            opacity: headIn,
            transform: `translateY(${(1 - headIn) * 18}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
            <span style={{ ...WENKAI_STYLE, fontSize: 60, color: C4.ink }}>面向任意 Agent</span>
            <span style={{ ...WENKAI_STYLE, fontSize: 40, color: C4.blue }}>无需视频模型</span>
          </div>
          <span style={{ fontFamily: FONT.mono, fontSize: 22, color: C4.inkMuted, letterSpacing: "0.08em" }}>
            MIT 开源免费 · 单一本地 CLI
          </span>
        </div>

        {/* SVG 连线与持续定向光脉冲 */}
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {NODES.map((n, i) => {
            const d = conduitPath(n);
            const p = clamp01((lineDraw - i * 0.06) / 0.8);
            if (p <= 0.01) return null;
            return (
              <g key={n.id}>
                {/* 优雅细导线 */}
                <path
                  d={d}
                  fill="none"
                  stroke={C4.blue}
                  strokeWidth={2.5}
                  strokeOpacity={0.34}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={`${p} 1.05`}
                />
                {/* 流动脉冲彗尾 */}
                {frame >= 68
                  ? Array.from({ length: 6 }, (_, k) => {
                      const u = (pulsePhase + i * 0.25 - k * 0.02 + 2) % 1;
                      const pt = bezierPt(n, u);
                      const r = mix(6.5, 2.2, k / 6);
                      const edgeFade = Math.sin(u * Math.PI);
                      return (
                        <circle
                          key={k}
                          cx={pt.x}
                          cy={pt.y}
                          r={r}
                          fill={k === 0 ? C4.crimson : C4.blue}
                          opacity={edgeFade * (1 - k / 6) * 0.9}
                        />
                      );
                    })
                  : null}
              </g>
            );
          })}
        </svg>

        {/* 中央 vidoc 基础设施核心 */}
        <div
          style={{
            position: "absolute",
            left: CX,
            top: CY,
            transform: `translate(-50%, -50%) scale(${mix(0.78, 1, hubSp)})`,
            opacity: clamp01(hubSp * 1.5),
          }}
        >
          <div
            style={{
              width: 288,
              height: 224,
              borderRadius: 28,
              background: C4.paperSurface,
              boxShadow: softShadow("lg"),
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
            }}
          >
            <VidocMark width={136} color={C4.blue} />
            <span style={{ ...FRAUNCES_SOFT, fontSize: 48, fontWeight: 620, color: C4.ink, lineHeight: 1 }}>
              vidoc
            </span>
          </div>
        </div>

        {/* 四家 Agent 图标（严格无方框外圈，品牌原色 + 下方粗体字） */}
        {NODES.map((n) => (
          <div
            key={n.id}
            style={{
              position: "absolute",
              left: n.x,
              top: n.y,
              transform: `translate(-50%, -50%) scale(${mix(0.72, 1, iconsIn)})`,
              opacity: clamp01(iconsIn * 1.6),
            }}
          >
            <AgentBadge id={n.id} iconSize={74} fontSize={30} tone="light" layout="column" />
          </div>
        ))}

        {/* 底部极简安装与 Skill 挂载命令行条 */}
        <div
          style={{
            position: "absolute",
            left: 140,
            right: 140,
            bottom: 76,
            opacity: installIn,
            transform: `translateY(${(1 - installIn) * 32}px)`,
          }}
        >
          <div
            style={{
              borderRadius: 16,
              background: C4.termBg,
              boxShadow: softShadow("lg"),
              padding: "26px 38px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 32,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 40, fontFamily: FONT.mono }}>
              <div style={{ fontSize: 25, color: C4.termInk }}>
                <span style={{ color: C4.blueDark }}>$ </span>
                sh install.sh
              </div>
              <span style={{ width: 1.5, height: 28, background: "rgba(255,255,255,0.16)" }} />
              <div style={{ fontSize: 25, color: C4.termInk }}>
                <span style={{ color: C4.crimsonBright }}>$ </span>
                vidoc skill
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: FONT.ui, fontSize: 24, color: C4.cinemaSub }}>
              <span>一行安装</span>
              <span style={{ color: C4.blueDark }}>·</span>
              <span>自动接入四家 Agent</span>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* 极短亮场过渡闪，把 04 冰与熔硬切无缝接进象牙高潮 */}
      {flashOut > 0.01 ? (
        <AbsoluteFill style={{ background: C4.paperTop, opacity: flashOut * 0.72, pointerEvents: "none" }} />
      ) : null}
    </AbsoluteFill>
  );
};
