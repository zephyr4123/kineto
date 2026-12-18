import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, Card, clamp, Field, headStyle, Icon, KeyAvatar, monoStyle, numStyle, outExpo, prog } from "../components/kit";
import type { OcticonName } from "../components/octicons";
import { DAILY, dayLabel, DAYS } from "../data/stats";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";

// 镜2 时间往前走（范式：timeline-travel）。一条日期轴贯穿全片，四次出现：11-13 → 11-17 → 11-20 → 12-11。
// 镜头沿轴往前冲、急刹，指针落下，报出那天的日期和当时累计的 Star。轴上标着这一路的大事，经过画面中央时放大一下。

const D = 172; // 每天占的宽
const AXIS_Y = 690;
const CX = 960;

/** 轴上的大事：第几天、图标、颜色 */
const EVENTS: readonly { day: number; icon: OcticonName; color: string }[] = [
  { day: 0, icon: "repo", color: INK },
  { day: 1, icon: "issue-opened", color: MAIN.community },
  { day: 4, icon: "megaphone", color: MAIN.outreach },
  { day: 5, icon: "flame", color: MAIN.star },
  { day: 6, icon: "star-fill", color: MAIN.star },
  { day: 10, icon: "git-pull-request", color: MAIN.community },
  { day: 14, icon: "star-fill", color: MAIN.star },
  { day: 17, icon: "device-desktop", color: MAIN.outreach },
  { day: 20, icon: "git-merge", color: MAIN.community },
  { day: 24, icon: "repo-forked", color: MAIN.derived },
  { day: 27, icon: "device-desktop", color: MAIN.outreach },
  { day: 30, icon: "package", color: MAIN.outreach },
  { day: 32, icon: "trophy", color: MAIN.star },
];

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
  /** 进场方式：iris 从中心开圆（接满屏的人），wipe 从左往右推一道边 */
  enter: "iris" | "wipe";
  /** 途经第 1500 颗 */
  milestone1500?: boolean;
};

const DayTravel: React.FC<Props> = ({ at, from, to, travel, count, enter, milestone1500 }) => {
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
  const needle = spring({ frame: f - stopF + 6, fps: FPS, config: { damping: 15, stiffness: 170 } });
  const settle = prog(f, stopF - 4, stopF + 18);
  const shown = Math.round(interpolate(t, [0, 1], [from <= 0 ? 0 : totalBefore(from), count]));

  const dayNow = Math.max(0, Math.round(pos)); // 第一段从开源前一点出发，日期从 11-13 起显示
  const ramp = RAMP.yellow;

  return (
    <AbsoluteFill style={{ clipPath: mask }}>
      <Field role="star" frame={f + at * 50} motif="history" seed={3 + at} tilt={-8} />

      {/* 轴 */}
      <AbsoluteFill style={{ transform: `translateX(${CX - pos * D}px)`, filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
        <div style={{ position: "absolute", left: -D * 2, width: D * (DAYS + 4), top: AXIS_Y - 3, height: 6, borderRadius: 3, background: alpha(INK, 0.14) }} />
        <div style={{ position: "absolute", left: 0, width: Math.max(0, pos) * D, top: AXIS_Y - 3, height: 6, borderRadius: 3, background: MAIN.star }} />
        {Array.from({ length: DAYS }, (_, k) => {
          const near = Math.max(0, 1 - Math.abs(k - pos) / 1.2);
          const isMonth = k === 18;
          return (
            <div key={k} style={{ position: "absolute", left: k * D, top: AXIS_Y }}>
              <div style={{ position: "absolute", left: -1.5, top: -14, width: 3, height: 28, borderRadius: 2, background: k <= pos ? MAIN.star : alpha(INK, 0.28) }} />
              <div
                style={{
                  position: "absolute",
                  top: 34,
                  left: -60,
                  width: 120,
                  textAlign: "center",
                  ...monoStyle(isMonth ? 30 : 24, k <= pos + 0.01 ? ramp[8] : alpha(INK, 0.45), isMonth ? 800 : 600),
                  transform: `scale(${1 + near * 0.25})`,
                }}
              >
                {dayLabel(k)}
              </div>
            </div>
          );
        })}
        {EVENTS.map((e) => {
          const near = Math.max(0, 1 - Math.abs(e.day - pos) / 1.4);
          const s = 1 + near * 0.35;
          return (
            <div
              key={`${e.day}-${e.icon}`}
              style={{
                position: "absolute",
                left: e.day * D - 34,
                top: AXIS_Y - 118,
                width: 68,
                height: 68,
                borderRadius: 34,
                background: "#FFFFFF",
                border: `1.5px solid ${alpha(INK, 0.1)}`,
                boxShadow: `0 10px 24px -10px ${alpha(ramp[8], 0.45)}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${s}) translateY(${-near * 10}px)`,
              }}
            >
              <Icon name={e.icon} size={32} color={e.color} />
            </div>
          );
        })}
        {milestone1500 ? <Pass1500 f={f} pos={pos} /> : null}
      </AbsoluteFill>

      {/* 指针 */}
      <div
        style={{
          position: "absolute",
          left: CX - 2,
          top: AXIS_Y - 330 * needle,
          width: 4,
          height: 330 * needle,
          borderRadius: 2,
          background: `linear-gradient(${alpha(MAIN.star, 0)}, ${MAIN.star})`,
        }}
      />
      <div style={{ position: "absolute", left: CX - 13, top: AXIS_Y - 13, width: 26, height: 26, borderRadius: 13, background: MAIN.star, boxShadow: `0 0 0 6px #FFFFFF, 0 8px 18px ${alpha(ramp[8], 0.4)}` }} />

      {/* 日期：走的时候跟着翻，停下时定住 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" }}>
        <div style={{ ...numStyle(190, INK), transform: `scale(${0.94 + settle * 0.06})`, opacity: 0.55 + settle * 0.45 }}>{dayLabel(dayNow)}</div>
      </div>
      {/* 当时累计的 Star */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: AXIS_Y + 110,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 22,
          opacity: interpolate(f, [L(0.3), L(0.8)], [0, 1], clamp),
        }}
      >
        <Icon name="star-fill" size={66} color={MAIN.star} />
        <div style={{ ...numStyle(96, INK) }}>{shown.toLocaleString("en-US")}</div>
        <div style={{ ...headStyle(54, ramp[8], 800), marginTop: 10 }}>Star</div>
      </div>
    </AbsoluteFill>
  );
};

/** 途经 11-27：第 1500 颗 cage1016 */
const Pass1500: React.FC<{ f: number; pos: number }> = ({ pos }) => {
  const p = interpolate(pos, [12.6, 13.6], [0, 1], { ...clamp, easing: outExpo });
  return (
    <div style={{ position: "absolute", left: 14 * D - 170, top: AXIS_Y - 340, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${0.85 + p * 0.15})` }}>
      <Card role="star" style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 22px 14px 14px", borderRadius: 999 }}>
        <KeyAvatar k="gh:cage1016" size={64} />
        <div>
          <div style={{ ...headStyle(32, INK, 800) }}>第 1500 颗</div>
          <div style={{ ...monoStyle(20, RAMP.yellow[8]) }}>cage1016</div>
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
export const Day2: React.FC = () => <DayTravel at={B.day2} from={0} to={4} travel={2.2} count={totalBefore(4)} enter="wipe" />;

export const DAY3_FROM = beat(B.day3);
export const DAY3_LEN = beat(B.bento + 1) - DAY3_FROM;
export const Day3: React.FC = () => <DayTravel at={B.day3} from={4} to={7} travel={1.2} count={totalBefore(7)} enter="wipe" />;

export const DAY4_FROM = beat(B.day4);
export const DAY4_LEN = beat(B.brew + 1) - DAY4_FROM;
export const Day4: React.FC = () => <DayTravel at={B.day4} from={7} to={28} travel={1.7} count={totalBefore(28)} enter="wipe" milestone1500 />;
