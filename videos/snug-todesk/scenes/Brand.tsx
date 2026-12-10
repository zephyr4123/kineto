// 第 2、3 镜 国民级远控（第 16–32 拍）。
// 第 2 镜 镜头卡 riso-print-hits + icon-field-colorize：ToDesk 图标先弹出，标题撞停瞬间裂成两份单色印版（青版、蓝版，
// multiply 叠在白纸上），反向错位、衰减震荡；撞击的同时一片设备图标（显示器、笔记本、手机、平板）从标题四周向外错峰铺满全屏，
// 灰阶读作「还没连上」；第 20 拍啪地套准，同一拍三道色波（青 → 蓝 → 深蓝）自上而下扫过，设备一台台被点亮——国民级的「多」。
// 第 3 镜 叠印铺满：青板从左、蓝板从右推进来盖满整屏，叠成深蓝暗场；标题按 title-demote-to-label 降成左上角门牌；
// 镜头卡 chart-live-moves B 式 unit-dot-swarm-regroup：一群点（每点一个人）从中心逐颗弹出、漂浮，再迁徙聚成「8亿+」。
// 参照 video-shotcraft demos/effects/riso-print-hits/RisoMisregistrationHit.tsx、demos/opening/icon-field-colorize/IconFieldColorize.tsx、
// demos/data/chart-live-moves/UnitDotSwarmRegroupV2.tsx、demos/typography/title-demote-to-label（Apache-2.0）：
// 参数按 60 帧加倍；竖屏重排；图标原野改成亮场（浅灰键帽、点亮是平涂色块，不发光、不白闪）；配色换成叠印的青、蓝；
// 文案换成 ToDesk 官方口径（brief.md C2）。
import { AbsoluteFill, Img, spring, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { DOTS_8YI } from "../components/dots";
import { useG } from "../components/planes";
import { bezier, EASE, mix, ramp, rand, softShadow, SpeedBlur, velocity } from "../components/shotcraft";
import { Ambient } from "../components/ambient";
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

const TITLE_SIZE = 230;
/** 两行标题的块宽（按「国民级」三个字算，字距 -0.02em），整块水平居中，两行各自居中 */
const TITLE_W = Math.round(TITLE_SIZE * 2.94);
const TITLE = { left: Math.round((W - TITLE_W) / 2), top: 742, size: TITLE_SIZE };
/** ToDesk 图标 + 字标那一行、「上线五年」那一行 */
const LOGO_Y = 560;
const SUB_Y = 1262;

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
      width: TITLE_W,
      textAlign: "center",
    }}
  >
    <div>国民级</div>
    <div>远控</div>
  </div>
);

// ── 设备图标原野（icon-field-colorize）──
// 四种简笔设备（viewBox 24，实心；屏幕挖成键帽底色），求可辨认不求精致
type Shape = (c: string, k: string) => React.ReactNode;
const SHAPES: Shape[] = [
  // 显示器
  (c, k) => (
    <>
      <rect fill={c} x="2" y="3.5" width="20" height="13.5" rx="2" />
      <rect fill={k} x="3.8" y="5.3" width="16.4" height="9.9" rx="0.8" />
      <rect fill={c} x="10.4" y="17" width="3.2" height="2.6" />
      <rect fill={c} x="7" y="19.4" width="10" height="1.8" rx="0.9" />
    </>
  ),
  // 笔记本
  (c, k) => (
    <>
      <rect fill={c} x="4" y="4.5" width="16" height="11.5" rx="1.6" />
      <rect fill={k} x="5.7" y="6.2" width="12.6" height="8.1" rx="0.6" />
      <path fill={c} d="M1.5 17.2h21l-1.3 2.4a1 1 0 0 1-.9.5H3.7a1 1 0 0 1-.9-.5z" />
    </>
  ),
  // 手机
  (c, k) => (
    <>
      <rect fill={c} x="7" y="2" width="10" height="20" rx="2.6" />
      <rect fill={k} x="8.5" y="4.6" width="7" height="14.4" rx="0.8" />
      <rect fill={k} x="10.6" y="2.9" width="2.8" height="0.9" rx="0.45" />
    </>
  ),
  // 平板
  (c, k) => (
    <>
      <rect fill={c} x="3.5" y="2.5" width="17" height="19" rx="2.4" />
      <rect fill={k} x="5.2" y="4.3" width="13.6" height="15.4" rx="0.8" />
    </>
  ),
];

const COLS = 11;
const ROWS = 20;
const CELL_X = 104;
const CELL_Y = 100;
const TILE = 70;
const GLYPH = 42;
const X0 = (W - ((COLS - 1) * CELL_X + CELL_X / 2 + TILE)) / 2;
const Y0 = (1920 - ((ROWS - 1) * CELL_Y + TILE)) / 2;
/** 标题四周留白：中心落在这块圆角矩形里的格子不画（logo、标题、副标都在里面） */
const CLEAR = { x0: 150, x1: 930, y0: 496, y1: 1372 };
const GRAYS = ["#B3BCC8", "#C1C9D3", "#A8B2BF"];
const CAP_OFF = "#EBEEF3";
/** 三道色波：同色系分段（青 → 蓝 → 深蓝），后波盖更低的行带；第一道在套准那一拍到 */
const WAVES = [
  { color: C.cyan, fromRow: 0, start: SNAP - 3 },
  { color: C.blue, fromRow: 7, start: SNAP + 3 },
  { color: C.deep, fromRow: 13, start: SNAP + 9 },
];
const FLIP = 6;
const FIELD = Array.from({ length: ROWS * COLS }, (_, idx) => {
  const r = Math.floor(idx / COLS);
  const c = idx % COLS;
  const x = X0 + c * CELL_X + (r % 2) * (CELL_X / 2);
  const y = Y0 + r * CELL_Y;
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  if (cx > CLEAR.x0 && cx < CLEAR.x1 && cy > CLEAR.y0 && cy < CLEAR.y1) return null;
  const r1 = rand(idx * 3 + 101);
  const r2 = rand(idx * 3 + 102);
  const r3 = rand(idx * 3 + 103);
  // 从标题向外铺开：按离标题中心的距离（+噪声）分 10 批
  const d = Math.hypot(cx - 540, (cy - 934) * 0.7) / 760;
  const batch = Math.min(9, Math.floor((d * 0.75 + r1 * 0.35) * 10));
  return {
    r,
    c,
    x,
    y,
    t0: HIT + 4 + batch * 8.8 + r2 * 6,
    gray: GRAYS[Math.floor(r2 * GRAYS.length) % GRAYS.length],
    shape: SHAPES[Math.floor(r3 * SHAPES.length) % SHAPES.length],
    arrive: WAVES.filter((w) => r >= w.fromRow).map((w) => ({ color: w.color, at: w.start + (r - w.fromRow) * 2.8 + c * 0.5 + r3 * 3 })),
  };
}).filter((v): v is NonNullable<typeof v> => v !== null);

const Cap: React.FC<{ shape: Shape; gray: string; tint: string | null }> = ({ shape, gray, tint }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: tint ?? CAP_OFF, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg viewBox="0 0 24 24" width={GLYPH} height={GLYPH} style={{ display: "block" }}>
      {shape(tint ? "#FFFFFF" : gray, tint ?? CAP_OFF)}
    </svg>
  </div>
);

const Field: React.FC<{ g: number }> = ({ g }) => (
  <>
    {FIELD.map((ic) => {
      const op = ramp(g, ic.t0, 14, EASE.out);
      if (op <= 0) return null;
      const appear = mix(0.6, 1, ramp(g, ic.t0, 26, EASE.overshoot));
      const lift = (1 - ramp(g, ic.t0, 26, EASE.snappy)) * 12;
      let prev: string | null = null;
      let cur: string | null = null;
      let p = 0;
      for (const a of ic.arrive) {
        const q = Math.min(1, Math.max(0, (g - a.at) / FLIP));
        if (q > 0) {
          prev = cur;
          cur = a.color;
          p = q;
        }
      }
      const flipping = p > 0 && p < 1;
      const pop = flipping ? 1 + Math.sin(p * Math.PI) * 0.22 : 1;
      return (
        <div key={`${ic.r}-${ic.c}`} style={{ position: "absolute", left: ic.x, top: ic.y + lift, width: TILE, height: TILE, opacity: op, transform: `scale(${(appear * pop).toFixed(4)})` }}>
          <Cap shape={ic.shape} gray={ic.gray} tint={flipping ? prev : cur} />
          {flipping ? (
            // 新色自上而下灌满键帽（和波的方向一致），clip 擦入、不做透明度混合
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${((1 - EASE.out(p)) * 100).toFixed(2)}% 0 round 18px)` }}>
              <Cap shape={ic.shape} gray={ic.gray} tint={cur} />
            </div>
          ) : null}
        </div>
      );
    })}
  </>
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
  // ToDesk 图标先于标题弹出（撞击前 14 帧），「上线五年」在套准后升起
  const logo = ramp(g, HIT - 22, 30, EASE.overshoot);
  const sub = ramp(g, SNAP + 10, 26, EASE.out);
  // 图标原野：套准前 10 帧整片轻轻「吸气」缩一点，第一道色波到达时回满
  const inhale = ramp(g, SNAP - 12, 10, EASE.smooth) * (1 - ramp(g, SNAP - 2, 10, EASE.out));

  // ── 第 3 镜：叠印铺满 + 标题降格 ──
  const cyanEdge = mix(-60, W + 60, ramp(g, FLOOD - 8, 34, EASE.swift));
  const blueEdge = mix(W + 60, -60, ramp(g, FLOOD - 4, 34, EASE.swift));
  const flooded = g >= FLOOD - 8;
  const dem = ramp(g, FLOOD + 6, 52, bezier(0.6, 0, 0.18, 1));
  const toWhite = ramp(g, FLOOD + 6, 24, EASE.out);
  const tx = mix(TITLE.left, LABEL.x, dem);
  const ty = mix(TITLE.top, LABEL.y, dem);
  const ts = mix(1, LABEL.s, dem);
  const furnitureOut = ramp(g, FLOOD - 6, 16, EASE.exit);
  const labelTail = ramp(g, FLOOD + 40, 20, EASE.out);

  // ── 点阵 ──
  const dotsOn = g >= POP - 2;
  const capIn = ramp(g, beat(27.5), 30, EASE.snappy);
  const push = 1 + 0.02 * ramp(g, beat(28), beat(32) - beat(28), EASE.smooth);

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${(cam * kick).toFixed(5)})`, transformOrigin: "40% 45%" }}>
        <AbsoluteFill style={{ background: C.paper }} />
        {/* 设备图标原野：标题撞停时从四周向外铺满，套准那一拍被三道色波点亮 */}
        <AbsoluteFill style={{ transform: `scale(${(1 - 0.015 * inhale).toFixed(5)})`, transformOrigin: "50% 49%" }}>
          <Field g={g} />
        </AbsoluteFill>
        {/* ToDesk 图标 + 字标 */}
        <div style={{ position: "absolute", left: 0, right: 0, top: LOGO_Y, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, opacity: Math.min(1, logo * 2) * (1 - furnitureOut), transform: `translateY(${mix(30, 0, Math.min(1, logo)).toFixed(1)}px)` }}>
          <Img src={staticFile(assets.todeskIcon)} style={{ width: 128, height: 128, borderRadius: 29, boxShadow: softShadow(10), transform: `scale(${logo.toFixed(4)})` }} />
          <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 84, letterSpacing: "-0.02em", color: C.ink }}>ToDesk</span>
        </div>
        {/* 上线五年 */}
        <div style={{ position: "absolute", left: 0, right: 0, top: SUB_Y, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: sub * (1 - furnitureOut), transform: `translateY(${mix(26, 0, sub).toFixed(1)}px)` }}>
          <span style={{ width: 64, height: 6, borderRadius: 3, background: C.cyan }} />
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: C.ink, letterSpacing: "0.3em", marginRight: "-0.3em" }}>上线五年</span>
          <span style={{ width: 64, height: 6, borderRadius: 3, background: C.blue }} />
        </div>

        {/* 叠印铺满：青板从左、蓝板从右，重叠处画叠色（正常混合直接画结果，不依赖跨层 multiply） */}
        {flooded ? (
          <>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.max(0, cyanEdge), background: C.cyan }} />
            <div style={{ position: "absolute", left: Math.max(0, blueEdge), top: 0, bottom: 0, right: 0, background: C.blue }} />
            <div style={{ position: "absolute", left: Math.max(0, blueEdge), top: 0, bottom: 0, width: Math.max(0, cyanEdge - Math.max(0, blueEdge)), background: C.deep }} />
            {/* 铺满以后的深蓝底上漂着同色系色板 */}
            <Ambient g={g} t0={FLOOD} tone="deep" angle={-24} on={ramp(g, FLOOD + 10, 40, EASE.out)} />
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
            top: LABEL.y + Math.round(2 * 1.02 * TITLE_SIZE * LABEL.s) + 16,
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

/** 第 16 拍撞停（全片第 1 处整画面冲击：一记重击 + 低频）、图标原野铺开、第 20 拍套准 + 色波、第 24 拍铺满、点阵弹出和迁徙 */
export const BRAND_SFX: readonly Cue[] = [
  { at: HIT - 8, src: "sfxWhooshShort", vol: 0.5 },
  { at: HIT, src: "sfxHit", vol: 0.55 },
  { at: HIT, src: "sfxSub", vol: 0.55 },
  // 设备图标从四周铺开：三声轻弹；套准那一拍色波扫过：一声擦
  ...[10, 26, 44].map((d): Cue => ({ at: HIT + d, src: "sfxPop", vol: 0.45 })),
  { at: SNAP, src: "sfxThump", vol: 0.7 },
  { at: SNAP + 4, src: "sfxWipe", vol: 0.3 },
  { at: FLOOD + 6, src: "sfxWipe", vol: 0.45 },
  ...[0, 7, 13, 18].map((d): Cue => ({ at: POP + d, src: "sfxPop", vol: 0.8 })),
  { at: MIG + 14, src: "sfxWhoosh", vol: 0.35 },
];
