import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C4, CASE_CARD_F, EASE, FONT, FPS, FRAUNCES_SOFT, WENKAI_STYLE, ramp, softShadow } from "../theme";
import { Backdrop } from "./Backdrop";
import { AgentBadge, type AgentId } from "./Brand";

export type CaseSpec = {
  index: string; // "01".."04"
  title: string;
  subtitle: string;
  agent: AgentId;
  leftTag: string; // "原片" | "参考手法"
  leftCredit: string; // "抖音 @一方禁行X"
  rightTag: string; // "复刻" | "原创 44 镜新作"
  rightCredit: string; // "vidoc + 可灵 4.5 + FFmpeg"
  extraNote?: string; // 如 "人声取自原片"
  durationLabel: string; // 如 "16.6s 高潮段" / "10.8s 全片"
  src: string;
  startSec: number;
  clipFrames: number;
  gain: number;
  /** 尾帧硬切（如 04 冰与熔直撞尾段高潮） */
  hardEnd?: boolean;
  angle: number;
};

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const fmtTime = (s: number) => {
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  const secInt = Math.floor(rem);
  const tenths = Math.floor((rem - secInt) * 10);
  return `${String(m).padStart(2, "0")}:${String(secInt).padStart(2, "0")}.${tenths}`;
};

/**
 * 影院暗场双屏展映框架：
 * - 前 1.6s（96f）极简影院片名卡；
 * - 正片段居中无裁切呈现 3840×1080（等比 1840×518）双屏，上下留足出版级暗场署名栏，零遮挡画面像素。
 */
export const CasePlayer: React.FC<{ spec: CaseSpec }> = ({ spec }) => {
  const frame = useCurrentFrame();
  const totalLen = CASE_CARD_F + spec.clipFrames;

  // 片名卡动效（0..96f）
  const cardIn = ramp(frame, 4, 24, EASE.out);
  const ruleDraw = ramp(frame, 12, 26, EASE.swift);
  const cardSub = ramp(frame, 18, 22, EASE.out);
  const cardOut = 1 - ramp(frame, CASE_CARD_F - 14, 14, EASE.smooth);

  // 正片区显隐
  const playFrame = frame - CASE_CARD_F;
  const stageIn = ramp(playFrame, 0, 16, EASE.out);
  const stageOut = spec.hardEnd ? 1 : 1 - ramp(frame, totalLen - 16, 16, EASE.smooth);
  const stageOp = Math.min(stageIn, stageOut);

  const curSec = spec.startSec + Math.max(0, playFrame) / FPS;
  const endSec = spec.startSec + spec.clipFrames / FPS;
  const progress = Math.max(0, Math.min(1, playFrame / Math.max(1, spec.clipFrames)));

  const trimBefore = Math.round(spec.startSec * FPS);

  return (
    <AbsoluteFill>
      <Backdrop tone="dark" angle={spec.angle} blueTint={0.75} crimsonTint={0.35} phase={Number(spec.index) * 180} />

      {/* 阶段 A：极简影院片名卡 */}
      {frame < CASE_CARD_F + 4 ? (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            padding: "0 160px",
            opacity: cardOut,
            pointerEvents: "none",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 36, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 24}px)` }}>
            <span
              style={{
                ...FRAUNCES_SOFT,
                fontSize: 112,
                fontWeight: 550,
                color: C4.blueDark,
                lineHeight: 1,
                letterSpacing: "-0.04em",
              }}
            >
              {spec.index}
            </span>
            <div>
              <div
                style={{
                  ...WENKAI_STYLE,
                  fontSize: 74,
                  color: C4.cinemaInk,
                  lineHeight: 1.12,
                  letterSpacing: "0.01em",
                }}
              >
                {spec.title}
              </div>
              <div
                style={{
                  ...WENKAI_STYLE,
                  fontSize: 34,
                  color: C4.cinemaSub,
                  marginTop: 14,
                }}
              >
                {spec.subtitle}
              </div>
            </div>
          </div>

          {/* 细分割线自左向右拉开 */}
          <div
            style={{
              marginTop: 42,
              height: 1.5,
              width: `${ruleDraw * 100}%`,
              background: `linear-gradient(90deg, ${C4.blueDark} 0%, ${C4.hairlineDark} 55%, rgba(245,244,240,0) 100%)`,
            }}
          />

          {/* 创作者与工具角色一行交代清楚 */}
          <div
            style={{
              marginTop: 34,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: cardSub,
              transform: `translateY(${(1 - cardSub) * 14}px)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
              <AgentBadge id={spec.agent} iconSize={40} fontSize={28} tone="dark" layout="row" />
              <span style={{ width: 1, height: 28, background: C4.hairlineDark }} />
              <span style={{ fontFamily: FONT.ui, fontSize: 28, fontWeight: 500, color: C4.cinemaSub }}>
                {spec.rightCredit}
              </span>
            </div>
            <div style={{ fontFamily: FONT.ui, fontSize: 28, color: C4.cinemaMuted }}>
              {spec.leftTag} · {spec.leftCredit}
            </div>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* 阶段 B：全宽无裁切 3840×1080 双屏影院播放 */}
      <Sequence from={CASE_CARD_F} durationInFrames={spec.clipFrames} premountFor={FPS}>
        <AbsoluteFill style={{ opacity: stageOp }}>
          {/* 顶部影院压条（y = 0..248） */}
          <div
            style={{
              position: "absolute",
              left: 40,
              right: 40,
              top: 66,
              height: 160,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              paddingBottom: 24,
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
              <span
                style={{
                  ...FRAUNCES_SOFT,
                  fontSize: 54,
                  fontWeight: 600,
                  color: C4.blueDark,
                  lineHeight: 1,
                }}
              >
                {spec.index}
              </span>
              <span style={{ ...WENKAI_STYLE, fontSize: 48, color: C4.cinemaInk, lineHeight: 1.05 }}>
                {spec.title}
              </span>
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 22,
                  color: C4.cinemaMuted,
                  marginLeft: 10,
                }}
              >
                {spec.durationLabel}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <AgentBadge id={spec.agent} iconSize={34} fontSize={24} tone="dark" layout="row" />
              <span style={{ width: 1, height: 24, background: C4.hairlineDark }} />
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 24,
                  color: C4.cinemaSub,
                  fontVariantNumeric: "tabular-nums",
                  minWidth: 210,
                  textAlign: "right",
                }}
              >
                {fmtTime(curSec)} / {fmtTime(endSec)}
              </span>
            </div>
          </div>

          {/* 中央无裁切双屏框（1840×518 = 精确 3840:1080 比例） */}
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 256,
              width: 1840,
              height: 518,
              borderRadius: 6,
              overflow: "hidden",
              background: "#000000",
              boxShadow: softShadow("dark"),
            }}
          >
            <Video
              src={staticFile(spec.src)}
              trimBefore={trimBefore}
              objectFit="contain"
              style={{ width: "100%", height: "100%" }}
              volume={(f) => {
                const fadeIn = interpolate(f, [0, 15], [0, 1], CLAMP);
                const fadeOut = spec.hardEnd
                  ? interpolate(f, [spec.clipFrames - 3, spec.clipFrames], [1, 0], CLAMP)
                  : interpolate(f, [spec.clipFrames - 22, spec.clipFrames], [1, 0], CLAMP);
                return spec.gain * Math.min(fadeIn, fadeOut);
              }}
            />
            {/* 中轴极细分割线，视觉上清楚界定左/右两屏 */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 0,
                bottom: 0,
                width: 1.5,
                background: "rgba(245, 244, 240, 0.22)",
                transform: "translateX(-0.75px)",
                pointerEvents: "none",
              }}
            />
          </div>

          {/* 双屏底沿 2px 进度轨 */}
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 786,
              width: 1840,
              height: 2,
              background: "rgba(245, 244, 240, 0.12)",
            }}
          >
            <div
              style={{
                width: `${progress * 100}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${C4.blueDark} 0%, ${C4.crimsonBright} 100%)`,
              }}
            />
          </div>

          {/* 底部左右对齐署名栏（分别落于左屏与右屏正下方） */}
          <div
            style={{
              position: "absolute",
              left: 40,
              right: 40,
              top: 814,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 40,
            }}
          >
            {/* 左屏署名 */}
            <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
              <span
                style={{
                  fontFamily: FONT.ui,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: C4.cinemaMuted,
                }}
              >
                LEFT · {spec.leftTag}
              </span>
              <span style={{ ...WENKAI_STYLE, fontSize: 32, color: C4.cinemaInk }}>
                {spec.leftCredit}
              </span>
            </div>

            {/* 右屏署名与工具角色 */}
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                <span
                  style={{
                    fontFamily: FONT.ui,
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: C4.blueDark,
                  }}
                >
                  RIGHT · {spec.rightTag}
                </span>
                <span style={{ fontFamily: FONT.ui, fontSize: 30, fontWeight: 500, color: C4.cinemaInk }}>
                  {spec.rightCredit}
                </span>
              </div>
              {spec.extraNote ? (
                <span style={{ ...WENKAI_STYLE, fontSize: 26, color: C4.cinemaSub, whiteSpace: "nowrap" }}>
                  {spec.extraNote}
                </span>
              ) : null}
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
