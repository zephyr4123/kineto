import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, Avatar, Field, headStyle, Icon, metaStyle, numStyle, outExpo, prog, shadow } from "../components/kit";
import { dayLabel, personOf } from "../data/stats";
import { B, beat, FPS, INK, RAMP } from "../theme";
import { GroupCarry, groupIris } from "./Bento";

// 镜15 Issue → 功能。从总起「社区」那一组推进来。
// 一把日期尺，每个 Issue 是一道弧：从提出的那一刻跳到做出来的那一版，弧越长、隔的天数越多。
// 先推近看两个主角：#10 电脑专属屏幕、#16 手机横屏，真实的 Issue 截图钉在提出的日子上，两道弧落在同一个 v2.6 上；
// 再拉远，同一把尺子往后铺到 12-05，四个配角各占一行，起点是提问的人，终点是做出来的那一版。
// 第三版是两张翻面的白卡片加四张小卡，像网页卡片。

export const FEEDBACK_FROM = beat(B.feedback);
export const FEEDBACK_LEN = beat(B.cast + 0.8) - FEEDBACK_FROM;
const L = (b: number) => beat(B.feedback + b) - FEEDBACK_FROM;

/** 北京时间写成第几天（11-13 0 点为 0）：nov 是 11 月，dec 是 12 月 */
const nov = (d: number, h: number, m: number) => d - 13 + (h * 60 + m) / 1440;
const dec = (d: number, h: number, m: number) => 17 + d + (h * 60 + m) / 1440;

const HERO = [
  { alias: "issue10", open: nov(16, 11, 25), ship: nov(18, 22, 39), days: 2, title: "电脑专属屏幕", h: 380, card: 0.6, draw: 0.75, above: true },
  { alias: "issue16", open: nov(17, 10, 47), ship: nov(18, 22, 39), days: 1, title: "手机横屏", h: 180, card: 0.95, draw: 1.1, above: false },
] as const;

const LANES = [
  { who: "Qin-1202", from: "#42", open: nov(19, 21, 29), ship: dec(2, 20, 28), title: "两种模式", days: "13 天", side: "right" },
  { who: "mingtian886", from: "#51", open: nov(22, 15, 58), ship: nov(23, 18, 0), title: "CrossDesk 接入", days: "1 天", side: "right" },
  { who: "willimxp", from: "#69", open: nov(30, 17, 9), ship: dec(5, 20, 48), title: "适配远控", days: "5 天", side: "left" },
  { who: "wenghaoping", from: "#71 → #80", open: dec(1, 11, 59), ship: dec(3, 11, 4), title: "RustDesk 接入", days: "同一人", side: "left" },
] as const;
const LANE_AT = [3.0, 3.12, 3.24, 3.36];
const PULL = 2.75; // 从这一拍起拉远
const CARD_W = 720;
const CARD_H = ((CARD_W - 24) * 310) / 1110;

/** 从 x0 到 x1 的一道弧，弧顶离尺子 h */
const arc = (x0: number, x1: number, y: number, h: number) => `M ${x0} ${y} C ${x0} ${y - h * 1.33}, ${x1} ${y - h * 1.33}, ${x1} ${y}`;

export const Feedback: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = prog(f, 0, L(0.9), Easing.bezier(0.7, 0, 0.15, 1));
  const head = prog(f, L(0.6), L(1.2));
  // 出场：整页往上推走，下一镜从下面推进来（与 Cast 的进场同一条曲线）
  const push = prog(f, L(B.cast - B.feedback), L(B.cast - B.feedback + 0.7), Easing.bezier(0.7, 0, 0.15, 1));

  // 镜头：先推近在 11-16 到 11-19，再以左端为轴拉远到 12-07；每天的宽按比例缩，画面里的东西一路都在
  const pull = prog(f, L(PULL), L(PULL + 0.55), Easing.bezier(0.6, 0, 0.15, 1));
  const D = 560 * Math.pow(80 / 560, pull);
  const left = interpolate(pull, [0, 1], [2.99, 0.75]);
  const RY = interpolate(pull, [0, 1], [760, 400]);
  const X = (d: number) => (d - left) * D;
  const rulerIn = prog(f, L(0.4), L(1.0), outExpo);
  const heroFade = 1 - prog(f, L(PULL), L(PULL + 0.3));

  // 刻度：推近时每天写日期，拉远后隔三天写
  const ticks: React.ReactNode[] = [];
  for (let k = 0; k <= 25; k++) {
    const x = X(k);
    if (x < -60 || x > 1980) continue;
    const label = D > 200 || k % 3 === 0;
    ticks.push(<line key={`t${k}`} x1={x} y1={RY} x2={x} y2={RY + (label ? 22 : 10)} stroke={alpha(RAMP.green[8], label ? 0.5 : 0.3)} strokeWidth={2} />);
    if (label && k >= 3)
      ticks.push(
        <text key={`l${k}`} x={x} y={RY + 54} textAnchor="middle" fill={RAMP.green[8]} style={{ ...metaStyle(D > 200 ? 28 : 24, RAMP.green[8], 500) }}>
          {dayLabel(k)}
        </text>,
      );
  }

  const ship = HERO[0].ship;
  // 对勾在第一道弧落地时弹出，第二道弧落地时再荡开一圈
  const shipPop = spring({ frame: f - L(HERO[0].draw + 0.5), fps: FPS, config: { damping: 12, stiffness: 180 } });
  const ring2 = prog(f, L(HERO[1].draw + 0.5), L(HERO[1].draw + 1.1));

  return (
    <AbsoluteFill style={{ clipPath: groupIris(wipe, "community"), transform: `translateY(${-push * 1080}px)` }}>
      <Field role="community" frame={f} seed={43} tilt={9} />
      <GroupCarry id="community" p={wipe} />

      <div style={{ position: "absolute", left: 120, top: 96, display: "flex", alignItems: "center", gap: 22, opacity: head, transform: `translateY(${(1 - head) * 16}px)` }}>
        <Icon name="issue-opened" size={58} color={RAMP.green[6]} />
        <div style={{ ...headStyle(64, INK) }}>Issue</div>
        <Icon name="arrow-right" size={50} color={RAMP.green[8]} />
        <div style={{ ...headStyle(64, INK) }}>功能</div>
      </div>

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="fb-sh" x="-10%" y="-10%" width="120%" height="140%">
            <feDropShadow dx={0} dy={8} stdDeviation={8} floodColor={RAMP.green[7]} floodOpacity={0.25} />
          </filter>
        </defs>
        {/* 日期尺 */}
        <line x1={0} y1={RY} x2={1920 * rulerIn} y2={RY} stroke={alpha(RAMP.green[8], 0.4)} strokeWidth={2.5} />
        <g opacity={rulerIn}>{ticks}</g>

        {/* 两道主角弧 */}
        {HERO.map((h) => {
          const draw = prog(f, L(h.draw), L(h.draw + 0.55), Easing.bezier(0.5, 0, 0.2, 1));
          const x0 = X(h.open);
          const x1 = X(h.ship);
          const hh = (h.h * D) / 560;
          const len = (x1 - x0) * 1.6 + hh * 2;
          return (
            <g key={h.alias}>
              <path
                d={arc(x0, x1, RY, hh)}
                fill="none"
                stroke={h.above ? RAMP.green[5] : RAMP.green[4]}
                strokeWidth={h.above ? 6 : 5}
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - draw)}
                filter="url(#fb-sh)"
              />
              <circle cx={x0} cy={RY} r={12 * Math.min(1, draw * 4)} fill="#FFFFFF" stroke={RAMP.green[5]} strokeWidth={4} />
            </g>
          );
        })}
        {/* 做出来的那一版：一枚绿色对勾落在尺子上 */}
        {ring2 > 0 && ring2 < 1 ? <circle cx={X(ship)} cy={RY} r={30 + ring2 * 60} fill="none" stroke={RAMP.green[4]} strokeWidth={3} opacity={1 - ring2} /> : null}
        <g transform={`translate(${X(ship)} ${RY}) scale(${shipPop * interpolate(D, [80, 560], [0.6, 1])})`}>
          <circle r={30} fill={RAMP.green[5]} filter="url(#fb-sh)" />
          <path d="M -12 1 L -3 10 L 13 -8" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* 配角的弧：一行一道，从提出到做出来 */}
        {LANES.map((l, i) => {
          const y = RY + 130 + i * 115;
          const draw = prog(f, L(LANE_AT[i]), L(LANE_AT[i] + 0.4), Easing.bezier(0.5, 0, 0.2, 1));
          const x0 = X(l.open);
          const x1 = X(l.ship);
          const len = (x1 - x0) * 1.5 + 80;
          return (
            <g key={l.from} opacity={prog(f, L(LANE_AT[i] - 0.1), L(LANE_AT[i] + 0.1))}>
              <line x1={x0} y1={RY} x2={x0} y2={y} stroke={alpha(RAMP.green[6], 0.35)} strokeWidth={2} strokeDasharray="2 8" strokeLinecap="round" />
              <path d={arc(x0, x1, y, 34)} fill="none" stroke={RAMP.green[5]} strokeWidth={4} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
            </g>
          );
        })}
      </svg>

      {/* 主角：真实的 Issue 截图钉在提出的日子上（#10 在尺子上方，#16 在下方），旁边写隔了几天、做成了什么 */}
      {HERO.map((h) => {
        const s = spring({ frame: f - L(h.card), fps: FPS, config: { damping: 15, stiffness: 150 } });
        const lab = prog(f, L(h.draw + 0.3), L(h.draw + 0.65), outExpo);
        const x0 = X(h.open);
        const cardLeft = h.above ? 120 : x0 - 200;
        const cardTop = h.above ? 196 : RY + 70;
        const pinTop = h.above ? cardTop + CARD_H + 24 : RY;
        const pinH = h.above ? RY - pinTop : 70;
        return (
          <div key={h.alias} style={{ opacity: heroFade }}>
            <div style={{ position: "absolute", left: x0 - 1, top: pinTop, width: 2, height: pinH, background: alpha(RAMP.green[6], 0.45), opacity: s }} />
            <div
              style={{
                position: "absolute",
                left: cardLeft,
                top: cardTop,
                width: CARD_W,
                padding: 12,
                borderRadius: 18,
                background: "#FFFFFF",
                boxShadow: shadow("community", 1.2),
                opacity: Math.min(1, s * 2),
                transform: `translateY(${(1 - s) * (h.above ? -40 : 40)}px)`,
              }}
            >
              <Img src={staticFile(assets[h.alias])} style={{ width: CARD_W - 24, height: CARD_H, display: "block", borderRadius: 8 }} />
            </div>
            <div
              style={{
                position: "absolute",
                left: cardLeft + CARD_W + 44,
                top: h.above ? 200 : cardTop + 16,
                display: "flex",
                alignItems: "baseline",
                gap: 14,
                whiteSpace: "nowrap",
                opacity: lab,
                transform: `translateX(${(1 - lab) * -24}px)`,
              }}
            >
              <span style={{ ...numStyle(h.above ? 150 : 120, RAMP.green[6]) }}>{h.days}</span>
              <span style={{ ...headStyle(h.above ? 52 : 44, RAMP.green[8]) }}>天</span>
              <span style={{ ...headStyle(h.above ? 64 : 56, INK), marginLeft: 16 }}>{h.title}</span>
            </div>
          </div>
        );
      })}
      {/* v2.6 的标签挂在对勾右边，压在尺子上 */}
      <div style={{ position: "absolute", left: X(ship) + 42, top: RY - 24, opacity: shipPop * heroFade, transform: `translateX(${(1 - shipPop) * -16}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 20px", borderRadius: 999, background: RAMP.green[5], boxShadow: shadow("community", 0.6) }}>
          <Icon name="tag" size={26} color="#FFFFFF" />
          <span style={{ ...metaStyle(30, "#FFFFFF", 700) }}>v2.6</span>
        </div>
      </div>

      {/* 配角：起点头像、终点对勾（#71 是提问者自己提交的 PR），名称和天数写在空的那一侧 */}
      {LANES.map((l, i) => {
        const y = RY + 130 + i * 115;
        const s = spring({ frame: f - L(LANE_AT[i]), fps: FPS, config: { damping: 14, stiffness: 180 } });
        const e = spring({ frame: f - L(LANE_AT[i] + 0.4), fps: FPS, config: { damping: 12, stiffness: 200 } });
        const x0 = X(l.open);
        const x1 = X(l.ship);
        const self = l.who === "wenghaoping";
        return (
          <div key={l.from}>
            <Avatar i={personOf(l.who)} size={56} ring={4} style={{ position: "absolute", left: x0 - 28, top: y - 28, transform: `scale(${s})`, boxShadow: shadow("community", 0.5) }} />
            {self ? (
              <Avatar i={personOf(l.who)} size={56} ring={4} style={{ position: "absolute", left: x1 - 28, top: y - 28, transform: `scale(${e})`, boxShadow: shadow("community", 0.5) }} />
            ) : (
              <div
                style={{
                  position: "absolute",
                  left: x1 - 22,
                  top: y - 22,
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  background: RAMP.green[5],
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${e})`,
                  boxShadow: shadow("community", 0.5),
                }}
              >
                <Icon name="check" size={26} color="#FFFFFF" />
              </div>
            )}
            <div
              style={{
                position: "absolute",
                top: y - 26,
                ...(l.side === "right" ? { left: x1 + 44 } : { right: 1920 - x0 + 46 }),
                display: "flex",
                alignItems: "baseline",
                gap: 14,
                whiteSpace: "nowrap",
                opacity: e,
                transform: `translateX(${(1 - e) * (l.side === "right" ? -20 : 20)}px)`,
              }}
            >
              <span style={{ ...metaStyle(26, RAMP.green[7], 700) }}>{l.from}</span>
              <span style={{ ...headStyle(40, INK) }}>{l.title}</span>
              <span style={{ ...headStyle(34, RAMP.green[8]) }}>{l.days}</span>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
