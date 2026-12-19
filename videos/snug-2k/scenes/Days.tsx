import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { alpha, Card, clamp, Field, headStyle, Icon, KeyAvatar, metaStyle, numStyle, Odometer, outExpo, prog } from "../components/kit";
import { DAILY, dayLabel, DAYS, downloadsAt, DL_CUM } from "../data/stats";
import { B, beat, INK, MAIN, RAMP } from "../theme";

// 镜2 时间往前走（主人在样板页选定 A 山脊，2026-12-19）。全片四次出现：11-13 → 11-17 → 11-20 → 12-11。
// 累计 Star 画成一条圆顺的山脊线，线下是由金到白的渐变面；没走到的日子只留一条虚线，第二次出现时已能看见 11-18 那一下陡升。
// 星标骑在线头上走，停下时冒出当天新增。镜头随走过的天数拉远（每天占的宽越来越窄），纵向随累计数缩放：
// 走到 12-11 时整段历史都在画面里，11-18 那一夜看得出山脊陡然拔起。底下一把细刻度尺，只有当天的日期加粗。
// 读数在左上：Star 最大、日期其次、下载最小（主人：下载随四段一起涨，不要喧宾夺主，只讲总数）。
// 第三版是一排半透明的柱子，像 PPT 汇报。

const G = 900; // 地平线
const CX = 1400; // 线头停在画面的这一列
const H = 420; // 山脊最高处离地的高度

/** 第 k 天开头的累计 Star */
const totalBefore = (k: number) => (k <= 0 ? 0 : DAILY[Math.min(k, DAYS) - 1].total);
/** 曲线：第 k 天的点放在 x = k，值是那天开头的累计；停在第 k 天时，线头正好是这一刻报的数 */
const cumAt = (p: number) => {
  if (p <= 0) return 0;
  if (p >= DAYS) return totalBefore(DAYS);
  const k = Math.floor(p);
  return totalBefore(k) + (p - k) * DAILY[k].add;
};
/** 每天占的宽：走得越远越窄，停在 12-11 时 11-13 也在画面里 */
const dayWidth = (pos: number) => Math.max(46, Math.min(205, 1300 / (Math.max(0, pos) + 2)));

const WEEK = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const weekday = (k: number) => WEEK[new Date(2026, 10, 13 + k).getDay()];

/** 第 1500 颗在曲线上的位置（11-27 那天里） */
const P1500 = (() => {
  let k = 0;
  while (k < DAYS && totalBefore(k + 1) < 1500) k++;
  return k + (1500 - totalBefore(k)) / DAILY[k].add;
})();

type Props = {
  /** 这一镜在成片里从第几拍起 */
  at: number;
  /** 从第几天走到第几天 */
  from: number;
  to: number;
  /** 走几拍 */
  travel: number;
  /** 停下时报的 Star：默认是那天开头的累计；11-13 那天报全天的 1 颗 */
  count: number;
  /** 出发时报的 Star：接上一镜停下的数，数字只往上走 */
  startCount?: number;
  /** 下载累计：出发时、停下时 */
  dl: readonly [number, number];
  /** 进场方式：through 接开场穿过「0」后的金色底，整镜淡入、内容从稍大缩回；wipe 从左往右推一道边 */
  enter: "through" | "wipe";
  /** 途经第 1500 颗 */
  milestone1500?: boolean;
};

const DayTravel: React.FC<Props> = ({ at, from, to, travel, count, startCount, dl, enter, milestone1500 }) => {
  const f = useCurrentFrame();
  const L = (b: number) => beat(at + b) - beat(at);
  const uid = `d${at}`;

  // 进场
  const inP = prog(f, 0, L(0.7), outExpo);
  const through = enter === "through";
  const fadeIn = through ? prog(f, 0, L(0.45), Easing.bezier(0.3, 0, 0.2, 1)) : 1;
  const mask = through ? undefined : `polygon(0 0, ${inP * 112}% 0, ${inP * 112 - 12}% 100%, 0 100%)`;

  // 走：慢起、长冲、急停
  const ease = Easing.bezier(0.65, 0, 0.12, 1);
  const t = interpolate(f, [L(0.4), L(0.4 + travel)], [0, 1], { ...clamp, easing: ease });
  const t1 = interpolate(f + 1, [L(0.4), L(0.4 + travel)], [0, 1], { ...clamp, easing: ease });
  const pos = from + (to - from) * t;
  const speed = Math.abs(t1 - t) * Math.abs(to - from); // 每帧走几天
  const blur = Math.min(6, speed * 40);

  // 停下
  const stopF = L(0.4 + travel);
  const settle = prog(f, stopF - 4, stopF + 22);
  const pop = interpolate(settle, [0, 0.6, 1], [0, 1.12, 1]);
  const stars = interpolate(t, [0, 1], [startCount ?? totalBefore(Math.max(0, from)), count]);
  const downloads = interpolate(t, [0, 1], [dl[0], dl[1]]);
  const dayNow = Math.max(0, Math.round(pos));
  const cur = Math.max(0, Math.min(DAYS - 1, to));
  const ramp = RAMP.yellow;

  // 画面坐标
  const D = dayWidth(pos);
  const X = (p: number) => CX + (p - pos) * D;
  const now = cumAt(pos);
  const sc = H / Math.max(30, now * 1.05 + 8);
  const Y = (v: number) => G - v * sc;

  // 山脊线：Catmull-Rom 转三次贝塞尔，控制点夹在相邻两点之间，不会冲过头
  const pts: [number, number][] = [
    [-4, 0],
    [0, 0],
  ];
  for (let k = 1; k <= DAYS; k++) pts.push([k, totalBefore(k)]);
  pts.push([DAYS + 4, totalBefore(DAYS)]);
  const P = pts.map(([p, v]) => [X(p), Y(v)] as const);
  const within = (v: number, a: number, b: number) => Math.min(Math.max(v, Math.min(a, b)), Math.max(a, b));
  let d = `M ${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[Math.min(P.length - 1, i + 2)];
    const c1y = within(p1[1] + (p2[1] - p0[1]) / 6, p1[1], p2[1]);
    const c2y = within(p2[1] - (p3[1] - p1[1]) / 6, p1[1], p2[1]);
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${c1y} ${p2[0] - (p3[0] - p1[0]) / 6} ${c2y} ${p2[0]} ${p2[1]}`;
  }
  const area = `${d} L ${P[P.length - 1][0]} ${G} L ${P[0][0]} ${G} Z`;
  const mx = X(pos);
  const my = Y(now);

  // 刻度尺：每天一道长刻度，宽的时候再加三道短刻度；日期按宽度隔天写，当天一定写
  const every = Math.ceil(80 / D);
  const ticks: React.ReactNode[] = [];
  for (let k = -3; k < DAYS + 3; k++) {
    const x = X(k);
    if (x < -120 || x > 2040) continue;
    ticks.push(<line key={`t${k}`} x1={x} y1={G} x2={x} y2={G + 26} stroke={alpha(ramp[8], 0.5)} strokeWidth={2} />);
    if (D > 120) {
      for (let q = 1; q < 4; q++) ticks.push(<line key={`q${k}-${q}`} x1={x + (q * D) / 4} y1={G} x2={x + (q * D) / 4} y2={G + 10} stroke={alpha(ramp[8], 0.28)} strokeWidth={1.5} />);
    }
    const isCur = k === cur && settle > 0;
    const show = k >= 0 && k < DAYS && (k === cur || (k % every === 0 && Math.abs(k - cur) * D > 74));
    if (show) {
      ticks.push(
        <text
          key={`l${k}`}
          x={x}
          y={G + 72}
          textAnchor="middle"
          style={{ ...metaStyle(isCur ? 40 : 28, isCur ? INK : ramp[8], isCur ? 600 : 400) }}
          fill={isCur ? INK : ramp[8]}
          opacity={k <= pos + 0.5 ? 1 : 0.55}
        >
          {dayLabel(k)}
        </text>,
      );
    }
  }
  const add = DAILY[cur].add;

  return (
    <AbsoluteFill style={{ clipPath: mask, opacity: fadeIn, transform: through ? `scale(${1 + 0.08 * (1 - fadeIn)})` : undefined }}>
      <Field role="star" frame={f + at * 50} seed={3 + at} tilt={-8} />

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={ramp[2]} stopOpacity={0.9} />
            <stop offset="0.6" stopColor={ramp[1]} stopOpacity={0.6} />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.5} />
          </linearGradient>
          <clipPath id={`${uid}-past`}>
            <rect x={-10} y={0} width={mx + 10} height={1080} />
          </clipPath>
          <clipPath id={`${uid}-fut`}>
            <rect x={mx} y={0} width={2000} height={1080} />
          </clipPath>
          <filter id={`${uid}-sh`} x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx={0} dy={10} stdDeviation={10} floodColor={ramp[7]} floodOpacity={0.3} />
          </filter>
          <filter id={`${uid}-mb`} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} />
          </filter>
        </defs>
        <g filter={blur > 0.3 ? `url(#${uid}-mb)` : undefined}>
          <path d={area} fill={`url(#${uid}-fill)`} clipPath={`url(#${uid}-past)`} />
          <g clipPath={`url(#${uid}-past)`}>
            <path d={d} fill="none" stroke={ramp[5]} strokeWidth={6} strokeLinecap="round" filter={`url(#${uid}-sh)`} />
          </g>
          <path d={d} fill="none" stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={2.5} transform="translate(0 -5)" clipPath={`url(#${uid}-past)`} />
          <path d={d} fill="none" stroke={ramp[6]} strokeOpacity={0.32} strokeWidth={3} strokeDasharray="2 14" strokeLinecap="round" clipPath={`url(#${uid}-fut)`} />
          <line x1={0} y1={G} x2={1920} y2={G} stroke={alpha(ramp[8], 0.35)} strokeWidth={2} />
          {ticks}
        </g>
        {/* 线头：一根虚线落到刻度尺上，星标骑在线头上，停下时外圈荡开一圈、头顶冒出当天新增 */}
        <line x1={mx} y1={my + 40} x2={mx} y2={G} stroke={ramp[6]} strokeWidth={2.5} strokeDasharray="3 9" strokeLinecap="round" />
        {settle > 0 && settle < 1 ? <circle cx={mx} cy={my} r={40 + settle * 70} fill="none" stroke={ramp[3]} strokeWidth={3} opacity={(1 - settle) * 0.8} /> : null}
        <g transform={`translate(${mx} ${my}) rotate(${pos * 40}) translate(-40 -40)`} style={{ filter: `drop-shadow(0 8px 10px ${alpha(ramp[7], 0.4)})` }}>
          <svg width={80} height={80} viewBox="0 0 24 24" overflow="visible">
            <path d={STAR_D} fill={ramp[2]} stroke="#FFFFFF" strokeWidth={1.4} />
          </svg>
        </g>
        {add > 1 ? (
          <text x={mx} y={my - 74} textAnchor="middle" fill={ramp[6]} opacity={settle} transform={`translate(0 ${(1 - pop) * 20})`} style={{ ...numStyle(54, ramp[6], 600) }}>
            +{add}
          </text>
        ) : null}
      </svg>

      {milestone1500 ? <Pass1500 x={X(P1500)} y={Y(1500)} show={interpolate(pos, [P1500 - 0.4, P1500 + 0.6], [0, 1], { ...clamp, easing: outExpo })} /> : null}

      {/* 读数：Star 最大、日期其次、下载最小 */}
      <div style={{ position: "absolute", left: 128, top: 92, opacity: interpolate(f, [L(0.05), L(0.5)], [0, 1], clamp) }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <div style={{ ...numStyle(96, INK) }}>{dayLabel(dayNow)}</div>
          <div style={{ ...headStyle(44, ramp[8]) }}>{weekday(dayNow)}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 20 }}>
          <Icon name="star-fill" size={88} color={MAIN.star} style={{ filter: `drop-shadow(0 6px 10px ${alpha(ramp[7], 0.33)})` }} />
          <Odometer value={stars} size={150} color={INK} />
          <div style={{ ...headStyle(56, ramp[8]), alignSelf: "flex-end", marginBottom: 14 }}>Star</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18, marginLeft: 8 }}>
          <Icon name="download" size={44} color={ramp[7]} />
          <Odometer value={downloads} size={54} color={ramp[8]} />
          <div style={{ ...headStyle(36, ramp[8]) }}>下载</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const STAR_D =
  "m12.672.668 3.059 6.197 6.838.993a.75.75 0 0 1 .416 1.28l-4.948 4.823 1.168 6.812a.75.75 0 0 1-1.088.79L12 18.347l-6.116 3.216a.75.75 0 0 1-1.088-.791l1.168-6.811-4.948-4.823a.749.749 0 0 1 .416-1.279l6.838-.994L11.327.668a.75.75 0 0 1 1.345 0Z";

/** 途经 11-27：第 1500 颗 cage1016，钉在山脊线上 */
const Pass1500: React.FC<{ x: number; y: number; show: number }> = ({ x, y, show }) => {
  if (show <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 22, top: y - 190, opacity: show, transform: `translateY(${(1 - show) * 30}px) scale(${0.85 + show * 0.15})`, transformOrigin: "22px 190px" }}>
      <div style={{ position: "absolute", left: 21, top: 96, width: 2, height: 94, background: alpha(RAMP.yellow[6], 0.6) }} />
      <div style={{ position: "absolute", left: 13, top: 182, width: 18, height: 18, borderRadius: 9, background: RAMP.yellow[5], boxShadow: `0 0 0 5px ${alpha(RAMP.yellow[2], 0.6)}` }} />
      <Card role="star" style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 26px 10px 10px", borderRadius: 999, whiteSpace: "nowrap" }}>
        <KeyAvatar k="gh:cage1016" size={68} />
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
export const Day1: React.FC = () => <DayTravel at={B.day1} from={-0.6} to={0} travel={1.6} count={1} dl={[0, DL_CUM[0]]} enter="through" />;

export const DAY2_FROM = beat(B.day2);
export const DAY2_LEN = beat(B.recs + 1) - DAY2_FROM;
// 接「开源之初」：停在 11-16 结束时的 247，往前一天到 11-17
export const Day2: React.FC = () => <DayTravel at={B.day2} from={2.6} to={4} travel={1.6} count={totalBefore(4)} startCount={247} dl={[downloadsAt(4), downloadsAt(4)]} enter="wipe" />;

export const DAY3_FROM = beat(B.day3);
export const DAY3_LEN = beat(B.bento + 1) - DAY3_FROM;
// 接「第 1000 颗」（11-19 13:44）：从 1000 数到 11-20 开头的 1071
export const Day3: React.FC = () => (
  <DayTravel at={B.day3} from={5.6} to={7} travel={1.2} count={totalBefore(7)} startCount={1000} dl={[downloadsAt(6 + (13 * 60 + 44) / 1440), downloadsAt(7)]} enter="wipe" />
);

export const DAY4_FROM = beat(B.day4);
export const DAY4_LEN = beat(B.brew + 1) - DAY4_FROM;
export const Day4: React.FC = () => <DayTravel at={B.day4} from={7} to={28} travel={1.7} count={totalBefore(28)} dl={[downloadsAt(7), downloadsAt(28)]} enter="wipe" milestone1500 />;
