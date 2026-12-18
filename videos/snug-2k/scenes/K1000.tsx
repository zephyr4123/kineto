import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, clamp, Grain, headStyle, KeyAvatar, monoStyle, outExpo, prog } from "../components/kit";
import { MILESTONES } from "../data/stats";
import { B, beat, FPS, INK, RAMP, SANS } from "../theme";

// 镜11 第 1000 颗（范式 score-slam，全片第二个整屏冲击）。整屏铺满金色，「1000」像比分一样砸下来，
// 冲击圈往外推、画面一震；linghua-ai 的头像随后落在旁边，再补一行「开源第 7 天」。

export const K1000_FROM = beat(B.k1000);
export const K1000_LEN = beat(B.day3 + 1) - K1000_FROM;
const L = (b: number) => beat(B.k1000 + b) - K1000_FROM;

const F = 470;
const ADV = { "1": 0.452, "0": 0.817 } as const;
const DIG = ["1", "0", "0", "0"] as const;
const NUM_W = DIG.reduce((a, d) => a + ADV[d] * F, 0);
// 数字加头像一组居中
const NX = (1920 - (DIG.reduce((a, d) => a + ADV[d] * F, 0) + 90 + 200)) / 2;
const BASE = 650;

export const K1000: React.FC = () => {
  const f = useCurrentFrame();
  // 金色从中心炸开铺满
  const drench = prog(f, 0, L(0.35), Easing.bezier(0.2, 0, 0, 1));
  const slam = spring({ frame: f - 2, fps: FPS, config: { damping: 9, stiffness: 260, mass: 0.8 } });
  const shakeT = f - 4;
  const shake = shakeT >= 0 && shakeT < 18 ? Math.sin(shakeT * 2.4) * (1 - shakeT / 18) * 14 : 0;
  const ring = (d: number) => prog(f, 4 + d, 4 + d + 34, outExpo);
  const who = spring({ frame: f - L(0.9), fps: FPS, config: { damping: 13, stiffness: 150 } });
  const sub = prog(f, L(1.6), L(2.3));
  // 收：往右上方推走，交给日期轴
  const out = prog(f, L(5.3), L(6), Easing.in(Easing.cubic));

  let x = NX;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${drench * 130}% at 50% 50%)`, transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(80% 100% at 35% 40%, ${RAMP.yellow[0]}, ${RAMP.yellow[1]} 50%, ${RAMP.yellow[2]})`,
        }}
      />
      <Grain frame={f} opacity={0.08} />
      {/* 冲击圈：实线，不发光 */}
      {[0, 7, 14].map((d) => (
        <div
          key={d}
          style={{
            position: "absolute",
            left: NX + NUM_W / 2 - 900 * ring(d),
            top: BASE - 0.36 * F - 900 * ring(d),
            width: 1800 * ring(d),
            height: 1800 * ring(d),
            borderRadius: "50%",
            border: `${6 - d * 0.25}px solid ${alpha("#FFFFFF", 0.85 * (1 - ring(d)))}`,
          }}
        />
      ))}
      <AbsoluteFill style={{ transform: `translateX(${-out * 300}px)`, opacity: 1 - out }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`translate(${NX + NUM_W / 2} ${BASE - 0.36 * F}) scale(${interpolate(slam, [0, 1], [2.4, 1])}) translate(${-(NX + NUM_W / 2)} ${-(BASE - 0.36 * F)})`} opacity={Math.min(1, slam * 3)}>
            {DIG.map((d, i) => {
              const xx = x;
              x += ADV[d] * F;
              return (
                <text key={i} x={xx} y={BASE} fill={INK} style={{ fontFamily: SANS, fontSize: F, fontWeight: 900, fontStretch: "125%", fontVariationSettings: '"wdth" 125, "wght" 900, "opsz" 72' }}>
                  {d}
                </text>
              );
            })}
          </g>
        </svg>
        <div style={{ position: "absolute", left: NX + 6, top: BASE + 30, ...headStyle(64, INK, 900), opacity: slam }}>第 1000 颗 Star</div>
        {/* linghua-ai */}
        <div
          style={{
            position: "absolute",
            left: NX + NUM_W + 90,
            top: BASE - 0.729 * F - 10,
            transform: `translateY(${(1 - who) * -160}px) scale(${interpolate(who, [0, 1], [0.7, 1])})`,
            opacity: Math.min(1, who * 2),
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <KeyAvatar k={`gh:${MILESTONES.m1000.login}`} size={190} ring={8} ringColor="#FFFFFF" style={{ boxShadow: `0 0 0 8px #FFFFFF, 0 30px 60px -20px ${alpha(RAMP.yellow[8], 0.6)}` }} />
          <div style={{ ...monoStyle(34, INK, 800) }}>{MILESTONES.m1000.login}</div>
          <div style={{ ...monoStyle(28, RAMP.yellow[8], 700) }}>{MILESTONES.m1000.when}</div>
        </div>
        <div
          style={{
            position: "absolute",
            left: NX + 6,
            top: BASE + 130,
            display: "flex",
            alignItems: "baseline",
            gap: 16,
            opacity: sub,
            transform: `translateY(${(1 - sub) * 20}px)`,
          }}
        >
          <div style={{ ...headStyle(44, RAMP.yellow[8], 800) }}>开源第 7 天</div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, background: alpha("#FFFFFF", interpolate(f, [0, 3, 10], [0.9, 0.6, 0], clamp)) }} />
    </AbsoluteFill>
  );
};
