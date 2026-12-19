import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, Avatar, clamp, Grain, headStyle, Icon, KeyAvatar, metaStyle, numStyle, Odometer, outExpo, prog, rnd } from "../components/kit";
import { PEOPLE } from "../data/people";
import { STAR_ORDER, starsAt } from "../data/stats";
import { B, beat, FPS, NIGHT, RAMP } from "../theme";
import { HERO, XShot } from "./Recs";

// 镜5 + 镜6 那一晚（全片唯一的暗场）。范式：aurora-bloom-bg-flip 转进暗场，主角卡定格在鼓点上。
// 起势一来，蓝色从底部升起，整个底压成 GitHub 深色；nexmoe 那条推荐挪到左边，视频框里亮出 Snug 字标。
// 右边：从 11-17 21:10 走到 11-18 08:00，这段时间点 Star 的 124 个人按真实先后一个个出现在夜色里，Star 数跟着涨。
// 浏览量从帖子出现起匀速往上涨，走到 10.3 万（第四版是鼓点那一拍才砸出来，主人要持续变化）。
// 鼓点那一拍（第 63 拍，0:51.4，高频一下抬起 13 dB）：从卡片荡开两圈冲击波，夜空亮一下，已到场的头像按离卡片的远近依次弹一下，
// 浏览量和 Star 数一起顶一下；之后第 64–66 拍每拍底鼓再各轻轻跟一下（第五版这一拍只剩卡片放大 2.5%，看不出卡点）。
// 卡片外不再描框（记忆 video-type-and-framing：不套框）。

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
  { x0: 1040, x1: 1840, y0: 120, y1: 960 },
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

  // 浏览量没有逐时数据，按主人的意思从帖子出现到时钟走完匀速涨到 10.3 万；鼓点那一拍数字轻轻一顶
  const viewsN = interpolate(f, [L(1.6), L(11.6)], [0, 102821], clamp);
  // 鼓点：第 63 拍是重拍，之后三拍每拍一下轻的
  const drop = kick(f, L(DRUMS));
  const beats = [1, 2, 3].reduce((m, k) => Math.max(m, kick(f, L(DRUMS + k))), 0);
  const pulse = Math.max(drop, beats * 0.4);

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
        {/* 鼓点：夜空在卡片处亮一下，两圈冲击波荡开；后面三拍各荡一圈细的 */}
        <AbsoluteFill style={{ background: `radial-gradient(90% 110% at ${(CARD.cx / 1920) * 100}% ${(CARD.cy / 1080) * 100}%, ${alpha(RAMP.blue[3], 0.6)}, ${alpha(RAMP.blue[5], 0.2)} 55%, transparent 85%)`, opacity: drop }} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[
            { at: L(DRUMS), w: 12, c: NIGHT.star, o: 0.95, r: 1700 },
            { at: L(DRUMS) + 5, w: 5, c: NIGHT.accent, o: 0.8, r: 1500 },
            ...[1, 2, 3].map((k) => ({ at: L(DRUMS + k), w: 3, c: NIGHT.accent, o: 0.45, r: 900 })),
          ].map((ring, i) => {
            const t = prog(f, ring.at, ring.at + 46, outExpo);
            if (t <= 0 || t >= 1) return null;
            return <circle key={i} cx={CARD.cx} cy={CARD.cy} r={CARD.w * 0.5 + t * ring.r} fill="none" stroke={ring.c} strokeWidth={ring.w} opacity={ring.o * (1 - t)} />;
          })}
        </svg>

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
          const dist = Math.hypot(spot.x + spot.s / 2 - CARD.cx, spot.y + spot.s / 2 - CARD.cy);
          const ripple = kick(f, L(DRUMS) + (dist / 1500) * 26) * 0.35 + beats * 0.08;
          return (
            <div key={pi} style={{ position: "absolute", left: spot.x, top: spot.y, transform: `scale(${s * (1 + ripple)})` }}>
              <Avatar i={pi} size={spot.s} ring={fresh > 0.01 ? 2 + fresh * 3 : 2} ringColor={fresh > 0.01 ? alpha(NIGHT.star, 0.4 + fresh * 0.6) : alpha("#FFFFFF", 0.14)} />
            </div>
          );
        })}

        {/* 卡片 */}
        <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${1 + 0.025 * hit * (1 - prog(f, L(DRUMS + 0.3), L(DRUMS + 1)))})` }}>
          <XShot alias="xNexmoe" w={w} h={h} srcH={1398} lift={2} video={video} />
        </div>

        {/* 右边分三级：浏览最大（以万计），一夜之间的 Star 其次，时间退成一条从月亮走到太阳的细线（第三版三个大数并排、没有主次） */}
        <div style={{ position: "absolute", left: 1090, top: 150, display: "flex", alignItems: "center", gap: 16, opacity: textIn, transform: `translateY(${(1 - textIn) * 24}px)` }}>
          <KeyAvatar k="x:nexmoe" size={56} />
          <div style={{ ...metaStyle(34, NIGHT.ink, 600) }}>Nexmoe</div>
        </div>
        <div style={{ position: "absolute", left: 1076, top: 236, opacity: textIn, transform: `scale(${1 + 0.1 * pulse})`, transformOrigin: "0% 100%" }}>
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <span style={{ ...numStyle(260, NIGHT.ink), fontVariantNumeric: "tabular-nums" }}>{(viewsN / 10000).toFixed(1)}</span>
            <span style={{ ...headStyle(118, NIGHT.ink), marginLeft: 18 }}>万</span>
          </div>
          <div style={{ ...headStyle(50, NIGHT.accent), marginTop: 6, marginLeft: 8, display: "flex", alignItems: "center", gap: 14 }}>
            <Icon name="eye" size={50} color={NIGHT.accent} />
            浏览
          </div>
        </div>
        <div style={{ position: "absolute", left: 1090, top: 690, display: "flex", alignItems: "center", gap: 20, opacity: textIn, transform: `scale(${1 + 0.08 * pulse})`, transformOrigin: "0% 50%" }}>
          <Icon name="star-fill" size={64} color={NIGHT.star} />
          <Odometer value={count} size={100} color={NIGHT.ink} />
          <div style={{ ...headStyle(42, NIGHT.muted), marginLeft: 4 }}>Star</div>
        </div>
        <NightTrack t={clockT} label={clock(minute)} show={textIn} />
      </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 一拍打下去的力度：打点那一帧是 1，之后约 10 帧衰减到三分之一 */
const kick = (f: number, at: number) => (f < at ? 0 : Math.exp(-(f - at) / 10));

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

/** 从 11-17 21:10 到 11-18 08:00：月亮到太阳一条细线，亮点沿线走，头顶是此刻的时间 */
const NightTrack: React.FC<{ t: number; label: string; show: number }> = ({ t, label, show }) => {
  const X0 = 1150;
  const LEN = 560;
  const Y0 = 900;
  const x = X0 + LEN * t;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: show }}>
      <div style={{ position: "absolute", left: X0 - 60, top: Y0 - 20 }}>
        <Icon name="moon" size={40} color={NIGHT.muted} />
      </div>
      <div style={{ position: "absolute", left: X0 + LEN + 20, top: Y0 - 20 }}>
        <Icon name="sun" size={40} color={NIGHT.star} style={{ opacity: 0.45 + 0.55 * t }} />
      </div>
      <div style={{ position: "absolute", left: X0, top: Y0 - 1.5, width: LEN, height: 3, borderRadius: 2, background: alpha("#FFFFFF", 0.16) }} />
      <div style={{ position: "absolute", left: X0, top: Y0 - 1.5, width: LEN * t, height: 3, borderRadius: 2, background: `linear-gradient(90deg, ${NIGHT.accent}, ${NIGHT.star})` }} />
      <div style={{ position: "absolute", left: x - 9, top: Y0 - 9, width: 18, height: 18, borderRadius: 9, background: "#FFFFFF", boxShadow: `0 0 0 5px ${alpha(NIGHT.star, 0.28)}` }} />
      <div style={{ position: "absolute", left: Math.min(x, X0 + LEN - 110) - 140, width: 280, top: Y0 - 62, textAlign: "center", ...metaStyle(30, NIGHT.muted, 500), fontVariantNumeric: "tabular-nums" }}>{label}</div>
    </div>
  );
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
