// 第 10a、10b 镜 Snug 简介（第 78.6–100 拍）：转折里 ToDesk 把横的桌面挤在竖屏中间、上下大片黑边，接着引出 Snug，
// 只讲两件事，不重新介绍一遍（原生屏适配在注入之后，见 Snug.tsx）：
//   钻进图标（transition-travel 的穿越式转场）：Snug 图标弹到那台手机前面，吸一口气，镜头钻进图标底部的白区，出来就是瓷白底。
//   GitHub Star（手搓，第四版主人说 shotcraft 的数据图「太简单」）：一张会自己长大的实时曲线——
//     横轴按天往右写，纵轴跟着读数一路扩容，旧的那段被压到左下角，网格线一层层往下流，看得见「涨得快」；
//     笔尖是一颗转着的星星，下面挂着当天的日期；第 82.5 拍破百、第 86 拍（军鼓）破千，各在曲线上钉一个里程碑；
//     破千那一下停半拍，之后一路冲到今天，第 88 拍落定。上面的读数是四位里程表，前导零是淡的，个位滚得快就带竖向模糊。数据见 components/stars.ts。
//   两种模式（segmented-thumb-hero）：Snug README 的原话「同一台 iPad，手指操作用触摸，接上妙控键盘改用桌面」，就演同一台 iPad：
//     触摸：资源库里手指点「周末计划」这个窗口，行先按下变灰，窗口从这一行展开铺满整屏（屏上那行提示：轻点窗口即可铺满显示）；
//     光标点「桌面」（第 94 拍军鼓）：按下有压感、两圈波荡开，滑块橡皮筋滑过去落地一压；键盘从下面推上来接住 iPad，
//       铺满的窗口缩回桌面上，旁边是别的窗口；光标落进屏里变成指针，按住标题栏把窗口拖走——多窗口自由排布；
//     光标回去点「触摸」（第 98 拍）：键盘收走、回到资源库，手指再点一下，窗口又铺满。
//   第四版主人说「触摸和鼠标点击的反馈几乎没有，让人以为什么都没发生」：这一版每一下点按都有按下的样子和点完的结果。
// 顶上「图标 + Snug」在两段里一直挂着；第 100 拍硬切回那台 ToDesk 手机时，这枚图标原地留着，下一镜由它注入（Snug.tsx）。
// 参照 video-shotcraft demos 下 transition-travel、segmented-thumb-hero（Apache-2.0）。
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Contact, Finger, Ripple } from "../../../engine/snug/touch";
import { assets } from "../assets.gen";
import { Ambient } from "../components/ambient";
import { AppIcon } from "../components/appicon";
import { Wallpaper, Window } from "../components/desk";
import { useG } from "../components/planes";
import { EASE, mix, ramp, SpeedBlur, velocity } from "../components/shotcraft";
import { starDate, STARS, STARS_SHOWN } from "../components/stars";
import { Tablet, TABLET_RATIO } from "../components/tablet";
import { B, beat, C, DISPLAY, MONO, SANS, W } from "../theme";
import type { Cue } from "../components/sfx";

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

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

// ── GitHub Star：数据 ──
const N = STARS.length;
/** 单调三次插值（Fritsch–Carlson）：曲线过每天的点、两点之间不会往回拐，笔尖和读数都取曲线上的值 */
const TANGENTS = (() => {
  const d = STARS.slice(1).map((v, i) => v - STARS[i]);
  const m = STARS.map((_, i) => (i === 0 ? d[0] : i === N - 1 ? d[N - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < N - 1; i++) {
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      m[i] = k * a * d[i];
      m[i + 1] = k * b * d[i];
    }
  }
  return m;
})();
const starAt = (t: number) => {
  const tc = Math.min(N - 1, Math.max(0, t));
  const i = Math.min(N - 2, Math.floor(tc));
  const u = tc - i;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * STARS[i] + (u3 - 2 * u2 + u) * TANGENTS[i] + (-2 * u3 + 3 * u2) * STARS[i + 1] + (u3 - u2) * TANGENTS[i + 1];
};
/** 曲线到某个读数的那一天（可带小数） */
const dayOf = (v: number) => {
  let lo = 0;
  let hi = N - 1;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (starAt(mid) < v) lo = mid;
    else hi = mid;
  }
  return hi;
};
const T100 = dayOf(100);
const T1000 = dayOf(1000);

// ── GitHub Star：时间 ──
const D0 = beat(81);
/** 破百、破千、落定：破千钉在第 86 拍军鼓上 */
const F100 = beat(82.5);
const F1000 = beat(86);
/** 破千那一下停半拍，读数稳稳停在 1000，再一路冲上去 */
const HOLD = 10;
const LAND = beat(88);
/** 帧 → 写到第几天：前一段起步、中段匀速慢放这一周的猛涨，破千那一下提速一路冲到今天、落定前收住 */
const dayAt = (g: number) => {
  if (g <= D0) return 0;
  if (g < F100) return T100 * ((g - D0) / (F100 - D0)) ** 1.3;
  if (g < F1000) return mix(T100, T1000, (g - F100) / (F1000 - F100));
  return mix(T1000, N - 1, 1 - (1 - clamp01((g - F1000 - HOLD) / (LAND - F1000 - HOLD))) ** 2.2);
};

// ── GitHub Star：画面 ──
const X0 = 100;
const X1 = 980;
const TOP = 860;
const BASE = 1640;
const PW = X1 - X0;
const PH = BASE - TOP;
/** 横轴：开头先给 6 天的宽度，之后笔尖一直在右边、整条线往左压；写到今天正好铺满 */
const xRange = (t: number) => Math.max(6, t + 0.7 * (1 - clamp01((t - 6) / 21)));
/** 纵轴：读数的 1.3 倍，曲线头永远在图上四分之三的高度 */
const yRange = (v: number) => Math.max(160, v * 1.3);
const GRID = [100, 250, 500, 1000, 1500, 2000];
const MILESTONES = [
  { v: 100, d: T100, at: F100, text: "3 天破百", until: F1000 - 14 },
  { v: 1000, d: T1000, at: F1000, text: "7 天破千", until: Infinity },
];
const ODO = { x: 92, y: 452, size: 236 };

const sstep = (x: number, a: number, b: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const StarGlyph: React.FC<{ x: number; y: number; r: number; rot: number }> = ({ x, y, r, rot }) => {
  const pts = Array.from({ length: 10 }, (_, k) => {
    const a = (Math.PI / 5) * k - Math.PI / 2;
    const rr = k % 2 === 0 ? r : r * 0.48;
    return `${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`;
  }).join(" ");
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
      <polygon points={pts} fill={C.cyan} stroke="#FFFFFF" strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const StarIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth={1.6} strokeLinejoin="round">
    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />
  </svg>
);

/** 四位里程表：低位滚到 9→0 时带着高位进一；还没用到的高位是淡的 0；滚得快的位带竖向模糊 */
const Odometer: React.FC<{ v: number; rate: number; size: number }> = ({ v, rate, size }) => (
  <span style={{ display: "inline-flex", fontFamily: DISPLAY, fontWeight: 800, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em" }}>
    {[3, 2, 1, 0].map((p) => {
      const P = 10 ** p;
      const pos = p === 0 ? v : Math.floor(v / P) + clamp01((v % P) - (P - 1));
      const lit = p === 0 || v >= P - 0.5;
      const sd = Math.min(7, (rate / P) * size * 0.12);
      const id = `odo-blur-${p}`;
      // 模糊加在里面那一条数字上，外面这一格负责裁：糊开的部分不会溢出格子
      return (
        <span key={p} style={{ position: "relative", display: "inline-block", height: size, overflow: "hidden" }}>
          {sd > 0.5 ? (
            <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
              <filter id={id} x="-20%" y="-5%" width="140%" height="110%">
                <feGaussianBlur stdDeviation={`0 ${sd.toFixed(2)}`} />
              </filter>
            </svg>
          ) : null}
          <span style={{ display: "block", transform: `translateY(${(-(pos % 10) * size).toFixed(2)}px)`, filter: sd > 0.5 ? `url(#${id})` : undefined }}>
            {Array.from({ length: 11 }, (_, d) => (
              <span key={d} style={{ display: "block", fontSize: size, lineHeight: `${size}px`, color: lit ? C.blue : "rgba(0,112,249,0.14)" }}>
                {d % 10}
              </span>
            ))}
          </span>
        </span>
      );
    })}
  </span>
);

const Stars: React.FC<{ g: number }> = ({ g }) => {
  const t = dayAt(g);
  const v = starAt(t);
  const xr = xRange(t);
  const yr = yRange(v);
  const X = (d: number) => X0 + (d / xr) * PW;
  const Y = (val: number) => BASE - (val / yr) * PH;
  const pts: [number, number][] = [];
  for (let d = 0; d < t; d += 1 / 8) pts.push([X(d), Y(starAt(d))]);
  pts.push([X(t), Y(v)]);
  const tip = pts[pts.length - 1];
  const drawing = g >= D0;
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `M${X0},${BASE} ${pts.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} L${tip[0].toFixed(1)},${BASE} Z`;

  const axes = ramp(g, DIVE_END + 2, 24, EASE.snappy);
  const label = ramp(g, DIVE_END + 6, 24, EASE.out);
  const shown = Math.min(STARS_SHOWN, v);
  const rate = Math.abs(Math.min(STARS_SHOWN, starAt(dayAt(g + 0.5))) - Math.min(STARS_SHOWN, starAt(dayAt(g - 0.5))));
  const land = ramp(g, LAND, 18, EASE.overshoot);
  // 破千那一下：整张图一颤、读数被顶一下
  const since = g - F1000;
  const shake = since >= 0 && since < 20 ? 9 * Math.exp(-since / 4) * Math.sin(since * 1.9) : 0;
  const kpiKick = since >= 0 && since < 20 ? -14 * Math.exp(-since / 4) * Math.cos(since * 1.4) : 0;
  const cam = 1 + 0.025 * ramp(g, D0, LAND + 40 - D0, EASE.smooth);
  const pulses = [F100, F1000, LAND];
  const tipX = Math.min(X1 - 20, Math.max(X0 + 44, tip[0]));
  return (
    <AbsoluteFill style={{ transform: `translate(${(shake * 0.4).toFixed(1)}px, ${shake.toFixed(1)}px) scale(${cam.toFixed(4)})`, transformOrigin: "50% 60%" }}>
      {/* 读数：GitHub Star · 开源四周 + 四位里程表，落定时「+」弹出 */}
      <div style={{ position: "absolute", left: 100, top: 388, display: "flex", alignItems: "center", gap: 16, opacity: label, transform: `translateY(${mix(20, 0, label).toFixed(1)}px)` }}>
        <StarIcon size={48} color={C.cyan} />
        <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 54, color: C.ink, letterSpacing: "-0.01em" }}>GitHub Star</span>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: C.mute, marginLeft: 10 }}>开源四周</span>
      </div>
      <div style={{ position: "absolute", left: ODO.x, top: ODO.y, display: "flex", alignItems: "flex-start", opacity: label, transform: `translateY(${kpiKick.toFixed(1)}px)` }}>
        <Odometer v={shown} rate={rate} size={ODO.size} />
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: ODO.size * 0.8, lineHeight: `${ODO.size}px`, color: C.cyan, marginLeft: 8, opacity: land, transform: `scale(${mix(0.3, 1, land).toFixed(3)})`, transformOrigin: "0 60%", display: "inline-block" }}>+</span>
      </div>

      <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="star-area" x1="0" y1={TOP} x2="0" y2={BASE} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={C.blue} stopOpacity={0.3} />
            <stop offset="0.55" stopColor={C.cyan} stopOpacity={0.16} />
            <stop offset="1" stopColor={C.cyan} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {/* 网格线：纵轴扩容时一层层往下流，太挤的淡出、新的从顶上进来；破百、破千那一下对应的线闪青 */}
        {GRID.map((val) => {
          const y = Y(val);
          const k = val / yr;
          const a = axes * sstep(k, 0.13, 0.24) * (1 - sstep(k, 0.95, 1.03));
          if (a < 0.01) return null;
          const hit = MILESTONES.find((m) => m.v === val);
          const flash = hit && g >= hit.at ? 1 - ramp(g, hit.at, 34, EASE.out) : 0;
          // 刻度字写在左端（右端是笔尖走的地方）；里程碑标签出来以后，同一个数的刻度字让给它
          const textOp = hit && g >= hit.at && g < hit.until + 14 ? 1 - ramp(g, hit.at + 12, 12, EASE.out) : 1;
          return (
            <g key={val} opacity={a}>
              <line x1={X0} x2={X1} y1={y} y2={y} stroke={flash > 0.02 ? C.cyan : C.line} strokeWidth={flash > 0.02 ? 2 + 4 * flash : 2} />
              <text x={X0} y={y - 12} textAnchor="start" fontFamily={MONO} fontWeight={600} fontSize={28} fill={flash > 0.02 ? C.blue : C.mute} opacity={textOp}>
                {val}
              </text>
            </g>
          );
        })}
        <line x1={X0} x2={X0 + PW * axes} y1={BASE} y2={BASE} stroke={C.ink} strokeWidth={4} />
        {drawing && pts.length > 1 ? (
          <>
            <path d={area} fill="url(#star-area)" />
            <path d={line} fill="none" stroke={C.blue} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : null}
        {/* 笔尖到底线的读数线 + 当天日期；开源那天的日期留在左端 */}
        {drawing ? (
          <>
            <line x1={tip[0]} x2={tip[0]} y1={tip[1] + 30} y2={BASE} stroke={C.blue} strokeWidth={3} strokeDasharray="6 10" opacity={0.45} />
            <text x={tipX} y={BASE + 56} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={32} fill={C.ink}>
              {starDate(Math.min(N - 1, Math.floor(t + 1e-6)))}
            </text>
            <text x={X0} y={BASE + 56} textAnchor="start" fontFamily={MONO} fontWeight={600} fontSize={30} fill={C.mute} opacity={sstep(tip[0] - X0, 150, 230)}>
              {starDate(0)}
            </text>
          </>
        ) : null}
        {/* 里程碑：钉在曲线上的点 + 左上方的标签 */}
        {MILESTONES.map((m) => {
          if (g < m.at) return null;
          const k = ramp(g, m.at, 20, EASE.outBack);
          const out = 1 - ramp(g, m.until, 14, EASE.out);
          if (out <= 0) return null;
          const px = X(m.d);
          const py = Y(m.v);
          const ring = ramp(g, m.at, 30, EASE.out);
          return (
            <g key={m.v} opacity={out}>
              {ring < 1 ? <circle cx={px} cy={py} r={12 + 70 * ring} fill="none" stroke={C.blue} strokeWidth={5} opacity={1 - ring} /> : null}
              <line x1={px - 10} y1={py - 10} x2={px - 30} y2={py - 30} stroke={C.deep} strokeWidth={4} strokeLinecap="round" opacity={k} />
              <circle cx={px} cy={py} r={12 * Math.min(1, k)} fill="#FFFFFF" stroke={C.deep} strokeWidth={6} />
            </g>
          );
        })}
        {/* 笔尖的星星：一路转着走，破百、破千、落定时荡一圈 */}
        {drawing ? (
          <>
            {pulses.map((at) => {
              const r = ramp(g, at, 26, EASE.out);
              return g >= at && r < 1 ? <circle key={at} cx={tip[0]} cy={tip[1]} r={30 + 80 * r} fill="none" stroke={C.cyan} strokeWidth={6} opacity={1 - r} /> : null;
            })}
            <StarGlyph x={tip[0]} y={tip[1]} r={34 * (g >= LAND ? mix(1.35, 1, land) : 1)} rot={t * 26} />
          </>
        ) : null}
      </svg>
      {MILESTONES.map((m) => {
        if (g < m.at) return null;
        const k = ramp(g, m.at, 20, EASE.outBack);
        const out = 1 - ramp(g, m.until, 14, EASE.out);
        if (out <= 0) return null;
        const right = Math.max(X0 + 230, X(m.d) - 30);
        const bottom = Y(m.v) - 30;
        return (
          <div
            key={m.v}
            style={{
              position: "absolute",
              left: right,
              top: bottom,
              transform: `translate(-100%, -100%) scale(${Math.max(0, k).toFixed(4)})`,
              transformOrigin: "100% 100%",
              opacity: out * Math.min(1, k * 2),
              padding: "10px 26px",
              borderRadius: 40,
              background: C.deep,
              color: "#FFFFFF",
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 46,
              whiteSpace: "nowrap",
            }}
          >
            {m.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 两种模式 ──
const WIPE = beat(B.modes) - 12;
const WIPE_DUR = 22;
const CTRL_IN = beat(B.modes);
const TRACK = { x: 80, y: 520, w: 920, h: 170 };
const INSET = 12;
const THUMB_W = (TRACK.w - INSET * 2) / 2;
const SEG_X = [TRACK.x + INSET + THUMB_W / 2, TRACK.x + INSET + THUMB_W * 1.5];
const SEG_Y = TRACK.y + TRACK.h / 2;
const SWITCH1 = beat(94);
const SWITCH2 = beat(98);
const THUMB_DUR = 16;
const PRESS1 = SWITCH1 - THUMB_DUR - 3;
const PRESS2 = SWITCH2 - THUMB_DUR - 3;
/** 触摸：手指点窗口那一行，窗口从这一行展开铺满 */
const TAP1 = beat(91.5);
const EXP1 = TAP1 + 6;
const TAP2 = SWITCH2 + 24;
const EXP2 = TAP2 + 6;
const EXP_DUR = 20;
/** 桌面：键盘推上来、铺满的窗口缩回桌面；指针按住标题栏拖走 */
const DOCK = SWITCH1 - 4;
const DESK = SWITCH1 - 2;
const DRAG0 = SWITCH1 + 30;
const DRAG1 = DRAG0 + 26;
const UNDOCK = SWITCH2 - 2;

const DEV = { x: 540, y: 1290, w: 860 };
const DEV_H = DEV.w * TABLET_RATIO;
const KB_LIFT = 64;
/** 资源库截图里「周末计划」那一行（屏幕宽高的比例）和手指落点 */
const ROW = { x: 0.4, y: 0.245, w: 0.58, h: 0.083 };
const TAP_UV = { u: 0.56, v: 0.287 };
type Rect = { x: number; y: number; w: number; h: number };
const FULL: Rect = { x: 0, y: 0, w: DEV.w, h: DEV_H };
const ROW_R: Rect = { x: ROW.x * DEV.w, y: ROW.y * DEV_H, w: ROW.w * DEV.w, h: ROW.h * DEV_H };
const FLOAT: Rect = { x: 0.43 * DEV.w, y: 0.14 * DEV_H, w: 0.5 * DEV.w, h: 0.58 * DEV_H };
const DRAG_BY = { x: -0.36 * DEV.w, y: 0.2 * DEV_H };
const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t) });

const dockAt = (g: number) => ramp(g, DOCK, 26, EASE.overshoot) * (1 - ramp(g, UNDOCK, 22, EASE.smooth));
const screenAt = (g: number) => ({ x: DEV.x - DEV.w / 2, y: DEV.y - KB_LIFT * dockAt(g) - DEV_H / 2 });

/** 窗口在屏幕里的位置：触摸时从那一行展开铺满；桌面时缩回一个浮动窗口、被拖走；切回触摸先收掉，再点又展开 */
const notesAt = (g: number): { r: Rect; op: number } | null => {
  if (g >= EXP2) return { r: lerpRect(ROW_R, FULL, ramp(g, EXP2, EXP_DUR, EASE.snappy)), op: Math.min(1, ramp(g, EXP2, 6, EASE.out)) };
  if (g < EXP1 || g >= SWITCH2 + 12) return null;
  const e = ramp(g, EXP1, EXP_DUR, EASE.snappy);
  const d = ramp(g, DESK, 26, EASE.snappy);
  const drag = ramp(g, DRAG0 + 3, DRAG1 - DRAG0 - 3, EASE.smooth);
  const base = d > 0 ? lerpRect(FULL, FLOAT, d) : lerpRect(ROW_R, FULL, e);
  const r = { ...base, x: base.x + DRAG_BY.x * drag, y: base.y + DRAG_BY.y * drag };
  return { r, op: Math.min(1, ramp(g, EXP1, 6, EASE.out)) * (1 - ramp(g, SWITCH2 - 2, 12, EASE.out)) };
};
/** 窗口标题栏上指针按住的点（屏幕坐标） */
const grabAt = (g: number) => {
  const n = notesAt(g);
  const r = n ? n.r : FLOAT;
  return { x: r.x + r.w * 0.5, y: r.y + 24 * (r.w / DEV.w) };
};

/** 大光标：画外滑进来点「桌面」→ 落进 iPad 屏里缩成指针，按住窗口拖走 → 回到开关上点「触摸」→ 退场 */
const cursorAt = (g: number) => {
  const inP = ramp(g, PRESS1 - 34, 30, EASE.outCubic);
  const toScr = ramp(g, SWITCH1 + 4, DRAG0 - SWITCH1 - 6, EASE.smooth);
  const backUp = ramp(g, DRAG1 + 4, 22, EASE.smooth);
  const away = ramp(g, SWITCH2 + 10, 22, EASE.exit);
  const onSeg1 = { x: mix(1220, SEG_X[1] - 10, inP), y: mix(1180, SEG_Y - 8, inP) };
  const s = screenAt(g);
  const gp = grabAt(g);
  const inScr = { x: s.x + gp.x, y: s.y + gp.y };
  const atScr = { x: mix(onSeg1.x, inScr.x, toScr), y: mix(onSeg1.y, inScr.y, toScr) };
  const onSeg0 = { x: mix(atScr.x, SEG_X[0] - 10, backUp), y: mix(atScr.y, SEG_Y - 8, backUp) };
  const p = { x: mix(onSeg0.x, 1240, away), y: mix(onSeg0.y, 1300, away) };
  const scale = mix(1, 0.34, toScr * (1 - backUp));
  const tap = (at: number) => (g >= at && g < at + 8 ? (g < at + 3 ? (g - at) / 3 : 1 - (g - at - 3) / 5) : 0);
  const hold = g >= DRAG0 && g < DRAG1 ? Math.min(1, (g - DRAG0) / 3) : g >= DRAG1 && g < DRAG1 + 4 ? 1 - (g - DRAG1) / 4 : 0;
  return { ...p, scale, press: Math.max(tap(PRESS1), tap(PRESS2), hold), on: inP > 0 && away < 1 };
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
      transform: `scale(${(scale * (1 - press * 0.16)).toFixed(4)})`,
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

/** 滑块位置：0 = 触摸、1 = 桌面；前缘先走、后缘跟上的橡皮筋拉伸 */
const thumbAt = (g: number) => ramp(g, SWITCH1 - THUMB_DUR, THUMB_DUR, EASE.outCubic) - ramp(g, SWITCH2 - THUMB_DUR, THUMB_DUR, EASE.outCubic);
const stretchAt = (g: number) => {
  const s = (t: number) => (t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0);
  return 80 * (s((g - (SWITCH1 - THUMB_DUR)) / THUMB_DUR) + s((g - (SWITCH2 - THUMB_DUR)) / THUMB_DUR));
};
/** 落地一压：滑块到位那一下竖向压扁、横向撑开，再弹回 */
const squashAt = (g: number) => {
  const one = (at: number) => (g >= at && g < at + 18 ? Math.exp(-(g - at) / 4.5) * Math.cos(((g - at) / 18) * Math.PI * 2.2) : 0);
  return one(SWITCH1) + one(SWITCH2);
};
/** 按下：光标压下去时，那一半先暗一下、字缩一点 */
const pressAt = (g: number, at: number) => (g >= at - 1 && g < at + 10 ? Math.sin(clamp01((g - at + 1) / 11) * Math.PI) : 0);

const Segmented: React.FC<{ g: number }> = ({ g }) => {
  const inK = ramp(g, CTRL_IN, 30, EASE.overshoot);
  const p = thumbAt(g);
  const st = stretchAt(g);
  const sq = squashAt(g);
  const goingRight = g < SWITCH2 - THUMB_DUR;
  const left = TRACK.x + INSET + p * THUMB_W - (goingRight ? st : 0);
  const width = THUMB_W + st;
  const sel = [1 - p, p];
  const tint = (k: number) => `rgba(${Math.round(mix(255, 0, sel[k]))},${Math.round(mix(255, 94, sel[k]))},${Math.round(mix(255, 218, sel[k]))},${mix(0.74, 1, sel[k]).toFixed(3)})`;
  const pressed = [pressAt(g, PRESS2), pressAt(g, PRESS1)];
  // 选中的那一半：字弹一下、图标晃一下
  const pop = (k: number) => {
    const at = k === 1 ? SWITCH1 : SWITCH2;
    const t = g - at;
    return t >= 0 && t < 22 ? { s: 1 + 0.16 * Math.exp(-t / 5) * Math.cos(t * 0.5), r: 14 * Math.exp(-t / 5) * Math.sin(t * 0.9) } : { s: 1, r: 0 };
  };
  const flash = Math.max(g >= SWITCH1 ? 1 - ramp(g, SWITCH1, 26, EASE.out) : 0, g >= SWITCH2 ? 1 - ramp(g, SWITCH2, 26, EASE.out) : 0);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, inK * 1.6), transform: `translateY(${mix(200, 0, inK).toFixed(1)}px)` }}>
      <div style={{ position: "absolute", left: TRACK.x, top: TRACK.y, width: TRACK.w, height: TRACK.h, borderRadius: TRACK.h / 2, background: "rgba(4,22,80,0.34)", boxShadow: `inset 0 3px 8px rgba(0,10,40,0.35), inset 0 0 0 ${(1.5 + 3 * flash).toFixed(2)}px rgba(${flash > 0.02 ? "0,216,224" : "255,255,255"},${flash > 0.02 ? (0.3 + 0.7 * flash).toFixed(3) : 0.16})` }} />
      {[0, 1].map((k) =>
        pressed[k] > 0 ? <div key={k} style={{ position: "absolute", left: SEG_X[k] - THUMB_W / 2, top: TRACK.y + INSET, width: THUMB_W, height: TRACK.h - INSET * 2, borderRadius: (TRACK.h - INSET * 2) / 2, background: `rgba(255,255,255,${(0.2 * pressed[k]).toFixed(3)})` }} /> : null,
      )}
      <div
        style={{
          position: "absolute",
          left,
          top: TRACK.y + INSET,
          width,
          height: TRACK.h - INSET * 2,
          borderRadius: (TRACK.h - INSET * 2) / 2,
          background: "#FFFFFF",
          transform: `scale(${(1 + 0.05 * sq).toFixed(4)}, ${(1 - 0.1 * sq).toFixed(4)})`,
          boxShadow: "0 2px 0 rgba(255,255,255,0.6) inset, 0 4px 8px rgba(0,10,40,0.25), 0 14px 30px rgba(0,10,40,0.25)",
        }}
      />
      {[0, 1].map((k) => {
        const pk = pop(k);
        return (
          <div key={k} style={{ position: "absolute", left: SEG_X[k] - THUMB_W / 2, width: THUMB_W, top: TRACK.y, height: TRACK.h, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, transform: `scale(${(pk.s * (1 - 0.06 * pressed[k])).toFixed(4)})` }}>
            <div style={{ transform: `rotate(${pk.r.toFixed(2)}deg)` }}>{k === 0 ? <TouchIcon color={tint(0)} /> : <DesktopIcon color={tint(1)} />}</div>
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 62, color: tint(k), letterSpacing: "0.06em" }}>{k === 0 ? "触摸" : "桌面"}</span>
          </div>
        );
      })}
    </div>
  );
};

/** 开关下面一行：这种模式怎么用（README 两种模式一节的说法），切换时上下滚动换掉 */
const ModeCaption: React.FC<{ g: number }> = ({ g }) => {
  const p = thumbAt(g);
  const inK = ramp(g, CTRL_IN + 10, 24, EASE.out);
  const lines = ["手指操作 · 单窗口铺满", "键鼠操作 · 多窗口排布"];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TRACK.y + TRACK.h + 34, height: 60, overflow: "hidden", opacity: inK }}>
      {lines.map((text, k) => {
        const off = (k - p) * 60;
        return (
          <div key={k} style={{ position: "absolute", left: 0, right: 0, top: off, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 44, lineHeight: "60px", color: C.onDark2, letterSpacing: "0.08em", opacity: 1 - Math.min(1, Math.abs(k - p) * 1.4) }}>
            {text}
          </div>
        );
      })}
    </div>
  );
};

/** 「周末计划」这个窗口（备忘录）：铺满时的样子，缩小时整体按比例缩 */
const NotesWindow: React.FC<{ r: Rect; op: number; lift: number }> = ({ r, op, lift }) => {
  const s = r.w / DEV.w;
  const items: [string, boolean][] = [
    ["整理相册", true],
    ["采购清单", true],
    ["预约理发", false],
    ["回复邮件", false],
  ];
  const floating = s < 0.98;
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        borderRadius: mix(0, 14, clamp01((1 - s) * 4)) + 4,
        overflow: "hidden",
        background: "#FFFFFF",
        opacity: op,
        boxShadow: floating ? `0 ${(10 + 18 * lift).toFixed(1)}px ${(26 + 30 * lift).toFixed(1)}px rgba(10,30,70,${(0.26 + 0.12 * lift).toFixed(3)})` : "none",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, width: DEV.w, height: DEV_H, transform: `scale(${s.toFixed(5)})`, transformOrigin: "0 0" }}>
        <div style={{ height: 52, background: "#F5F5F7", borderBottom: "1px solid #E5E5EA", display: "flex", alignItems: "center", gap: 10, paddingLeft: 22 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 22, fontFamily: SANS, fontWeight: 500, fontSize: 20, color: "#8E8E93" }}>2026年12月6日 上午9:30</div>
        <div style={{ marginLeft: 70, marginTop: 18, fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#1C1C1E" }}>周末计划</div>
        {items.map(([text, done], i) => (
          <div key={text} style={{ display: "flex", alignItems: "center", gap: 22, marginLeft: 70, marginTop: i === 0 ? 30 : 22 }}>
            <div style={{ width: 34, height: 34, borderRadius: 17, boxSizing: "border-box", border: done ? "none" : "2.5px solid #C7C7CC", background: done ? "#E8A400" : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {done ? (
                <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                </svg>
              ) : null}
            </div>
            <span style={{ fontFamily: SANS, fontWeight: 500, fontSize: 32, color: done ? "#8E8E93" : "#1C1C1E" }}>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** 终端窗口：桌面上的另一个窗口（不是任何真实输出） */
const TermWindow: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <div style={{ width: w, height: h, borderRadius: 12, background: "#1C1E26", boxShadow: "0 14px 30px rgba(10,30,70,0.3)", overflow: "hidden" }}>
    <div style={{ height: 30, display: "flex", alignItems: "center", gap: 7, paddingLeft: 12, background: "#262833" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 10, height: 10, borderRadius: 5, background: c }} />
      ))}
    </div>
    <div style={{ padding: "12px 16px", fontFamily: MONO, fontSize: 17, lineHeight: "28px", color: "#C9D1E0", whiteSpace: "pre" }}>
      <div>
        <span style={{ color: C.cyan }}>~/app</span> npm run dev
      </div>
      <div style={{ color: "#7FD28B" }}>ready in 320 ms</div>
      <div>
        <span style={{ color: C.cyan }}>~/app</span> <span style={{ display: "inline-block", width: 9, height: 18, background: "#C9D1E0", verticalAlign: "-3px" }} />
      </div>
    </div>
  </div>
);

/** 妙控键盘（浅色）：平放在桌上，透视压扁；上面五排键，下面一块触控板 */
const MagicKeyboard: React.FC<{ top: number; k: number }> = ({ top, k }) => {
  // 和 iPad 一样宽；透视放缓，靠近镜头的前沿只宽出一成，不出画
  const kw = DEV.w + 20;
  const kh = 300;
  const rows = [14, 14, 13, 12, 0];
  const pad = 30;
  const gap = 9;
  const keysH = kh * 0.6;
  const keyH = (keysH - pad - gap * 4) / 5;
  return (
    <div style={{ position: "absolute", left: DEV.x - kw / 2, top: top + (1 - k) * 280, width: kw, height: kh, opacity: Math.min(1, k * 2), transform: "perspective(2600px) rotateX(62deg)", transformOrigin: "50% 0%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "linear-gradient(180deg, #F4F5F8, #D6DAE1)", boxShadow: "0 30px 50px rgba(0,10,40,0.35), inset 0 2px 0 rgba(255,255,255,0.9)" }} />
      {rows.map((n, r) => {
        const y = pad + r * (keyH + gap);
        if (n === 0) return <div key={r} style={{ position: "absolute", left: kw * 0.3, top: y, width: kw * 0.4, height: keyH, borderRadius: 8, background: "#FFFFFF", boxShadow: "0 2px 0 rgba(10,18,32,0.16)" }} />;
        const kwid = (kw - pad * 2 - gap * (n - 1)) / n;
        return Array.from({ length: n }, (_, i) => <div key={`${r}-${i}`} style={{ position: "absolute", left: pad + i * (kwid + gap), top: y, width: kwid, height: keyH, borderRadius: 8, background: "#FFFFFF", boxShadow: "0 2px 0 rgba(10,18,32,0.16)" }} />);
      })}
      <div style={{ position: "absolute", left: kw * 0.31, top: keysH + 22, width: kw * 0.38, height: kh - keysH - 46, borderRadius: 18, background: "#E8EBF0", boxShadow: "inset 0 0 0 1.5px rgba(10,18,32,0.08)" }} />
    </div>
  );
};

/** 同一台 iPad：触摸是资源库 + 铺满的窗口，桌面是壁纸上多个窗口；键盘推上来接住它 */
const Device: React.FC<{ g: number }> = ({ g }) => {
  const inK = ramp(g, CTRL_IN + 8, 30, EASE.out);
  const dock = dockAt(g);
  const s = screenAt(g);
  const cy = s.y + DEV_H / 2;
  const desk = ramp(g, DESK, 26, EASE.snappy) * (1 - ramp(g, UNDOCK, 16, EASE.out));
  const libBack = ramp(g, UNDOCK + 4, 16, EASE.snappy);
  const libOp = g < SWITCH1 ? 1 : libBack;
  const n = notesAt(g);
  const lift = g >= DRAG0 && g < DRAG1 + 6 ? Math.min(1, (g - DRAG0) / 4) * (1 - clamp01((g - DRAG1) / 6)) : 0;
  // 点按：手指落下 → 那一行按下变灰 → 窗口展开
  const tap = (at: number) => {
    const fl = 1 - ramp(g, at - 16, 14, EASE.out) + ramp(g, at + 6, 14, EASE.out);
    return { lift: Math.min(1, fl), press: g >= at - 2 && g < at + 7 ? 1 : 0, on: g > at - 30 && g < at + 24, rowDim: g >= at - 2 && g < at + 14 ? 1 - clamp01((g - at - 6) / 8) : 0 };
  };
  const taps = [tap(TAP1), tap(TAP2)];
  const tp = { x: TAP_UV.u * DEV.w, y: TAP_UV.v * DEV_H };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: inK, transform: `scale(${mix(0.92, 1, inK).toFixed(4)})`, transformOrigin: `${DEV.x}px ${DEV.y}px` }}>
      {dock > 0.001 ? <MagicKeyboard top={cy + DEV_H / 2 + DEV.w * 0.03 - 6} k={dock} /> : null}
      <Tablet x={DEV.x} y={cy} w={DEV.w}>
        {libOp > 0 ? (
          <div style={{ position: "absolute", inset: 0, opacity: libOp, transform: `scale(${mix(1.06, 1, g < SWITCH1 ? 1 : libBack).toFixed(4)})` }}>
            <Img src={staticFile(assets.ipadLibrary)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            {taps.map((t, k) => (t.rowDim > 0 ? <div key={k} style={{ position: "absolute", left: ROW_R.x, top: ROW_R.y, width: ROW_R.w, height: ROW_R.h, borderRadius: 14, background: `rgba(10,18,32,${(0.12 * t.rowDim).toFixed(3)})` }} /> : null))}
          </div>
        ) : null}
        {desk > 0.001 ? (
          <div style={{ position: "absolute", inset: 0, opacity: desk }}>
            <Wallpaper w={DEV.w} h={DEV_H} />
            <div style={{ position: "absolute", left: 0.05 * DEV.w, top: 0.12 * DEV_H, transform: `scale(${mix(0.9, 1, desk).toFixed(4)})`, transformOrigin: "0 0" }}>
              <Window w={0.42 * DEV.w} h={0.46 * DEV_H} />
            </div>
            <div style={{ position: "absolute", left: 0.12 * DEV.w, top: 0.63 * DEV_H, transform: `scale(${mix(0.9, 1, desk).toFixed(4)})`, transformOrigin: "0 0" }}>
              <TermWindow w={0.4 * DEV.w} h={0.3 * DEV_H} />
            </div>
          </div>
        ) : null}
        {n ? <NotesWindow r={n.r} op={n.op} lift={lift} /> : null}
      </Tablet>
      {/* 手指：落在屏幕上的那一点有接触印和一圈波 */}
      {taps.map((t, k) => {
        if (!t.on) return null;
        const at = k ? TAP2 : TAP1;
        const fx = DEV.x - DEV.w / 2 + tp.x;
        const fy = cy - DEV_H / 2 + tp.y;
        return (
          <div key={k}>
            <Contact x={fx} y={fy} press={t.press} size={1.8} />
            <Ripple x={fx} y={fy} t={g - at} size={2.6} color={C.cyan} />
            <Ripple x={fx} y={fy} t={g - at - 5} size={1.8} color="#FFFFFF" />
            <div style={{ position: "absolute", left: fx, top: fy, opacity: 1 - ramp(g, at + 12, 12, EASE.out) }}>
              <div style={{ transform: "scale(1.6)" }}>
                <Finger lift={t.lift} press={t.press} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** 点下去那一刻：两圈白波从点按处荡开 */
const ClickBurst: React.FC<{ x: number; y: number; t: number; size?: number }> = ({ x, y, t, size = 1 }) => {
  if (t < 0 || t > 30) return null;
  return (
    <>
      {[0, 6].map((d) => {
        const k = ramp(t, d, 24, EASE.out);
        if (t < d || k >= 1) return null;
        const r = (24 + 150 * k) * size;
        return <div key={d} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${((6 - 4 * k) * size).toFixed(2)}px solid ${d ? C.cyan : "#FFFFFF"}`, boxSizing: "border-box", opacity: 1 - k }} />;
      })}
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
      {g >= DIVE_END && g < WIPE + WIPE_DUR + 2 ? (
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
          <div style={{ position: "absolute", left: 0, right: 0, top: 350, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 88, color: C.onDark, letterSpacing: "0.08em", paddingLeft: "0.08em", opacity: ramp(g, CTRL_IN - 4, 22, EASE.out) }}>
            两种模式
          </div>
          <Device g={g} />
          <Segmented g={g} />
          <ModeCaption g={g} />
          {(() => {
            const c = cursorAt(g);
            const s = screenAt(DRAG0);
            const gp = grabAt(DRAG0);
            return c.on ? (
              <>
                <ClickBurst x={SEG_X[1] - 10} y={SEG_Y - 8} t={g - PRESS1} />
                <ClickBurst x={SEG_X[0] - 10} y={SEG_Y - 8} t={g - PRESS2} />
                <ClickBurst x={s.x + gp.x} y={s.y + gp.y} t={g - DRAG0} size={0.4} />
                <ArrowCursor x={c.x} y={c.y} scale={c.scale} press={c.press} />
              </>
            ) : null;
          })()}
        </AbsoluteFill>
      ) : null}

      {/* 顶上的图标 + Snug：两段一直挂着；切到深蓝底时字变白 */}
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

/** 图标弹出、钻进去一声嗖；破百一声、破千一记（军鼓）后一路冲上去、落定一声；开关按下 + 滑块落位、键盘接上、指针按住拖走、手指点按 */
export const INTRO_SFX: readonly Cue[] = [
  { at: POP + 4, src: "sfxPop", vol: 0.7 },
  { at: DIVE + 8, src: "sfxWhoosh", vol: 0.45 },
  { at: F100, src: "sfxPop", vol: 0.5 },
  { at: F1000 - 30, src: "sfxRiser", vol: 0.3 },
  { at: F1000, src: "sfxHit", vol: 0.42 },
  { at: F1000 + HOLD, src: "sfxWhooshShort", vol: 0.35 },
  { at: LAND, src: "sfxThump", vol: 0.5 },
  { at: WIPE + 8, src: "sfxWhooshShort", vol: 0.45 },
  { at: TAP1, src: "sfxTap", vol: 0.9 },
  { at: EXP1 + 2, src: "sfxWhooshShort", vol: 0.22 },
  { at: PRESS1, src: "sfxClick", vol: 0.75 },
  { at: SWITCH1, src: "sfxSnap", vol: 0.6 },
  { at: DOCK + 16, src: "sfxThump", vol: 0.4 },
  { at: DRAG0, src: "sfxClick", vol: 0.45 },
  { at: PRESS2, src: "sfxClick", vol: 0.75 },
  { at: SWITCH2, src: "sfxSnap", vol: 0.6 },
  { at: TAP2, src: "sfxTap", vol: 0.9 },
];
