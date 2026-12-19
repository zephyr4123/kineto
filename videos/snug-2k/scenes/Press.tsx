import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, cellWipe, Field, headStyle, Icon, metaStyle, prog, shadow } from "../components/kit";
import { PRESS } from "../data/press";
import { B, beat, INK, RAMP } from "../theme";
import { CellCarry, CELLS } from "./Bento";

// 镜20 文章与帖子（范式 multiplane）。从总起墙「文章与帖子」那一格放大进来。
// 三层以不同速度从右往左滑进来、减速停下：前层是四篇主要报道（新浪财经、什么值得买三篇），
// 中层两篇（格律诗的软件世界、大佬说），后层是没截到图的几处，只写站名。停下后前层浮起。

export const PRESS_FROM = beat(B.press);
export const PRESS_LEN = beat(B.day4 + 1) - PRESS_FROM;
const L = (b: number) => beat(B.press + b) - PRESS_FROM;

type Tile = { alias: keyof typeof PRESS; x: number; y: number; w: number; date: string };
const FRONT: readonly Tile[] = [
  { alias: "pressSmzdm1201", x: 110, y: 250, w: 820, date: "12-01" },
  { alias: "pressSina", x: 1000, y: 222, w: 800, date: "11-30" },
  { alias: "pressSmzdm1129", x: 150, y: 560, w: 820, date: "11-29" },
  { alias: "pressSmzdm1210", x: 1060, y: 590, w: 640, date: "12-10" },
];
const MID: readonly Tile[] = [
  { alias: "pressJamecling", x: 260, y: 832, w: 600, date: "" },
  { alias: "pressLocdd", x: 980, y: 846, w: 600, date: "" },
];
const BACK = ["LavX News", "CSDN", "LINUX DO", "知乎", "V2EX"];

const TileView: React.FC<{ t: Tile; lift: number; dim: number }> = ({ t, lift, dim }) => {
  const P = PRESS[t.alias];
  const s = Math.min(t.w / P.w, 1.3); // 放大不超过原图像素 1.3 倍（2 倍图实际是缩小显示）
  const w = P.w * s;
  const h = P.h * s;
  return (
    <div
      style={{
        position: "absolute",
        left: t.x,
        top: t.y - lift * 16,
        padding: "20px 24px",
        borderRadius: 24,
        background: "#FFFFFF",
        boxShadow: shadow("outreach", 1 + lift * 0.8),
        opacity: 1 - dim * 0.45,
      }}
    >
      <Img src={staticFile(assets[t.alias])} style={{ width: w, height: h, display: "block" }} />
      {t.date ? (
        <div style={{ position: "absolute", right: 18, top: -18, padding: "6px 16px", borderRadius: 999, background: RAMP.blue[5], boxShadow: shadow("outreach", 0.4), ...metaStyle(24, "#FFFFFF", 700) }}>{t.date}</div>
      ) : null}
    </div>
  );
};

export const Press: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = prog(f, 0, L(0.8), Easing.bezier(0.7, 0, 0.15, 1));
  const pan = prog(f, L(0.1), L(1.5), Easing.bezier(0.15, 0.6, 0.2, 1));
  const lift = prog(f, L(1.35), L(1.8), Easing.out(Easing.cubic));
  const head = prog(f, L(0.5), L(1.0));
  const layer = (depth: number) => (1 - pan) * 1500 * depth;

  return (
    <AbsoluteFill style={{ clipPath: cellWipe(wipe, CELLS.press) }}>
      <Field role="outreach" frame={f} seed={61} tilt={5} />
      <CellCarry id="press" p={wipe} />
      {/* 后层：只写站名 */}
      <div style={{ position: "absolute", left: 0, right: 110, top: 86, display: "flex", justifyContent: "flex-end", gap: 16, transform: `translateX(${layer(0.45)}px)`, opacity: 0.75 - lift * 0.2 }}>
        {BACK.map((n) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 999, background: alpha("#FFFFFF", 0.85), boxShadow: shadow("outreach", 0.4) }}>
            <Icon name="book" size={22} color={RAMP.blue[8]} />
            <div style={{ ...headStyle(26, INK) }}>{n}</div>
          </div>
        ))}
      </div>
      {/* 中层 */}
      <AbsoluteFill style={{ transform: `translateX(${layer(0.7)}px) scale(0.94)`, transformOrigin: "50% 80%" }}>
        {MID.map((t) => (
          <TileView key={t.alias} t={t} lift={0} dim={lift} />
        ))}
      </AbsoluteFill>
      {/* 前层 */}
      <AbsoluteFill style={{ transform: `translateX(${layer(1)}px)` }}>
        {FRONT.map((t, i) => (
          <TileView key={t.alias} t={{ ...t, x: t.x + interpolate(pan, [0, 1], [i * 120, 0]) }} lift={lift} dim={0} />
        ))}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 78, display: "flex", alignItems: "baseline", gap: 24, opacity: head }}>
        <div style={{ ...headStyle(60, INK) }}>文章与帖子</div>
        <div style={{ ...metaStyle(30, RAMP.blue[9], 700) }}>约 10 篇 · 11-29 → 12-10</div>
      </div>
    </AbsoluteFill>
  );
};
