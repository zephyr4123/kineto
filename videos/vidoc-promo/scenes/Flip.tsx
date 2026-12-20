// 段 2.5 · 亮转暗影院翻转（拍 96–112，472f = 7.87s）
// 范式借鉴（Apache-2.0）：shot-library/shots/transition/aurora-bloom-bg-flip.md
// 以斜切墨幕将象牙亮场翻转为影院暖炭黑（#111113），预告四幕真实对照展映与「左 原片 · 右 复刻 / 新作」图例。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { C4, EASE, FONT, FRAUNCES_SOFT, TIMELINE, WENKAI_STYLE, mix, ramp } from "../theme";

const LEN = TIMELINE.flip.len; // 472f

const ACTS = [
  { idx: "01", title: "紫禁城", sub: "国风 2D 动作动画", agent: "Antigravity" },
  { idx: "02", title: "战地 1 · 最后攻势", sub: "分屏斜劈 · 战争混剪", agent: "Claude Code" },
  { idx: "03", title: "大远征", sub: "180 BPM 蒙版卡点", agent: "Claude Code" },
  { idx: "04", title: "冰与熔", sub: "借鉴手法 · 44 镜原创", agent: "Claude Code" },
] as const;

export const Flip: React.FC = () => {
  const frame = useCurrentFrame();

  // 前 46f 亮场点题 → f=46..118 斜切黑幕整屏翻转成影院暗场
  const preIn = ramp(frame, 4, 24, EASE.out);
  const flipT = ramp(frame, 46, 72, EASE.inOutCubic);

  // 斜切多边形边界（自右上斜向吞没至左下）
  const edge = mix(-30, 140, flipT);
  const darkClip = `polygon(${100 - edge}% 0%, 100% 0%, 100% 100%, ${130 - edge}% 100%)`;

  // 暗场四幕总览依次点亮
  const darkTitle = ramp(frame, 120, 28, EASE.out);
  const legendIn = ramp(frame, 146, 26, EASE.out);
  const fadeEnd = 1 - ramp(frame, LEN - 24, 24, EASE.smooth);

  return (
    <AbsoluteFill>
      {/* 底层：象牙亮场（因果转折前半句） */}
      <Backdrop tone="light" angle={-14} blueTint={0.9} crimsonTint={0.5} phase={2400} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: preIn * (1 - ramp(frame, 68, 22, EASE.smooth)),
        }}
      >
        <div style={{ textAlign: "center", transform: `translateY(${(1 - preIn) * 20}px)` }}>
          <div style={{ fontFamily: FONT.mono, fontSize: 24, letterSpacing: "0.14em", color: C4.blue }}>
            FROM ANALYSIS TO FILM
          </div>
          <div style={{ ...WENKAI_STYLE, fontSize: 78, color: C4.ink, marginTop: 18 }}>
            逐帧读透 · 原片级复刻
          </div>
        </div>
      </AbsoluteFill>

      {/* 上层：斜切翻入的影院暖炭暗场 */}
      {flipT > 0.001 ? (
        <AbsoluteFill style={{ clipPath: flipT >= 0.999 ? undefined : darkClip }}>
          <Backdrop tone="dark" angle={-12} blueTint={0.9} crimsonTint={0.45} phase={2500} />

          <AbsoluteFill
            style={{
              padding: "120px 140px",
              justifyContent: "space-between",
              opacity: fadeEnd,
            }}
          >
            {/* 顶部标题与左右对照图例 */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  opacity: darkTitle,
                  transform: `translateY(${(1 - darkTitle) * 22}px)`,
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT.mono, fontSize: 22, letterSpacing: "0.16em", color: C4.blueDark }}>
                    SHOWCASE · FOUR REAL CASES
                  </div>
                  <div style={{ ...WENKAI_STYLE, fontSize: 72, color: C4.cinemaInk, marginTop: 14 }}>
                    四幕真实左右对照
                  </div>
                </div>

                {/* 对照图例 */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 28,
                    opacity: legendIn,
                    transform: `translateY(${(1 - legendIn) * 14}px)`,
                  }}
                >
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: FONT.mono, fontSize: 18, color: C4.cinemaMuted }}>LEFT SCREEN</div>
                    <div style={{ ...WENKAI_STYLE, fontSize: 34, color: C4.cinemaInk, marginTop: 4 }}>原片 / 参考手法</div>
                  </div>
                  <div style={{ width: 1.5, height: 54, background: C4.hairlineDark }} />
                  <div>
                    <div style={{ fontFamily: FONT.mono, fontSize: 18, color: C4.blueDark }}>RIGHT SCREEN</div>
                    <div style={{ ...WENKAI_STYLE, fontSize: 34, color: C4.cinemaInk, marginTop: 4 }}>复刻 / 原创新作</div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: 40,
                  height: 1.5,
                  width: `${ramp(frame, 134, 34, EASE.swift) * 100}%`,
                  background: `linear-gradient(90deg, ${C4.blueDark} 0%, ${C4.hairlineDark} 60%, rgba(245,244,240,0) 100%)`,
                }}
              />
            </div>

            {/* 四幕索引条（依次按拍点亮） */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 36 }}>
              {ACTS.map((a, i) => {
                const p = ramp(frame, 178 + i * 28, 24, EASE.out);
                return (
                  <div
                    key={a.idx}
                    style={{
                      borderTop: `2.5px solid ${i === 0 ? C4.blueDark : C4.hairlineDark}`,
                      paddingTop: 26,
                      opacity: p,
                      transform: `translateY(${(1 - p) * 26}px)`,
                    }}
                  >
                    <div style={{ ...FRAUNCES_SOFT, fontSize: 64, fontWeight: 550, color: C4.blueDark, lineHeight: 1 }}>
                      {a.idx}
                    </div>
                    <div style={{ ...WENKAI_STYLE, fontSize: 40, color: C4.cinemaInk, marginTop: 18 }}>{a.title}</div>
                    <div style={{ ...WENKAI_STYLE, fontSize: 26, color: C4.cinemaSub, marginTop: 10 }}>{a.sub}</div>
                    <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C4.cinemaMuted, marginTop: 18 }}>
                      {a.agent}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 底部声画交代 */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: FONT.mono,
                fontSize: 21,
                color: C4.cinemaMuted,
                opacity: ramp(frame, 290, 24, EASE.out),
              }}
            >
              <span>四幕真实原声 · 零后期加速</span>
              <span>3840 × 1080 → 16:9 同步影院画幅</span>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
