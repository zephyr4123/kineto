import { AbsoluteFill } from "remotion";
import { IPhone } from "../../../engine/snug/desk/devices";
import { DeskProvider } from "../../../engine/snug/desk/rig";
import type { Pose } from "../../../engine/snug/monitor";
import { assets } from "../assets.gen";
import { ASK_DISPLAY, AskLinkChrome } from "../components/asklink";
import { AppIcon } from "../components/brand";
import { ClipStill } from "../components/link/clip";
import { Device, type Gadget } from "../components/link/devices";
import { RIG } from "../rig";
import { C, DISPLAY, SANS, SERIF } from "../theme";

// 封面（横、竖各一张）：两家的图标和等式、「Snug × 连连控」、一行「适配上线」，下面两条卖点「免费」「4K」，
// 配上连连控里铺满的那台手机和另外两台设备。
// 底和成片的开场、落版同一种颜色，不动，所以单独画，不走成片那条随时间换底的背景。

type Spot = { x: number; y: number; w: number; rot: number };
type Layout = {
  w: number;
  h: number;
  /** 两个图标：中心、边长、间距 */
  icons: { x: number; y: number; s: number; d: number };
  /** 字标和「适配上线」：左上角，align 决定靠左还是居中 */
  word: { x: number; y: number; align: "left" | "center"; scale: number };
  phone: Pose;
  gadgets: readonly (Spot & { kind: Gadget })[];
};

const Haze: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const blob = (x: number, y: number, r: number, rgb: string, o: number): React.CSSProperties => ({
    position: "absolute",
    left: x * w - r,
    top: y * h - r,
    width: r * 2,
    height: r * 2,
    borderRadius: "50%",
    background: `radial-gradient(closest-side, rgba(${rgb},${o}) 0%, rgba(${rgb},${o * 0.7}) 30%, rgba(${rgb},${o * 0.3}) 60%, rgba(${rgb},0) 100%)`,
  });
  const r = Math.max(w, h) * 0.42;
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <div style={blob(0.12, 0.1, r, "188,208,255", 0.95)} />
      <div style={blob(0.92, 0.42, r * 0.9, "220,203,255", 0.9)} />
      <div style={blob(0.2, 0.98, r * 0.8, "191,242,228", 0.8)} />
    </AbsoluteFill>
  );
};

const Lockup: React.FC<{ at: Layout["icons"] }> = ({ at }) => {
  const arm = at.s * 0.3;
  const bar: React.CSSProperties = { position: "absolute", left: at.x - arm / 2, top: at.y - arm * 0.09, width: arm, height: arm * 0.18, borderRadius: arm, background: C.ink };
  return (
    <>
      <AppIcon src={assets.asklinkIcon} x={at.x - at.d} y={at.y} s={at.s} />
      <div style={bar} />
      <div style={{ ...bar, transform: "rotate(90deg)" }} />
      <AppIcon src={assets.snugIcon} x={at.x + at.d} y={at.y} s={at.s} />
    </>
  );
};

// 两条卖点（连连控对接人要的：封面上提「免费」和「4K」，点击会好一些）。大字是钩子，下面一行小字把话说全，
// 合起来就是片子里的那两个标题：免费不限次、4K 画质。字体跟字标一样，汉字用宋体、拉丁字用 Bricolage。
const PERKS = [
  { big: "免费", small: "不限次", font: SERIF, weight: 900, size: 112, spacing: "0.04em" },
  // 拉丁大写比汉字矮，字号放大一档，两个大字看上去才一样高
  { big: "4K", small: "画质", font: DISPLAY, weight: 800, size: 134, spacing: "-0.01em" },
] as const;

const Perks: React.FC<{ scale: number }> = ({ scale }) => (
  <div style={{ display: "flex", alignItems: "stretch", gap: 52 * scale }}>
    {PERKS.map((p, i) => (
      <div key={p.big} style={{ display: "flex", alignItems: "stretch", gap: 52 * scale }}>
        {i > 0 ? <div style={{ width: 2.5 * scale, margin: `${14 * scale}px 0`, borderRadius: 2, background: "rgba(21,18,46,0.16)" }} /> : null}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 * scale }}>
          {/* 两种字体的字面高度不一样，各给一个定高的行，两个大字才站在同一条线上 */}
          <div style={{ height: 118 * scale, display: "flex", alignItems: "center", fontFamily: p.font, fontWeight: p.weight, fontSize: p.size * scale, lineHeight: 1, letterSpacing: p.spacing, color: C.indigo, whiteSpace: "nowrap" }}>{p.big}</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 42 * scale, lineHeight: 1.1, letterSpacing: "0.14em", marginRight: "-0.14em", color: C.ink2, whiteSpace: "nowrap" }}>{p.small}</div>
        </div>
      </div>
    ))}
  </div>
);

const Words: React.FC<{ at: Layout["word"] }> = ({ at }) => (
  <div style={{ position: "absolute", left: at.align === "center" ? 0 : at.x, right: at.align === "center" ? 0 : undefined, top: at.y, display: "flex", flexDirection: "column", alignItems: at.align === "center" ? "center" : "flex-start", gap: 54 * at.scale }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 30 * at.scale, color: C.ink, whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 132 * at.scale, letterSpacing: "-0.02em" }}>Snug</span>
      <span style={{ fontFamily: DISPLAY, fontWeight: 300, fontSize: 92 * at.scale, color: C.mute }}>×</span>
      <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 120 * at.scale, letterSpacing: "0.03em" }}>连连控</span>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 22 * at.scale, padding: `${20 * at.scale}px ${44 * at.scale}px ${20 * at.scale}px ${36 * at.scale}px`, borderRadius: 80, background: "rgba(255,255,255,0.86)", border: `1.5px solid ${C.line}`, boxShadow: "0 18px 44px rgba(63,85,255,0.16)" }}>
      <div style={{ width: 24 * at.scale, height: 24 * at.scale, borderRadius: "50%", background: C.mint, boxShadow: `0 0 14px ${C.mint}` }} />
      <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 56 * at.scale, letterSpacing: "0.1em", color: C.ink, whiteSpace: "nowrap" }}>适配上线</span>
    </div>
    <Perks scale={at.scale} />
  </div>
);

const Cover: React.FC<{ layout: Layout }> = ({ layout }) => (
  <AbsoluteFill>
    <Haze w={layout.w} h={layout.h} />
    {layout.gadgets.map((d) => (
      <Device key={d.kind} kind={d.kind} x={d.x} y={d.y} w={d.w} rot={d.rot} filled={1} />
    ))}
    <DeskProvider rig={{ ...RIG, chrome: <AskLinkChrome />, statusBar: "light" }}>
      <IPhone pose={layout.phone}>
        <div style={{ position: "absolute", inset: 0, background: "#000" }}>
          <ClipStill src={assets.recSwitch} frame={200} top={-ASK_DISPLAY.top} />
        </div>
      </IPhone>
    </DeskProvider>
    <Lockup at={layout.icons} />
    <Words at={layout.word} />
  </AbsoluteFill>
);

const PORTRAIT: Layout = {
  w: 1080,
  h: 1920,
  icons: { x: 540, y: 196, s: 180, d: 160 },
  word: { x: 0, y: 336, align: "center", scale: 1 },
  phone: { x: 540, y: 1690, w: 610 },
  gadgets: [
    { kind: "tablet", x: 150, y: 1460, w: 440, rot: -8 },
    { kind: "laptop", x: 940, y: 1550, w: 420, rot: 7 },
  ],
};

const LANDSCAPE: Layout = {
  w: 1920,
  h: 1080,
  icons: { x: 330, y: 196, s: 170, d: 152 },
  word: { x: 110, y: 322, align: "left", scale: 1 },
  phone: { x: 1470, y: 590, w: 420, ry: -8, rx: 2 },
  gadgets: [
    { kind: "tablet", x: 1120, y: 420, w: 430, rot: -6 },
    { kind: "laptop", x: 1790, y: 760, w: 400, rot: 6 },
  ],
};

export const CoverPortrait: React.FC = () => <Cover layout={PORTRAIT} />;
export const CoverLandscape: React.FC = () => <Cover layout={LANDSCAPE} />;
