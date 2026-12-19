import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, clamp, Field, headStyle, KeyAvatar, metaStyle, outExpo, prog } from "../components/kit";
import { MILESTONES } from "../data/stats";
import { B, beat, FPS, INK, RAMP, SANS } from "../theme";

// 镜11 第 1000 颗（范式 score-slam，全片第二个整屏冲击）。整屏铺满金色，「1000」像比分一样砸下来，
// 冲击圈往外推、画面一震；随后 linghua-ai 的头像在最后一个「0」的字腔里亮出来，数字和人是同一个图形。只讲 1000，不附天数。

export const K1000_FROM = beat(B.k1000);
export const K1000_LEN = beat(B.day3 + 1) - K1000_FROM;
const L = (b: number) => beat(B.k1000 + b) - K1000_FROM;

const F = 470;
const ADV = { "1": 0.452, "0": 0.817 } as const;
const DIG = ["1", "0", "0", "0"] as const;
const NUM_W = DIG.reduce((a, d) => a + ADV[d] * F, 0);
const NX = (1920 - NUM_W) / 2;
const BASE = 640;
// 最后一个「0」的字腔中心（宽体 900 的「0」左右对称，字腔约 0.30 em 宽、0.42 em 高）
const HOLE = { x: NX + NUM_W - (ADV["0"] * F) / 2, y: BASE - 0.3645 * F, w: 0.25 * F, h: 0.41 * F };

export const K1000: React.FC = () => {
  const f = useCurrentFrame();
  // 金色从中心炸开铺满
  const drench = prog(f, 0, L(0.35), Easing.bezier(0.2, 0, 0, 1));
  const slam = spring({ frame: f - 2, fps: FPS, config: { damping: 9, stiffness: 260, mass: 0.8 } });
  const shakeT = f - 4;
  const shake = shakeT >= 0 && shakeT < 18 ? Math.sin(shakeT * 2.4) * (1 - shakeT / 18) * 14 : 0;
  const ring = (d: number) => prog(f, 4 + d, 4 + d + 34, outExpo);
  const who = spring({ frame: f - L(0.9), fps: FPS, config: { damping: 13, stiffness: 150 } });
  const sub = prog(f, L(1.4), L(2.1));
  // 收：往右上方推走，交给日期轴
  const out = prog(f, L(5.3), L(6), Easing.in(Easing.cubic));

  let x = NX;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${drench * 130}% at 50% 50%)`, transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <Field role="star" frame={f} seed={41} />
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
        {/* linghua-ai：在最后一个「0」的字腔里 */}
        <div
          style={{
            position: "absolute",
            left: HOLE.x - HOLE.w / 2,
            top: HOLE.y - HOLE.h / 2,
            width: HOLE.w,
            height: HOLE.h,
            borderRadius: "50%",
            overflow: "hidden",
            transform: `scale(${who})`,
            opacity: Math.min(1, who * 2),
          }}
        >
          <KeyAvatar k={`gh:${MILESTONES.m1000.login}`} size={HOLE.h} square style={{ borderRadius: 0, marginLeft: (HOLE.w - HOLE.h) / 2 }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: BASE + 70, textAlign: "center", opacity: slam }}>
          <div style={{ ...headStyle(68, INK, 700) }}>第 1000 颗 Star</div>
          <div style={{ ...metaStyle(34, RAMP.yellow[8], 700), marginTop: 14, opacity: sub, transform: `translateY(${(1 - sub) * 16}px)` }}>
            {MILESTONES.m1000.login} · {MILESTONES.m1000.when}
          </div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, background: alpha("#FFFFFF", interpolate(f, [0, 3, 10], [0.9, 0.6, 0], clamp)) }} />
    </AbsoluteFill>
  );
};
