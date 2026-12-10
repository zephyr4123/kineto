// 第 10、11 镜 转折 → 加上 Snug（第 76–96 拍），同一台手机、同一个机位，全是 ToDesk 实录：
//   转折（暗）：竖拿手机，横的 Mac 桌面挤在中间一条，上下大片黑边。取景框（fui-hud-moves 的锁定框）啪地收到那一条上，
//     上下两块空着的黑边斜线标出来；接着快进：工具条已展开，点「屏幕」→ 选实体屏 3，每一下点按画一圈指印。
//   加上 Snug（暗 → 亮）：crash-zoom-punch——先退半步、6 帧急推、撞停震屏（全片第 2 处整画面冲击，第 82 拍军鼓），
//     撞停那一刻屏幕已是 Snug 的 App 资源库；亮底从手机中心像涟漪一样荡开（theme-switch-moves 的深浅涟漪，反过来由暗转亮）。
//     「加上 Snug」落定后，before-after-slider-scrub：对比杆从右快甩到左、再慢慢扫回去，左边是 ToDesk 原样，右边是 Snug 屏。
//   最后手机缩到下一镜三屏舞台里手机的位置，交给 J5。
// 参照 video-shotcraft demos 下 crash-zoom-punch、theme-switch-moves、before-after-slider-scrub、fui-hud-moves（Apache-2.0）。
import { Video } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { BODY_W, onStage, Phone, SH, SW } from "../../../engine/snug/phone";
import { TOP_ROW } from "../../../engine/snug/desk/layouts";
import { assets } from "../assets.gen";
import { Ambient } from "../components/ambient";
import { useG } from "../components/planes";
import { EASE, mix, ramp, SpeedBlur } from "../components/shotcraft";
import { PHONE_J3, REC_SQUEEZE, recPt, TODESK_DISPLAY, ToDeskChrome } from "../components/todesk";
import { HANDOFF } from "../edl";
import { B, beat, C, DISPLAY, FPS, H, SANS, W } from "../theme";
import type { Cue } from "../components/sfx";

export const SNUG_FROM = beat(B.squeeze);
/** 交给三屏舞台的那一帧（J5 提前 60 帧入场，手机在那一帧到位） */
export const HANDOFF_AT = beat(B.claude) - 60;
export const SNUG_LEN = HANDOFF_AT + 16 - SNUG_FROM;

// ── 实录的三段 ──
const SEG_A = SNUG_FROM;
const SEG_B = beat(78.3);
const SRC_B = 14.6;
const RATE_B = 2.39;
const CRASH = beat(B.fill);
const SRC_C = 22;
const filmB = (t: number) => Math.round(SEG_B + ((t - SRC_B) / RATE_B) * FPS);
/** 两次点按（点「屏幕」、选实体屏 3）：录屏秒数 → 录屏像素位置 */
const TAPS = [
  { t: 15.6, x: 759, y: 2190 },
  { t: 18.05, x: 510, y: 1056 },
];
/** 挤在中间那一条桌面（手机屏点） */
const BAND = { y0: 367, y1: 648 };

const LOCK = SNUG_FROM + 14;
const HATCH = SNUG_FROM + 30;
const PREP = CRASH - 20;
const PUSH = CRASH - 12;
const RIPPLE_DUR = 68;
const TITLE = beat(83);
const SLIDE = beat(86);
const MOVE = beat(92);
const MOVE_DUR = HANDOFF_AT - MOVE;
const END_POSE = { x: TOP_ROW.phone.x, y: TOP_ROW.phone.y, s: TOP_ROW.phone.w / BODY_W };

/** 镜头：退半步 → 急推（log 空间强 ease-in）→ 撞停；标题出来时慢慢回到 1 */
const zoomAt = (g: number) => {
  const back = 1 - 0.03 * ramp(g, PREP, 8, EASE.smooth);
  const push = Math.exp(Math.log(1.1 / 0.97) * ramp(g, PUSH, 12, EASE.inCubic));
  const rel = ramp(g, CRASH + 24, 70, EASE.smooth);
  return g < PUSH ? back : mix(0.97 * push, 1, rel);
};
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
  const scrub = ramp(g, SLIDE + 46, MOVE - SLIDE - 50, EASE.smooth);
  const pre = ramp(g, SLIDE, 6, EASE.smooth) * 0.03;
  const p = 1 + pre - fling * 0.98 + settle * 0.06;
  return Math.min(1, mix(p, 1, scrub));
};

const Rec: React.FC<{ from: number; dur: number; src: number; rate?: number; offset: number }> = ({ from, dur, src, rate = 1, offset }) => (
  <Sequence from={from - offset} durationInFrames={dur} layout="none">
    <Video src={staticFile(assets.recTodesk)} trimBefore={Math.round(src * FPS)} playbackRate={rate} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
  </Sequence>
);

const Chip: React.FC<{ text: string; left?: number; right?: number; dark?: boolean }> = ({ text, left, right, dark }) => (
  <div style={{ position: "absolute", left, right, top: 96, padding: "6px 16px", borderRadius: 14, background: dark ? "rgba(10,18,32,0.82)" : C.blue, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800, fontSize: 40, whiteSpace: "nowrap" }}>{text}</div>
);

export const Snug: React.FC = () => {
  const g = useG(SNUG_FROM);
  const z = zoomAt(g);
  const sh = shakeAt(g);
  const move = ramp(g, MOVE, MOVE_DUR, EASE.smooth);
  const ph = { x: mix(PHONE_J3.x, END_POSE.x, move), y: mix(PHONE_J3.y, END_POSE.y, move), s: mix(PHONE_J3.s, END_POSE.s, move) };
  const ripple = ramp(g, CRASH, RIPPLE_DUR, EASE.outCubic);
  const rippleR = ripple * 2400;
  const lock = ramp(g, LOCK, 14, EASE.snappy);
  const hud = (1 - ramp(g, SEG_B - 6, 10, EASE.out)) * ramp(g, LOCK - 2, 6, EASE.out);
  const hatch = ramp(g, HATCH, 14, EASE.out) * (1 - ramp(g, SEG_B - 6, 10, EASE.out));
  const band0 = onStage(PHONE_J3.x, PHONE_J3.y, PHONE_J3.s, 0, BAND.y0);
  const band1 = onStage(PHONE_J3.x, PHONE_J3.y, PHONE_J3.s, SW, BAND.y1);
  const grow = mix(60, 0, lock);
  const title = ramp(g, TITLE, 24, EASE.out) * (1 - ramp(g, MOVE, 20, EASE.out));
  const sl = sliderAt(g);
  const slideOn = g >= SLIDE && g < MOVE + 10;
  const vz = Math.abs(zoomAt(g + 0.5) - zoomAt(g - 0.5));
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
      <AbsoluteFill style={{ transform: `translate(${(sh * 0.4).toFixed(1)}px, ${sh.toFixed(1)}px) scale(${z.toFixed(4)})`, transformOrigin: `${PHONE_J3.x}px ${PHONE_J3.y}px` }}>
        <SpeedBlur vx={0} vy={vz * 900} amount={0.5} max={26}>
          <Phone x={ph.x} y={ph.y} scale={ph.s} bar={false} ink="light">
            <Rec from={SEG_A} dur={SEG_B - SEG_A} src={REC_SQUEEZE} offset={SNUG_FROM} />
            <Rec from={SEG_B} dur={CRASH - SEG_B} src={SRC_B} rate={RATE_B} offset={SNUG_FROM} />
            {/* 撞停之后：Snug 屏（实录 22 秒起，菜单已收起）；对比杆左边叠上 ToDesk 原样那一帧 */}
            <Sequence from={CRASH - SNUG_FROM} layout="none">
              <Video src={staticFile(assets.recTodesk)} trimBefore={Math.round(SRC_C * FPS)} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
              {slideOn ? (
                <>
                  <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${((1 - sl) * 100).toFixed(2)}% 0 0)` }}>
                    <Video src={staticFile(assets.recTodesk)} trimBefore={Math.round(REC_SQUEEZE * FPS)} playbackRate={0.05} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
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
            {/* 让位的路上，屏幕换成下一镜三屏实录的第一帧（同样的 ToDesk 外观、录像左右裁到 2:1），交接时两台手机一模一样 */}
            {g >= MOVE ? (
              <div style={{ position: "absolute", inset: 0, opacity: ramp(g, MOVE + 4, MOVE_DUR - 10, EASE.smooth) }}>
                <div style={{ position: "absolute", left: 0, top: TODESK_DISPLAY.top, width: SW, height: TODESK_DISPLAY.h, overflow: "hidden", background: "#f4f5f8" }}>
                  <div style={{ position: "absolute", left: (SW - (TODESK_DISPLAY.w ?? SW)) / 2, top: 0, width: TODESK_DISPLAY.w, height: TODESK_DISPLAY.h }}>
                    <Video src={staticFile(assets.phoneScreen540)} trimBefore={Math.round((HANDOFF - 1) * FPS)} playbackRate={0.02} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
                  </div>
                </div>
                <ToDeskChrome />
              </div>
            ) : null}
            {/* 点按的指印 */}
            {TAPS.map((tp) => {
              const at = filmB(tp.t);
              const k = ramp(g, at - 3, 22, EASE.out);
              if (g < at - 3 || g > at + 22) return null;
              const p = recPt(tp.x, tp.y);
              return (
                <div key={tp.t}>
                  <div style={{ position: "absolute", left: p.x - 22, top: p.y - 22, width: 44, height: 44, borderRadius: 22, background: "rgba(255,255,255,0.55)", opacity: 1 - k, transform: `scale(${mix(0.7, 1, k).toFixed(3)})` }} />
                  <div style={{ position: "absolute", left: p.x - 22, top: p.y - 22, width: 44, height: 44, borderRadius: 22, border: "3px solid #FFFFFF", opacity: 1 - k, transform: `scale(${mix(1, 2.2, k).toFixed(3)})` }} />
                </div>
              );
            })}
          </Phone>
        </SpeedBlur>
        {/* 取景框：锁到挤在中间的那一条上，上下空着的两块斜线标出来 */}
        {hud > 0 ? (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: hud }}>
            <defs>
              <pattern id="hatch" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width={8} height={22} fill={C.cyan} />
              </pattern>
            </defs>
            <g opacity={hatch * 0.32}>
              <rect x={band0.x} y={onStage(PHONE_J3.x, PHONE_J3.y, PHONE_J3.s, 0, 69).y} width={band1.x - band0.x} height={band0.y - onStage(PHONE_J3.x, PHONE_J3.y, PHONE_J3.s, 0, 69).y - 10} fill="url(#hatch)" />
              <rect x={band0.x} y={band1.y + 10} width={band1.x - band0.x} height={onStage(PHONE_J3.x, PHONE_J3.y, PHONE_J3.s, 0, 949).y - band1.y - 10} fill="url(#hatch)" />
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
        ) : null}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 100, textAlign: "center", opacity: title, transform: `translateY(${mix(30, 0, title).toFixed(1)}px)`, whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 108, color: C.blue, letterSpacing: "-0.02em" }}>Snug</span>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: C.ink, letterSpacing: "0.04em", marginLeft: 24 }}>手机专属屏幕</span>
      </div>
    </AbsoluteFill>
  );
};

/** 取景框锁定、两次点按、急推撞停（全片第 2 处整画面冲击）、「加上 Snug」落定、对比杆快甩、手机让位 */
export const SNUG_SFX: readonly Cue[] = [
  { at: LOCK + 10, src: "sfxSnap", vol: 0.5 },
  ...TAPS.map((tp): Cue => ({ at: filmB(tp.t), src: "sfxTap", vol: 1 })),
  { at: CRASH - 2, src: "sfxWhooshShort", vol: 0.55 },
  { at: CRASH, src: "sfxHit", vol: 0.55 },
  { at: CRASH, src: "sfxSub", vol: 0.5 },
  { at: TITLE + 10, src: "sfxThump", vol: 0.35 },
  { at: SLIDE + 14, src: "sfxWhooshShort", vol: 0.35 },
  { at: MOVE + 20, src: "sfxWoosh", vol: 0.25 },
];
