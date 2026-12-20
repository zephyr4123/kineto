import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C4, FPS } from "../theme";

type BackdropProps = {
  tone?: "light" | "dark";
  /** 斜切基准角（度），每章微调角度带来段落变化 */
  angle?: number;
  /** 叠加群青柔光浓度（0–1） */
  blueTint?: number;
  /** 叠加朱红信号柔光浓度（0–1） */
  crimsonTint?: number;
  /** 相机视差垂直偏移（px），俯仰运镜时反向移动增强空间感 */
  parallaxY?: number;
  /** 相机视差水平偏移（px） */
  parallaxX?: number;
  /** 帧号偏移（让不同场景漂移相位自然错开） */
  phase?: number;
};

/**
 * B2 叠印斜切色板 + 35mm 细胶片颗粒动态背景。
 * 绝不使用网格、点阵、毛玻璃或霓虹晕，只靠多层极低透明度斜切光板以不同速度缓缓呼吸漂移。
 */
export const Backdrop: React.FC<BackdropProps> = ({
  tone = "light",
  angle = -14,
  blueTint = 1,
  crimsonTint = 0.55,
  parallaxY = 0,
  parallaxX = 0,
  phase = 0,
}) => {
  const frame = useCurrentFrame();
  const t = (frame + phase) / FPS;

  const isLight = tone === "light";
  const bgGradient = isLight
    ? `linear-gradient(155deg, ${C4.paperTop} 0%, #F5F3EE 52%, ${C4.paperBot} 100%)`
    : `linear-gradient(160deg, ${C4.cinemaTop} 0%, #151519 56%, ${C4.cinemaBot} 100%)`;

  // 四层不同速度与宽度的斜切光板：宽板极慢（建筑质感），细带略快（光掠影册）
  const d1 = Math.sin(t * 0.28) * 42 + t * 8;
  const d2 = Math.cos(t * 0.36 + 1.1) * 58 - t * 11;
  const d3 = Math.sin(t * 0.52 + 2.4) * 74 + t * 15;
  const d4 = Math.cos(t * 0.22 + 0.5) * 36;

  // 胶片颗粒按每 3 帧微微跳动（20fps 胶片颗粒呼吸感，渲染开销极低）
  const grainTick = Math.floor(frame / 3);
  const gx = ((grainTick * 53) % 120) - 60;
  const gy = ((grainTick * 37) % 120) - 60;

  return (
    <AbsoluteFill style={{ background: bgGradient, overflow: "hidden" }}>
      {/* 斜切色板容器（响应相机视差） */}
      <div
        style={{
          position: "absolute",
          inset: -260,
          transform: `translate3d(${parallaxX}px, ${parallaxY}px, 0) rotate(${angle}deg)`,
          pointerEvents: "none",
        }}
      >
        {/* 宽幅主色板 1：群青微染 */}
        <div
          style={{
            position: "absolute",
            left: -120 + d1,
            top: -180,
            width: 820,
            height: 2200,
            background: isLight
              ? `linear-gradient(90deg, rgba(0,47,167,0) 0%, rgba(0,47,167,${(0.036 * blueTint).toFixed(4)}) 48%, rgba(0,47,167,0) 100%)`
              : `linear-gradient(90deg, rgba(94,132,255,0) 0%, rgba(94,132,255,${(0.065 * blueTint).toFixed(4)}) 50%, rgba(94,132,255,0) 100%)`,
          }}
        />
        {/* 宽幅柔暖板 2：影册米暖光 / 暗场炭暖光 */}
        <div
          style={{
            position: "absolute",
            left: 880 + d2,
            top: -220,
            width: 960,
            height: 2200,
            background: isLight
              ? "linear-gradient(90deg, rgba(226,216,198,0) 0%, rgba(226,216,198,0.22) 52%, rgba(226,216,198,0) 100%)"
              : "linear-gradient(90deg, rgba(255,248,236,0) 0%, rgba(255,248,236,0.028) 50%, rgba(255,248,236,0) 100%)",
          }}
        />
        {/* 细斜光带 3：朱红暖意轻掠 */}
        <div
          style={{
            position: "absolute",
            left: 1440 + d3,
            top: -200,
            width: 340,
            height: 2200,
            background: isLight
              ? `linear-gradient(90deg, rgba(185,28,28,0) 0%, rgba(185,28,28,${(0.024 * crimsonTint).toFixed(4)}) 50%, rgba(185,28,28,0) 100%)`
              : `linear-gradient(90deg, rgba(220,38,38,0) 0%, rgba(220,38,38,${(0.038 * crimsonTint).toFixed(4)}) 50%, rgba(220,38,38,0) 100%)`,
          }}
        />
        {/* 极细建筑光棱 4：给画面一条微妙几何脊线 */}
        <div
          style={{
            position: "absolute",
            left: 580 + d4,
            top: -200,
            width: 110,
            height: 2200,
            background: isLight
              ? "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0) 100%)"
              : "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.032) 50%, rgba(255,255,255,0) 100%)",
          }}
        />
      </div>

      {/* 极轻自然暗角：把视线收向画面主体 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isLight
            ? "radial-gradient(ellipse 84% 80% at 50% 48%, rgba(250,249,246,0) 56%, rgba(20,20,22,0.055) 100%)"
            : "radial-gradient(ellipse 86% 82% at 50% 48%, rgba(17,17,19,0) 50%, rgba(0,0,0,0.42) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 35mm 细颗粒胶片纹理（平铺微移，零模糊开销） */}
      <svg
        width="2160"
        height="1320"
        style={{
          position: "absolute",
          left: -120 + gx,
          top: -120 + gy,
          opacity: isLight ? 0.035 : 0.055,
          pointerEvents: "none",
          mixBlendMode: isLight ? "multiply" : "screen",
        }}
      >
        <filter id={`vidoc-grain-${tone}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#vidoc-grain-${tone})`} />
      </svg>
    </AbsoluteFill>
  );
};
