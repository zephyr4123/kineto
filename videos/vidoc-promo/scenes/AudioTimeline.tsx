// 段 2.3 · vidoc audio + speech（拍 64–80，472f = 7.87s）
// 范式借鉴（Apache-2.0）：shot-library/shots/present/interface/depth-layer-moves.md (multiplane)
// 画面主体为《战地 1》真实七轨声画+转写总图 audio/m0000.png（1568×689），朱红播放头按原图实测像素刻度精确扫过。
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { Backdrop } from "../components/Backdrop";
import { C4, EASE, FONT, FRAUNCES_SOFT, TIMELINE, WENKAI_STYLE, clamp01, mix, ramp, softShadow } from "../theme";

const LEN = TIMELINE.audio.len; // 472f

// audio/m0000.png 原尺寸 1568×689（宽长比 2.27576）；内图严格按原比例 1628×715 铺满，零留白误差
// 实测像素刻度：0:00 在 x=64px，1:00 在 x=1528px（每 5 秒精确 122px）
const IMG_W = 1628;
const IMG_H = 715;
const CARD_PAD_X = 24;
const CARD_PAD_Y = 10;
const AXIS_LEFT = IMG_W * (64 / 1568);
const AXIS_RIGHT = IMG_W * (1528 / 1568);
const secToX = (s: number) => AXIS_LEFT + (s / 60) * (AXIS_RIGHT - AXIS_LEFT);

const PLAY_F0 = 36;
const PLAY_F1 = 376;
const PLAY_S0 = 0;
const PLAY_S1 = 48;

type SignalItem = {
  id: string;
  sec: number;
  fireFrame: number;
  tag: string;
  value: string;
  note: string;
  accent: "blue" | "crimson";
};

// 四个实测信号精准对应播放头经过该秒的时刻，且在横轴上均匀错开不挤碰
const SIGNALS: readonly SignalItem[] = [
  { id: "bpm", sec: 7.5, fireFrame: 92, tag: "ONSET GRID", value: "130.0 BPM", note: "节拍与起音网格", accent: "blue" },
  { id: "fwd", sec: 15.8, fireFrame: 158, tag: "SPEECH [3]", value: '0:15.8 "Forward!"', note: "冲锋哨跨黑场", accent: "crimson" },
  { id: "dread", sec: 20.0, fireFrame: 228, tag: "SPEECH [4]", value: "0:18.0 dreadnought", note: "Whisper 时间戳入轨", accent: "blue" },
  { id: "cuts", sec: 44.5, fireFrame: 292, tag: "FRAME DIFF", value: "37 处硬切", note: "洋红帧差尖峰对齐", accent: "crimson" },
];

const fmtSec = (s: number) => {
  const whole = Math.floor(s);
  const tenths = Math.floor((s - whole) * 10);
  return `0:${String(whole).padStart(2, "0")}.${tenths}`;
};

export const AudioTimeline: React.FC = () => {
  const frame = useCurrentFrame();

  const headIn = ramp(frame, 4, 22, EASE.out);
  const plateIn = ramp(frame, 8, 28, EASE.swift);

  // 多层微视差横滑（中景主图保持零模糊锐利可读）
  const drift = ramp(frame, 0, LEN, EASE.smooth);
  const bgParallaxX = mix(28, -28, drift);
  const plateShiftX = mix(12, -12, drift);

  // 朱红播放头匀速扫过 0:00 → 0:48
  const playT = clamp01((frame - PLAY_F0) / (PLAY_F1 - PLAY_F0));
  const curSec = mix(PLAY_S0, PLAY_S1, playT);
  const headX = secToX(curSec);
  const playVisible = ramp(frame, PLAY_F0 - 8, 12, EASE.out);

  return (
    <AbsoluteFill>
      <Backdrop tone="light" angle={-14} blueTint={1.0} crimsonTint={0.65} parallaxX={bgParallaxX} phase={1400} />

      {/* 固定 0x 单行顶栏（严格 nowrap，绝不折行碰到底下主图） */}
      <div
        style={{
          position: "absolute",
          top: 46,
          left: 96,
          right: 96,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * 16}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 20, whiteSpace: "nowrap" }}>
          <span style={{ ...FRAUNCES_SOFT, fontSize: 42, fontWeight: 620, color: C4.blue }}>03</span>
          <span style={{ fontFamily: FONT.mono, fontSize: 29, fontWeight: 650, color: C4.ink }}>
            vidoc audio + speech
          </span>
          <span style={{ ...WENKAI_STYLE, fontSize: 38, color: C4.inkSub, marginLeft: 8 }}>
            七轨声画 · 一条时间轴
          </span>
        </div>

        <div
          style={{
            padding: "8px 18px",
            borderRadius: 8,
            background: C4.termBg,
            fontFamily: FONT.mono,
            fontSize: 19,
            color: C4.termInk,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          <span style={{ color: C4.blueDark }}>$ </span>vidoc audio zhandi1.mp4 --speech
        </div>
      </div>

      {/* 中景高清主图板：外框包裹严格原比例 1628×715 内图容器 */}
      <div
        style={{
          position: "absolute",
          left: (1920 - (IMG_W + CARD_PAD_X * 2)) / 2,
          top: 126,
          width: IMG_W + CARD_PAD_X * 2,
          height: IMG_H + CARD_PAD_Y * 2,
          padding: `${CARD_PAD_Y}px ${CARD_PAD_X}px`,
          borderRadius: 14,
          background: "#FFFFFF",
          boxShadow: softShadow("lg"),
          opacity: plateIn,
          transform: `translate3d(${plateShiftX}px, ${(1 - plateIn) * 28}px, 0)`,
        }}
      >
        <div style={{ position: "relative", width: IMG_W, height: IMG_H }}>
          <Img
            src={staticFile(assets.bf1Audio)}
            style={{ width: IMG_W, height: IMG_H, objectFit: "fill", display: "block" }}
          />

          {/* 已扫区域极淡群青覆盖 + 精准对齐刻度的朱红播放头 */}
          {playVisible > 0.01 ? (
            <>
              <div
                style={{
                  position: "absolute",
                  left: AXIS_LEFT,
                  top: 46,
                  bottom: 36,
                  width: Math.max(0, headX - AXIS_LEFT),
                  background: "rgba(0, 47, 167, 0.036)",
                  pointerEvents: "none",
                  opacity: playVisible,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: headX,
                  top: 34,
                  bottom: 32,
                  width: 2.5,
                  background: C4.crimsonBright,
                  pointerEvents: "none",
                  opacity: playVisible,
                }}
              >
                {/* 顶部游标时间码：停在图表最上沿空白区，不遮压坐标标题 */}
                <div
                  style={{
                    position: "absolute",
                    top: -28,
                    left: -46,
                    width: 94,
                    height: 26,
                    borderRadius: 6,
                    background: C4.crimson,
                    color: "#FFFFFF",
                    fontFamily: FONT.mono,
                    fontSize: 16,
                    fontWeight: 700,
                    fontVariantNumeric: "tabular-nums",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {fmtSec(curSec)}
                </div>
              </div>
            </>
          ) : null}

          {/* 四个同步时间点的实测刻度钉（精确压在对应秒数刻度线上） */}
          {SIGNALS.map((s) => {
            const lit = frame >= s.fireFrame;
            if (!lit) return null;
            const x = secToX(s.sec);
            const pop = ramp(frame, s.fireFrame, 14, EASE.outBack);
            const col = s.accent === "crimson" ? C4.crimson : C4.blue;
            return (
              <div
                key={s.id}
                style={{
                  position: "absolute",
                  left: x - 7,
                  bottom: 30,
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  background: col,
                  border: "2.5px solid #FFFFFF",
                  transform: `scale(${pop})`,
                  boxShadow: "0 2px 6px rgba(20,20,22,0.28)",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* 底部四列同步读数带 */}
      <div
        style={{
          position: "absolute",
          left: 96,
          right: 96,
          bottom: 42,
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 28,
          transform: `translateX(${-plateShiftX * 0.65}px)`,
        }}
      >
        {SIGNALS.map((s) => {
          const lit = frame >= s.fireFrame;
          const pop = lit ? ramp(frame, s.fireFrame, 18, EASE.out) : 0;
          const col = s.accent === "crimson" ? C4.crimson : C4.blue;
          return (
            <div
              key={s.id}
              style={{
                borderTop: `3px solid ${lit ? col : C4.hairlineStrong}`,
                paddingTop: 16,
                opacity: lit ? mix(0.28, 1, pop) : 0.28,
                transform: `translateY(${lit ? (1 - pop) * 14 : 0}px)`,
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 17, fontWeight: 700, letterSpacing: "0.08em", color: col }}>
                {s.tag}
              </div>
              <div
                style={{
                  ...FRAUNCES_SOFT,
                  fontSize: 33,
                  fontWeight: 620,
                  color: C4.ink,
                  marginTop: 6,
                  lineHeight: 1.15,
                  whiteSpace: "nowrap",
                }}
              >
                {s.value}
              </div>
              <div style={{ ...WENKAI_STYLE, fontSize: 24, color: C4.inkSub, marginTop: 6 }}>{s.note}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
