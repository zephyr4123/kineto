// 尾段 2 · GitHub 点 Star 交互 + 终极品牌落版（尾拍 16–32，冲击点 3，472f = 7.87s）
// 范式借鉴（Apache-2.0）：shot-library/shots/emphasis/crash-zoom-punch.md
// 与 shot-library/shots/outro/logo-shrink-wordmark-lockup.md；全片唯一官方 Slogan 压轴停稳 ≥ 2.8s。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { VidocLockup } from "../components/Brand";
import { GitHubStarCard } from "../components/GitHubStar";
import { C4, EASE, FONT, FRAUNCES_SOFT, TIMELINE, WENKAI_STYLE, beat, mix, ramp } from "../theme";

const LEN = TIMELINE.outro.len; // 472f
const CLICK_F = beat(4); // 118f（精确落于尾拍 20，与 sfxStar 同帧！）
const LOCKUP_START = beat(8); // 236f（尾拍 24 切入终极品牌落版）

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();

  // ── 阶段 A（0..236f）：GitHub 仓库页急推聚焦 Star 按钮 → 三层真实点击反馈 ──
  const cardIn = ramp(frame, 0, 22, EASE.out);
  // 急推聚焦右上 Star 按钮（f=34..56，60fps 下 22f 干脆急推 + 微回弹，且保持整张仓库卡零裁边）
  const punch = ramp(frame, 34, 22, EASE.inCubic);
  const punchBack = ramp(frame, 56, 16, EASE.out);
  const zoomA = 1 + punch * 0.34 - punchBack * 0.03;
  // 适度平移使 zephyr4123/vidoc 与 Star 按钮完整保留在安全画框内
  const panX = mix(0, -116, punch);
  const panY = mix(0, 72, punch);

  // 点击完成后（f=198..236）从容拉远淡出，让位终极落版
  const pullOut = ramp(frame, 198, 36, EASE.smooth);
  const phaseAOp = cardIn * (1 - pullOut);
  const phaseAScale = mix(zoomA, 0.92, pullOut);

  // ── 阶段 B（236..472f）：纯白象牙品牌锁位 + 官方 Slogan 压轴定格 ──
  const lf = frame - LOCKUP_START;
  const markIn = ramp(lf, 0, 34, EASE.out);
  const ruleIn = ramp(lf, 24, 30, EASE.swift);
  const sloganIn = ramp(lf, 32, 34, EASE.out);
  const urlIn = ramp(lf, 54, 26, EASE.out);
  const holdCreep = mix(1.0, 1.016, ramp(lf, 68, LEN - LOCKUP_START - 68, EASE.linear));

  return (
    <AbsoluteFill>
      <Backdrop tone="light" angle={-12} blueTint={1.1} crimsonTint={0.55} phase={3700} />

      {/* 阶段 A：真实 GitHub Star 点击交互 */}
      {frame < LOCKUP_START + 12 ? (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            opacity: phaseAOp,
          }}
        >
          {/* 顶角极简提示 */}
          <div
            style={{
              position: "absolute",
              top: 66,
              left: 96,
              right: 96,
              display: "flex",
              justifyContent: "space-between",
              fontFamily: FONT.mono,
              fontSize: 21,
              color: C4.inkMuted,
              opacity: 1 - punch,
            }}
          >
            <span>GITHUB · OPEN SOURCE</span>
            <span style={{ color: C4.blue }}>MIT LICENSE</span>
          </div>

          <div
            style={{
              transform: `translate3d(${panX * (1 - pullOut)}px, ${panY * (1 - pullOut)}px, 0) scale(${phaseAScale})`,
              transformOrigin: "center center",
            }}
          >
            <GitHubStarCard cursorStartFrame={54} pressFrame={CLICK_F - 8} clickFrame={CLICK_F} />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* 阶段 B：终极品牌锁位与官方 Slogan 停稳 ≥ 2.8s */}
      {frame >= LOCKUP_START ? (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "0 120px",
            transform: `scale(${holdCreep})`,
          }}
        >
          {/* 官方标志 + 字标 */}
          <div
            style={{
              opacity: markIn,
              transform: `translateY(${(1 - markIn) * 26}px)`,
            }}
          >
            <VidocLockup size={92} tone="light" reveal={markIn} gap={28} />
          </div>

          {/* 细建筑线 */}
          <div
            style={{
              marginTop: 40,
              width: 760 * ruleIn,
              height: 1.5,
              background: `linear-gradient(90deg, rgba(0,47,167,0) 0%, ${C4.blue} 28%, ${C4.crimson} 72%, rgba(185,28,28,0) 100%)`,
            }}
          />

          {/* 官方唯一 Slogan（Fraunces 大号柔角衬线） */}
          <div
            style={{
              marginTop: 46,
              textAlign: "center",
              opacity: sloganIn,
              transform: `translateY(${(1 - sloganIn) * 24}px)`,
            }}
          >
            <div
              style={{
                ...FRAUNCES_SOFT,
                fontSize: 74,
                fontWeight: 560,
                letterSpacing: "-0.028em",
                lineHeight: 1.14,
                color: C4.ink,
              }}
            >
              Make Video the Agents&apos; Domain,
              <br />
              <span style={{ color: C4.blue, fontStyle: "italic" }}>Once Again.</span>
            </div>
          </div>

          {/* 仓库地址与开源身份 */}
          <div
            style={{
              marginTop: 48,
              display: "flex",
              alignItems: "center",
              gap: 32,
              opacity: urlIn,
              transform: `translateY(${(1 - urlIn) * 14}px)`,
            }}
          >
            <span
              style={{
                fontFamily: FONT.mono,
                fontSize: 30,
                fontWeight: 600,
                color: C4.blue,
                letterSpacing: "-0.01em",
              }}
            >
              github.com/zephyr4123/vidoc
            </span>
            <span style={{ width: 1.5, height: 24, background: C4.hairlineStrong }} />
            <span style={{ ...WENKAI_STYLE, fontSize: 30, color: C4.inkSub }}>
              MIT 开源免费 · 无需视频模型
            </span>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
