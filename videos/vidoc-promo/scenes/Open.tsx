// 序 · 钩子亮题（拍 0–16，472f = 7.87s）
// 范式借鉴（Apache-2.0）：shot-library/shots/rhythm/trailer-grammar-moves.md (trailer-bumper)
// 与 shot-library/shots/outro/logo-shrink-wordmark-lockup.md；全部视觉按 C4 + B2 + T3 原创重做。
import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { Backdrop } from "../components/Backdrop";
import { VidocMark } from "../components/Brand";
import { C4, EASE, FONT, FPS, FRAUNCES_SOFT, WENKAI_STYLE, beat, mix, ramp } from "../theme";

type FlashSpec = {
  from: number;
  len: number;
  src: string;
  startSec: number;
  tag: string;
  title: string;
};

const FLASHES: readonly FlashSpec[] = [
  { from: 0, len: beat(1.5), src: assets.case1, startSec: 30.8, tag: "01 · 2D 动作动画", title: "紫禁城" },
  { from: beat(1.5), len: beat(1.5), src: assets.case2, startSec: 28.4, tag: "02 · 战争混剪", title: "战地 1 · 最后攻势" },
  { from: beat(3), len: beat(1.5), src: assets.case3, startSec: 3.2, tag: "03 · 180 BPM 蒙版", title: "大远征" },
];

const BLACK_BEAT_FROM = beat(4.5); // 133f
const REVEAL_FROM = beat(5); // 148f

const WORDMARK = "vidoc";

export const Open: React.FC = () => {
  const frame = useCurrentFrame();

  // 阶段 1：3 记高燃左右对照闪切（拍 0–4.5）
  const inBumper = frame < REVEAL_FROM;

  // 阶段 2：亮场象牙影册展开 + vidoc 五圆锁位（拍 5–16）
  const rf = frame - REVEAL_FROM;
  const curtain = ramp(rf, 0, 26, EASE.swift);
  const markReveal = ramp(rf, 8, 42, EASE.out);
  const shiftT = ramp(rf, 48, 34, EASE.inOutCubic);
  const wordT = ramp(rf, 56, 36, EASE.out);
  const ruleT = ramp(rf, 76, 34, EASE.swift);
  const subT = ramp(rf, 86, 30, EASE.out);
  const creep = mix(1.0, 1.022, ramp(rf, 80, 244, EASE.linear));

  // 五圆左移让位后与字标整组水平居中
  const markShiftX = mix(0, -196, shiftT);
  const markScale = mix(1.18, 1.0, shiftT);

  return (
    <AbsoluteFill style={{ background: C4.cinemaTop }}>
      {inBumper ? (
        <AbsoluteFill style={{ background: C4.cinemaTop }}>
          {FLASHES.map((fl) => (
            <Sequence key={fl.tag} from={fl.from} durationInFrames={fl.len} premountFor={30}>
              <FlashClip spec={fl} />
            </Sequence>
          ))}
          {/* 拍 4.5–5 短黑场呼吸，蓄势展开亮场 */}
          {frame >= BLACK_BEAT_FROM ? (
            <AbsoluteFill style={{ background: C4.cinemaTop }} />
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* 拍 5 亮场帘幕展开（C4 + B2） */}
      {frame >= REVEAL_FROM ? (
        <AbsoluteFill
          style={{
            clipPath: `inset(${(1 - curtain) * 50}% 0 ${(1 - curtain) * 50}% 0)`,
          }}
        >
          <Backdrop tone="light" angle={-14} blueTint={1.0} crimsonTint={0.6} phase={0} />

          {/* 轻微持续推镜（消除长停滞的死帧感） */}
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${creep})`,
            }}
          >
            {/* 顶角极简出版物印记 */}
            <div
              style={{
                position: "absolute",
                top: 64,
                left: 96,
                right: 96,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: subT,
              }}
            >
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 20,
                  letterSpacing: "0.14em",
                  color: C4.inkMuted,
                }}
              >
                GITHUB.COM/ZEPHYR4123/VIDOC
              </span>
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 20,
                  letterSpacing: "0.12em",
                  color: C4.blue,
                }}
              >
                CLI · AGENT SKILL · MIT
              </span>
            </div>

            {/* 中央标志 + 字标锁位 */}
            <div style={{ position: "relative", height: 220, width: 880, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* 五圆标志 */}
              <div
                style={{
                  position: "absolute",
                  transform: `translateX(${markShiftX}px) scale(${markScale})`,
                }}
              >
                <VidocMark width={210} color={C4.blue} reveal={markReveal} />
              </div>

              {/* Fraunces 字标逐字滑入 */}
              <div
                style={{
                  position: "absolute",
                  left: 394,
                  display: "flex",
                  alignItems: "baseline",
                }}
              >
                {WORDMARK.split("").map((ch, i) => {
                  const p = ramp(wordT, i * 0.11, 0.56, EASE.out);
                  return (
                    <span
                      key={i}
                      style={{
                        ...FRAUNCES_SOFT,
                        fontSize: 146,
                        fontWeight: 620,
                        letterSpacing: "-0.035em",
                        lineHeight: 1,
                        color: C4.ink,
                        opacity: p,
                        transform: `translateY(${(1 - p) * 26}px)`,
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* 极细水平建筑分割线 */}
            <div
              style={{
                marginTop: 28,
                width: 680 * ruleT,
                height: 1.5,
                background: `linear-gradient(90deg, rgba(0,47,167,0) 0%, ${C4.blue} 30%, ${C4.crimson} 70%, rgba(185,28,28,0) 100%)`,
              }}
            />

            {/* 核心定位短语（零口水话，纯功能名） */}
            <div
              style={{
                marginTop: 34,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
                opacity: subT,
                transform: `translateY(${(1 - subT) * 18}px)`,
              }}
            >
              <div
                style={{
                  ...WENKAI_STYLE,
                  fontSize: 58,
                  color: C4.ink,
                  letterSpacing: "0.06em",
                }}
              >
                视频理解基础设施
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 28,
                  marginTop: 6,
                  fontFamily: FONT.ui,
                  fontSize: 32,
                  fontWeight: 500,
                  color: C4.inkSub,
                  letterSpacing: "0.02em",
                }}
              >
                <span>无需视频模型</span>
                <span style={{ color: C4.crimson }}>·</span>
                <span>画面 / 声音 / 转写</span>
                <span style={{ color: C4.blue }}>·</span>
                <span>一条时间轴</span>
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const FlashClip: React.FC<{ spec: FlashSpec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const push = mix(1.0, 1.055, f / Math.max(1, spec.len));
  const tagIn = ramp(f, 0, 10, EASE.out);

  return (
    <AbsoluteFill style={{ background: C4.cinemaTop, justifyContent: "center", alignItems: "center" }}>
      {/* 居中全宽 3840×1080 左右对照画面，带轻微镜头前推 */}
      <div
        style={{
          width: 1920,
          height: 540,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div style={{ width: "100%", height: "100%", transform: `scale(${push})` }}>
          <Video
            src={staticFile(spec.src)}
            trimBefore={Math.round(spec.startSec * FPS)}
            muted
            objectFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            bottom: 0,
            width: 2,
            background: "rgba(255,255,255,0.3)",
            transform: "translateX(-1px)",
          }}
        />
      </div>

      {/* 上下压条仅放极短钩子字，一眼建立“左原片 · 右复刻”认知 */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 96,
          right: 96,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          opacity: tagIn,
          transform: `translateY(${(1 - tagIn) * 14}px)`,
        }}
      >
        <span style={{ fontFamily: FONT.mono, fontSize: 28, letterSpacing: "0.1em", color: C4.blueDark }}>
          {spec.tag}
        </span>
        <span style={{ ...WENKAI_STYLE, fontSize: 44, color: C4.cinemaInk }}>
          {spec.title}
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 150,
          left: 96,
          right: 96,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: FONT.ui,
          fontSize: 28,
          fontWeight: 550,
          color: C4.cinemaSub,
          opacity: tagIn,
        }}
      >
        <span>左 · 原片</span>
        <span style={{ color: C4.cinemaInk }}>全流程 Agent 复刻</span>
        <span>右 · 复刻</span>
      </div>
    </AbsoluteFill>
  );
};
