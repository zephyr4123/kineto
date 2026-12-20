// 段 1 · 痛点汇流（拍 16–28，354f = 5.90s）
// 范式借鉴（Apache-2.0）：shot-library/upstream/demos/ui-entrance/bezier-source-converge-merge/BezierSourceConvergeMerge.tsx
// 借鉴四源三次贝塞尔弧长表汇流吞并与末尾居中平移逻辑；视觉与语义按 C4 + B2 + T3 100% 原创重做。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { VidocMark } from "../components/Brand";
import { C4, EASE, FONT, TIMELINE, WENKAI_STYLE, clamp01, mix, seg, softShadow } from "../theme";

type Pt = { x: number; y: number };

const LEN = TIMELINE.pain.len; // 354f

// 1920×1080 原生画布坐标：左侧 4 痛点源 → 右侧单一 ~/.vidoc/ 中枢
const X_START = 432;
const XC = 1444;
const YC = 560;
const PAN_TARGET_X = 960 - XC; // 吞并后把中枢平稳平移至画面正中 (-484px)

const SOURCES = [
  { y: 270, title: "临时脚本", sub: "手写 ffmpeg 命令", code: "fps=1" },
  { y: 465, title: "盲目均匀抽帧", sub: "漏掉硬切与转场", code: "uniform" },
  { y: 660, title: "散落临时目录", sub: "重复解码无缓存", code: "/tmp/*.jpg" },
  { y: 855, title: "音画各自孤立", sub: "波形节拍与字幕脱节", code: "unaligned" },
] as const;

const cubicPt = (y0: number, u: number): Pt => {
  const v = 1 - u;
  const x0 = X_START;
  const x1 = 830;
  const x2 = 980;
  const x3 = XC;
  return {
    x: v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3,
    y: v * v * v * y0 + 3 * v * v * u * y0 + 3 * v * u * u * YC + u * u * u * YC,
  };
};

// 确定性弧长采样表（零 DOM 依赖）
const SAMPLES = 400;
const GEOMS = SOURCES.map((s) => {
  const cum: number[] = [0];
  let px: number = X_START;
  let py: number = s.y;
  let acc = 0;
  for (let k = 1; k <= SAMPLES; k++) {
    const p = cubicPt(s.y, k / SAMPLES);
    acc += Math.hypot(p.x - px, p.y - py);
    cum.push(acc);
    px = p.x;
    py = p.y;
  }
  const len = acc;
  const pointAt = (dist: number): Pt => {
    const d = Math.max(0, Math.min(len, dist));
    let lo = 0;
    let hi = SAMPLES;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < d) lo = mid + 1;
      else hi = mid;
    }
    const i = Math.max(1, lo);
    const s0 = cum[i - 1];
    const s1 = cum[i];
    const u = (i - 1 + (s1 > s0 ? (d - s0) / (s1 - s0) : 0)) / SAMPLES;
    return cubicPt(s.y, u);
  };
  const pathD = `M ${X_START} ${s.y} C 830 ${s.y}, 980 ${YC}, ${XC} ${YC}`;
  return { len, pointAt, pathD };
});

const TAIL_N = 7;

export const Pain: React.FC = () => {
  const frame = useCurrentFrame();
  const t = clamp01(frame / (LEN - 1));

  const titleIn = seg(t, 0.0, 0.14, EASE.out);
  const titleOut = 1 - seg(t, 0.64, 0.78, EASE.smooth);

  // 线自左向右绘出 → 数据包滑行 → 四源加速汇入中枢 → 曲线从左擦除 + 相机平移居正
  const drawOn = seg(t, 0.06, 0.34, EASE.out);
  const conv = seg(t, 0.36, 0.72, EASE.inOutCubic);
  const erase = seg(t, 0.74, 0.88, EASE.out);
  const pan = seg(t, 0.72, 0.90, EASE.smooth);
  const panX = PAN_TARGET_X * pan;

  // 中枢吞并瞬间的过冲微弹与单圈细涟漪
  const hubIn = seg(t, 0.10, 0.24, EASE.out);
  const hubPulse = seg(t, 0.68, 0.77, EASE.outBack) * 0.12 - seg(t, 0.77, 0.86, EASE.out) * 0.12;
  const hubScale = mix(0.76, 1.0, hubIn) * (1 + hubPulse);
  const ripple = seg(t, 0.71, 0.88, EASE.out);
  const captionIn = seg(t, 0.78, 0.90, EASE.out);

  // 沿曲线循环运行的数据包
  const pktPhase = (seg(t, 0.14, 0.72, EASE.linear) * 2.2) % 1;

  return (
    <AbsoluteFill>
      <Backdrop tone="light" angle={-10} blueTint={0.95} crimsonTint={0.5} parallaxX={panX * 0.18} phase={300} />

      {/* 顶部前段小眉题（汇流完成后淡出让位于居中落版） */}
      <div
        style={{
          position: "absolute",
          top: 66,
          left: 96,
          right: 96,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          opacity: titleIn * titleOut,
          transform: `translateY(${(1 - titleIn) * 16}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <span style={{ ...WENKAI_STYLE, fontSize: 44, color: C4.crimson }}>裸看视频</span>
          <span style={{ ...WENKAI_STYLE, fontSize: 44, color: C4.ink }}>碎片流程收拢为一</span>
        </div>
        <span style={{ fontFamily: FONT.mono, fontSize: 22, color: C4.inkMuted }}>
          4 个断点 → 1 个目录
        </span>
      </div>

      {/* 主舞台容器（随结尾平移，让汇聚中枢落在正中） */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${panX}px)`,
        }}
      >
        {/* 四条三次贝塞尔汇流路径 + 彗尾数据包 */}
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id="pain-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(20,20,22,0.18)" />
              <stop offset="65%" stopColor={C4.blue} stopOpacity="0.65" />
              <stop offset="100%" stopColor={C4.blue} stopOpacity="0.95" />
            </linearGradient>
          </defs>
          {GEOMS.map((g, i) => {
            const headLen = g.len * drawOn;
            const tailCut = g.len * erase;
            const visLen = Math.max(0, headLen - tailCut);
            if (visLen <= 1) return null;
            return (
              <g key={i}>
                <path
                  d={g.pathD}
                  fill="none"
                  stroke="url(#pain-stroke)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeDasharray={`${visLen} ${g.len + 20}`}
                  strokeDashoffset={-tailCut}
                />
                {/* 流动数据包（吞并前可见） */}
                {t > 0.16 && t < 0.72
                  ? Array.from({ length: TAIL_N }, (_, k) => {
                      const frac = (pktPhase + i * 0.21 - k * 0.012 + 1) % 1;
                      if (frac > drawOn) return null;
                      const pt = g.pointAt(frac * g.len);
                      const r = mix(6.5, 2.0, k / TAIL_N);
                      const op = (1 - k / TAIL_N) * (1 - seg(t, 0.64, 0.72, EASE.linear));
                      return (
                        <circle
                          key={k}
                          cx={pt.x}
                          cy={pt.y}
                          r={r}
                          fill={k === 0 ? C4.crimson : C4.blue}
                          opacity={op * 0.88}
                        />
                      );
                    })
                  : null}
              </g>
            );
          })}
        </svg>

        {/* 左侧四个痛点源节点（沿各自曲线加速滑入中枢并收缩消失） */}
        {SOURCES.map((s, i) => {
          const g = GEOMS[i];
          const nodeIn = seg(t, 0.02 + i * 0.035, 0.16 + i * 0.035, EASE.out);
          // 轻微错峰汇入，避免机械同步
          const localConv = seg(conv, i * 0.06, 0.82 + i * 0.06, EASE.inCubic);
          const pt = g.pointAt(localConv * g.len);
          const sc = mix(0.86, 1, nodeIn) * (1 - localConv * 0.84);
          const op = nodeIn * (1 - seg(localConv, 0.76, 1, EASE.linear));
          if (op <= 0.01) return null;

          return (
            <div
              key={s.title}
              style={{
                position: "absolute",
                left: pt.x - 234,
                top: pt.y - 54,
                width: 468,
                height: 108,
                borderRadius: 14,
                background: C4.paperSurface,
                boxShadow: softShadow("md"),
                padding: "18px 28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                opacity: op,
                transform: `scale(${sc})`,
                transformOrigin: "center center",
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 14 }}>
                <span style={{ ...WENKAI_STYLE, fontSize: 31, color: C4.ink, whiteSpace: "nowrap" }}>{s.title}</span>
                <span style={{ fontFamily: FONT.mono, fontSize: 17, color: C4.crimson, whiteSpace: "nowrap" }}>{s.code}</span>
              </div>
              <div style={{ fontFamily: FONT.ui, fontSize: 21, color: C4.inkSub, marginTop: 6, whiteSpace: "nowrap" }}>
                {s.sub}
              </div>
            </div>
          );
        })}

        {/* 右侧单一中枢：~/.vidoc/（吞并后居中放大落版） */}
        <div
          style={{
            position: "absolute",
            left: XC,
            top: YC,
            transform: `translate(-50%, -50%) scale(${hubScale})`,
            opacity: hubIn,
          }}
        >
          {/* 吞并完成单圈细涟漪 */}
          {ripple > 0 && ripple < 1 ? (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: mix(180, 440, ripple),
                height: mix(180, 440, ripple),
                borderRadius: "50%",
                transform: "translate(-50%, -50%)",
                border: `${mix(3, 1, ripple)}px solid ${C4.blue}`,
                opacity: (1 - ripple) * 0.55,
                pointerEvents: "none",
              }}
            />
          ) : null}

          <div
            style={{
              width: 248,
              height: 248,
              borderRadius: 36,
              background: C4.paperSurface,
              boxShadow: softShadow("lg"),
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <VidocMark width={132} color={C4.blue} />
            <span
              style={{
                fontFamily: FONT.mono,
                fontSize: 28,
                fontWeight: 650,
                color: C4.ink,
                letterSpacing: "-0.02em",
              }}
            >
              ~/.vidoc/
            </span>
          </div>
        </div>
      </div>

      {/* 居中落版功能短语（中枢平正居后稳落） */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 132,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          opacity: captionIn,
          transform: `translateY(${(1 - captionIn) * 20}px)`,
        }}
      >
        <div style={{ ...WENKAI_STYLE, fontSize: 60, color: C4.ink, letterSpacing: "0.03em" }}>
          一视频一目录 · 统一收口
        </div>
        <div style={{ display: "flex", gap: 30, fontFamily: FONT.mono, fontSize: 26, color: C4.blue, fontWeight: 550 }}>
          <span>browse</span>
          <span style={{ color: C4.inkMuted }}>/</span>
          <span>frame</span>
          <span style={{ color: C4.inkMuted }}>/</span>
          <span>audio</span>
          <span style={{ color: C4.inkMuted }}>/</span>
          <span>speech</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
