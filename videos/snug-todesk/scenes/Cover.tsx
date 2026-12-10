// 封面（竖、横各一张）：两枚图标夹一个叠印「×」、字标 Snug × ToDesk、一行「适配上线」，卖点大字「免费」、
// 小字把话说全「外设键鼠 · 扩展屏」（brief H3：限免会过期，不上封面）；旁边一台显示 Snug 屏的手机（ToDesk 实录那一格），
// 背后是开场那两块斜着交叠的青、蓝色板。底和开场同一种白，不动。
import { Video } from "@remotion/media";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Phone } from "../../../engine/snug/phone";
import { assets } from "../assets.gen";
import { Plane } from "../components/planes";
import { softShadow } from "../components/shotcraft";
import { C, DISPLAY, FPS, SANS } from "../theme";

/** 手机里那一格：Snug 的 App 资源库，菜单已收起 */
const SHOT_S = 23;

type Layout = {
  w: number;
  h: number;
  text: { x: number; y: number; align: "center" | "left"; s: number };
  phone: { x: number; y: number; s: number; rot: number };
  planes: { x: number; y: number; len: number; thick: number; rot: number };
};

const PORTRAIT: Layout = {
  w: 1080,
  h: 1920,
  text: { x: 0, y: 150, align: "center", s: 1 },
  phone: { x: 540, y: 1530, s: 0.78, rot: -6 },
  planes: { x: 540, y: 1460, len: 2200, thick: 300, rot: 34 },
};
const LANDSCAPE: Layout = {
  w: 1920,
  h: 1080,
  text: { x: 130, y: 170, align: "left", s: 0.92 },
  phone: { x: 1440, y: 560, s: 0.84, rot: -6 },
  planes: { x: 1440, y: 540, len: 1900, thick: 280, rot: 52 },
};

const Text: React.FC<{ at: Layout["text"] }> = ({ at }) => {
  const s = at.s;
  const center = at.align === "center";
  return (
    <div style={{ position: "absolute", left: center ? 0 : at.x, right: center ? 0 : undefined, top: at.y, display: "flex", flexDirection: "column", alignItems: center ? "center" : "flex-start" }}>
      <div style={{ position: "relative", width: 470 * s, height: 210 * s }}>
        <Plane x={235 * s} y={105 * s} len={130 * s} thick={30 * s} rot={40} color={C.cyan} radius={6 * s} />
        <Plane x={235 * s} y={105 * s} len={130 * s} thick={30 * s} rot={-40} color={C.blue} radius={6 * s} />
        {[assets.snugIcon, assets.todeskIcon].map((src, k) => (
          <Img key={src} src={staticFile(src)} style={{ position: "absolute", left: (k ? 470 - 200 : 0) * s, top: 5 * s, width: 200 * s, height: 200 * s, borderRadius: 46 * s, boxShadow: softShadow(20 * s, { color: "#0b2a5c" }) }} />
        ))}
      </div>
      <div style={{ marginTop: 44 * s, display: "flex", alignItems: "baseline", gap: 28 * s, fontFamily: DISPLAY, fontWeight: 800, fontSize: 132 * s, letterSpacing: "-0.02em", color: C.ink, whiteSpace: "nowrap", lineHeight: 1 }}>
        <span>Snug</span>
        <span style={{ fontWeight: 600, fontSize: 92 * s, color: C.blue }}>×</span>
        <span>ToDesk</span>
      </div>
      <div style={{ marginTop: 34 * s, fontFamily: SANS, fontWeight: 800, fontSize: 60 * s, letterSpacing: "0.34em", marginRight: "-0.34em", color: C.ink2, whiteSpace: "nowrap" }}>适配上线</div>
      <div style={{ marginTop: 64 * s, display: "flex", alignItems: "center", gap: 32 * s, flexDirection: center ? "column" : "row" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150 * s, lineHeight: 1, color: "#FFFFFF", background: C.blue, borderRadius: 34 * s, padding: `${14 * s}px ${40 * s}px`, transform: "rotate(-4deg)" }}>免费</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56 * s, color: C.ink, letterSpacing: "0.06em", whiteSpace: "nowrap" }}>外设键鼠 · 扩展屏</div>
      </div>
    </div>
  );
};

const Cover: React.FC<{ L: Layout }> = ({ L }) => (
  <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
    <Plane x={L.planes.x} y={L.planes.y} len={L.planes.len} thick={L.planes.thick} rot={L.planes.rot} color={C.cyan} radius={40} />
    <Plane x={L.planes.x} y={L.planes.y} len={L.planes.len} thick={L.planes.thick} rot={-L.planes.rot} color={C.blue} radius={40} />
    <Phone x={L.phone.x} y={L.phone.y} scale={L.phone.s} rotate={L.phone.rot} bar={false} ink="light">
      <Video src={staticFile(assets.recTodesk)} trimBefore={SHOT_S * FPS} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
    </Phone>
    <Text at={L.text} />
  </AbsoluteFill>
);

export const CoverPortrait: React.FC = () => <Cover L={PORTRAIT} />;
export const CoverLandscape: React.FC = () => <Cover L={LANDSCAPE} />;
