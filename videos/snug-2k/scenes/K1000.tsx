import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, clamp, Field, headStyle, KeyAvatar, metaStyle, numeralBox, Numeral, outExpo, prog, shadow } from "../components/kit";
import { MILESTONES } from "../data/stats";
import { B, beat, FPS, INK, RAMP } from "../theme";

// 镜11 第 1000 颗（范式 score-slam，全片第二个整屏冲击）。金色从中心铺开，「1000」像比分一样砸下来，
// 冲击圈往外推、画面一震；随后 linghua-ai 的头像在最后一个「0」的内腔里亮出来，数字和人是同一个图形。只讲 1000，不附天数。
// 数字按 Fraunces 字形画（kit 的 Numeral），头像用「0」的内轮廓当遮罩，大小与位置由字形决定，不靠估算。

export const K1000_FROM = beat(B.k1000);
export const K1000_LEN = beat(B.day3 + 1) - K1000_FROM;
const L = (b: number) => beat(B.k1000 + b) - K1000_FROM;

const TEXT = "1000";
const S = 500;
const NB = numeralBox(TEXT, S);
const NX = (1920 - NB.width) / 2;
const BASE = 640;
const NY = BASE - NB.baseline;
/** 数字的视觉中心（字身中线） */
const CY = NY + NB.capTop + (NB.baseline - NB.capTop) / 2;

export const K1000: React.FC = () => {
  const f = useCurrentFrame();
  const drench = prog(f, 0, L(0.35), Easing.bezier(0.2, 0, 0, 1));
  const slam = spring({ frame: f - 2, fps: FPS, config: { damping: 9, stiffness: 260, mass: 0.8 } });
  const shakeT = f - 4;
  const shake = shakeT >= 0 && shakeT < 18 ? Math.sin(shakeT * 2.4) * (1 - shakeT / 18) * 14 : 0;
  const ring = (d: number) => prog(f, 4 + d, 4 + d + 34, outExpo);
  const who = spring({ frame: f - L(0.9), fps: FPS, config: { damping: 14, stiffness: 140 } });
  const sub = prog(f, L(1.4), L(2.1));
  const out = prog(f, L(5.3), L(6), Easing.in(Easing.cubic));
  const m = MILESTONES.m1000;

  return (
    <AbsoluteFill style={{ clipPath: `circle(${drench * 130}% at 50% 50%)`, transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <Field role="star" frame={f} seed={41} />
      {/* 冲击圈：实线，不发光 */}
      {[0, 7, 14].map((d) => (
        <div
          key={d}
          style={{
            position: "absolute",
            left: 960 - 900 * ring(d),
            top: CY - 900 * ring(d),
            width: 1800 * ring(d),
            height: 1800 * ring(d),
            borderRadius: "50%",
            border: `${6 - d * 0.25}px solid ${alpha(RAMP.yellow[3], 0.7 * (1 - ring(d)))}`,
          }}
        />
      ))}
      <AbsoluteFill style={{ transform: `translateX(${-out * 300}px)`, opacity: 1 - out }}>
        <div
          style={{
            position: "absolute",
            left: NX,
            top: NY,
            transform: `scale(${interpolate(slam, [0, 1], [2.4, 1])})`,
            transformOrigin: `${NB.width / 2}px ${CY - NY}px`,
            opacity: Math.min(1, slam * 3),
          }}
        >
          <Numeral
            text={TEXT}
            size={S}
            hole={{
              index: 3,
              // 内圈窄（宽约为高的一半），方形头像铺满只剩中间一条、认不出是头像；改为一枚完整的圆形头像居中，上下留浅金底
              content: (w, h) => (
                <div style={{ width: w, height: h, display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(180deg, ${RAMP.yellow[0]}, #FFFFFF 50%, ${RAMP.yellow[0]})`, opacity: Math.min(1, who * 2) }}>
                  <KeyAvatar k={`gh:${m.login}`} size={w * 0.88} style={{ transform: `scale(${interpolate(who, [0, 1], [1.6, 1])})`, boxShadow: shadow("star", 0.6) }} />
                </div>
              ),
            }}
          />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: BASE + 80, textAlign: "center", opacity: slam }}>
          <div style={{ ...headStyle(72, INK) }}>第 1000 颗 Star</div>
          <div style={{ ...metaStyle(36, RAMP.yellow[8]), marginTop: 16, opacity: sub, transform: `translateY(${(1 - sub) * 16}px)` }}>
            {m.login} · {m.when}
          </div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, background: alpha("#FFFFFF", interpolate(f, [0, 3, 10], [0.9, 0.6, 0], clamp)) }} />
    </AbsoluteFill>
  );
};
