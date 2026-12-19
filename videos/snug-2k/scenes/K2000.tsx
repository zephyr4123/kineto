import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, clamp, Field, Grain, headStyle, KeyAvatar, metaStyle, prog, rnd } from "../components/kit";
import { MILESTONES } from "../data/stats";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";

// 镜22 第 2000 颗（范式 stroke-segment-build，全片第三个整屏冲击）。暗场里「2000」拆成 23 段断开的笔画，
// 乱序、越来越快地亮起；最后几段落位、缝隙合上的那一下，整屏翻成金色，数字变成墨色。
// 随后 akmha0 的头像在最后一个「0」里亮出来，和第 1000 颗那一镜押同一个韵；下面一行写他和时间。只讲 2000，不附天数。
// 和镜11 的「砸下」拉开手法：那次是一下砸出来，这次是一笔笔拼出来。

export const K2000_FROM = beat(B.k2000);
export const K2000_LEN = beat(B.outro + 1) - K2000_FROM;
const L = (b: number) => beat(B.k2000 + b) - K2000_FROM;

const F = 380; // 字高（中心线）
const SW = 0.17 * F; // 笔画粗
const DW = 0.6 * F; // 字宽（中心线）
const G = 0.24 * F;
const R = DW / 2;
const TOTAL = 4 * DW + 3 * G;
const X0 = 960 - TOTAL / 2;
const Y0 = 190;

type Seg = { d: string; len: number };
const arc = (cx: number, cy: number, a0: number, a1: number): Seg => {
  const p = (a: number) => [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return { d: `M ${x0} ${y0} A ${R} ${R} 0 0 ${a1 > a0 ? 1 : 0} ${x1} ${y1}`, len: Math.abs(a1 - a0) * R };
};
const line = (x0: number, y0: number, x1: number, y1: number): Seg => ({ d: `M ${x0} ${y0} L ${x1} ${y1}`, len: Math.hypot(x1 - x0, y1 - y0) });

const SEGS: Seg[] = [];
// 2
{
  const x = X0;
  SEGS.push(arc(x + R, Y0 + R, Math.PI, Math.PI * 1.5), arc(x + R, Y0 + R, Math.PI * 1.5, Math.PI * 2.15));
  const sx = x + R + R * Math.cos(Math.PI * 2.15);
  const sy = Y0 + R + R * Math.sin(Math.PI * 2.15);
  SEGS.push({ d: `M ${sx} ${sy} Q ${x + DW * 0.55} ${Y0 + F * 0.62}, ${x} ${Y0 + F}`, len: F * 0.75 });
  SEGS.push(line(x, Y0 + F, x + DW * 0.5, Y0 + F), line(x + DW * 0.5, Y0 + F, x + DW, Y0 + F));
}
// 0 ×3
for (let k = 1; k < 4; k++) {
  const x = X0 + k * (DW + G);
  const cx = x + R;
  const top = Y0 + R;
  const bot = Y0 + F - R;
  SEGS.push(arc(cx, top, Math.PI, Math.PI * 1.5), arc(cx, top, Math.PI * 1.5, Math.PI * 2));
  SEGS.push(line(x + DW, top, x + DW, bot));
  SEGS.push(arc(cx, bot, 0, Math.PI * 0.5), arc(cx, bot, Math.PI * 0.5, Math.PI));
  SEGS.push(line(x, bot, x, top));
}
const N = SEGS.length;
// 乱序、越来越快
const ORDER = SEGS.map((_, i) => i).sort((a, b) => rnd(`seg${a}`) - rnd(`seg${b}`));
const lightAt = (rank: number) => 0.35 + 1.75 * (1 - (1 - rank / N) ** 1.8);
const CLOSE = 2.2; // 缝隙合上、翻成金色
// 最后一个「0」的字腔：中心线字宽减去笔画粗，再留一点白
const HOLE = { x: X0 + 3 * (DW + G) + R, y: Y0 + F / 2, d: DW - SW - 22 };

export const K2000: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, L(0.45), Easing.bezier(0.5, 0, 0.1, 1));
  const close = prog(f, L(CLOSE), L(CLOSE) + 10, Easing.out(Easing.cubic));
  const flip = prog(f, L(CLOSE), L(CLOSE) + 22, Easing.bezier(0.2, 0, 0, 1));
  const punch = spring({ frame: f - L(CLOSE), fps: FPS, config: { damping: 8, stiffness: 240 } });
  const shakeT = f - L(CLOSE);
  const shake = shakeT >= 0 && shakeT < 16 ? Math.sin(shakeT * 2.6) * (1 - shakeT / 16) * 12 : 0;
  const who = spring({ frame: f - L(CLOSE + 0.35), fps: FPS, config: { damping: 12, stiffness: 170 } });
  const sub = prog(f, L(CLOSE + 0.6), L(CLOSE + 1.1));
  const stroke = interpolate(flip, [0, 1], [0, 1]);
  const scale = f >= L(CLOSE) ? interpolate(punch, [0, 1], [1.06, 1]) : interpolate(f, [L(0.3), L(CLOSE)], [0.96, 1], clamp);

  return (
    <AbsoluteFill style={{ clipPath: `circle(${enter * 120}% at 50% 45%)`, transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
      {/* 暗场 */}
      <AbsoluteFill style={{ background: `radial-gradient(70% 80% at 50% 40%, #1B2230, #0D1117 70%)` }} />
      {/* 翻成金色：从数字中心炸开 */}
      <Grain frame={f} opacity={0.06} />
      <AbsoluteFill style={{ clipPath: `circle(${flip * 130}% at 50% 38%)` }}>
        <Field role="star" frame={f} seed={73} />
      </AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, transform: `scale(${scale})`, transformOrigin: "50% 38%" }}>
        {ORDER.map((si, rank) => {
          const s = SEGS[si];
          const at = L(lightAt(rank));
          const draw = prog(f, at, at + 9, Easing.out(Easing.cubic));
          if (draw <= 0) return null;
          // 合上之前两头各留一道缝
          const trim = 16 * (1 - close);
          const vis = Math.max(0, (s.len - 2 * trim) * draw);
          const lit = interpolate(f - at, [0, 4, 18], [1, 1, 0], clamp) * (1 - flip);
          const color = stroke > 0.5 ? INK : MAIN.star;
          return (
            <g key={si}>
              {lit > 0 ? <path d={s.d} fill="none" stroke={alpha("#FFFFFF", 0.9 * lit)} strokeWidth={SW} strokeLinecap="butt" strokeDasharray={`${vis} ${s.len * 2}`} strokeDashoffset={-trim} /> : null}
              <path d={s.d} fill="none" stroke={color} strokeOpacity={lit > 0 ? 1 - lit * 0.5 : 1} strokeWidth={SW} strokeLinecap={close > 0.9 ? "round" : "butt"} strokeDasharray={`${vis} ${s.len * 2}`} strokeDashoffset={-trim} />
            </g>
          );
        })}
      </svg>
      {/* akmha0：在最后一个「0」里 */}
      <div
        style={{
          position: "absolute",
          left: HOLE.x - HOLE.d / 2,
          top: HOLE.y - HOLE.d / 2,
          transform: `scale(${who * scale})`,
          opacity: Math.min(1, who * 2),
        }}
      >
        <KeyAvatar k={`gh:${MILESTONES.m2000.login}`} size={HOLE.d} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: Y0 + F + 96, textAlign: "center", opacity: Math.min(1, sub * 1.5), transform: `translateY(${(1 - sub) * 30}px)` }}>
        <div style={{ ...headStyle(72, INK, 700) }}>第 2000 颗 Star</div>
        <div style={{ ...metaStyle(36, RAMP.yellow[9], 700), marginTop: 16 }}>
          {MILESTONES.m2000.login} · {MILESTONES.m2000.when}
        </div>
      </div>
    </AbsoluteFill>
  );
};
