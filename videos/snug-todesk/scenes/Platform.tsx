// 第 5、6 镜 全平台 → 扩展屏（第 44–60 拍）。两张镜头卡接成一个不切的长镜头：
//   integration-hub-map：评分卡那一页整页 rotateY 翻到背面（快翻、尾段减速，翻到侧棱时镜头拉远），背面是中枢页——
//     ToDesk 居中，六台设备同帧弹出，六根光管同帧连通，接入那一下管口一圈涟漪，之后脉冲一直往中枢流。
//   line-carry-transition：中枢底下冲出一根线，镜头跟着线往下走（线长 = 冲出段 + 镜头位移，笔头钉在画面同一处），
//     线拐直角围出下一场的画框，框闭合后框里铺开亮底、长出 MacBook 和平板，再撑满整屏（暗 → 亮）。
//   扩展屏一段照 cursor-flyover：光标先到、停一下再按，按下界面马上有反应；窗口被拖过 MacBook 屏幕上沿，从平板底边进去。
// 参照 video-shotcraft demos/ui-entrance/integration-hub-map、demos/transition/line-carry-transition、
// demos/camera/cursor-flyover（Apache-2.0）；帧数按 60 帧加倍。设备是通用外形，屏里只放系统标志。
import { AbsoluteFill } from "remotion";
import { MAC_RATIO, MacBook } from "../../../engine/snug/desk/devices";
import { assets } from "../assets.gen";
import { Cursor, Tablet, Wallpaper, Window } from "../components/desk";
import { AppIcon } from "../components/appicon";
import { Device, DEVICE_SIZE, OS, OsLabel } from "../components/os";
import { Ambient } from "../components/ambient";
import { useG } from "../components/planes";
import { bezier, EASE, mix, ramp, SpeedBlur, velocity } from "../components/shotcraft";
import { B, beat, C, DISPLAY, H, SANS, W } from "../theme";
import { RatingCard, STATS_FROM } from "./Stats";
import type { Cue } from "../components/sfx";

const FLIP = beat(B.hub) - 15;
export const PLATFORM_FROM = FLIP;
export const PLATFORM_LEN = beat(B.quad) + 40 - PLATFORM_FROM;

// ── 翻面 ──
const FLIP_DUR = 72;
const flipP = (g: number) => ramp(g, FLIP, FLIP_DUR, (t) => 1 - Math.pow(1 - t, 3));
const POP = FLIP + 40;
const PIPE = beat(46);
const PIPE_DUR = 22;

const HUB = { x: 540, y: 1080 };
const DEV_SCALE = 1.25;
const SPOTS = [
  { x: 236, y: 690 },
  { x: 844, y: 690 },
  { x: 156, y: 1080 },
  { x: 924, y: 1080 },
  { x: 236, y: 1470 },
  { x: 844, y: 1470 },
];

const HubPage: React.FC<{ g: number }> = ({ g }) => {
  const pop = (k: number) => ramp(g, POP + k * 2, 26, EASE.outBack);
  const grow = ramp(g, PIPE, PIPE_DUR, EASE.outCubic);
  const connected = g >= PIPE + PIPE_DUR;
  const ripple = ramp(g, PIPE + PIPE_DUR - 2, 30, EASE.out);
  return (
    <AbsoluteFill style={{ background: C.deep }}>
      <Ambient g={g} t0={PLATFORM_FROM} tone="deep" angle={30} flip />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 140, color: C.onDark, letterSpacing: "0.08em", paddingLeft: "0.08em", opacity: ramp(g, POP - 10, 20, EASE.out), transform: `translateY(${mix(30, 0, ramp(g, POP - 10, 30, EASE.snappy)).toFixed(1)}px)` }}>
        全平台
      </div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {SPOTS.map((s, k) => {
          const x2 = mix(s.x, HUB.x, grow);
          const y2 = mix(s.y, HUB.y, grow);
          return grow > 0 ? <line key={k} x1={s.x} y1={s.y} x2={x2} y2={y2} stroke={C.cyan} strokeWidth={8} strokeLinecap="round" /> : null;
        })}
        {connected
          ? SPOTS.map((s, k) =>
              [0, 0.5].map((off) => {
                const t = (((g - PIPE - PIPE_DUR) / 46 + off + k * 0.13) % 1 + 1) % 1;
                const hx = mix(s.x, HUB.x, t);
                const hy = mix(s.y, HUB.y, t);
                const tx = mix(s.x, HUB.x, Math.max(0, t - 0.16));
                const ty = mix(s.y, HUB.y, Math.max(0, t - 0.16));
                const fade = Math.min(1, t * 6) * Math.min(1, (1 - t) * 6);
                return (
                  <g key={`${k}-${off}`} opacity={fade}>
                    <line x1={tx} y1={ty} x2={hx} y2={hy} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={6} strokeLinecap="round" />
                    <circle cx={hx} cy={hy} r={8} fill="#FFFFFF" />
                  </g>
                );
              }),
            )
          : null}
        {/* 接通的那一下：一圈波从图标外荡出去，起点就离图标有一段，免得读成图标的外框 */}
        {ripple > 0 && ripple < 1 ? <circle cx={HUB.x} cy={HUB.y} r={mix(170, 460, ripple)} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.8 * (1 - ripple) * (1 - ripple)} /> : null}
      </svg>
      {OS.map((os, k) => {
        const s = SPOTS[k];
        const { w, h } = DEVICE_SIZE[os.device];
        const p = pop(k);
        return (
          <div key={os.key} style={{ position: "absolute", left: s.x - w / 2, top: s.y - h / 2, width: w, height: h, transform: `scale(${(p * DEV_SCALE).toFixed(4)})`, opacity: Math.min(1, p * 2) }}>
            <Device os={os} />
            <div style={{ position: "absolute", left: -60, right: -60, top: h + 18 }}>
              <OsLabel name={os.name} color={C.onDark} />
            </div>
          </div>
        );
      })}
      <AppIcon src={assets.todeskIcon} size={220} style={{ position: "absolute", left: HUB.x - 110, top: HUB.y - 110, transform: `scale(${ramp(g, POP - 6, 28, EASE.outBack).toFixed(4)})` }} />
      {/* 中枢写上名字（[[logo-needs-name]]）：字宽在往下两台设备的连线之间，不压线 */}
      <div style={{ position: "absolute", left: HUB.x - 200, width: 400, top: HUB.y + 124, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 50, letterSpacing: "-0.01em", color: C.onDark, opacity: ramp(g, POP + 4, 18, EASE.out), transform: `translateY(${mix(14, 0, ramp(g, POP + 4, 22, EASE.out)).toFixed(1)}px)` }}>
        ToDesk
      </div>
    </AbsoluteFill>
  );
};

// ── 跟线走 ──
const SHOOT = beat(48.5);
const SHOOT_DUR = 14;
const SHOOT_LEN = 370;
const PAN = SHOOT + SHOOT_DUR;
const PAN_DUR = 96;
const CLOSE = PAN + PAN_DUR;
const CLOSE_DUR = 36;
/** 下一场的画框（下一场自己的坐标） */
const FR = { x0: 90, x1: 990, y0: 300, y1: 1640 };
const LINE_X0 = 540;
const LINE_Y0 = HUB.y + 130;
const PTS: Array<[number, number]> = [
  [LINE_X0, LINE_Y0],
  [LINE_X0, H + FR.y0],
  [FR.x1, H + FR.y0],
  [FR.x1, H + FR.y1],
  [FR.x0, H + FR.y1],
  [FR.x0, H + FR.y0],
  [LINE_X0, H + FR.y0],
];
const SEG = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1]));
const TOTAL = SEG.reduce((a, b) => a + b, 0);
const camY = (g: number) => H * ramp(g, PAN, PAN_DUR, EASE.smooth);
const drawn = (g: number) => {
  const a = SHOOT_LEN * ramp(g, SHOOT, SHOOT_DUR, EASE.smooth) + camY(g);
  const atClose = SHOOT_LEN + H;
  return g < CLOSE ? a : atClose + (TOTAL - atClose) * ramp(g, CLOSE, CLOSE_DUR, bezier(0.45, 0, 0.3, 1));
};
const pointAt = (d: number): [number, number] => {
  let rest = d;
  for (let i = 0; i < SEG.length; i++) {
    if (rest <= SEG[i]) {
      const t = rest / SEG[i];
      return [mix(PTS[i][0], PTS[i + 1][0], t), mix(PTS[i][1], PTS[i + 1][1], t)];
    }
    rest -= SEG[i];
  }
  return PTS[PTS.length - 1];
};
const FILL = CLOSE + CLOSE_DUR - 6;
const OPEN_UP = FILL + 30;
const OPEN_DUR = 34;

// ── 扩展屏 ──
const IPAD = { x: 540, y: 790, sw: 700, sh: 525 };
const MAC = { x: 540, y: 1390, w: 760 };
const MAC_H = MAC.w * MAC_RATIO;
const MAC_SCREEN = { x0: MAC.x - MAC.w / 2, y0: MAC.y - MAC_H / 2 };
const IPAD_SCREEN = { x0: IPAD.x - IPAD.sw / 2, y0: IPAD.y - IPAD.sh / 2 };
const WIN = { w: 400, h: 290 };
const LIGHT = beat(55);
const CUR_IN = beat(55.6);
const GRAB = beat(56.3);
const DRAG_DUR = 76;
const DROP = GRAB + DRAG_DUR;
const winFrom = { x: 540, y: MAC.y + 10 };
const winTo = { x: 540, y: IPAD.y + 10 };
const dragP = (g: number) => ramp(g, GRAB + 4, DRAG_DUR - 4, EASE.smooth);
const winAt = (g: number) => ({ x: mix(winFrom.x, winTo.x, dragP(g)), y: mix(winFrom.y, winTo.y, dragP(g)) });
/** 抓的位置：窗口标题栏中间偏左 */
const GRIP = { dx: -40, dy: -WIN.h / 2 + 18 };

const ScreenWindow: React.FC<{ g: number; x0: number; y0: number }> = ({ g, x0, y0 }) => {
  const c = winAt(g);
  const lift = g >= GRAB && g < DROP + 10 ? ramp(g, GRAB, 8, EASE.out) * (1 - ramp(g, DROP, 10, EASE.out)) : 0;
  return (
    <div style={{ position: "absolute", left: c.x - WIN.w / 2 - x0, top: c.y - WIN.h / 2 - y0, transform: `scale(${(1 + lift * 0.03).toFixed(4)})` }}>
      <Window w={WIN.w} h={WIN.h} shadow={0.18 + lift * 0.14} />
    </div>
  );
};

const ExtendDesk: React.FC<{ g: number }> = ({ g }) => {
  const rise = (k: number) => ramp(g, FILL + 4 + k * 6, 30, EASE.out);
  const lit = ramp(g, LIGHT, 18, EASE.out);
  const cur = (() => {
    const grip = { x: winAt(g).x + GRIP.dx, y: winAt(g).y + GRIP.dy };
    const start = { x: 900, y: 1760 };
    const fly = ramp(g, CUR_IN, GRAB - CUR_IN - 6, EASE.swift);
    const gripStart = { x: winFrom.x + GRIP.dx, y: winFrom.y + GRIP.dy };
    return g < GRAB ? { x: mix(start.x, gripStart.x, fly), y: mix(start.y, gripStart.y, fly) } : grip;
  })();
  const press = g >= GRAB - 2 && g < DROP + 2 ? 1 : ramp(g, GRAB - 6, 4, EASE.out) * (1 - ramp(g, DROP + 2, 6, EASE.out));
  const tag = ramp(g, LIGHT + 8, 24, EASE.outBack);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Ambient g={g} t0={PLATFORM_FROM} tone="paper" angle={-40} flip />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", alignItems: "center", gap: 28, opacity: rise(0), transform: `translateY(${mix(30, 0, rise(0)).toFixed(1)}px)` }}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 128, color: C.ink, letterSpacing: "0.04em" }}>扩展屏</span>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.onDark, background: C.blue, borderRadius: 22, padding: "8px 26px", transform: `scale(${tag.toFixed(4)}) rotate(-6deg)` }}>免费</span>
      </div>
      <div style={{ opacity: rise(1), transform: `translateY(${mix(40, 0, rise(1)).toFixed(1)}px)` }}>
        <Tablet x={IPAD.x} y={IPAD.y} sw={IPAD.sw} sh={IPAD.sh}>
          <div style={{ position: "absolute", inset: 0, background: "#000" }} />
          <div style={{ position: "absolute", inset: 0, opacity: lit }}>
            <Wallpaper w={IPAD.sw} h={IPAD.sh} />
          </div>
          {lit > 0 ? <ScreenWindow g={g} x0={IPAD_SCREEN.x0} y0={IPAD_SCREEN.y0} /> : null}
        </Tablet>
      </div>
      <div style={{ opacity: rise(2), transform: `translateY(${mix(40, 0, rise(2)).toFixed(1)}px)` }}>
        <MacBook pose={{ x: MAC.x, y: MAC.y, w: MAC.w }}>
          <Wallpaper w={MAC.w} h={MAC_H} />
          <ScreenWindow g={g} x0={MAC_SCREEN.x0} y0={MAC_SCREEN.y0} />
        </MacBook>
      </div>
      {g >= CUR_IN ? <Cursor x={cur.x} y={cur.y} size={50} press={press} /> : null}
    </AbsoluteFill>
  );
};

export const Platform: React.FC = () => {
  const g = useG(PLATFORM_FROM);
  const f = flipP(g);
  const angle = f * 180;
  const pull = Math.sin(f * Math.PI);
  const panelScale = 1 - 0.2 * pull;
  const cam = camY(g);
  const vy = velocity(camY, g);
  const d = drawn(g);
  const tip = pointAt(d);
  const lineOn = g >= SHOOT && g < OPEN_UP + 6;
  // 画框撑满：框的四边从画框位置走到整屏
  const open = ramp(g, OPEN_UP, OPEN_DUR, EASE.smooth);
  const fx0 = mix(FR.x0, 0, open);
  const fx1 = mix(FR.x1, W, open);
  const fy0 = mix(FR.y0, 0, open);
  const fy1 = mix(FR.y1, H, open);
  const fill = ramp(g, FILL, 30, EASE.out);
  const fillR = fill * Math.hypot(FR.x1 - FR.x0, FR.y1 - FR.y0);
  const poly = PTS.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <AbsoluteFill style={{ background: C.deep, overflow: "hidden" }}>
      <SpeedBlur vx={0} vy={-vy} amount={0.1} max={18}>
        <AbsoluteFill style={{ transform: `translateY(${(-cam).toFixed(2)}px)` }}>
          {/* 中枢页（世界 0..H），先是翻面 */}
          <AbsoluteFill style={{ perspective: 2400 }}>
            <AbsoluteFill style={{ transform: `scale(${panelScale.toFixed(4)}) rotateY(${angle.toFixed(2)}deg)`, transformStyle: "preserve-3d" }}>
              <AbsoluteFill style={{ backfaceVisibility: "hidden", background: C.paper, borderRadius: 40 * pull, overflow: "hidden" }}>
                <Ambient g={g} t0={STATS_FROM} tone="paper" angle={36} />
                <RatingCard g={beat(43.6)} />
              </AbsoluteFill>
              <AbsoluteFill style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", borderRadius: 40 * pull, overflow: "hidden" }}>
                <HubPage g={g} />
              </AbsoluteFill>
            </AbsoluteFill>
          </AbsoluteFill>
          {/* 下一场（世界 H..2H）：画框里铺开亮底 */}
          <div style={{ position: "absolute", left: 0, top: H, width: W, height: H, overflow: "hidden", clipPath: g < FILL ? "inset(100%)" : `inset(${fy0}px ${W - fx1}px ${H - fy1}px ${fx0}px)` }}>
            <div style={{ position: "absolute", inset: 0, clipPath: open > 0 ? undefined : `circle(${fillR.toFixed(1)}px at ${LINE_X0}px ${FR.y0}px)` }}>
              <ExtendDesk g={g} />
            </div>
          </div>
        </AbsoluteFill>
      </SpeedBlur>
      {/* 线和笔头在模糊层外，始终锐利 */}
      {lineOn ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 1 - ramp(g, OPEN_UP - 4, 10, EASE.out) }}>
          <g transform={`translate(0 ${(-cam).toFixed(2)})`}>
            <polyline points={poly} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="square" strokeLinejoin="miter" strokeDasharray={`${d.toFixed(1)} ${TOTAL + 100}`} />
            {d < TOTAL - 1 ? <circle cx={tip[0]} cy={tip[1]} r={13} fill={C.cyan} /> : null}
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** 翻面一声翻页（落在侧棱那一刻）、六台设备弹出、光管接通一声扣上；线冲出、镜头跟线、框闭合；平板亮起、按住窗口、放下 */
export const PLATFORM_SFX: readonly Cue[] = [
  { at: FLIP + 15, src: "sfxFlip", vol: 0.55 },
  ...[0, 1, 2, 3, 4, 5].map((k): Cue => ({ at: POP + k * 2 + 8, src: "sfxPop", vol: 0.55 })),
  { at: PIPE + PIPE_DUR, src: "sfxSnap", vol: 0.6 },
  { at: SHOOT + 8, src: "sfxWhooshShort", vol: 0.45 },
  { at: PAN + 50, src: "sfxWoosh", vol: 0.35 },
  { at: CLOSE + CLOSE_DUR, src: "sfxChop", vol: 0.45 },
  { at: LIGHT, src: "sfxTap", vol: 0.9 },
  { at: GRAB, src: "sfxClick", vol: 1 },
  { at: DROP, src: "sfxClick", vol: 1 },
];
