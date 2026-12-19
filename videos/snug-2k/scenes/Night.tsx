import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, Avatar, clamp, Grain, headStyle, Icon, KeyAvatar, metaStyle, numStyle, Odometer, outExpo, prog, rnd } from "../components/kit";
import { PEOPLE } from "../data/people";
import { STAR_ORDER, starsAt } from "../data/stats";
import { B, beat, FPS, NIGHT, RAMP } from "../theme";
import { HERO, XShot } from "./Recs";

// 镜5 + 镜6 那一晚（全片唯一的暗场）。范式：aurora-bloom-bg-flip 转进暗场，主角卡定格在鼓点上。
// 起势一来，蓝色从底部升起，整个底压成 GitHub 深色；nexmoe 那条推荐挪到左边，视频框里亮出 Snug 字标。
// 右边是时钟：从 11-17 21:10 走到 11-18 08:00，这段时间点 Star 的 124 个人按真实先后一个个出现在夜色里，Star 数跟着涨。
// 鼓点进来的那一拍，卡片四周描出一圈线，「102,821 浏览」定住。

export const NIGHT_FROM = beat(B.night);
export const NIGHT_LEN = beat(B.surge + 1.2) - NIGHT_FROM;
const L = (b: number) => beat(B.night + b) - NIGHT_FROM;

const at = (d: number, h: number, m: number) => (d - 13) * 1440 + h * 60 + m;
const T0 = at(17, 21, 10);
const T1 = at(18, 8, 0);
const DRUMS = B.surge - 4 - B.night; // 第 63 拍，鼓点进来

// 卡片挪到左边后的位置
const CARD = { cx: 640, cy: 560, w: 500 };
const cardH = (w: number) => (w * 1398) / 1096;

// 这段时间点 Star 的人，以及他们在画面里的位置（避开卡片和右边的字）
const ARRIVALS = STAR_ORDER.filter((i) => PEOPLE[i][2] >= T0 && PEOPLE[i][2] < T1);
const AVOID = [
  { x0: CARD.cx - CARD.w / 2 - 40, x1: CARD.cx + CARD.w / 2 + 40, y0: CARD.cy - cardH(CARD.w) / 2 - 40, y1: CARD.cy + cardH(CARD.w) / 2 + 40 },
  { x0: 1040, x1: 1820, y0: 150, y1: 920 },
];
const SPOTS = (() => {
  const spots: { x: number; y: number; s: number }[] = [];
  let seed = 0;
  for (let n = 0; n < ARRIVALS.length; n++) {
    for (let tries = 0; tries < 400; tries++) {
      seed++;
      const s = rnd(`ns${seed}`, 40, 60);
      const x = rnd(`nx${seed}`, 30, 1890 - s);
      const y = rnd(`ny${seed}`, 30, 1050 - s);
      const hit = AVOID.some((r) => x + s > r.x0 && x < r.x1 && y + s > r.y0 && y < r.y1) || spots.some((p) => Math.hypot(p.x - x, p.y - y) < (p.s + s) / 2 + 10);
      if (!hit) {
        spots.push({ x, y, s });
        break;
      }
    }
  }
  return spots;
})();

export const Night: React.FC = () => {
  const f = useCurrentFrame();

  // 转场：蓝色从底部升起，压成深色
  const bloom = prog(f, 0, L(0.9), Easing.bezier(0.5, 0, 0.2, 1));
  const r = bloom * 150;

  // 卡片挪到左边
  const move = prog(f, L(0.6), L(2), Easing.bezier(0.4, 0, 0.1, 1));
  const cx = interpolate(move, [0, 1], [HERO.cx, CARD.cx]);
  const cy = interpolate(move, [0, 1], [HERO.cy, CARD.cy]);
  const w = interpolate(move, [0, 1], [HERO.w, CARD.w]);
  const video = prog(f, L(1.4), L(2.4));
  // 起势期间镜头慢慢推近，鼓点后回到原位并轻轻一顿
  const push = 1 + 0.06 * prog(f, L(1), L(DRUMS), Easing.in(Easing.quad)) - 0.06 * prog(f, L(DRUMS), L(DRUMS + 0.5), outExpo);
  const hit = spring({ frame: f - L(DRUMS), fps: FPS, config: { damping: 10, stiffness: 220 } });
  const shake = f >= L(DRUMS) && f < L(DRUMS) + 14 ? Math.sin((f - L(DRUMS)) * 2.2) * (1 - (f - L(DRUMS)) / 14) * 6 : 0;

  // 时钟：起势时走得慢，鼓点后加快
  const clockT = interpolate(f, [L(1.6), L(11.6)], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.6, 1) });
  const minute = Math.round(T0 + (T1 - T0) * clockT);
  const count = starsAt(minute);

  // 描线：鼓点那一拍沿卡片四周跑一圈
  const trace = prog(f, L(DRUMS), L(DRUMS + 0.7), Easing.bezier(0.3, 0, 0.2, 1));
  const views = prog(f, L(DRUMS), L(DRUMS + 0.25), outExpo);
  const viewsN = interpolate(f, [L(DRUMS) - 6, L(DRUMS) + 24], [0, 102821], { ...clamp, easing: outExpo });

  const h = cardH(w);
  const textIn = prog(f, L(1.4), L(2.4));

  return (
    <AbsoluteFill>
      {/* 起势的前沿：一圈蓝色先升上来，深色紧跟着铺满 */}
      {bloom < 1 ? (
        <AbsoluteFill
          style={{
            clipPath: `circle(${r + 14}% at 50% 115%)`,
            background: `linear-gradient(0deg, ${RAMP.blue[5]}, ${RAMP.blue[3]} 60%, ${RAMP.blue[1]})`,
            opacity: 1 - bloom * 0.3,
          }}
        />
      ) : null}
      <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 115%)` }}>
      <NightField f={f} />

      <AbsoluteFill style={{ transform: `scale(${push}) translateX(${shake}px)` }}>
        {/* 到场的人 */}
        {ARRIVALS.map((pi, k) => {
          const spot = SPOTS[k];
          if (!spot) return null;
          const t = (PEOPLE[pi][2] - T0) / (T1 - T0);
          // 反解时钟：这个人在第几帧出现
          const appear = clockFrame(t);
          const s = spring({ frame: f - appear, fps: FPS, config: { damping: 14, stiffness: 180 } });
          if (s <= 0.001) return null;
          const fresh = 1 - prog(f, appear, appear + 40);
          return (
            <div key={pi} style={{ position: "absolute", left: spot.x, top: spot.y, transform: `scale(${s})` }}>
              <Avatar i={pi} size={spot.s} ring={fresh > 0.01 ? 2 + fresh * 3 : 2} ringColor={fresh > 0.01 ? alpha(NIGHT.star, 0.4 + fresh * 0.6) : alpha("#FFFFFF", 0.14)} />
            </div>
          );
        })}

        {/* 卡片 */}
        <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${1 + 0.025 * hit * (1 - prog(f, L(DRUMS + 0.3), L(DRUMS + 1)))})` }}>
          <XShot alias="xNexmoe" w={w} h={h} srcH={1398} lift={2} video={video} />
          <Trace w={w} h={h} t={trace} />
        </div>

        {/* 右边：时刻、浏览数、Star 数 */}
        <div style={{ position: "absolute", left: 1080, top: 180, opacity: textIn, transform: `translateY(${(1 - textIn) * 24}px)` }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 16, padding: "8px 24px 8px 8px", borderRadius: 999, background: alpha("#FFFFFF", 0.1) }}>
            <KeyAvatar k="x:nexmoe" size={52} />
            <div style={{ ...metaStyle(30, NIGHT.ink, 700) }}>Nexmoe · 11-17 21:10</div>
          </div>
          <div style={{ ...numStyle(108, NIGHT.ink), marginTop: 26, display: "flex", gap: "0.42em" }}>
            {clock(minute)
              .split(" ")
              .map((part) => (
                <span key={part.length}>{part}</span>
              ))}
          </div>
        </div>
        <div style={{ position: "absolute", left: 1080, top: 470, opacity: views, transform: `scale(${0.85 + 0.15 * views})`, transformOrigin: "0% 50%" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
            <Odometer value={viewsN} size={136} color={NIGHT.ink} />
          </div>
          <div style={{ ...headStyle(48, NIGHT.accent, 700), marginTop: 18, display: "flex", alignItems: "center", gap: 14 }}>
            <Icon name="eye" size={48} color={NIGHT.accent} />
            浏览
          </div>
        </div>
        <div style={{ position: "absolute", left: 1080, top: 790, display: "flex", alignItems: "center", gap: 20, opacity: textIn }}>
          <Icon name="star-fill" size={64} color={NIGHT.star} />
          <Odometer value={count} size={88} color={NIGHT.ink} />
          <div style={{ ...headStyle(40, NIGHT.muted, 700), marginLeft: 6 }}>Star</div>
        </div>
      </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 时钟走到 t（0–1）时是第几帧：反解上面那条缓动曲线 */
const CLOCK_EASE = Easing.bezier(0.55, 0, 0.6, 1);
const clockFrame = (t: number) => {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (CLOCK_EASE(mid) < t) lo = mid;
    else hi = mid;
  }
  return L(1.6) + (L(11.6) - L(1.6)) * lo;
};

const clock = (minute: number) => {
  const d = 13 + Math.floor(minute / 1440);
  const m = minute % 1440;
  return `11-${d} ${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** 夜色：GitHub 深色底，两团深蓝慢慢漂，加颗粒 */
const NightField: React.FC<{ f: number }> = ({ f }) => {
  const a = f / 240;
  return (
    <AbsoluteFill style={{ background: NIGHT.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 70% at ${30 + Math.sin(a) * 8}% ${85 + Math.cos(a) * 6}%, ${alpha(NIGHT.haze, 0.9)}, transparent 70%), radial-gradient(45% 55% at ${78 + Math.cos(a * 0.8) * 6}% ${20 + Math.sin(a * 0.7) * 8}%, ${alpha("#1F6FEB", 0.22)}, transparent 70%)`,
        }}
      />
      <Grain frame={f} opacity={0.12} />
    </AbsoluteFill>
  );
};

/** 沿卡片四周描一圈线（实线，不发光） */
const Trace: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => {
  if (t <= 0) return null;
  const pad = 14;
  const rx = w * 0.045 + pad;
  const W = w + pad * 2;
  const H = h + pad * 2;
  const per = 2 * (W + H) - 8 * rx + 2 * Math.PI * rx;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: -pad, top: -pad, overflow: "visible" }}>
      <rect x={1.5} y={1.5} width={W - 3} height={H - 3} rx={rx} fill="none" stroke={NIGHT.star} strokeWidth={3} strokeDasharray={per} strokeDashoffset={per * (1 - t)} />
    </svg>
  );
};
