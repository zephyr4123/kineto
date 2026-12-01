import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { backOut, clamp, outExpo, outQuint, prog } from "../../../engine/motion";
import { CONNECT, LOCKUP, MORPH } from "../components/brand";
import { Fingers } from "../components/pointer";
import { Chars } from "../components/type";
import { C, DISPLAY, SANS, SERIF, T, beat } from "../theme";

// 开场（J1）：Snug 和连连控两枚图标并排，中间是一个没合上的开关，连连控还是灰的。
// 手指在第 1 小节头把开关拨开：线接通，一道光从 Snug 跑到连连控，连连控亮起来，「适配上线」跟着出现。
// 两枚图标本身由全片的等式（components/brand 的 Equation）画，这里只画开关、连线、字和手指；
// 第 6 拍起这些都收掉，把位置让给等式的 ＋ 号。

export const OPEN_FROM = T.open;
export const OPEN_LEN = MORPH.from + 22 - OPEN_FROM;

const Y = LOCKUP.cy;
/** 开关：胶囊形的轨道，圆钮从左滑到右 */
const SW = { w: 116, h: 64 };

const Switch: React.FC<{ g: number }> = ({ g }) => {
  const show = prog(g, 22, 24, backOut) * (1 - prog(g, MORPH.from - 2, 12, outQuint));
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

/** 图标和开关之间的两小段线：没接通时是灰的虚线，接通后变实、带颜色；接通那一下有个光点从 Snug 跑到连连控 */
const Wires: React.FC<{ g: number }> = ({ g }) => {
  const show = prog(g, 26, 20, outExpo) * (1 - prog(g, MORPH.from - 2, 10, outQuint));
  const on = prog(g, CONNECT, 8, outExpo);
  const left = [LOCKUP.cx - LOCKUP.d + LOCKUP.s / 2 + 6, 540 - SW.w / 2 - 6] as const;
  const right = [540 + SW.w / 2 + 6, LOCKUP.cx + LOCKUP.d - LOCKUP.s / 2 - 6] as const;
  const run = interpolate(g, [CONNECT, CONNECT + 16], [0, 1], clamp);
  const dotX = interpolate(run, [0, 1], [left[0] - 40, right[1] + 40]);
  const wire = (a: number, b: number) => (
    <>
      <line x1={a} y1={Y} x2={b} y2={Y} stroke="#C4C1DC" strokeWidth={5} strokeDasharray="5 9" strokeLinecap="round" opacity={1 - on} />
      <line x1={a} y1={Y} x2={a + (b - a) * on} y2={Y} stroke={C.indigo} strokeWidth={6} strokeLinecap="round" opacity={on} />
    </>
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: show }}>
      {wire(left[0], left[1])}
      {wire(right[0], right[1])}
      {run > 0 && run < 1 ? <circle cx={dotX} cy={Y} r={11} fill="#fff" stroke={C.indigo} strokeWidth={4} opacity={Math.sin(run * Math.PI)} /> : null}
    </svg>
  );
};

/** 接通的那一下，从连连控图标荡开两圈细环 */
const Rings: React.FC<{ g: number }> = ({ g }) => (
  <>
    {[0, 9].map((delay) => {
      const k = prog(g, CONNECT + 6 + delay, 46, outExpo);
      if (k <= 0 || k >= 1) return null;
      const r = LOCKUP.s * (0.55 + 1.5 * k);
      return (
        <div key={delay} style={{ position: "absolute", left: LOCKUP.cx + LOCKUP.d - r, top: Y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${3 * (1 - k) + 1}px solid ${C.indigo}`, opacity: 0.5 * (1 - k) }} />
      );
    })}
  </>
);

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

/** 「适配上线」：接通后弹出来的状态条，绿点一圈圈往外亮 */
const Status: React.FC<{ g: number }> = ({ g }) => {
  const k = prog(g, CONNECT + 5, 26, backOut) * (1 - prog(g, MORPH.from, 12, outQuint));
  if (k <= 0) return null;
  const t = g - CONNECT - 5;
  const ping = (t % 44) / 44;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "20px 44px 20px 36px",
          borderRadius: 60,
          background: "rgba(255,255,255,0.82)",
          border: `1.5px solid ${C.line}`,
          boxShadow: "0 18px 44px rgba(63,85,255,0.16)",
          opacity: Math.min(1, k * 1.4),
          transform: `scale(${0.7 + 0.3 * k})`,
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
      <Rings g={g} />
      <Wires g={g} />
      <Switch g={g} />
      <Wordmark g={g} />
      <Status g={g} />
      <Fingers g={g} taps={[[CONNECT, 540 + 18, Y + 6]]} scale={1.7} />
    </AbsoluteFill>
  );
};
