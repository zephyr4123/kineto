import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { alpha, Card, clamp, Field, headStyle, Icon, KeyAvatar, metaStyle, numStyle, Odometer, outExpo, prog, shadow } from "../components/kit";
import { DAILY, dayLabel, DAYS } from "../data/stats";
import { B, beat, INK, MAIN, RAMP } from "../theme";

// 镜2 时间往前走（范式：timeline-travel）。一条逐日 Star 的柱子贯穿全片，四次出现：11-13 → 11-17 → 11-20 → 12-11。
// 每天一根柱，高度是那天新增的 Star；镜头沿柱子往前冲、急刹。走过的日子柱子由虚变实，停下的那天柱子亮成白色、报出当天新增。
// 上方是日期和当时累计的 Star。11-18 那根 527 的高柱在第二次出现时已经立在右边，预告下一段。

const D = 172; // 每天占的宽
const BASE_Y = 900; // 柱子的底
const BAR_W = 92;
const BAR_MAX = 400;
const CX = 960;
const barH = (add: number) => 26 + (add / 527) * BAR_MAX;

/** 某一天开头的累计 Star（第 k 天 0 点之前） */
const totalBefore = (k: number) => (k <= 0 ? 0 : DAILY[Math.min(k, DAYS) - 1].total);

type Props = {
  /** 这一镜在成片里从第几拍起 */
  at: number;
  /** 从第几天走到第几天 */
  from: number;
  to: number;
  /** 走几拍、停稳几拍 */
  travel: number;
  /** 停下时报的数：默认是那天开头的累计；11-13 那天报全天的 1 颗 */
  count: number;
  /** 出发时报的数：接上一镜停下的数（不写就是出发那天开头的累计），数字只往上走 */
  startCount?: number;
  /** 进场方式：iris 从中心开圆（接满屏的人），wipe 从左往右推一道边 */
  enter: "iris" | "wipe";
  /** 途经第 1500 颗 */
  milestone1500?: boolean;
};

const DayTravel: React.FC<Props> = ({ at, from, to, travel, count, startCount, enter, milestone1500 }) => {
  const f = useCurrentFrame();
  const L = (b: number) => beat(at + b) - beat(at);

  // 进场
  const inP = prog(f, 0, L(0.7), outExpo);
  const mask =
    enter === "iris"
      ? `circle(${inP * 120}% at 50% 50%)`
      : `polygon(0 0, ${inP * 112}% 0, ${inP * 112 - 12}% 100%, 0 100%)`;

  // 走：先加速再急刹（贝塞尔：慢起、长冲、急停）
  const t = interpolate(f, [L(0.4), L(0.4 + travel)], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.12, 1) });
  const pos = from + (to - from) * t;
  const speed = Math.abs(interpolate(f + 1, [L(0.4), L(0.4 + travel)], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.12, 1) }) - t) * Math.abs(to - from) * D;
  const blur = Math.min(10, speed * 0.18);

  // 停下：指针落下、日期和数字定住
  const stopF = L(0.4 + travel);
  const settle = prog(f, stopF - 4, stopF + 18);
  const shown = Math.round(interpolate(t, [0, 1], [startCount ?? (from <= 0 ? 0 : totalBefore(from)), count]));

  const dayNow = Math.max(0, Math.round(pos)); // 第一段从开源前一点出发，日期从 11-13 起显示
  const ramp = RAMP.yellow;
  const cur = Math.max(0, Math.min(DAYS - 1, to));

  return (
    <AbsoluteFill style={{ clipPath: mask }}>
      <Field role="star" frame={f + at * 50} seed={3 + at} tilt={-8} />

      {/* 柱子 */}
      <AbsoluteFill style={{ transform: `translateX(${CX - pos * D}px)`, filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
        <div style={{ position: "absolute", left: -D * 3, width: D * (DAYS + 6), top: BASE_Y, height: 3, borderRadius: 2, background: alpha(INK, 0.22) }} />
        {DAILY.map(({ day, add }) => {
          const passed = day < pos - 0.5;
          const here = day === cur ? settle : 0;
          const h = barH(add);
          const solid = passed ? 1 : here;
          return (
            <div key={day} style={{ position: "absolute", left: day * D - BAR_W / 2, top: BASE_Y - h, width: BAR_W, height: h }}>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "22px 22px 6px 6px",
                  // 走过的日子是金色实柱（第二版是近黑，太重）；停下那天亮成白色；还没到的是半透明白
                  background: here > 0 ? "#FFFFFF" : passed ? `linear-gradient(180deg, ${ramp[3]}, ${ramp[4]})` : alpha("#FFFFFF", 0.42),
                  boxShadow: here > 0 ? shadow("star", 1.2) : undefined,
                  transform: `scaleY(${here > 0 ? 0.92 + here * 0.08 : 1})`,
                  transformOrigin: "50% 100%",
                }}
              />
              {/* 停下那天的新增数，立在柱顶 */}
              {day === cur && add > 1 ? (
                <div style={{ position: "absolute", left: -60, right: -60, bottom: h + 18, textAlign: "center", opacity: here, transform: `translateY(${(1 - here) * 16}px)`, ...numStyle(44, INK) }}>
                  +{add}
                </div>
              ) : null}
              <div
                style={{
                  position: "absolute",
                  left: -50,
                  right: -50,
                  top: h + 22,
                  textAlign: "center",
                  ...metaStyle(26, solid > 0.5 ? INK : ramp[7], day === cur ? 800 : 600),
                }}
              >
                {dayLabel(day)}
              </div>
            </div>
          );
        })}
        {milestone1500 ? <Pass1500 f={f} pos={pos} /> : null}
      </AbsoluteFill>

      {/* 日期与当时累计的 Star */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 118, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <div style={{ ...numStyle(200, INK), transform: `scale(${0.95 + settle * 0.05})` }}>{dayLabel(dayNow)}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: interpolate(f, [L(0.3), L(0.8)], [0, 1], clamp) }}>
          <Icon name="star-fill" size={54} color={MAIN.star} style={{ filter: `drop-shadow(0 4px 8px ${alpha(ramp[7], 0.3)})` }} />
          <Odometer value={shown} size={68} color={INK} />
          <div style={{ ...headStyle(44, ramp[8]) }}>Star</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 途经 11-27：第 1500 颗 cage1016 */
const Pass1500: React.FC<{ f: number; pos: number }> = ({ pos }) => {
  const p = interpolate(pos, [12.6, 13.6], [0, 1], { ...clamp, easing: outExpo });
  return (
    <div style={{ position: "absolute", left: 14 * D - 150, top: BASE_Y - barH(DAILY[14].add) - 150, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${0.85 + p * 0.15})` }}>
      <Card role="star" style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 26px 12px 12px", borderRadius: 999 }}>
        <KeyAvatar k="gh:cage1016" size={72} />
        <div>
          <div style={{ ...headStyle(32, INK) }}>第 1500 颗</div>
          <div style={{ ...metaStyle(24, RAMP.yellow[8]) }}>cage1016</div>
        </div>
      </Card>
    </div>
  );
};

// 四次出现
export const DAY1_FROM = beat(B.day1);
export const DAY1_LEN = beat(B.firsts + 1) - DAY1_FROM;
export const Day1: React.FC = () => <DayTravel at={B.day1} from={-0.6} to={0} travel={1.6} count={1} enter="iris" />;

export const DAY2_FROM = beat(B.day2);
export const DAY2_LEN = beat(B.recs + 1) - DAY2_FROM;
// 接「头四天」：停在 11-16 结束时的 247，往前一天到 11-17（第二版从 11-13 重走一遍，Star 数倒回 0）
export const Day2: React.FC = () => <DayTravel at={B.day2} from={2.6} to={4} travel={1.6} count={totalBefore(4)} startCount={247} enter="wipe" />;

export const DAY3_FROM = beat(B.day3);
export const DAY3_LEN = beat(B.bento + 1) - DAY3_FROM;
// 接「第 1000 颗」（11-19 13:44）：从 1000 数到 11-20 开头的 1071
export const Day3: React.FC = () => <DayTravel at={B.day3} from={5.6} to={7} travel={1.2} count={totalBefore(7)} startCount={1000} enter="wipe" />;

export const DAY4_FROM = beat(B.day4);
export const DAY4_LEN = beat(B.brew + 1) - DAY4_FROM;
export const Day4: React.FC = () => <DayTravel at={B.day4} from={7} to={28} travel={1.7} count={totalBefore(28)} enter="wipe" milestone1500 />;
