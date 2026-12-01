import { AbsoluteFill, useCurrentFrame } from "remotion";
import { backOut, outExpo, outQuint, prog } from "../../../engine/motion";
import { apartAt, CONNECT, LOCKUP, MORPH, SNAP, TILE } from "../components/brand";
import { Fingers } from "../components/pointer";
import { Chars } from "../components/type";
import { C, DISPLAY, SANS, SERIF, T, beat } from "../theme";

// 开场（J1）：Snug 和连连控两枚图标并排，都是本来的颜色，中间隔着一个没拨开的开关和两段虚线。
// 手指在第 1 小节头把开关拨开：虚线接实，两枚图标被吸到一起，开关的轮廓往外长成一个框、把两家圈成一体，
// 「适配上线」跟着出现。「还没接通」只由开关和虚线来说，图标不变灰（连连控那边提的：灰的会被看成不可用）。
// 两枚图标本身由全片的等式（components/brand 的 Equation）画，这里只画开关、连线、框、字和手指；
// 第 6 拍起这些都收掉，把位置让给等式的 ＋ 号。

export const OPEN_FROM = T.open;
export const OPEN_LEN = MORPH.from + 22 - OPEN_FROM;

const Y = LOCKUP.cy;
/** 开关：胶囊形的轨道，圆钮从左滑到右 */
const SW = { w: 116, h: 64 };
/** 图标里圆角方块的边长 */
const TILE_S = LOCKUP.s * TILE;
/** 合体框：两枚图标吸到一起后，四周各留 50 */
const PAD = 50;
const TRAY = { w: LOCKUP.d * 2 + TILE_S + PAD * 2, h: TILE_S + PAD * 2, r: TILE_S * 0.225 + PAD };
/** 这些部件在标题变等式时一起收掉 */
const leave = (g: number, dur = 12) => 1 - prog(g, MORPH.from - 2, dur, outQuint);

const Switch: React.FC<{ g: number }> = ({ g }) => {
  const show = prog(g, 22, 24, backOut) * leave(g);
  const on = prog(g, CONNECT - 1, 12, outExpo);
  const knob = SW.h - 10;
  return (
    <div style={{ position: "absolute", left: 540 - SW.w / 2, top: Y - SW.h / 2, width: SW.w, height: SW.h, opacity: show, transform: `scale(${0.6 + 0.4 * show})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: SW.h, background: "#DCDAEC", boxShadow: "inset 0 2px 5px rgba(21,18,46,0.14)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: SW.h, background: `linear-gradient(90deg, ${C.indigo}, ${C.mint})`, opacity: on, boxShadow: `0 0 ${26 * on}px rgba(63,85,255,${0.45 * on})` }} />
      <div
        style={{
          position: "absolute",
          left: 5 + (SW.w - knob - 10) * on,
          top: 5,
          width: knob,
          height: knob,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 3px 8px rgba(21,18,46,0.28)",
          transform: `scaleX(${1 + 0.22 * Math.sin(on * Math.PI)})`,
        }}
      />
    </div>
  );
};

/**
 * 图标和开关之间的两段线：没接通时是灰的虚线，一格一格朝开关走（等着接上）；
 * 拨开的那一下，实线从开关往两边长出去，颜色接着开关的渐变，随后跟着图标一起收短
 */
const Wires: React.FC<{ g: number }> = ({ g }) => {
  const show = prog(g, 26, 20, outExpo) * leave(g, 10);
  const on = prog(g, CONNECT, 7, outExpo);
  const edge = LOCKUP.d + apartAt(g) - TILE_S / 2 - 9;
  const sw = SW.w / 2 + 9;
  const wire = (side: -1 | 1, color: string) => {
    const a = 540 + side * edge;
    const b = 540 + side * sw;
    return (
      <>
        <line x1={a} y1={Y} x2={b} y2={Y} stroke="#B9B5D6" strokeWidth={5} strokeDasharray="5 11" strokeDashoffset={-g * 0.3} strokeLinecap="round" opacity={1 - on} />
        <line x1={b} y1={Y} x2={b + (a - b) * on} y2={Y} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={on} />
      </>
    );
  };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: show }}>
      {wire(-1, C.indigo)}
      {wire(1, C.mint)}
    </svg>
  );
};

/**
 * 合体框：开关拨开后，它的胶囊轮廓往外长，把吸到一起的两枚图标圈进同一个框里。
 * 框是一片淡淡的玻璃，描一圈渐变的边，边上有两段光顺着走。
 */
const Tray: React.FC<{ g: number }> = ({ g }) => {
  const k = prog(g, CONNECT + 3, 36, outExpo);
  const out = leave(g);
  if (k <= 0 || out <= 0) return null;
  const w = SW.w + (TRAY.w - SW.w) * k;
  const h = SW.h + (TRAY.h - SW.h) * k;
  const r = SW.h / 2 + (TRAY.r - SW.h / 2) * k;
  const box = { x: 540 - w / 2, y: Y - h / 2, width: w, height: h, rx: r };
  // 光沿边走：先快后慢，到标题变等式时走了大半圈
  const run = 0.62 * prog(g, CONNECT + 6, MORPH.from - CONNECT, outQuint);
  const lit = prog(g, CONNECT + 6, 16, outExpo);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: Math.min(1, k * 2.5) * out, filter: "drop-shadow(0 26px 44px rgba(63,85,255,0.16))" }}>
      <defs>
        <linearGradient id="open-tray-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.62} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.34} />
        </linearGradient>
        <linearGradient id="open-tray-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.indigo} />
          <stop offset="0.55" stopColor={C.violet} />
          <stop offset="1" stopColor={C.mint} />
        </linearGradient>
        <filter id="open-tray-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect {...box} fill="url(#open-tray-fill)" />
      <rect {...box} fill="none" stroke="url(#open-tray-edge)" strokeWidth={3} opacity={0.5} />
      <rect {...box} fill="none" stroke="url(#open-tray-edge)" strokeWidth={9} pathLength={1} strokeDasharray="0.13 0.37" strokeDashoffset={-run} strokeLinecap="round" opacity={0.9 * lit} filter="url(#open-tray-glow)" />
      <rect {...box} fill="none" stroke="#fff" strokeWidth={3.5} pathLength={1} strokeDasharray="0.13 0.37" strokeDashoffset={-run} strokeLinecap="round" opacity={0.95 * lit} />
    </svg>
  );
};

/** 字标：Snug × 连连控（拉丁字和汉字各用各的字体） */
const Wordmark: React.FC<{ g: number }> = ({ g }) => {
  const at = beat(1);
  const out = MORPH.from + 10;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 30, color: C.ink, whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 132, letterSpacing: "-0.02em" }}>
        <Chars text="Snug" g={g} at={at} out={out} />
      </span>
      <span style={{ fontFamily: DISPLAY, fontWeight: 300, fontSize: 92, color: C.mute }}>
        <Chars text="×" g={g} at={at + 8} out={out} />
      </span>
      <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 120, letterSpacing: "0.03em" }}>
        <Chars text="连连控" g={g} at={at + 12} out={out} />
      </span>
    </div>
  );
};

/** 「适配上线」：框长好、手指收走后从框底下弹出来的状态条，绿点每一拍往外亮一圈 */
const Status: React.FC<{ g: number }> = ({ g }) => {
  const k = prog(g, SNAP + 8, 26, backOut) * leave(g);
  if (k <= 0) return null;
  const period = beat(1);
  const ping = (((g - CONNECT) % period) + period) % period / period;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: Y + TRAY.h / 2 + 62, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "20px 44px 20px 36px",
          borderRadius: 60,
          background: "rgba(255,255,255,0.86)",
          border: `1.5px solid ${C.line}`,
          boxShadow: "0 18px 44px rgba(63,85,255,0.16)",
          opacity: Math.min(1, k * 1.4),
          transform: `translateY(${(1 - k) * -36}px) scale(${0.7 + 0.3 * k})`,
        }}
      >
        <div style={{ position: "relative", width: 24, height: 24 }}>
          <div style={{ position: "absolute", inset: -ping * 20, borderRadius: "50%", border: `3px solid ${C.mint}`, opacity: 0.7 * (1 - ping) }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: C.mint, boxShadow: `0 0 14px ${C.mint}` }} />
        </div>
        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 52, letterSpacing: "0.1em", color: C.ink, whiteSpace: "nowrap" }}>适配上线</span>
      </div>
    </div>
  );
};

export const Open: React.FC = () => {
  const g = useCurrentFrame() + OPEN_FROM;
  return (
    <AbsoluteFill>
      <Tray g={g} />
      <Wires g={g} />
      <Switch g={g} />
      <Wordmark g={g} />
      <Status g={g} />
      <Fingers g={g} taps={[[CONNECT, 540 + 18, Y + 6]]} scale={1.7} />
    </AbsoluteFill>
  );
};
