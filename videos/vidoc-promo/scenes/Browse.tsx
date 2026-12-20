// 段 2.1 · vidoc browse（拍 28–48，590f = 9.84s）
// 范式借鉴（Apache-2.0）：shot-library/upstream/demos/camera/overhead-camera-moves/TiltReveal.tsx
// 与 shot-library/upstream/demos/effects/scanline-annotate-focus/ScanlineAnnotateFocus.tsx；
// 全部 UI 按 C4 + B2 + T3 原创重做，画面使用《战地 1》真实产物 main/m0000-p1.jpg（812×927）。
import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { Backdrop } from "../components/Backdrop";
import { Terminal } from "../components/Terminal";
import { C4, EASE, FONT, FPS, FRAUNCES_SOFT, TIMELINE, WENKAI_STYLE, clamp01, mix, ramp, softShadow } from "../theme";

const LEN = TIMELINE.browse.len; // 590f

// 真实拼图尺寸 812×927，按 0.90 倍显示为 730×834（低于原分辨率，零放大失真）
const SHEET_W = 730;
const SHEET_H = 834;
const SHEET_X = 1094;
const SHEET_Y = 176;

// 匀速扫描线参数（严格匀速 = 机器视线，不加缓动）
const SCAN_F0 = 152;
const SCAN_F1 = 420;

// main/m0000-p1.jpg 为精确 4 列 × 7 行（0:00..0:27），精确锁定四处高剧变真实格位
type TargetCell = {
  key: string;
  col: number; // 0..3
  row: number; // 0..6
  badge: string;
  label: string;
  lockFrame: number;
};

const TARGETS: readonly TargetCell[] = [
  { key: "t16", col: 0, row: 4, badge: "0:16 +5", label: "Forward! 冲锋", lockFrame: 235 },
  { key: "t17", col: 1, row: 4, badge: "0:17 +17", label: "副歌切黑 · 剧变峰值", lockFrame: 275 },
  { key: "t22", col: 2, row: 5, badge: "0:22 +11", label: "三格无畏舰", lockFrame: 340 },
  { key: "t27", col: 3, row: 6, badge: "0:27 +9", label: "斜劈巨兽坦克", lockFrame: 395 },
];

const CELL_W = SHEET_W / 4;
const CELL_H = SHEET_H / 7;

export const Browse: React.FC = () => {
  const frame = useCurrentFrame();

  // 头部与左栏入场
  const headIn = ramp(frame, 4, 24, EASE.out);
  const termIn = ramp(frame, 10, 26, EASE.out);

  // 右侧真实拼图：tilt-reveal 俯仰抬正（下沿铰链 rotateX 76° → -2° 过冲 → 0° 落定）
  const creepLift = ramp(frame, 0, 28, EASE.smooth) * (4 / 76);
  const mainLift = ramp(frame, 28, 84, EASE.swift);
  const overSettle = ramp(frame, 112, 24, EASE.smooth);
  const over = 1 + 2.0 / 76;
  const q = mix(creepLift, over, mainLift) - (over - 1) * overSettle;
  const p = mix(creepLift, 1, mainLift);
  const rotX = 76 * (1 - q);
  const sheetScale = mix(1.24, 1.0, p);
  const persp = mix(820, 1600, p);

  // 扫描线匀速推进（SCAN_F0..SCAN_F1）
  const scanProg = clamp01((frame - SCAN_F0) / (SCAN_F1 - SCAN_F0));
  const scanY = mix(-14, SHEET_H + 14, scanProg);
  const scanVisible = frame >= SCAN_F0 && frame <= SCAN_F1 + 18;
  const scanAlpha = scanVisible ? 1 - ramp(frame, SCAN_F1, 18, EASE.smooth) : 0;

  // 已锁定剧变格数实时递增
  const lockedCount = TARGETS.filter((t) => frame >= t.lockFrame).length;

  // 尾段（510..590）轻微向 0:22 格预备推近，无缝衔接拍 48 底鼓穿窗
  const portalPrep = ramp(frame, LEN - 72, 72, EASE.inCubic);
  const focusScale = mix(1.0, 1.12, portalPrep);
  const focusShiftX = mix(0, -68, portalPrep);
  const focusShiftY = mix(0, -34, portalPrep);

  return (
    <AbsoluteFill>
      <Backdrop
        tone="light"
        angle={-16}
        blueTint={1.0}
        crimsonTint={0.7}
        parallaxY={(1 - p) * 90}
        phase={600}
      />

      <AbsoluteFill
        style={{
          transform: `translate3d(${focusShiftX}px, ${focusShiftY}px, 0) scale(${focusScale})`,
          transformOrigin: "72% 68%",
        }}
      >
        {/* 顶栏章节眉题 */}
        <div
          style={{
            position: "absolute",
            top: 56,
            left: 96,
            right: 96,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            opacity: headIn,
            transform: `translateY(${(1 - headIn) * 18}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
            <span style={{ ...FRAUNCES_SOFT, fontSize: 44, fontWeight: 620, color: C4.blue }}>01</span>
            <span style={{ fontFamily: FONT.mono, fontSize: 32, fontWeight: 650, color: C4.ink }}>vidoc browse</span>
            <span style={{ ...WENKAI_STYLE, fontSize: 44, color: C4.inkSub, marginLeft: 10 }}>
              逐秒主线 · 剧变补帧
            </span>
          </div>
          <span style={{ fontFamily: FONT.mono, fontSize: 22, color: C4.inkMuted }}>
            样本：战地 1 · 最后攻势 · 55s · 4K 60fps
          </span>
        </div>

        {/* 左栏：实时命令 + 实时扫描读数 */}
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 176,
            width: 896,
            opacity: termIn,
            transform: `translateY(${(1 - termIn) * 20}px)`,
          }}
        >
          <Terminal
            command="vidoc browse zhandi1.mp4"
            startFrame={18}
            framesPerChar={2.1}
            outputStartFrame={84}
            width={896}
            meta="~/.vidoc/videos/75564583…"
            outputLines={[
              { text: "main/m0000-p1.jpg   0:00–0:27  28 格主线拼图", accent: "blue" },
              { text: "burst               0:17 +17 · 0:18 +14 · 0:22 +11", accent: "crimson" },
              { text: "cache               本地就绪 · 后续零重解码", accent: "muted" },
            ]}
          />

          {/* 出版级分隔读数（无卡片边框，纯细线与 Fraunces 大字） */}
          <div style={{ marginTop: 52, borderTop: `1.5px solid ${C4.hairlineStrong}`, paddingTop: 34 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
              <div>
                <div style={{ fontFamily: FONT.mono, fontSize: 20, letterSpacing: "0.08em", color: C4.inkMuted }}>
                  MAIN TIMELINE
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 10 }}>
                  <span style={{ ...FRAUNCES_SOFT, fontSize: 82, fontWeight: 600, color: C4.ink, lineHeight: 1 }}>
                    1s
                  </span>
                  <span style={{ ...WENKAI_STYLE, fontSize: 34, color: C4.inkSub }}>逐秒主线</span>
                </div>
              </div>

              <div>
                <div style={{ fontFamily: FONT.mono, fontSize: 20, letterSpacing: "0.08em", color: C4.crimson }}>
                  SCENE BURSTS LOCKED
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 10 }}>
                  <span
                    style={{
                      ...FRAUNCES_SOFT,
                      fontSize: 82,
                      fontWeight: 600,
                      color: lockedCount > 0 ? C4.crimson : C4.inkMuted,
                      lineHeight: 1,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {lockedCount}
                  </span>
                  <span style={{ ...WENKAI_STYLE, fontSize: 34, color: C4.inkSub }}>/ 4 关键节点</span>
                </div>
              </div>
            </div>

            {/* 逐格点亮的真实切点清单 */}
            <div style={{ marginTop: 38, display: "flex", flexDirection: "column", gap: 18 }}>
              {TARGETS.map((t) => {
                const active = frame >= t.lockFrame;
                const pop = active ? ramp(frame, t.lockFrame, 16, EASE.out) : 0;
                return (
                  <div
                    key={t.key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingBottom: 14,
                      borderBottom: `1px solid ${C4.hairline}`,
                      opacity: active ? mix(0.3, 1, pop) : 0.28,
                      transform: `translateX(${active ? (1 - pop) * 14 : 0}px)`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 5,
                          background: active ? C4.crimson : C4.inkMuted,
                        }}
                      />
                      <span
                        style={{
                          fontFamily: FONT.mono,
                          fontSize: 26,
                          fontWeight: 650,
                          color: active ? C4.blue : C4.inkSub,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {t.badge}
                      </span>
                    </div>
                    <span style={{ ...WENKAI_STYLE, fontSize: 30, color: C4.ink }}>{t.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 右侧：真实 main/m0000-p1.jpg 俯仰抬正 + 朱红扫描线 + L 形角标咬合 */}
        <div
          style={{
            position: "absolute",
            left: SHEET_X,
            top: SHEET_Y,
            width: SHEET_W,
            height: SHEET_H,
            perspective: persp,
            perspectiveOrigin: "50% 45%",
          }}
        >
          <div
            style={{
              position: "relative",
              width: SHEET_W,
              height: SHEET_H,
              borderRadius: 12,
              overflow: "hidden",
              background: "#141416",
              boxShadow: softShadow("lg"),
              transformOrigin: "50% 100%",
              transform: `rotateX(${rotX}deg) scale(${sheetScale}) translateZ(4px)`,
              backfaceVisibility: "hidden",
            }}
          >
            <Img
              src={staticFile(assets.bf1Main)}
              style={{ width: "100%", height: "100%", objectFit: "fill", display: "block" }}
            />

            {/* 匀速朱红扫描线与已扫余晖 */}
            {scanAlpha > 0.01 ? (
              <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: scanAlpha }}>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: scanY - 110,
                    height: 110,
                    background: "linear-gradient(180deg, rgba(185,28,28,0) 0%, rgba(185,28,28,0.18) 100%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: scanY,
                    height: 3,
                    background: C4.crimsonBright,
                  }}
                />
              </div>
            ) : null}

            {/* 四处真实剧变格：L 形角标弹簧收拢咬合 */}
            {TARGETS.map((t) => {
              if (frame < t.lockFrame) return null;
              const sp = spring({
                frame: frame - t.lockFrame,
                fps: FPS,
                config: { damping: 14, stiffness: 260, mass: 0.75 },
              });
              const pad = mix(42, 0, sp);
              const bx = t.col * CELL_W;
              const by = t.row * CELL_H;
              const flash = 1 - ramp(frame, t.lockFrame, 16, EASE.out);
              const isPortalTarget = t.key === "t22";
              const col = isPortalTarget ? C4.crimsonBright : "#60A5FA";

              return (
                <div
                  key={t.key}
                  style={{
                    position: "absolute",
                    left: bx - pad,
                    top: by - pad,
                    width: CELL_W + pad * 2,
                    height: CELL_H + pad * 2,
                    pointerEvents: "none",
                  }}
                >
                  {/* 咬合瞬间轻白闪 */}
                  {flash > 0.01 ? (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: `rgba(255, 255, 255, ${(flash * 0.42).toFixed(3)})`,
                      }}
                    />
                  ) : null}
                  {/* 四个 L 形角标 */}
                  <Corner pos="tl" color={col} />
                  <Corner pos="tr" color={col} />
                  <Corner pos="bl" color={col} />
                  <Corner pos="br" color={col} />
                  {/* 底部小签 */}
                  <div
                    style={{
                      position: "absolute",
                      right: 6,
                      bottom: 6,
                      padding: "3px 8px",
                      borderRadius: 4,
                      background: isPortalTarget ? C4.crimson : C4.blue,
                      color: "#FFFFFF",
                      fontFamily: FONT.mono,
                      fontSize: 15,
                      fontWeight: 700,
                      opacity: ramp(frame, t.lockFrame + 4, 10, EASE.out),
                    }}
                  >
                    {t.badge}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Corner: React.FC<{ pos: "tl" | "tr" | "bl" | "br"; color: string }> = ({ pos, color }) => {
  const arm = 22;
  const thick = 3.5;
  const style: React.CSSProperties = {
    position: "absolute",
    width: arm,
    height: arm,
    ...(pos.includes("t") ? { top: 0, borderTop: `${thick}px solid ${color}` } : { bottom: 0, borderBottom: `${thick}px solid ${color}` }),
    ...(pos.includes("l") ? { left: 0, borderLeft: `${thick}px solid ${color}` } : { right: 0, borderRight: `${thick}px solid ${color}` }),
  };
  return <div style={style} />;
};
