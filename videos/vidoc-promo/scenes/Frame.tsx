// 段 2.2 · vidoc frame（拍 48–64，底鼓进场冲击点 1，473f = 7.88s）
// 范式借鉴（Apache-2.0）：shot-library/shots/transition/shot-transitions.md (portal-wipe & whip-pan)
// 与 shot-library/shots/emphasis/fui-hud-moves.md (reticle-lock-on)；全部素材为《战地 1》原生 4K 真实产物。
import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { Backdrop } from "../components/Backdrop";
import { C4, EASE, FONT, FPS, FRAUNCES_SOFT, TIMELINE, WENKAI_STYLE, beat, mix, ramp, softShadow } from "../theme";

const SPLIT_F = beat(8); // 236f：拍 56 急刹横甩至第二画幅（4K 坦克 + 连续帧展开）
const LEN = TIMELINE.frame.len; // 473f

export const Frame: React.FC = () => {
  const frame = useCurrentFrame();

  // ── 拍 48–56：原生 4K 三格无畏舰穿窗展开 + 准星咬合 + 真实 --crop 字幕 ──
  const portalT = ramp(frame, 0, 34, EASE.portal);
  const frameScale = mix(0.42, 1.0, portalT);
  const frameRadius = mix(24, 10, portalT);

  // 准星从画外冲入并在 f=76 过冲咬合「無畏艦」区域（原图 3840×2160 约在 x:25%..49%, y:29%..41%）
  const LOCK_F = 76;
  const flyIn = ramp(frame, LOCK_F - 20, 20, EASE.out);
  const lockSpring =
    frame >= LOCK_F
      ? spring({ frame: frame - LOCK_F, fps: FPS, config: { damping: 12, stiffness: 280, mass: 0.7 } })
      : 0;
  const retExpand = frame < LOCK_F ? mix(460, 28, flyIn) : mix(28, 0, lockSpring);
  const retFlash = frame >= LOCK_F ? 1 - ramp(frame, LOCK_F, 16, EASE.out) : 0;

  // 真实 --crop 字幕图（t00019000_c576-1771-3264-2160.jpg）在 f=94 优雅浮入右下
  const cropIn = ramp(frame, 94, 24, EASE.swift);

  // ── 拍 56 急刹横甩（whip-pan 急刹款：连续速度曲线，无二次起跳） ──
  const whipRaw = ramp(frame, SPLIT_F - 8, 44, EASE.swift);
  const slideX = -1920 * whipRaw;
  // 甩镜中段短暂微糊（只在高速段生效，落定后归零）
  const whipVel = Math.sin(whipRaw * Math.PI);
  const motionBlur = whipVel > 0.25 ? (whipVel - 0.25) * 14 : 0;

  // ── 拍 56–64：4K 斜劈坦克 + 真实连续帧条 r00020600-00022183.jpg ──
  const stripIn = ramp(frame, SPLIT_F + 38, 28, EASE.swift);
  const tankCreep = mix(1.0, 1.028, ramp(frame, SPLIT_F + 12, LEN - SPLIT_F - 12, EASE.linear));

  return (
    <AbsoluteFill>
      <Backdrop tone="light" angle={-12} blueTint={1.0} crimsonTint={0.75} parallaxX={slideX * 0.14} phase={950} />

      {/* 固定不动的出版级顶栏（世界横甩而眉题稳立，强化速度对比） */}
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 96,
          right: 96,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <span style={{ ...FRAUNCES_SOFT, fontSize: 44, fontWeight: 620, color: C4.blue }}>02</span>
          <span style={{ fontFamily: FONT.mono, fontSize: 32, fontWeight: 650, color: C4.ink }}>vidoc frame</span>
          <span style={{ ...WENKAI_STYLE, fontSize: 44, color: C4.inkSub, marginLeft: 10 }}>
            原尺寸单帧 · 局部裁切 · 连续帧
          </span>
        </div>
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 8,
            background: C4.termBg,
            fontFamily: FONT.mono,
            fontSize: 21,
            color: C4.termInk,
          }}
        >
          <span style={{ color: C4.blueDark }}>$ </span>
          {frame < SPLIT_F
            ? "vidoc frame zhandi1.mp4 0:22.5 --crop"
            : "vidoc frame zhandi1.mp4 0:20.6..0:22.2"}
        </div>
      </div>

      {/* 横甩双世界轨道（世界 1：0..1920，世界 2：1920..3840） */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(${slideX}px, 0, 0)`,
          filter: motionBlur > 0.5 ? `blur(${motionBlur.toFixed(1)}px)` : undefined,
        }}
      >
        {/* ══ 世界 1：原生 4K 三格无畏舰 + 准星咬合 + 局部原尺寸裁切 ══ */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }}>
          {/* 主图 4K 视窗（1360×765，16:9 原比例） */}
          <div
            style={{
              position: "absolute",
              left: 96,
              top: 164,
              width: 1360,
              height: 765,
              borderRadius: frameRadius,
              overflow: "hidden",
              boxShadow: softShadow("lg"),
              transform: `scale(${frameScale})`,
              transformOrigin: "50% 48%",
              background: "#0D0D0F",
            }}
          >
            <Img
              src={staticFile(assets.bf1Dreadnought)}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />

            {/* 四角朱红准星咬合「無畏艦」标牌 */}
            {frame >= LOCK_F - 20 ? (
              <div
                style={{
                  position: "absolute",
                  left: 344 - retExpand,
                  top: 222 - retExpand,
                  width: 318 + retExpand * 2,
                  height: 98 + retExpand * 2,
                  pointerEvents: "none",
                }}
              >
                {retFlash > 0.01 ? (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: `rgba(255,255,255,${(retFlash * 0.5).toFixed(3)})`,
                    }}
                  />
                ) : null}
                <HudCorner pos="tl" />
                <HudCorner pos="tr" />
                <HudCorner pos="bl" />
                <HudCorner pos="br" />
                {frame >= LOCK_F ? (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: -46,
                      padding: "6px 14px",
                      borderRadius: 6,
                      background: C4.crimson,
                      color: "#FFFFFF",
                      fontFamily: FONT.mono,
                      fontSize: 20,
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                      opacity: ramp(frame, LOCK_F, 10, EASE.out),
                    }}
                  >
                    LOCK · 3840×2160 原尺寸 · 0:22.50
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* 右侧信息柱：原生像素参数与三格调色发现 */}
          <div
            style={{
              position: "absolute",
              left: 1496,
              top: 176,
              width: 332,
              opacity: ramp(frame, 26, 22, EASE.out),
            }}
          >
            <div style={{ fontFamily: FONT.mono, fontSize: 19, letterSpacing: "0.08em", color: C4.blue }}>
              NATIVE 4K FRAME
            </div>
            <div style={{ ...FRAUNCES_SOFT, fontSize: 56, fontWeight: 600, color: C4.ink, marginTop: 8, lineHeight: 1.05 }}>
              3840 × 2160
            </div>
            <div style={{ ...WENKAI_STYLE, fontSize: 32, color: C4.inkSub, marginTop: 14, lineHeight: 1.4 }}>
              三格分屏 · 暖 / 中 / 冷三色同步跟拍
            </div>

            <div style={{ marginTop: 36, borderTop: `1.5px solid ${C4.hairlineStrong}`, paddingTop: 24 }}>
              <div style={{ fontFamily: FONT.mono, fontSize: 18, color: C4.crimson, letterSpacing: "0.06em" }}>
                --CROP 1:1 局部裁切
              </div>
              <div style={{ ...WENKAI_STYLE, fontSize: 28, color: C4.ink, marginTop: 10, lineHeight: 1.48 }}>
                细小字幕与舰体标牌
                <br />
                原像素清晰直读
              </div>
            </div>
          </div>

          {/* 底部浮入的真实 --crop 字幕产物图（t00019000_c576-1771-3264-2160.jpg） */}
          <div
            style={{
              position: "absolute",
              right: 96,
              bottom: 66,
              width: 1020,
              borderRadius: 10,
              overflow: "hidden",
              background: "#0B0B0D",
              boxShadow: softShadow("lg"),
              opacity: cropIn,
              transform: `translateY(${(1 - cropIn) * 34}px)`,
            }}
          >
            <div
              style={{
                padding: "8px 16px",
                background: C4.termBg,
                display: "flex",
                justifyContent: "space-between",
                fontFamily: FONT.mono,
                fontSize: 17,
                color: C4.termSub,
              }}
            >
              <span style={{ color: C4.blueDark }}>detail/t00019000_c576-1771-3264-2160.jpg</span>
              <span>2688 × 389 px</span>
            </div>
            <Img
              src={staticFile(assets.bf1CropSub)}
              style={{ width: "100%", height: 146, objectFit: "cover", display: "block" }}
            />
          </div>
        </div>

        {/* ══ 世界 2（x = 1920）：4K 斜劈坦克 + 真实连续帧展开 r00020600-00022183.jpg ══ */}
        <div style={{ position: "absolute", left: 1920, top: 0, width: 1920, height: 1080 }}>
          {/* 左侧：原生 4K 斜劈坦克 t00028600.jpg */}
          <div
            style={{
              position: "absolute",
              left: 96,
              top: 172,
              width: 1004,
              height: 565,
              borderRadius: 10,
              overflow: "hidden",
              boxShadow: softShadow("lg"),
              background: "#0D0D0F",
            }}
          >
            <Img
              src={staticFile(assets.bf1Tank)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                transform: `scale(${tankCreep})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 20,
                bottom: 18,
                padding: "7px 14px",
                borderRadius: 6,
                background: "rgba(20,20,22,0.82)",
                fontFamily: FONT.mono,
                fontSize: 19,
                color: C4.cinemaInk,
              }}
            >
              detail/t00028600.jpg · 斜线劈开 15° 倾角
            </div>
          </div>

          {/* 左下简短要点 */}
          <div style={{ position: "absolute", left: 96, top: 774, width: 1004, display: "flex", gap: 48 }}>
            <div>
              <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C4.blue }}>SINGLE FRAME</div>
              <div style={{ ...WENKAI_STYLE, fontSize: 34, color: C4.ink, marginTop: 8 }}>单帧量出斜劈角度与构图</div>
            </div>
            <div style={{ borderLeft: `1.5px solid ${C4.hairlineStrong}`, paddingLeft: 44 }}>
              <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C4.crimson }}>CONTINUOUS STRIP</div>
              <div style={{ ...WENKAI_STYLE, fontSize: 34, color: C4.ink, marginTop: 8 }}>逐帧看透转场起止时刻</div>
            </div>
          </div>

          {/* 右侧：真实连续帧条 r00020600-00022183.jpg（30 格真实 60fps 过程展开） */}
          <div
            style={{
              position: "absolute",
              right: 96,
              top: 172,
              width: 688,
              borderRadius: 12,
              overflow: "hidden",
              background: "#141416",
              boxShadow: softShadow("lg"),
              opacity: stripIn,
              transform: `translateY(${(1 - stripIn) * 32}px)`,
            }}
          >
            <div
              style={{
                padding: "12px 18px",
                background: C4.termBg,
                display: "flex",
                justifyContent: "space-between",
                fontFamily: FONT.mono,
                fontSize: 18,
                color: C4.termInk,
              }}
            >
              <span style={{ color: C4.crimsonBright }}>0:20.60 → 0:22.18</span>
              <span style={{ color: C4.termSub }}>30 帧连续展开</span>
            </div>
            <Img
              src={staticFile(assets.bf1Strip)}
              style={{ width: "100%", height: 526, objectFit: "cover", display: "block" }}
            />
            <div
              style={{
                padding: "16px 20px",
                background: C4.paperSurface,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ ...WENKAI_STYLE, fontSize: 28, color: C4.ink }}>柔边竖带 → 细黑分屏线</span>
              <span style={{ fontFamily: FONT.mono, fontSize: 20, color: C4.blue, fontWeight: 650 }}>0:21.75 定型</span>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const HudCorner: React.FC<{ pos: "tl" | "tr" | "bl" | "br" }> = ({ pos }) => {
  const arm = 30;
  const thick = 4;
  const color = C4.crimsonBright;
  const style: React.CSSProperties = {
    position: "absolute",
    width: arm,
    height: arm,
    ...(pos.includes("t") ? { top: 0, borderTop: `${thick}px solid ${color}` } : { bottom: 0, borderBottom: `${thick}px solid ${color}` }),
    ...(pos.includes("l") ? { left: 0, borderLeft: `${thick}px solid ${color}` } : { right: 0, borderRight: `${thick}px solid ${color}` }),
  };
  return <div style={style} />;
};
