// 第 4 镜 三个数（第 32–44 拍）：镜头卡 bottom-push-stack-wipe——新章连底色整屏从底边推上来，把旧章刚性顶出画外，
// 连推三章、底色白 / 青 / 白，上缘带接缝阴影和受光边。每章一个数、配一个不看字也懂的图形：
//   一 月均承载安全连接 50 亿+ 分钟：一圈分钟刻度顺时针逐格点亮，数字里程表式滚到 50（gauge-readout-moves 的读数感）
//   二 40 万+ 企业客户：一排七栋高矮不一的楼从地平线由中间向两边升起，窗带自下而上逐层亮起（错峰），楼是通用图形，不画任何真实企业
//   三 App Store 4.7 分：照 App Store 评分区的样子做的评分卡，星逐颗填满到 4.7（product-card-progressive-assemble 的逐字段自建）
// 参照 video-shotcraft demos/transition/bottom-push-stack-wipe/BottomPushStackWipe.tsx（Apache-2.0）：推入 26f@30 → 52 帧，
// 曲线 bezier(0.12, 0.9, 0.2, 1)，接缝阴影 56px；数字和口径照 brief.md C2（ToDesk 官网原话）。
import { AbsoluteFill } from "remotion";
import { assets } from "../assets.gen";
import { Ambient, type Tone } from "../components/ambient";
import { AppIcon } from "../components/appicon";
import { DigitRoll } from "../components/digitroll";
import { useG } from "../components/planes";
import { bezier, EASE, mix, ramp, softShadow, SpeedBlur, velocity } from "../components/shotcraft";
import { B, beat, C, DISPLAY, H, SANS } from "../theme";
import type { Cue } from "../components/sfx";

export const STATS_FROM = beat(B.stats);
export const STATS_LEN = beat(B.hub) + 80 - STATS_FROM;

const PUSH = [beat(32), beat(36), beat(40)];
const PUSH_DUR = 52;
const heavyOut = bezier(0.12, 0.9, 0.2, 1);
const pushP = (g: number, i: number) => ramp(g, PUSH[i] - 6, PUSH_DUR, heavyOut);
/** 每章落定、内容开始动的帧（推入走到 95% 左右） */
const land = (i: number) => PUSH[i] - 6 + 22;

/** 上一镜（国民级远控）被第一章顶出去的距离：Video.tsx 用它把上一镜往上推 */
export const brandShift = (g: number) => pushP(g, 0) * H;
const stackY = (g: number) => (pushP(g, 0) + pushP(g, 1) + pushP(g, 2)) * H;

const CH: readonly { bg: string; shade: string; tone: Tone; angle: number; flip: boolean }[] = [
  { bg: C.paper, shade: "10,26,58", tone: "paper", angle: -32, flip: false },
  { bg: C.cyan, shade: "0,80,86", tone: "cyan", angle: 28, flip: true },
  { bg: C.paper, shade: "10,26,58", tone: "paper", angle: 36, flip: false },
];

// ── 一：分钟刻度盘 ──
const Dial: React.FC<{ g: number }> = ({ g }) => {
  const t0 = land(0);
  const p = ramp(g, t0, 50, EASE.out);
  const cx = 540;
  const cy = 1000;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 68, color: C.ink, letterSpacing: "0.04em", opacity: ramp(g, t0 - 8, 20, EASE.out), transform: `translateY(${mix(26, 0, ramp(g, t0 - 8, 24, EASE.snappy)).toFixed(1)}px)` }}>
        月均承载安全连接
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 60 }, (_, k) => {
          const major = k % 5 === 0;
          const a = (k / 60) * Math.PI * 2 - Math.PI / 2;
          const r1 = 372;
          const r0 = r1 - (major ? 62 : 36);
          const on = p * 60 > k;
          return (
            <line
              key={k}
              x1={cx + r0 * Math.cos(a)}
              y1={cy + r0 * Math.sin(a)}
              x2={cx + r1 * Math.cos(a)}
              y2={cy + r1 * Math.sin(a)}
              stroke={on ? (major ? C.deep : C.blue) : "rgba(10,18,32,0.12)"}
              strokeWidth={major ? 9 : 5}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: cy - 150, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
        <DigitRoll value="50" g={g} start={t0} fontSize={236} color={C.ink} font={DISPLAY} />
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, lineHeight: "230px", color: C.ink, marginLeft: 8 }}>亿+</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: cy + 110, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 64, color: C.ink2, letterSpacing: "0.3em", paddingLeft: "0.3em", opacity: ramp(g, t0 + 20, 20, EASE.out) }}>
        分钟
      </div>
    </AbsoluteFill>
  );
};

// ── 二：一排楼（城市天际线）──
// 第二版是 30 栋小楼排成方阵，主人说密、看不懂；改成一排七栋高矮不一的楼，从地平线由中间向两边升起来，
// 每层楼一条窗带，自下而上逐层亮成蓝色。少而大，一眼读作「企业」。
const GROUND = 1560;
const TOWERS: { x: number; w: number; h: number; floors: number }[] = [
  { x: 150, w: 112, h: 330, floors: 3 },
  { x: 282, w: 128, h: 470, floors: 4 },
  { x: 418, w: 120, h: 380, floors: 3 },
  { x: 540, w: 148, h: 620, floors: 5 },
  { x: 664, w: 120, h: 430, floors: 4 },
  { x: 798, w: 128, h: 540, floors: 4 },
  { x: 930, w: 112, h: 360, floors: 3 },
];
const Tower: React.FC<{ g: number; i: number; t0: number }> = ({ g, i, t0 }) => {
  const tw = TOWERS[i];
  const order = Math.abs(i - 3);
  const at = t0 + order * 6;
  const rise = ramp(g, at, 34, EASE.overshoot);
  if (rise <= 0) return null;
  const h = tw.h * rise;
  const pad = 18;
  const bandH = (tw.h - 2 * pad - 40) / tw.floors;
  return (
    <div style={{ position: "absolute", left: tw.x - tw.w / 2, top: GROUND - h, width: tw.w, height: h, overflow: "hidden", borderRadius: "14px 14px 0 0" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: tw.h, background: "#FFFFFF" }}>
        {Array.from({ length: tw.floors }, (_, f) => {
          // 从底层往上逐层亮
          const lit = ramp(g, at + 22 + f * 6, 10, EASE.out);
          return (
            <div
              key={f}
              style={{
                position: "absolute",
                left: pad,
                right: pad,
                bottom: 40 + pad + f * bandH,
                height: bandH * 0.42,
                borderRadius: 6,
                background: lit > 0.5 ? C.blue : "rgba(0,80,86,0.16)",
                transform: `scaleX(${lit > 0 && lit < 1 ? mix(0.6, 1, lit).toFixed(3) : 1})`,
              }}
            />
          );
        })}
        <div style={{ position: "absolute", left: tw.w / 2 - 16, bottom: 0, width: 32, height: 40, borderRadius: "8px 8px 0 0", background: C.deep }} />
      </div>
    </div>
  );
};
const Buildings: React.FC<{ g: number }> = ({ g }) => {
  const t0 = land(1);
  const ground = ramp(g, t0 - 6, 30, EASE.snappy);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
        <DigitRoll value="40" g={g} start={t0} fontSize={236} color={C.ink} font={DISPLAY} />
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, lineHeight: "230px", color: C.ink, marginLeft: 8 }}>万+</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 580, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 68, color: C.ink, letterSpacing: "0.3em", paddingLeft: "0.3em", opacity: ramp(g, t0 + 6, 20, EASE.out) }}>
        企业客户
      </div>
      {TOWERS.map((_, i) => (
        <Tower key={i} g={g} i={i} t0={t0 + 4} />
      ))}
      {/* 地平线：从中间向两边画出 */}
      <div style={{ position: "absolute", left: 60, right: 60, top: GROUND, height: 8, borderRadius: 4, background: C.ink, transformOrigin: "50% 50%", transform: `scaleX(${ground.toFixed(4)})` }} />
    </AbsoluteFill>
  );
};

// ── 三：App Store 评分卡 ──
const STAR = "M12 1.6l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.4l-6.4 3.6 1.5-7.1L1.7 9l7.2-.8z";
export const RatingCard: React.FC<{ g: number }> = ({ g }) => {
  const t0 = land(2);
  const field = (i: number) => ramp(g, t0 + i * 6, 18, EASE.snappy);
  const rise = (i: number) => ({ opacity: field(i), transform: `translateY(${mix(24, 0, field(i)).toFixed(1)}px)` });
  const starAt = (k: number) => ramp(g, t0 + 18 + k * 6, 10, EASE.out) * (k === 4 ? 0.7 : 1);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 560,
          width: 900,
          height: 780,
          borderRadius: 48,
          background: "#FFFFFF",
          boxShadow: softShadow(28, { color: "#0b2a5c", strength: 0.9 }),
          padding: "60px 64px",
          boxSizing: "border-box",
          transform: `scale(${mix(0.96, 1, ramp(g, t0 - 10, 40, EASE.out)).toFixed(4)})`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 26, ...rise(0) }}>
          <AppIcon src={assets.todeskIcon} size={108} />
          <div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 60, color: C.ink, letterSpacing: "-0.02em", lineHeight: 1.1 }}>ToDesk</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: C.mute, marginTop: 6 }}>App Store</div>
          </div>
        </div>
        <div style={{ height: 2, background: C.line, margin: "46px 0 34px", ...rise(1) }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: C.ink, ...rise(1) }}>评分及评论</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 40, marginTop: 18 }}>
          <div style={{ ...rise(2) }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 210, lineHeight: 0.95, color: C.ink, letterSpacing: "-0.03em" }}>4.7</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: C.ink2, marginTop: 10 }}>满分 5 分</div>
          </div>
          <div style={{ paddingBottom: 18 }}>
            <div style={{ display: "flex", gap: 10 }}>
              {Array.from({ length: 5 }, (_, k) => (
                <svg key={k} width={72} height={72} viewBox="0 0 24 24">
                  <defs>
                    <clipPath id={`star-${k}`}>
                      <rect x={0} y={0} width={24 * starAt(k)} height={24} />
                    </clipPath>
                  </defs>
                  <path d={STAR} fill="rgba(10,18,32,0.12)" />
                  <path d={STAR} fill={C.blue} clipPath={`url(#star-${k})`} />
                </svg>
              ))}
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: C.ink2, marginTop: 18, opacity: field(5) }}>4.1 万个评分</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Chapter: React.FC<{ i: number; g: number }> = ({ i, g }) => (
  <AbsoluteFill style={{ background: CH[i].bg }}>
    <Ambient g={g} t0={STATS_FROM} tone={CH[i].tone} angle={CH[i].angle} flip={CH[i].flip} />
    {i === 0 ? <Dial g={g} /> : i === 1 ? <Buildings g={g} /> : <RatingCard g={g} />}
  </AbsoluteFill>
);

export const Stats: React.FC = () => {
  const g = useG(STATS_FROM);
  const vy = -velocity(stackY, g);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <SpeedBlur vx={0} vy={vy} amount={0.1} max={22}>
        {CH.map((_, i) => {
          const pin = pushP(g, i);
          const pout = i < CH.length - 1 ? pushP(g, i + 1) : 0;
          const y = (1 - pin) * H - pout * H;
          if (y <= -H || y >= H) return null;
          const moving = pin < 1;
          return (
            <AbsoluteFill key={i} style={{ transform: `translateY(${y.toFixed(2)}px)` }}>
              <Chapter i={i} g={g} />
              {moving ? (
                <>
                  <div style={{ position: "absolute", top: -56, left: 0, right: 0, height: 56, background: `linear-gradient(to top, rgba(${CH[i].shade},0.42), rgba(${CH[i].shade},0.12) 40%, rgba(${CH[i].shade},0))` }} />
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "rgba(255,255,255,0.5)" }} />
                </>
              ) : null}
            </AbsoluteFill>
          );
        })}
      </SpeedBlur>
    </AbsoluteFill>
  );
};

/** 三章各一声推上来的嗖（落在推入走到 95% 的那一刻）；楼宇亮起几声轻弹；评分卡的星逐颗一声轻点 */
export const STATS_SFX: readonly Cue[] = [
  ...PUSH.map((p): Cue => ({ at: p + 10, src: "sfxWhooshShort", vol: 0.5 })),
  ...[4, 10, 16, 22].map((d): Cue => ({ at: land(1) + d, src: "sfxPop", vol: 0.6 })),
  ...[0, 1, 2, 3, 4].map((k): Cue => ({ at: land(2) + 18 + k * 6, src: "sfxTap", vol: 0.9 })),
];
