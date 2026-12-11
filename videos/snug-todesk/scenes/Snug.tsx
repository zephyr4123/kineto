// 第 10、11 镜 转折 → Snug 注入 → 原生屏适配（第 76–122 拍），手机都是 ToDesk 实录、同一个机位：
//   转折（暗，第 76–80 拍）：竖拿手机，横的 Mac 桌面挤在中间一条，上下大片黑边。取景框（fui-hud-moves 的锁定框）啪地收到那一条上，
//     上下两块空着的黑边斜线标出来。第 79 拍起 Snug 简介（Intro.tsx）盖在上面，这一层停着不画。
//   注入（暗，第 100–106 拍）：硬切回同一台手机、同一个取景框；简介顶上那枚 Snug 图标原地留着，先跳一下、升到手机上方吸一口气，
//     再顺一条弧线冲进屏幕：沿路三段式缩小（bezier-source-converge-merge 的「被吸进去」：前四分之三慢慢变小，最后四分之一一下没了），
//     身后拖一道青到蓝的尾迹。扎进屏幕中心的那一刻，Snug 屏从落点一圈圈铺开，同时 crash-zoom-punch：退半步、急推、
//     第 106 拍撞停（全片第 2 处整画面冲击），亮底从手机像涟漪一样荡开。
//   原生屏适配（亮，第 106–122.5 拍）：before-after-slider-scrub 对比杆快甩慢扫，左边 ToDesk 默认显示、右边 Snug 屏；
//     然后手机缩到左上，iPad 从右边滑进来：先是整块 Mac 桌面缩在里面、上下留边，第 116 拍黑边收走、VS Code 铺满（README 截图）。
//   最后墨色底从下面斜着推上来，两台设备往上让、淡出，交给实机演示字卡（Demo.tsx）。
// 参照 video-shotcraft demos 下 crash-zoom-punch、theme-switch-moves、before-after-slider-scrub、fui-hud-moves、
// bezier-source-converge-merge（Apache-2.0）。
import { Video } from "@remotion/media";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { onStage, Phone, SH, SW } from "../../../engine/snug/phone";
import { assets } from "../assets.gen";
import { Ambient } from "../components/ambient";
import { AppIcon } from "../components/appicon";
import { useG } from "../components/planes";
import { EASE, mix, ramp, SpeedBlur } from "../components/shotcraft";
import { Tablet, TABLET_RATIO } from "../components/tablet";
import { PHONE_J3, REC_SQUEEZE } from "../components/todesk";
import { B, beat, C, DISPLAY, H, SANS, W } from "../theme";
import { HEAD, INTRO_CUT } from "./Intro";
import type { Cue } from "../components/sfx";

export const SNUG_FROM = beat(B.squeeze);
/** 交给实机演示字卡的那一帧：设备往上让、字卡的墨色底推上来 */
export const SNUG_OUT = beat(B.demo) - 34;
export const SNUG_LEN = beat(B.demo) + 12 - SNUG_FROM;

// ── 转折 ──
/** 简介把这一层整个盖住的那段时间（钻进图标以后到硬切回来之前）：不画 */
const HIDDEN = [beat(B.intro) + 8, INTRO_CUT] as const;
const LOCK = SNUG_FROM + 14;
/** 挤在中间那一条桌面（手机屏点） */
const BAND = { y0: 367, y1: 648 };

// ── 注入 ──
const INJECT = INTRO_CUT;
const RELOCK = INJECT + 4;
const LIFT = INJECT + 40;
const LIFT_DUR = 40;
const POUR0 = LIFT + LIFT_DUR + 6;
const CRASH = beat(B.fill);
const PUSH = CRASH - 12;
const PREP = CRASH - 20;
const POUR1 = PUSH + 4;
const BLOOM_DUR = 22;
/** 注入时镜头退远一点、手机往下让，上面腾出图标表演的地方；急推时一并推回来（0.78 → 1.1 → 1，比原来那一推更狠） */
const INJ = { s: 0.78, dy: 170 };
/** 图标升到手机上方的位置；冲进去的路线是一条三次贝塞尔：先甩向右边，再弯回来扎进屏幕中心 */
const PERCH = { x: 540, y: 330, s: 200 };
const ENTRY = { x: PHONE_J3.x, y: PHONE_J3.y + INJ.dy };
const P1 = { x: 1010, y: 230 };
const P2 = { x: 1010, y: 1080 };
const bez = (u: number) => {
  const v = 1 - u;
  return {
    x: v * v * v * PERCH.x + 3 * v * v * u * P1.x + 3 * v * u * u * P2.x + u * u * u * ENTRY.x,
    y: v * v * v * PERCH.y + 3 * v * v * u * P1.y + 3 * v * u * u * P2.y + u * u * u * ENTRY.y,
  };
};
/** 三段式缩小：前 75% 行程从 200 慢慢瘦到 64，最后 25% 一下掉到 0 */
const pourSize = (u: number) => (u < 0.75 ? mix(PERCH.s, 64, u / 0.75) : mix(64, 0, (u - 0.75) / 0.25));

// ── 原生屏适配 ──
const RIPPLE_DUR = 68;
const TITLE = CRASH + 30;
const SLIDE = beat(108);
const SCRUB_END = beat(112.4);
const PAIR = beat(B.ipad);
const PAIR_DUR = 40;
const IPAD_FILL = beat(116);
/** 并排时的版式：手机缩到左上，iPad 横放在下面，名字写在右边一列 */
const PHONE_PAIR = { x: 286, y: 760, s: 0.66 };
const IPAD = { x: 540, y: 1545, w: 880 };
const IPAD_H = IPAD.w * TABLET_RATIO;
/** README 里 MacBook 那张截图的比例：整块 Mac 桌面缩进 iPad 时就是这个形状 */
const DESK_RATIO = 923 / 1470;

/** 镜头：退半步 → 急推（log 空间强 ease-in）→ 撞停；之后慢慢回到 1 */
const zoomAt = (g: number) => {
  const base = g >= INJECT && g < PUSH ? INJ.s : 1;
  const back = base * (1 - 0.03 * ramp(g, PREP, 8, EASE.smooth));
  const push = Math.exp(Math.log(1.1 / (0.97 * INJ.s)) * ramp(g, PUSH, 12, EASE.inCubic));
  // 撞停后回到 1 的这段要在标题升起之前走完大半：标题两行（图标 + Snug、原生屏适配），手机放大时会顶到它
  const rel = ramp(g, CRASH + 12, 40, EASE.smooth);
  return g < PUSH ? back : mix(0.97 * INJ.s * push, 1, rel);
};
/** 注入时手机往下让的距离：急推时收回 */
const dropAt = (g: number) => (g >= INJECT ? INJ.dy * (1 - ramp(g, PUSH, 12, EASE.inCubic)) : 0);
const shakeAt = (g: number) => {
  if (g < CRASH || g > CRASH + 14) return 0;
  const t = g - CRASH;
  return 14 * Math.exp(-t / 3.6) * Math.cos(t * 2.3);
};

/** 对比杆位置（手机屏宽的比例）：右端 → 快甩到左（过冲回弹）→ 慢慢扫回右端 */
const sliderAt = (g: number) => {
  if (g < SLIDE) return 1;
  const fling = ramp(g, SLIDE + 6, 16, EASE.out);
  const settle = ramp(g, SLIDE + 22, 10, EASE.smooth);
  const scrub = ramp(g, SLIDE + 40, SCRUB_END - SLIDE - 40, EASE.smooth);
  const pre = ramp(g, SLIDE, 6, EASE.smooth) * 0.03;
  const p = 1 + pre - fling * 0.98 + settle * 0.06;
  return Math.min(1, mix(p, 1, scrub));
};

/** 录像的一段：src 秒起，from 帧开始放（成片帧） */
const Rec: React.FC<{ from: number; dur: number; src: number; rate?: number }> = ({ from, dur, src, rate = 1 }) => (
  <Sequence from={from - SNUG_FROM} durationInFrames={dur} layout="none">
    <Video src={staticFile(assets.recTodesk)} trimBefore={Math.round(src * 60)} playbackRate={rate} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
  </Sequence>
);

const Chip: React.FC<{ text: string; left?: number; right?: number; dark?: boolean }> = ({ text, left, right, dark }) => (
  <div style={{ position: "absolute", left, right, top: 96, padding: "6px 16px", borderRadius: 14, background: dark ? "rgba(10,18,32,0.82)" : C.blue, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800, fontSize: 40, whiteSpace: "nowrap" }}>{text}</div>
);

/** 设备名 + 一行说明，写在设备右边一列 */
const DeviceLabel: React.FC<{ x: number; y: number; name: string; latin?: boolean; note: string; k: number }> = ({ x, y, name, latin, note, k }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: k, transform: `translateX(${mix(-30, 0, k).toFixed(1)}px)` }}>
    <div style={{ fontFamily: latin ? DISPLAY : SANS, fontWeight: latin ? 800 : 900, fontSize: 84, lineHeight: "96px", color: C.ink, letterSpacing: latin ? "-0.02em" : "0.04em" }}>{name}</div>
    <div style={{ marginTop: 10, fontFamily: SANS, fontWeight: 800, fontSize: 44, color: C.blue, letterSpacing: "0.06em" }}>{note}</div>
  </div>
);

/** 取景框：锁到挤在中间的那一条上，上下空着的两块斜线标出来 */
const Hud: React.FC<{ g: number; at: number; until: number }> = ({ g, at, until }) => {
  const lock = ramp(g, at, 14, EASE.snappy);
  const on = (1 - ramp(g, until, 10, EASE.out)) * ramp(g, at - 2, 6, EASE.out);
  const hatch = ramp(g, at + 16, 14, EASE.out) * (1 - ramp(g, until, 10, EASE.out));
  if (on <= 0) return null;
  const band0 = onStage(PHONE_J3.x, PHONE_J3.y, PHONE_J3.s, 0, BAND.y0);
  const band1 = onStage(PHONE_J3.x, PHONE_J3.y, PHONE_J3.s, SW, BAND.y1);
  const top = onStage(PHONE_J3.x, PHONE_J3.y, PHONE_J3.s, 0, 69).y;
  const bottom = onStage(PHONE_J3.x, PHONE_J3.y, PHONE_J3.s, 0, 949).y;
  const grow = mix(60, 0, lock);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: on }}>
      <defs>
        <pattern id="hatch" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={8} height={22} fill={C.cyan} />
        </pattern>
      </defs>
      <g opacity={hatch * 0.32}>
        <rect x={band0.x} y={top} width={band1.x - band0.x} height={band0.y - top - 10} fill="url(#hatch)" />
        <rect x={band0.x} y={band1.y + 10} width={band1.x - band0.x} height={bottom - band1.y - 10} fill="url(#hatch)" />
      </g>
      {[
        [band0.x - grow, band0.y - grow, 1, 1],
        [band1.x + grow, band0.y - grow, -1, 1],
        [band0.x - grow, band1.y + grow, 1, -1],
        [band1.x + grow, band1.y + grow, -1, -1],
      ].map(([x, y, sx, sy], i) => (
        <path key={i} d={`M ${x} ${y + sy * 64} V ${y} H ${x + sx * 64}`} fill="none" stroke={C.cyan} strokeWidth={8} strokeLinecap="square" />
      ))}
    </svg>
  );
};

/** 注入：图标原地跳一下 → 升到手机上方、吸一口气 → 顺弧线冲进屏幕中心，身后一道尾迹 */
const injectAt = (g: number) => {
  const hop = g < LIFT ? -26 * Math.max(0, Math.sin(((g - INJECT - 10) / 22) * Math.PI)) : 0;
  const lift = ramp(g, LIFT, LIFT_DUR, EASE.overshoot);
  const inhale = 1 - 0.1 * ramp(g, POUR0 - 10, 10, EASE.smooth);
  const u = ramp(g, POUR0, POUR1 - POUR0, EASE.inCubic);
  if (g < POUR0) return { u: 0, pouring: false, x: mix(HEAD.x, PERCH.x, lift), y: mix(HEAD.y, PERCH.y, lift) + hop, size: mix(HEAD.s, PERCH.s, lift) * inhale };
  return { u, pouring: true, ...bez(u), size: pourSize(u) };
};

/** 尾迹：路线上 u−0.32 到 u 的一段，画成一条从尾尖到头部逐渐变粗的实心带，沿路青到蓝渐变 */
const Trail: React.FC<{ u: number; head: number }> = ({ u, head }) => {
  const N = 28;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const t = Math.max(0, u - 0.32 + (i / N) * 0.32);
    return { ...bez(t), w: head * ((i / N) ** 1.6) };
  });
  const side = (sgn: number) =>
    pts.map((p, i) => {
      const q = pts[Math.min(N, i + 1)];
      const o = pts[Math.max(0, i - 1)];
      const dx = q.x - o.x;
      const dy = q.y - o.y;
      const len = Math.hypot(dx, dy) || 1;
      return `${(p.x - (dy / len) * p.w * sgn).toFixed(1)},${(p.y + (dx / len) * p.w * sgn).toFixed(1)}`;
    });
  const tail = pts[0];
  const tip = pts[N];
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="inject-trail" gradientUnits="userSpaceOnUse" x1={tail.x} y1={tail.y} x2={tip.x} y2={tip.y}>
          <stop offset="0" stopColor={C.cyan} stopOpacity={0} />
          <stop offset="0.55" stopColor={C.cyan} stopOpacity={0.85} />
          <stop offset="1" stopColor={C.blue} stopOpacity={1} />
        </linearGradient>
      </defs>
      <polygon points={[...side(1), ...side(-1).reverse()].join(" ")} fill="url(#inject-trail)" />
    </svg>
  );
};

const Injection: React.FC<{ g: number }> = ({ g }) => {
  if (g < INJECT || g > POUR1 + 4) return null;
  const p = injectAt(g);
  const q = injectAt(g + 1);
  return (
    <>
      {p.pouring && p.u > 0.01 && p.u < 1 ? <Trail u={p.u} head={Math.max(8, p.size * 0.42)} /> : null}
      {p.size > 0.5 ? (
        <SpeedBlur vx={q.x - p.x} vy={q.y - p.y} amount={0.5} max={22}>
          <AppIcon src={assets.snugIcon} size={p.size} style={{ position: "absolute", left: p.x - p.size / 2, top: p.y - p.size / 2, transform: `rotate(${(p.pouring ? mix(0, 24, p.u) : 0).toFixed(2)}deg)` }} />
        </SpeedBlur>
      ) : null}
    </>
  );
};

export const Snug: React.FC = () => {
  const g = useG(SNUG_FROM);
  if (g >= HIDDEN[0] && g < HIDDEN[1]) return <AbsoluteFill style={{ background: C.ink }} />;
  const z = zoomAt(g);
  const sh = shakeAt(g);
  const pair = ramp(g, PAIR, PAIR_DUR, EASE.smooth);
  // 交给字卡：深蓝底从下面斜着推上来，设备和字往上让、淡掉
  const sink = ramp(g, SNUG_OUT, 22, EASE.exit);
  const ph = { x: mix(PHONE_J3.x, PHONE_PAIR.x, pair), y: mix(PHONE_J3.y, PHONE_PAIR.y, pair) - 160 * sink, s: mix(PHONE_J3.s, PHONE_PAIR.s, pair) };
  const ripple = ramp(g, CRASH, RIPPLE_DUR, EASE.outCubic);
  const rippleR = ripple * 2400;
  // 注入落点：Snug 屏从屏幕中心一圈圈铺开，边上一道青环
  const bloom = ramp(g, POUR1 - 2, BLOOM_DUR, EASE.outCubic);
  const bloomR = bloom * 620;
  const receive = g >= POUR1 - 2 && g < POUR1 + 18 ? 1 + 0.035 * Math.sin(((g - POUR1 + 2) / 20) * Math.PI) : 1;
  const title = ramp(g, TITLE, 24, EASE.out) * (1 - sink);
  const sl = sliderAt(g);
  const slideOn = g >= SLIDE && g < SCRUB_END + 6;
  const vz = Math.abs(zoomAt(g + 0.5) - zoomAt(g - 0.5));
  const ipadIn = ramp(g, PAIR + 22, 34, EASE.overshoot);
  const fill = ramp(g, IPAD_FILL, 22, EASE.snappy);
  const deskH = IPAD.w * DESK_RATIO;
  const barH = ((IPAD_H - deskH) / 2) * (1 - fill);
  const ipadY = IPAD.y - 160 * sink;
  const ipadX = mix(W + 560, IPAD.x, ipadIn);
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      {ripple > 0 ? (
        <>
          <div style={{ position: "absolute", left: PHONE_J3.x - rippleR, top: PHONE_J3.y - rippleR, width: rippleR * 2, height: rippleR * 2, borderRadius: "50%", background: C.paper }} />
          {ripple < 0.98 ? <div style={{ position: "absolute", left: PHONE_J3.x - rippleR, top: PHONE_J3.y - rippleR, width: rippleR * 2, height: rippleR * 2, borderRadius: "50%", border: `8px solid ${C.cyan}`, boxSizing: "border-box", opacity: 1 - ripple }} /> : null}
        </>
      ) : null}
      {ripple > 0.5 ? <Ambient g={g} t0={CRASH} tone="paper" angle={-30} on={ramp(g, CRASH + 20, 40, EASE.out)} /> : null}
      {g >= CRASH && g < CRASH + 2 ? <AbsoluteFill style={{ background: g === CRASH ? C.cyan : C.deep, opacity: g === CRASH ? 0.9 : 0.5 }} /> : null}

      {/* 原生屏适配：上面「图标 + Snug」（和简介那两段的抬头一样，图标配名字），下面标题 */}
      {title > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 58, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: title, transform: `translateY(${mix(30, 0, title).toFixed(1)}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <AppIcon src={assets.snugIcon} size={84} />
            <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 78, lineHeight: "90px", letterSpacing: "-0.02em", color: C.ink }}>Snug</span>
          </div>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 92, lineHeight: "110px", color: C.ink, letterSpacing: "0.06em" }}>原生屏适配</span>
        </div>
      ) : null}

      {/* iPad：先是整块 Mac 桌面缩在里面、上下留边，第 116 拍黑边收走、VS Code 铺满 */}
      {g >= PAIR ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - sink }}>
          <SpeedBlur vx={g < PAIR + 50 ? (mix(W + 560, IPAD.x, ramp(g + 0.5, PAIR + 22, 34, EASE.overshoot)) - ipadX) * -2 : 0} amount={0.06} max={26}>
            <Tablet x={ipadX} y={ipadY} w={IPAD.w}>
              <div style={{ position: "absolute", inset: 0, opacity: 1 - fill }}>
                <Img src={staticFile(assets.macbookDesktop)} style={{ position: "absolute", left: 0, top: (IPAD_H - deskH) / 2, width: IPAD.w, height: deskH }} />
              </div>
              <div style={{ position: "absolute", inset: 0, opacity: fill, transform: `scale(${mix(DESK_RATIO / TABLET_RATIO, 1, fill).toFixed(4)})` }}>
                <Img src={staticFile(assets.ipadVscode)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              {/* 上下两条黑边：和手机那一镜一样用青色斜线标出来，收走时一起收 */}
              {[{ top: 0 }, { bottom: 0 }].map((pos, i) => (
                <div key={i} style={{ position: "absolute", left: 0, ...pos, width: IPAD.w, height: barH, background: `repeating-linear-gradient(45deg, rgba(0,216,224,0.45) 0 6px, #000 6px 16px)` }} />
              ))}
            </Tablet>
          </SpeedBlur>
        </div>
      ) : null}
      <DeviceLabel x={560} y={560} name="手机" note="竖屏铺满" k={ramp(g, PAIR + 24, 26, EASE.out) * (1 - sink)} />
      <DeviceLabel x={560} y={1036} name="iPad" latin note="横屏铺满" k={ramp(g, IPAD_FILL + 4, 26, EASE.out) * (1 - sink)} />

      <AbsoluteFill style={{ transform: `translate(${(sh * 0.4).toFixed(1)}px, ${(sh + dropAt(g)).toFixed(1)}px) scale(${(z * receive).toFixed(4)})`, transformOrigin: `${PHONE_J3.x}px ${PHONE_J3.y}px`, opacity: 1 - sink }}>
        <SpeedBlur vx={0} vy={vz * 900} amount={0.5} max={26}>
          <Phone x={ph.x} y={ph.y} scale={ph.s} bar={false} ink="light">
            {g < HIDDEN[0] ? <Rec from={SNUG_FROM} dur={HIDDEN[0] - SNUG_FROM} src={REC_SQUEEZE} /> : null}
            {/* 硬切回来以后：先停在挤成一条的那一帧，注入落点处 Snug 屏一圈圈铺开 */}
            {g >= INJECT ? <Rec from={INJECT} dur={CRASH - INJECT} src={REC_SQUEEZE} rate={0.05} /> : null}
            {g >= POUR1 - 2 ? (
              <div style={{ position: "absolute", inset: 0, clipPath: bloom < 1 ? `circle(${bloomR.toFixed(1)}px at ${SW / 2}px ${SH / 2}px)` : undefined }}>
                <Sequence from={POUR1 - 2 - SNUG_FROM} layout="none">
                  <Video src={staticFile(assets.recTodesk)} trimBefore={Math.round(22 * 60)} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
                  {slideOn ? (
                    <>
                      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${((1 - sl) * 100).toFixed(2)}% 0 0)` }}>
                        <Video src={staticFile(assets.recTodesk)} trimBefore={Math.round(REC_SQUEEZE * 60)} playbackRate={0.05} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
                        <Chip text="默认显示" left={20} dark />
                      </div>
                      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${(sl * 100).toFixed(2)}%)` }}>
                        <Chip text="Snug" right={20} />
                      </div>
                      <div style={{ position: "absolute", left: sl * SW - 2, top: 0, width: 4, height: SH, background: "#FFFFFF", boxShadow: "0 0 0 1px rgba(10,18,32,0.25), 0 0 14px rgba(10,18,32,0.25)" }} />
                      <div style={{ position: "absolute", left: sl * SW - 26, top: SH * 0.55 - 26, width: 52, height: 52, borderRadius: 26, background: "#FFFFFF", boxShadow: "0 4px 14px rgba(10,18,32,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg width={28} height={16} viewBox="0 0 28 16" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M8 2 2 8l6 6M20 2l6 6-6 6" />
                        </svg>
                      </div>
                    </>
                  ) : null}
                </Sequence>
              </div>
            ) : null}
            {bloom > 0 && bloom < 1 ? (
              <div style={{ position: "absolute", left: SW / 2 - bloomR, top: SH / 2 - bloomR, width: bloomR * 2, height: bloomR * 2, borderRadius: "50%", border: `${mix(14, 4, bloom).toFixed(1)}px solid ${C.cyan}`, boxSizing: "border-box", opacity: 1 - bloom * 0.6 }} />
            ) : null}
          </Phone>
        </SpeedBlur>
        <Hud g={g} at={LOCK} until={HIDDEN[0] - 4} />
        <Hud g={g} at={RELOCK} until={POUR1 - 6} />
      </AbsoluteFill>

      <Injection g={g} />
    </AbsoluteFill>
  );
};

/** 取景框锁定；注入：跳一下、升起、冲进去一声嗖、落点一声；急推撞停（全片第 2 处整画面冲击）；标题落定、对比杆快甩、iPad 滑入、黑边收走 */
export const SNUG_SFX: readonly Cue[] = [
  { at: LOCK + 10, src: "sfxSnap", vol: 0.5 },
  { at: RELOCK + 10, src: "sfxSnap", vol: 0.4 },
  { at: INJECT + 14, src: "sfxPop", vol: 0.5 },
  { at: LIFT + 8, src: "sfxRiser", vol: 0.3 },
  { at: POUR0 + 18, src: "sfxWhoosh", vol: 0.5 },
  { at: POUR1, src: "sfxUnlock", vol: 0.45 },
  { at: CRASH - 2, src: "sfxWhooshShort", vol: 0.55 },
  { at: CRASH, src: "sfxHit", vol: 0.55 },
  { at: CRASH, src: "sfxSub", vol: 0.5 },
  { at: TITLE + 10, src: "sfxThump", vol: 0.35 },
  { at: SLIDE + 14, src: "sfxWhooshShort", vol: 0.35 },
  { at: PAIR + 18, src: "sfxWhoosh", vol: 0.3 },
  { at: IPAD_FILL, src: "sfxShutter", vol: 0.45 },
  { at: SNUG_OUT + 6, src: "sfxWhooshShort", vol: 0.3 },
];

