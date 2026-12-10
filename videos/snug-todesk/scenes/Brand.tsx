// 第 2、3 镜 国民级远控（第 16–32 拍）。
// 第 2 镜 镜头卡 riso-print-hits：标题撞停瞬间裂成两份单色印版（青版、蓝版，multiply 叠在白纸上），反向错位、衰减震荡，
// 第 20 拍啪地硬切套准——两版相乘正好是叠色深蓝；套准那一帧盖下「上线五年」圆章。
// 第 3 镜 叠印铺满：青板从左、蓝板从右推进来盖满整屏，叠成深蓝暗场；标题按 title-demote-to-label 降成左上角门牌；
// 镜头卡 chart-live-moves B 式 unit-dot-swarm-regroup：一群点（每点一个人）从中心逐颗弹出、漂浮，再迁徙聚成「8亿+」。
// 参照 video-shotcraft demos/effects/riso-print-hits/RisoMisregistrationHit.tsx、
// demos/data/chart-live-moves/UnitDotSwarmRegroupV2.tsx、demos/typography/title-demote-to-label（Apache-2.0）：
// 参数按 60 帧加倍；竖屏重排；配色换成叠印的青、蓝；文案换成 ToDesk 官方口径（brief.md C2）。
import { AbsoluteFill, Img, spring, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { DOTS_8YI } from "../components/dots";
import { useG } from "../components/planes";
import { bezier, EASE, mix, ramp, rand, softShadow, SpeedBlur, velocity } from "../components/shotcraft";
import { B, beat, C, DISPLAY, FPS, MONO, SANS, W } from "../theme";
import type { Cue } from "../components/sfx";

export const BRAND_FROM = beat(B.riso) - 20;
export const BRAND_LEN = beat(B.stats) + 60 - BRAND_FROM;

const HIT = beat(B.riso);
const SNAP = beat(20);
const FLOOD = beat(B.users);

// 套印错位包络（卡：A=(20,8)px 两版反向，周期 18f、τ 60f @30）
const AX = 22;
const AY = 9;
const OMEGA = (2 * Math.PI) / 36;
const TAU = 120;
const inCubic = bezier(0.55, 0.055, 0.675, 0.19);

const TITLE = { left: 92, top: 620, size: 252 };

// 门牌：标题降格的终点（左上角），scale 0.2
const LABEL = { x: 92, y: 168, s: 0.2 };

const Plate: React.FC<{ color: string; dx: number; dy: number; scale?: number; blend?: "multiply" | "normal" }> = ({ color, dx, dy, scale = 1, blend = "multiply" }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${scale})`,
      transformOrigin: "30% 60%",
      mixBlendMode: blend,
      color,
      fontFamily: SANS,
      fontWeight: 900,
      fontSize: TITLE.size,
      lineHeight: 1.02,
      letterSpacing: "-0.02em",
      whiteSpace: "nowrap",
    }}
  >
    <div>国民级</div>
    <div>远控</div>
  </div>
);

/** 圆章：套准那一帧盖下（蓝版、环形字，中心是「5 年」） */
const Stamp: React.FC<{ s: number; o: number }> = ({ s, o }) => (
  <svg
    width={340}
    height={340}
    viewBox="-130 -130 260 260"
    style={{ position: "absolute", left: 650, top: 1080, mixBlendMode: "multiply", opacity: o, transform: `rotate(-14deg) scale(${s.toFixed(4)})` }}
  >
    <defs>
      <path id="todesk-ring" d="M -90 0 A 90 90 0 1 1 90 0 A 90 90 0 1 1 -90 0" />
    </defs>
    <g fill="none" stroke={C.blue} strokeWidth={5}>
      <circle r={122} />
      <circle r={64} strokeWidth={3} />
    </g>
    <text fill={C.blue} style={{ fontFamily: SANS, fontSize: 25, fontWeight: 800, letterSpacing: "0.08em" }}>
      <textPath href="#todesk-ring" textLength={556} lengthAdjust="spacing">
        上线五年 ✶ TODESK ✶ 上线五年 ✶ TODESK ✶
      </textPath>
    </text>
    <text x={-6} y={22} textAnchor="middle" fill={C.blue} style={{ fontFamily: DISPLAY, fontSize: 82, fontWeight: 800 }}>
      5
    </text>
    <text x={30} y={20} textAnchor="middle" fill={C.blue} style={{ fontFamily: SANS, fontSize: 28, fontWeight: 800 }}>
      年
    </text>
  </svg>
);

/** 套准十字（印刷对位标）：四角的静止布景 */
const RegMark: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", left: x - 20, top: y - 20 }}>
    <g fill="none" stroke={color} strokeWidth={1.6} opacity={0.8}>
      <circle cx={20} cy={20} r={9} />
      <path d="M20 1 V39 M1 20 H39" />
    </g>
  </svg>
);

// ── 点阵 ──
const N = DOTS_8YI.length / 2;
const R = 8;
const POP = FLOOD + 30;
const MIG = beat(26);
type P2 = [number, number];
const target = (i: number): P2 => [DOTS_8YI[i * 2], DOTS_8YI[i * 2 + 1]];
// 第 0 幕：散在中心周围的一团（向日葵螺旋 + 抖动，读起来是一群人，不是网格）
const scatter = (i: number): P2 => {
  const k = i + 0.5;
  const r = 27 * Math.sqrt(k) * (0.82 + rand(i * 3 + 1) * 0.36);
  const a = k * 2.39996;
  return [540 + r * Math.cos(a), 900 + r * Math.sin(a) * 1.08];
};
const drift = (i: number, f: number): P2 => [9 * Math.sin(f / 42 + rand(i + 8) * 6.28), 7 * Math.cos(f / 54 + rand(i + 9) * 6.28)];
const popDelay = (i: number) => {
  const s = scatter(i);
  return EASE.out(Math.min(1, Math.hypot(s[0] - 540, s[1] - 900) / 560)) * 22;
};
// 迁徙错峰：按目标 x 自左向右扫入（卡：(x/宽)·(8+4)f + 随机 1.5f，@30 加倍）
const stag = (i: number) => ((target(i)[0] - 70) / 940) * 24 + rand(i + 14) * 3;
const posAt = (i: number, f: number): P2 => {
  const s = scatter(i);
  const d = drift(i, f);
  const m = spring({ frame: f - MIG - stag(i), fps: FPS, config: { damping: 13, stiffness: 150, mass: 0.8 }, durationInFrames: 48, durationRestThreshold: 0.0001 });
  const t = target(i);
  return [mix(s[0] + d[0], t[0], m), mix(s[1] + d[1], t[1], m)];
};

export const Brand: React.FC = () => {
  const g = useG(BRAND_FROM);

  // ── 第 2 镜：撞入 + 裂版 ──
  const slideX = (f: number) => mix(1500, 0, ramp(f, HIT - 16, 16, inCubic));
  const split = g >= HIT && g < SNAP;
  const t = g - HIT;
  const m = split ? Math.cos(OMEGA * t) * Math.exp(-t / TAU) : 0;
  const dx = AX * m;
  const dy = AY * m;
  const pulse = g >= SNAP && g < SNAP + 8 ? 1 + 0.03 * (1 - (g - SNAP) / 8) : 1;
  const kick = t >= 0 && t < 20 ? 1 + 0.012 * Math.exp(-t / 5) : 1;
  const cam = 1 + 0.012 * ramp(g, HIT, SNAP + 120 - HIT, EASE.smooth);
  const sp = ramp(g, SNAP, 8, EASE.out);
  const stampS = g < SNAP ? 1.5 : mix(1.5, 1, sp);
  const stampO = g < SNAP ? 0 : Math.min(1, sp * 2.5);
  const furniture = ramp(g, HIT - 30, 30, EASE.out);
  const rule = ramp(g, HIT - 24, 36, EASE.snappy);

  // ── 第 3 镜：叠印铺满 + 标题降格 ──
  const cyanEdge = mix(-60, W + 60, ramp(g, FLOOD - 8, 34, EASE.swift));
  const blueEdge = mix(W + 60, -60, ramp(g, FLOOD - 4, 34, EASE.swift));
  const flooded = g >= FLOOD - 8;
  const dem = ramp(g, FLOOD + 6, 52, bezier(0.6, 0, 0.18, 1));
  const toWhite = ramp(g, FLOOD + 6, 24, EASE.out);
  const tx = mix(TITLE.left, LABEL.x, dem);
  const ty = mix(TITLE.top, LABEL.y, dem);
  const ts = mix(1, LABEL.s, dem);
  const stampOut = ramp(g, FLOOD - 6, 16, EASE.exit);
  const labelTail = ramp(g, FLOOD + 40, 20, EASE.out);

  // ── 点阵 ──
  const dotsOn = g >= POP - 2;
  const capIn = ramp(g, beat(27.5), 30, EASE.snappy);
  const push = 1 + 0.02 * ramp(g, beat(28), beat(32) - beat(28), EASE.smooth);

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${(cam * kick).toFixed(5)})`, transformOrigin: "40% 45%" }}>
        <AbsoluteFill style={{ background: C.paper }} />
        {/* 版记：四角套准十字 + 顶栏 ToDesk */}
        <AbsoluteFill style={{ opacity: furniture * (1 - (flooded ? ramp(g, FLOOD, 20, EASE.out) : 0)) }}>
          <RegMark x={60} y={60} color={C.blue} />
          <RegMark x={W - 60} y={60} color={C.blue} />
          <RegMark x={60} y={1860} color={C.blue} />
          <RegMark x={W - 60} y={1860} color={C.blue} />
          <div style={{ position: "absolute", left: 92, top: 210, display: "flex", alignItems: "center", gap: 22 }}>
            <Img src={staticFile(assets.todeskIcon)} style={{ width: 84, height: 84, borderRadius: 19, boxShadow: softShadow(4) }} />
            <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 52, letterSpacing: "-0.02em", color: C.ink }}>ToDesk</span>
          </div>
          <div style={{ position: "absolute", left: 92, right: 92, top: 340, height: 5, background: C.blue, transformOrigin: "0 50%", transform: `scaleX(${rule.toFixed(4)})` }} />
          <div style={{ position: "absolute", left: 92, right: 92, top: 1560, height: 5, background: C.blue, transformOrigin: "0 50%", transform: `scaleX(${rule.toFixed(4)})` }} />
          <div style={{ position: "absolute", left: 92, top: 1600, fontFamily: SANS, fontWeight: 700, fontSize: 46, color: C.blue, letterSpacing: "0.02em", opacity: ramp(g, HIT - 10, 30, EASE.out) }}>
            远程连接，就用ToDesk
          </div>
        </AbsoluteFill>

        {/* 叠印铺满：青板从左、蓝板从右，重叠处画叠色（正常混合直接画结果，不依赖跨层 multiply） */}
        {flooded ? (
          <>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.max(0, cyanEdge), background: C.cyan }} />
            <div style={{ position: "absolute", left: Math.max(0, blueEdge), top: 0, bottom: 0, right: 0, background: C.blue }} />
            <div style={{ position: "absolute", left: Math.max(0, blueEdge), top: 0, bottom: 0, width: Math.max(0, cyanEdge - Math.max(0, blueEdge)), background: C.deep }} />
          </>
        ) : null}

        {/* 标题：撞入 → 裂版 → 套准 → 降成门牌（铺满时由两版换成白字） */}
        <div style={{ position: "absolute", left: tx, top: ty, transform: `scale(${ts})`, transformOrigin: "0 0" }}>
          {g < HIT ? (
            <SpeedBlur vx={g >= HIT - 16 ? velocity(slideX, g) : 0} amount={0.09} max={34}>
              <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${slideX(g).toFixed(1)}px)` }}>
                <Plate color={C.cyan} dx={0} dy={0} />
                <Plate color={C.blue} dx={0} dy={0} />
              </div>
            </SpeedBlur>
          ) : (
            <div style={{ opacity: 1 - toWhite }}>
              <Plate color={C.cyan} dx={-dx} dy={dy} scale={pulse} />
              <Plate color={C.blue} dx={dx} dy={-dy} scale={pulse} />
            </div>
          )}
          {toWhite > 0 ? (
            <div style={{ opacity: toWhite }}>
              <Plate color={C.onDark} dx={0} dy={0} blend="normal" />
            </div>
          ) : null}
        </div>
        {/* 门牌后缀：降格落位时从左擦入 */}
        <div
          style={{
            position: "absolute",
            left: LABEL.x + 2,
            top: LABEL.y + 118,
            fontFamily: MONO,
            fontWeight: 600,
            fontSize: 30,
            letterSpacing: "0.14em",
            color: C.onDark2,
            opacity: labelTail,
            clipPath: `inset(0 ${((1 - labelTail) * 100).toFixed(1)}% 0 0)`,
          }}
        >
          TODESK · 成就
        </div>

        <Stamp s={stampS} o={stampO * (1 - stampOut)} />
      </AbsoluteFill>

      {/* 点阵：每点一个人；迁徙时沿速度方向拉成胶囊 */}
      {dotsOn ? (
        <AbsoluteFill style={{ transform: `scale(${push.toFixed(5)})`, transformOrigin: "50% 47%" }}>
          {Array.from({ length: N }, (_, i) => {
            const pop = ramp(g, POP + popDelay(i), 14, EASE.overshoot);
            if (pop <= 0) return null;
            const p = posAt(i, g);
            const v = velocity((f) => posAt(i, f)[0], g);
            const vy = velocity((f) => posAt(i, f)[1], g);
            const sp2 = Math.hypot(v, vy);
            const stretch = Math.min(20, sp2 * 0.5);
            const ang = (Math.atan2(vy, v) * 180) / Math.PI;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: p[0] - R - stretch / 2,
                  top: p[1] - R,
                  width: R * 2 + stretch,
                  height: R * 2,
                  borderRadius: R,
                  background: i % 9 === 4 ? C.cyan : "#FFFFFF",
                  transform: `rotate(${ang.toFixed(1)}deg) scale(${pop.toFixed(3)})`,
                }}
              />
            );
          })}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 1212,
              textAlign: "center",
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 64,
              color: C.onDark,
              letterSpacing: "0.04em",
              opacity: capIn,
              transform: `translateY(${mix(40, 0, capIn).toFixed(1)}px)`,
            }}
          >
            累计服务 <span style={{ fontWeight: 900 }}>8 亿+</span> 用户
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/** 第 16 拍撞停（全片第 1 处整画面冲击：一记重击 + 低频）、第 20 拍套准盖章、第 24 拍铺满、点阵弹出和迁徙 */
export const BRAND_SFX: readonly Cue[] = [
  { at: HIT - 8, src: "sfxWhooshShort", vol: 0.5 },
  { at: HIT, src: "sfxHit", vol: 0.55 },
  { at: HIT, src: "sfxSub", vol: 0.55 },
  { at: SNAP, src: "sfxThump", vol: 0.7 },
  { at: FLOOD + 6, src: "sfxWipe", vol: 0.45 },
  ...[0, 7, 13, 18].map((d): Cue => ({ at: POP + d, src: "sfxPop", vol: 0.8 })),
  { at: MIG + 14, src: "sfxWhoosh", vol: 0.35 },
];
