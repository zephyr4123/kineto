import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, clamp, Field, Grain, headStyle, KeyAvatar, metaStyle, numeralBox, Numeral, prog, shadow } from "../components/kit";
import { NUMERALS } from "../data/numerals";
import { MILESTONES } from "../data/stats";
import { B, beat, FPS, INK, NIGHT, RAMP } from "../theme";

// 镜22 第 2000 颗（全片第三个整屏冲击）。暗场里沿 Fraunces 的轮廓一笔笔描出「2000」，越描越快；
// 描完合上的那一下，字身填满墨色，整屏从数字中心翻成金色。随后 akmha0 的头像在最后一个「0」的内腔里亮出来，
// 和第 1000 颗押同一个韵；下面一行写他和时间。只讲 2000，不附天数。和镜11 拉开手法：那次一下砸出来，这次一笔笔描出来。

export const K2000_FROM = beat(B.k2000);
export const K2000_LEN = beat(B.outro + 1) - K2000_FROM;
const L = (b: number) => beat(B.k2000 + b) - K2000_FROM;

const TEXT = "2000";
const S = 520;
const NB = numeralBox(TEXT, S);
const K = S / NUMERALS.upm;
const NX = (1920 - NB.width) / 2;
const BASE = 600;
const NY = BASE - NB.baseline;
const CY = NY + NB.capTop + (NB.baseline - NB.capTop) / 2;
const GLYPHS = [...TEXT].map((ch) => NUMERALS.glyphs[ch as keyof typeof NUMERALS.glyphs]);
const XS = GLYPHS.map((_, i) => NX + GLYPHS.slice(0, i).reduce((a, g) => a + g.adv * K, 0));

/** 每个字开始描与描完的拍（越来越快） */
const DRAW = [
  [0.3, 1.5],
  [0.8, 1.85],
  [1.2, 2.05],
  [1.5, 2.15],
] as const;
const CLOSE = 2.2;

export const K2000: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, L(0.45), Easing.bezier(0.5, 0, 0.1, 1));
  const fill = prog(f, L(CLOSE), L(CLOSE) + 10, Easing.out(Easing.cubic));
  const flip = prog(f, L(CLOSE), L(CLOSE) + 22, Easing.bezier(0.2, 0, 0, 1));
  const punch = spring({ frame: f - L(CLOSE), fps: FPS, config: { damping: 8, stiffness: 240 } });
  const shakeT = f - L(CLOSE);
  const shake = shakeT >= 0 && shakeT < 16 ? Math.sin(shakeT * 2.6) * (1 - shakeT / 16) * 12 : 0;
  const who = spring({ frame: f - L(CLOSE + 0.35), fps: FPS, config: { damping: 13, stiffness: 150 } });
  const sub = prog(f, L(CLOSE + 0.6), L(CLOSE + 1.1));
  const scale = f >= L(CLOSE) ? interpolate(punch, [0, 1], [1.06, 1]) : interpolate(f, [L(0.3), L(CLOSE)], [0.96, 1], clamp);
  const m = MILESTONES.m2000;

  return (
    <AbsoluteFill style={{ clipPath: `circle(${enter * 120}% at 50% 45%)`, transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
      {/* 暗场：GitHub 深色模式的底 */}
      <AbsoluteFill style={{ background: `radial-gradient(70% 80% at 50% 40%, #1B2230, ${NIGHT.bg} 70%)` }} />
      <Grain frame={f} opacity={0.06} />
      {/* 翻成金色：从数字中心铺开 */}
      <AbsoluteFill style={{ clipPath: `circle(${flip * 130}% at 50% ${(CY / 1080) * 100}%)` }}>
        <Field role="star" frame={f} seed={73} />
      </AbsoluteFill>

      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `960px ${CY}px` }}>
        {/* 描边：沿字形轮廓走，笔头一点白 */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 1 - fill }}>
          {GLYPHS.map((g, i) => {
            const [a, b] = DRAW[i];
            const p = prog(f, L(a), L(b), Easing.inOut(Easing.quad));
            if (p <= 0) return null;
            return (
              <g key={i} transform={`translate(${XS[i]} ${BASE}) scale(${K} ${-K})`}>
                <path d={g.d} fill="none" stroke={NIGHT.star} strokeWidth={9 / K} pathLength={1} strokeDasharray={`${p} 1`} strokeLinejoin="round" />
                {p < 1 ? <path d={g.d} fill="none" stroke="#FFFFFF" strokeWidth={13 / K} pathLength={1} strokeDasharray="0.025 1" strokeDashoffset={-(p - 0.025)} strokeLinecap="round" /> : null}
              </g>
            );
          })}
        </svg>
        {/* 合上：字身填满墨色，头像在最后一个 0 里 */}
        <div style={{ position: "absolute", left: NX, top: NY, opacity: fill }}>
          <Numeral
            text={TEXT}
            size={S}
            color={INK}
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
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 0, right: 0, top: BASE + 92, textAlign: "center", opacity: Math.min(1, sub * 1.5), transform: `translateY(${(1 - sub) * 30}px)` }}>
        <div style={{ ...headStyle(76, INK) }}>第 2000 颗 Star</div>
        <div style={{ ...metaStyle(38, RAMP.yellow[8]), marginTop: 16 }}>
          {m.login} · {m.when}
        </div>
      </div>
      {/* 合上那一下的白闪，很短 */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: alpha("#FFFFFF", interpolate(f - L(CLOSE), [0, 2, 12], [0, 0.5, 0], clamp)) }} />
    </AbsoluteFill>
  );
};
