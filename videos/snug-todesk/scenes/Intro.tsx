// 第 10b 镜 Snug 简介（第 78.6–100 拍）：转折里 ToDesk 把横的桌面挤在竖屏中间、上下大片黑边，接着引出 Snug，
// 只讲两件事，不重新介绍一遍：
//   钻进图标（transition-travel 的穿越式转场）：Snug 图标弹到那台手机前面，吸一口气，镜头钻进图标底部的白区，出来就是瓷白底。
//   GitHub Star（chart-live-moves 的 axis-rescale-shock）：开源头四天正常爬升；第五天一天涨近 500，折线顶破图表上沿、
//     扎进上面的大数字，停半拍，纵轴哗地从 0–500 重标成 0–2000、旧线压扁；之后接着写到今天，数字停在 1900+。数据见 components/stars.ts。
//   两种模式（segmented-thumb-hero）：深蓝底上一个超大分段开关，下面是用这种模式的设备。先是触摸：iPad 上手指点一下；
//     光标从画外滑进来点「桌面」，滑块 16 帧滑过去（落在第 94 拍军鼓），iPad 收起、MacBook 弹出，光标落到 Mac 屏上点一下；
//     再点回「触摸」（第 98 拍），iPad 回来、手指又点一下：两种模式随手切换。设备截图都是 Snug README 里的真图。
// 顶上「图标 + Snug」在三段里一直挂着；第 100 拍硬切回那台 ToDesk 手机时，这枚图标原地留着，下一镜由它注入（Snug.tsx）。
// 参照 video-shotcraft demos 下 transition-travel、chart-live-moves/AxisRescaleShockV2、segmented-thumb-hero（Apache-2.0）。
import { AbsoluteFill, Img, staticFile } from "remotion";
import { MacBook } from "../../../engine/snug/desk/devices";
import { Finger, Ripple } from "../../../engine/snug/touch";
import { assets } from "../assets.gen";
import { Ambient } from "../components/ambient";
import { AppIcon } from "../components/appicon";
import { useG } from "../components/planes";
import { bezier, EASE, mix, ramp, SpeedBlur, velocity } from "../components/shotcraft";
import { STAR_DAYS, STARS, STARS_SHOWN } from "../components/stars";
import { Tablet } from "../components/tablet";
import { B, beat, C, DISPLAY, MONO, SANS, W } from "../theme";
import type { Cue } from "../components/sfx";

// ── 钻进图标 ──
const DIVE_END = beat(B.intro) + 6;
const DIVE = DIVE_END - 20;
const POP = DIVE - 28;
export const INTRO_FROM = POP - 2;
/** 第 100 拍硬切：之后这一层不画了，下面的 Snug.tsx 接着画 */
export const INTRO_CUT = beat(B.inject);
export const INTRO_LEN = INTRO_CUT - INTRO_FROM;

const POP_ICON = { x: 540, y: 1000, s: 360 };
/** 图标底部那一条白区（图标 1024 画布里 y≈790，底板 100–923）：钻进去的点 */
const DIVE_PT = { x: POP_ICON.x, y: POP_ICON.y + ((790 - 100) / 824 - 0.5) * POP_ICON.s };

/** 顶上的「图标 + Snug」：图标中心、图标边长、字标左缘。注入那一镜从这里接走图标 */
export const HEAD = { x: 410, y: 236, s: 112 };
const HEAD_TEXT_X = HEAD.x + HEAD.s / 2 + 26;
const HEAD_IN = DIVE_END - 4;

// ── GitHub Star ──
const X0 = 150;
const X1 = 970;
const CEIL = 930;
const BASE = 1600;
const PH = BASE - CEIL;
/** 冲出天花板这么高，正好扎进上面的大数字 */
const SHOCK_TOP = CEIL - 330;
const N = STARS.length;
const SPIKE = 5;
const xOf = (i: number) => X0 + (i / (N - 1)) * (X1 - X0);

const AXES = DIVE_END + 2;
const DRAW0 = beat(81.5);
const DRAW1 = beat(83.75);
const WARN = beat(83.4);
const SHOCK0 = beat(84);
const SHOCK_DUR = 26;
const RESC0 = beat(86) - 4;
const RESC_DUR = 28;
const DRAW2 = RESC0 + 16;
const DRAW3 = beat(88.5);
const LAND = DRAW3;
/** 冲顶：起步慢、越冲越快，到顶微过冲 */
const easeShock = bezier(0.7, 0, 0.36, 1.06);
const OLD_TICKS = ["125", "250", "375", "500"];
const NEW_TICKS = ["500", "1000", "1500", "2000"];

// ── 两种模式 ──
const WIPE = beat(B.modes) - 12;
const WIPE_DUR = 22;
const CTRL_IN = beat(B.modes);
const TRACK = { x: 80, y: 540, w: 920, h: 170 };
const INSET = 12;
const THUMB_W = (TRACK.w - INSET * 2) / 2;
const SEG_X = [TRACK.x + INSET + THUMB_W / 2, TRACK.x + INSET + THUMB_W * 1.5];
const SEG_Y = TRACK.y + TRACK.h / 2;
const DEV = { x: 540, y: 1310, w: 880 };
const SWITCH1 = beat(94);
const SWITCH2 = beat(98);
const THUMB_DUR = 16;
const PRESS1 = SWITCH1 - THUMB_DUR - 3;
const PRESS2 = SWITCH2 - THUMB_DUR - 3;
const TAP1 = beat(91.75);
const TAP2 = SWITCH2 + 34;
/** Mac 屏上那一下点击 */
const MAC_CLICK = beat(96.2);
/** iPad 资源库里「备忘录」那一行、MacBook 上终端窗口（屏幕宽高的比例） */
const IPAD_TAP = { u: 0.16, v: 0.385 };
const MAC_PT = { u: 0.26, v: 0.42 };
const MAC_W = 820;
const MAC_H = MAC_W * (1964 / 3024);

const ipadPt = (u: number, v: number) => ({ x: DEV.x - DEV.w / 2 + u * DEV.w, y: DEV.y - (DEV.w / 1.438) / 2 + v * (DEV.w / 1.438) });
const macPt = (u: number, v: number) => ({ x: DEV.x - MAC_W / 2 + u * MAC_W, y: DEV.y - MAC_H / 2 + v * MAC_H });

/** 滑块位置：0 = 触摸、1 = 桌面；前缘先走、后缘跟上的橡皮筋拉伸 */
const thumbAt = (g: number) => {
  const a = ramp(g, SWITCH1 - THUMB_DUR, THUMB_DUR, EASE.outCubic);
  const b = ramp(g, SWITCH2 - THUMB_DUR, THUMB_DUR, EASE.outCubic);
  return a - b;
};
const stretchAt = (g: number) => {
  const t1 = (g - (SWITCH1 - THUMB_DUR)) / THUMB_DUR;
  const t2 = (g - (SWITCH2 - THUMB_DUR)) / THUMB_DUR;
  const s = (t: number) => (t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0);
  return 70 * (s(t1) + s(t2));
};

/** 大光标：画外滑进来点「桌面」→ 落到 Mac 屏上缩成系统指针点一下 → 回到开关上点「触摸」→ 退场 */
const cursorAt = (g: number) => {
  const inP = ramp(g, PRESS1 - 46, 40, EASE.outCubic);
  const toMac = ramp(g, SWITCH1 + 6, 30, EASE.smooth);
  const backUp = ramp(g, PRESS2 - 40, 36, EASE.smooth);
  const away = ramp(g, SWITCH2 + 14, 24, EASE.exit);
  const onSeg1 = { x: mix(1220, SEG_X[1] - 10, inP), y: mix(1180, SEG_Y - 8, inP) };
  const mac = macPt(MAC_PT.u, MAC_PT.v);
  const atMac = { x: mix(onSeg1.x, mac.x, toMac), y: mix(onSeg1.y, mac.y, toMac) };
  const onSeg0 = { x: mix(atMac.x, SEG_X[0] - 10, backUp), y: mix(atMac.y, SEG_Y - 8, backUp) };
  const p = { x: mix(onSeg0.x, 1240, away), y: mix(onSeg0.y, 1300, away) };
  const scale = mix(1, 0.42, toMac * (1 - backUp));
  const press = (at: number) => (g >= at && g < at + 7 ? (g < at + 3 ? (g - at) / 3 : 1 - (g - at - 3) / 4) : 0);
  return { ...p, scale, press: Math.max(press(PRESS1), press(MAC_CLICK), press(PRESS2)), on: inP > 0 && away < 1 };
};

const ArrowCursor: React.FC<{ x: number; y: number; scale: number; press: number }> = ({ x, y, scale, press }) => (
  <svg
    width={120}
    height={138}
    viewBox="0 0 26 30"
    style={{
      position: "absolute",
      left: x - 18,
      top: y - 9,
      overflow: "visible",
      transform: `scale(${(scale * (1 - press * 0.14)).toFixed(4)})`,
      transformOrigin: "15% 7%",
      filter: "drop-shadow(0 2px 3px rgba(4,12,40,0.3)) drop-shadow(0 12px 18px rgba(4,12,40,0.28))",
    }}
  >
    <path d="M4 2 L4 24 L9.5 18.5 L13 27 L16.8 25.4 L13.3 17 L21 17 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

const TouchIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 14a8 8 0 0 1-8 8m4-11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2m0 0V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1m0-.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10" />
    <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
  </svg>
);
const DesktopIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <rect width={20} height={14} x={2} y={3} rx={2} />
    <path d="M8 21h8m-4-4v4" />
  </svg>
);
const StarIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth={1.6} strokeLinejoin="round">
    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />
  </svg>
);

/** 折线图：返回这一帧的折线、面积、笔尖和当前读数 */
const chartAt = (g: number) => {
  const resc = ramp(g, RESC0, RESC_DUR, EASE.snappy);
  const range = mix(500, 2000, resc);
  const yOf = (v: number) => BASE - (v / range) * PH;
  const pts: [number, number][] = [];
  /** 从第一天写到第 t 天（可带小数）：整天的点 + 笔尖 */
  const push = (t: number) => {
    const i = Math.floor(t);
    for (let k = 0; k <= i; k++) pts.push([xOf(k), yOf(STARS[k])]);
    if (t > i && i + 1 < N) pts.push([mix(xOf(i), xOf(i + 1), t - i), mix(yOf(STARS[i]), yOf(STARS[i + 1]), t - i)]);
  };
  const d1 = ramp(g, DRAW0, DRAW1 - DRAW0, EASE.swift) * (SPIKE - 1);
  const shock = ramp(g, SHOCK0, SHOCK_DUR, easeShock);
  const d2 = g >= DRAW2 ? SPIKE + ramp(g, DRAW2, DRAW3 - DRAW2, EASE.swift) * (N - 1 - SPIKE) : SPIKE;
  let value = 0;
  if (g < SHOCK0) {
    push(d1);
    const i = Math.floor(d1);
    value = i + 1 < N ? mix(STARS[i], STARS[i + 1], d1 - i) : STARS[i];
  } else if (g < DRAW2) {
    for (let k = 0; k < SPIKE; k++) pts.push([xOf(k), yOf(STARS[k])]);
    const top = mix(SHOCK_TOP, yOf(STARS[SPIKE]), resc);
    pts.push([mix(xOf(SPIKE - 1), xOf(SPIKE), Math.min(1, shock)), mix(yOf(STARS[SPIKE - 1]), top, shock)]);
    value = mix(STARS[SPIKE - 1], STARS[SPIKE], Math.min(1, shock));
  } else {
    push(d2);
    const i = Math.floor(d2);
    value = i + 1 < N ? mix(STARS[i], STARS[i + 1], d2 - i) : STARS[N - 1];
  }
  return { pts, value, resc, yOf };
};

const Stars: React.FC<{ g: number }> = ({ g }) => {
  const { pts, value, resc } = chartAt(g);
  const axes = ramp(g, AXES, 22, EASE.snappy);
  const head = pts[pts.length - 1];
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = pts.length > 1 ? `M${pts[0][0]},${BASE} ${pts.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} L${head[0].toFixed(1)},${BASE} Z` : "";
  // 顶破天花板的那一帧：笔尖过了天花板规线
  const pierced = g >= SHOCK0 && head[1] <= CEIL && resc < 0.02;
  let pierce = SHOCK0 + SHOCK_DUR;
  for (let f = SHOCK0; f <= SHOCK0 + SHOCK_DUR; f += 0.5) {
    const tip = chartAt(f).pts;
    if (tip[tip.length - 1][1] <= CEIL) {
      pierce = f;
      break;
    }
  }
  const sinceP = g - pierce;
  const kick = sinceP >= 0 && sinceP < 16 ? 10 * Math.exp(-sinceP / 3.4) * Math.sin(sinceP * 1.8) : 0;
  const sinceTop = g - (SHOCK0 + SHOCK_DUR - 2);
  const kpiKick = sinceTop >= 0 && sinceTop < 18 ? -16 * Math.exp(-sinceTop / 3.8) * Math.cos(sinceTop * 1.5) : 0;
  const warn = ramp(g, WARN, 10, EASE.out) * (1 - ramp(g, RESC0, 14, EASE.out));
  const crack = sinceP >= 0 ? ramp(g, pierce, 8, EASE.snappy) * (1 - ramp(g, RESC0, 14, EASE.smooth)) : 0;
  const crossX = xOf(SPIKE - 1) + (xOf(SPIKE) - xOf(SPIKE - 1)) * 0.42;
  const land = ramp(g, LAND, 16, EASE.overshoot);
  const shown = Math.min(STARS_SHOWN, Math.round(value));
  const tickY = (i: number) => BASE - ((i + 1) / 4) * PH;
  const label = ramp(g, AXES + 4, 24, EASE.out);
  const spikeOn = g >= SHOCK0 && g < DRAW2 + 10;
  return (
    <>
      {/* 读数：GitHub Star + 大数字（笔尖冲顶时被撞一颤，落定时「+」弹出） */}
      <div style={{ position: "absolute", left: 104, top: 400, display: "flex", alignItems: "center", gap: 16, opacity: label, transform: `translateY(${mix(20, 0, label).toFixed(1)}px)` }}>
        <StarIcon size={48} color={C.cyan} />
        <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 54, color: C.ink, letterSpacing: "-0.01em" }}>GitHub Star</span>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: C.mute, marginLeft: 10 }}>开源四周</span>
      </div>
      <div style={{ position: "absolute", left: 96, top: 470, display: "flex", alignItems: "flex-start", opacity: label, transform: `translateY(${kpiKick.toFixed(1)}px)` }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 250, lineHeight: "250px", color: C.blue, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{shown}</span>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 200, lineHeight: "230px", color: C.cyan, marginLeft: 6, opacity: land, transform: `scale(${mix(0.4, 1, land).toFixed(3)})`, transformOrigin: "0 70%", display: "inline-block" }}>+</span>
      </div>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", transform: `translate(${(kick * 0.4).toFixed(1)}px, ${kick.toFixed(1)}px)` }}>
        <defs>
          <linearGradient id="starArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.cyan} stopOpacity={0.32} />
            <stop offset="1" stopColor={C.cyan} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {/* 发丝网格 + 刻度：重标时旧刻度往下飞出、新刻度从上滑入 */}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={X0} x2={X0 + (X1 - X0) * axes} y1={tickY(i)} y2={tickY(i)} stroke={C.line} strokeWidth={2} />
        ))}
        {OLD_TICKS.map((t, i) => (
          <text key={`o${t}`} x={X0 - 18} y={tickY(i) + 11 + resc * 90} textAnchor="end" fontFamily={MONO} fontWeight={600} fontSize={30} fill={C.mute} opacity={axes * (1 - resc)}>
            {t}
          </text>
        ))}
        {NEW_TICKS.map((t, i) => (
          <text key={`n${t}`} x={X0 - 18} y={tickY(i) + 11 - (1 - resc) * 90} textAnchor="end" fontFamily={MONO} fontWeight={600} fontSize={30} fill={C.mute} opacity={resc}>
            {t}
          </text>
        ))}
        {STAR_DAYS.map((d, k) => (
          <text key={d} x={xOf(k === 0 ? 0 : k === 1 ? 14 : N - 1)} y={BASE + 54} textAnchor={k === 0 ? "start" : k === 1 ? "middle" : "end"} fontFamily={MONO} fontWeight={600} fontSize={30} fill={C.mute} opacity={axes}>
            {d}
          </text>
        ))}
        {/* 天花板规线：冲顶前转青预警，穿透处裂开一道口子 */}
        <line x1={X0} x2={X0 + (X1 - X0) * axes} y1={CEIL} y2={CEIL} stroke={warn > 0.01 ? C.cyan : "rgba(10,18,32,0.35)"} strokeWidth={warn > 0.01 ? 4 : 2.5} strokeDasharray={warn > 0.01 ? "none" : "10 10"} opacity={(1 - resc) * axes} />
        {crack > 0 ? <rect x={crossX - 26 * crack} y={CEIL - 4} width={52 * crack} height={8} fill={C.paper} /> : null}
        {sinceP >= 0 && sinceP < 34
          ? [0, 1, 2].map((k) => {
              const t = sinceP / 34;
              const dir = k % 2 === 0 ? -1 : 1;
              const sp = [1, 0.75, 0.55][k];
              const x = crossX + dir * (18 + 170 * sp * EASE.out(t));
              const y = CEIL - (160 - k * 40) * EASE.out(t) + 280 * t * t;
              const w = [40, 30, 18][k];
              return <rect key={k} x={x - w / 2} y={y - 3} width={w} height={6} rx={3} fill={C.cyan} opacity={1 - EASE.exit(t)} transform={`rotate(${dir * (240 - k * 50) * t} ${x} ${y})`} />;
            })
          : null}
        <line x1={X0} x2={X0 + (X1 - X0) * axes} y1={BASE} y2={BASE} stroke={C.ink} strokeWidth={4} />
        {area ? <path d={area} fill="url(#starArea)" /> : null}
        {pts.length > 1 ? <path d={line} fill="none" stroke={C.blue} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /> : null}
        {/* 冲顶那一段描成青色，悬停时笔尖带一圈 */}
        {spikeOn && pts.length > SPIKE ? (
          <line x1={pts[SPIKE - 1][0]} y1={pts[SPIKE - 1][1]} x2={head[0]} y2={head[1]} stroke={C.cyan} strokeWidth={pierced ? 14 : 12} strokeLinecap="round" />
        ) : null}
        {pts.length > 0 && g >= DRAW0 ? (
          <>
            {g >= LAND ? <circle cx={head[0]} cy={head[1]} r={14 + 46 * ramp(g, LAND, 26, EASE.out)} fill="none" stroke={C.blue} strokeWidth={4} opacity={1 - ramp(g, LAND, 26, EASE.out)} /> : null}
            <circle cx={head[0]} cy={head[1]} r={14 * (g >= LAND ? mix(1.4, 1, land) : 1)} fill="#FFFFFF" stroke={spikeOn ? C.cyan : C.blue} strokeWidth={7} />
          </>
        ) : null}
      </svg>
    </>
  );
};

const Segmented: React.FC<{ g: number }> = ({ g }) => {
  const inK = ramp(g, CTRL_IN, 30, EASE.overshoot);
  const p = thumbAt(g);
  const st = stretchAt(g);
  // 前缘先走：往右滑时左缘晚一点，往左滑时右缘晚一点
  const goingRight = g < SWITCH2 - THUMB_DUR;
  const left = TRACK.x + INSET + p * THUMB_W - (goingRight ? st : 0);
  const width = THUMB_W + st;
  const sel = [1 - p, p];
  const tint = (k: number) => `rgba(${Math.round(mix(255, 0, sel[k]))},${Math.round(mix(255, 94, sel[k]))},${Math.round(mix(255, 218, sel[k]))},${mix(0.78, 1, sel[k]).toFixed(3)})`;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, inK * 1.6), transform: `translateY(${mix(200, 0, inK).toFixed(1)}px)` }}>
      <div style={{ position: "absolute", left: TRACK.x, top: TRACK.y, width: TRACK.w, height: TRACK.h, borderRadius: TRACK.h / 2, background: "rgba(4,22,80,0.34)", boxShadow: "inset 0 3px 8px rgba(0,10,40,0.35), inset 0 0 0 1.5px rgba(255,255,255,0.16)" }} />
      <div style={{ position: "absolute", left, top: TRACK.y + INSET, width, height: TRACK.h - INSET * 2, borderRadius: (TRACK.h - INSET * 2) / 2, background: "#FFFFFF", boxShadow: "0 2px 0 rgba(255,255,255,0.6) inset, 0 4px 8px rgba(0,10,40,0.25), 0 14px 30px rgba(0,10,40,0.25)" }} />
      {[0, 1].map((k) => (
        <div key={k} style={{ position: "absolute", left: SEG_X[k] - THUMB_W / 2, width: THUMB_W, top: TRACK.y, height: TRACK.h, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
          {k === 0 ? <TouchIcon color={tint(0)} /> : <DesktopIcon color={tint(1)} />}
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 62, color: tint(k), letterSpacing: "0.06em" }}>{k === 0 ? "触摸" : "桌面"}</span>
        </div>
      ))}
    </div>
  );
};

/** 设备：触摸 = iPad 上 App 资源库，桌面 = MacBook 上多窗口；切换的那一帧旧的收起、新的弹出 */
const Devices: React.FC<{ g: number }> = ({ g }) => {
  const inK = ramp(g, CTRL_IN + 8, 30, EASE.out);
  const out1 = ramp(g, SWITCH1, 8, EASE.exit);
  const in1 = ramp(g, SWITCH1 + 2, 26, EASE.overshoot);
  const out2 = ramp(g, SWITCH2, 8, EASE.exit);
  const in2 = ramp(g, SWITCH2 + 2, 26, EASE.overshoot);
  const ipad = g < SWITCH2 ? { s: mix(mix(0.9, 1, inK), 0.88, out1), op: inK * (1 - out1) } : { s: mix(0.86, 1, in2), op: Math.min(1, in2 * 3) };
  const mac = { s: mix(0.86, 1, in1) * mix(1, 0.88, out2), op: Math.min(1, in1 * 3) * (1 - out2) };
  const tap = (at: number) => {
    const lift = 1 - ramp(g, at - 16, 14, EASE.out) + ramp(g, at + 6, 14, EASE.out);
    const press = g >= at - 2 && g < at + 6 ? 1 : 0;
    return { lift: Math.min(1, lift), press, on: g > at - 30 && g < at + 26 };
  };
  const t1 = tap(TAP1);
  const t2 = tap(TAP2);
  const fp = ipadPt(IPAD_TAP.u, IPAD_TAP.v);
  const mp = macPt(MAC_PT.u, MAC_PT.v);
  return (
    <>
      {ipad.op > 0.001 ? (
        <div style={{ position: "absolute", inset: 0, opacity: ipad.op, transform: `scale(${ipad.s.toFixed(4)})`, transformOrigin: `${DEV.x}px ${DEV.y}px` }}>
          <Tablet x={DEV.x} y={DEV.y} w={DEV.w}>
            <Img src={staticFile(assets.ipadLibrary)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Tablet>
          {[t1, t2].map((t, k) =>
            t.on ? (
              <div key={k}>
                <Ripple x={fp.x} y={fp.y} t={g - (k ? TAP2 : TAP1)} size={1.6} color={C.blue} />
                <div style={{ position: "absolute", left: fp.x, top: fp.y, opacity: 1 - ramp(g, (k ? TAP2 : TAP1) + 10, 16, EASE.out) }}>
                  <div style={{ transform: "scale(1.5)" }}>
                    <Finger lift={t.lift} press={t.press} />
                  </div>
                </div>
              </div>
            ) : null,
          )}
        </div>
      ) : null}
      {mac.op > 0.001 && g >= SWITCH1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: mac.op, transform: `scale(${mac.s.toFixed(4)})`, transformOrigin: `${DEV.x}px ${DEV.y}px` }}>
          <MacBook pose={{ x: DEV.x, y: DEV.y, w: MAC_W }}>
            <Img src={staticFile(assets.macbookDesktop)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </MacBook>
          <Ripple x={mp.x} y={mp.y} t={g - MAC_CLICK} size={1.3} color={C.cyan} />
        </div>
      ) : null}
    </>
  );
};

export const Intro: React.FC = () => {
  const g = useG(INTRO_FROM);
  if (g >= INTRO_CUT) return null;

  // 钻进图标：弹出 → 吸气 → 指数冲入（对数空间 t^1.8）；冲到一半瓷白底盖上来
  const pop = ramp(g, POP, 18, EASE.outBack);
  const inhale = 1 - 0.06 * ramp(g, DIVE - 8, 8, EASE.smooth);
  const rush = ramp(g, DIVE, DIVE_END - DIVE, EASE.linear);
  const zoom = Math.exp(Math.log(34) * rush ** 1.8);
  const paperIn = ramp(g, DIVE + 10, 10, EASE.out);
  const diving = g < DIVE_END + 2;

  const head = ramp(g, HEAD_IN, 26, EASE.overshoot);
  const wipe = ramp(g, WIPE, WIPE_DUR, EASE.swift);
  const wipeX = mix(W + 260, -260, wipe);
  const onDeep = wipe > 0.5;
  const starsOut = ramp(g, WIPE, WIPE_DUR, EASE.inCubic);
  const starsX = (f: number) => -520 * ramp(f, WIPE, WIPE_DUR, EASE.inCubic);
  const headInk = onDeep ? C.onDark : C.ink;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* 瓷白底（钻进图标以后）+ 活底 */}
      {g >= DIVE + 8 ? (
        <AbsoluteFill style={{ background: C.paper, opacity: paperIn }}>
          <Ambient g={g} t0={DIVE_END} tone="paper" angle={28} on={ramp(g, DIVE_END, 30, EASE.out)} />
        </AbsoluteFill>
      ) : null}

      {/* GitHub Star */}
      {g >= AXES - 2 && g < WIPE + WIPE_DUR + 2 ? (
        <AbsoluteFill style={{ transform: `translateX(${starsX(g).toFixed(1)}px)`, opacity: 1 - starsOut * 0.6 }}>
          <SpeedBlur vx={g >= WIPE ? velocity(starsX, g) : 0} amount={0.08} max={30}>
            <Stars g={g} />
          </SpeedBlur>
        </AbsoluteFill>
      ) : null}

      {/* 两种模式：深蓝底从右边斜着推进来 */}
      {g >= WIPE ? (
        <AbsoluteFill style={{ clipPath: `polygon(${wipeX + 160}px 0, ${W + 400}px 0, ${W + 400}px 1920px, ${wipeX - 160}px 1920px)` }}>
          <AbsoluteFill style={{ background: C.deep }}>
            <Ambient g={g} t0={WIPE} tone="deep" angle={-30} on={ramp(g, WIPE + 10, 40, EASE.out)} />
          </AbsoluteFill>
          <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 88, color: C.onDark, letterSpacing: "0.08em", paddingLeft: "0.08em", opacity: ramp(g, CTRL_IN - 4, 22, EASE.out) }}>
            两种模式
          </div>
          <Devices g={g} />
          <Segmented g={g} />
          {(() => {
            const c = cursorAt(g);
            return c.on ? (
              <>
                {[PRESS1, PRESS2].map((at, k) => (
                  <Ripple key={k} x={SEG_X[k ? 0 : 1] - 10} y={SEG_Y - 8} t={g - at} size={2} color={C.cyan} />
                ))}
                <ArrowCursor x={c.x} y={c.y} scale={c.scale} press={c.press} />
              </>
            ) : null;
          })()}
        </AbsoluteFill>
      ) : null}

      {/* 顶上的图标 + Snug：三段一直挂着；切到深蓝底时字变白 */}
      {g >= HEAD_IN ? (
        <>
          <AppIcon src={assets.snugIcon} size={HEAD.s} style={{ position: "absolute", left: HEAD.x - HEAD.s / 2, top: HEAD.y - HEAD.s / 2, transform: `translateY(${mix(-50, 0, head).toFixed(1)}px) scale(${mix(0.6, 1, head).toFixed(4)})`, opacity: Math.min(1, head * 2) }} />
          <div style={{ position: "absolute", left: HEAD_TEXT_X, top: HEAD.y - 62, fontFamily: DISPLAY, fontWeight: 800, fontSize: 108, lineHeight: "124px", letterSpacing: "-0.02em", color: headInk, opacity: ramp(g, HEAD_IN + 6, 20, EASE.out), transform: `translateX(${mix(-24, 0, ramp(g, HEAD_IN + 6, 24, EASE.out)).toFixed(1)}px)` }}>
            Snug
          </div>
        </>
      ) : null}

      {/* 钻进图标：弹到 ToDesk 手机前面，吸一口气，冲进底部白区 */}
      {g >= POP && diving ? (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${(zoom * inhale).toFixed(4)})`, transformOrigin: `${DIVE_PT.x}px ${DIVE_PT.y}px`, opacity: 1 - ramp(g, DIVE_END - 4, 6, EASE.out) }}>
          <AppIcon src={assets.snugIcon} size={POP_ICON.s} style={{ position: "absolute", left: POP_ICON.x - POP_ICON.s / 2, top: POP_ICON.y - POP_ICON.s / 2, transform: `scale(${pop.toFixed(4)}) rotate(${mix(-10, 0, pop).toFixed(2)}deg)`, filter: "drop-shadow(0 24px 40px rgba(0,0,0,0.45))" }} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** 图标弹出、钻进去一声嗖；折线冲顶一声上扬、穿透一记、重标哗啦、落定一声；开关两次点按 + 滑块、设备弹出、手指和光标的点按 */
export const INTRO_SFX: readonly Cue[] = [
  { at: POP + 4, src: "sfxPop", vol: 0.7 },
  { at: DIVE + 8, src: "sfxWhoosh", vol: 0.45 },
  { at: SHOCK0 + 6, src: "sfxRiser", vol: 0.3 },
  { at: SHOCK0 + 16, src: "sfxHit", vol: 0.4 },
  { at: RESC0 + 6, src: "sfxWipe", vol: 0.4 },
  { at: LAND, src: "sfxThump", vol: 0.5 },
  { at: WIPE + 8, src: "sfxWhooshShort", vol: 0.45 },
  { at: TAP1, src: "sfxTap", vol: 0.9 },
  { at: PRESS1, src: "sfxClick", vol: 0.7 },
  { at: SWITCH1, src: "sfxSnap", vol: 0.55 },
  { at: MAC_CLICK, src: "sfxClick", vol: 0.5 },
  { at: PRESS2, src: "sfxClick", vol: 0.7 },
  { at: SWITCH2, src: "sfxSnap", vol: 0.55 },
  { at: TAP2, src: "sfxTap", vol: 0.9 },
];
