// 封面（竖、横各一张）：两枚图标夹一个叠印「×」、字标 Snug × ToDesk、一行「适配上线」，卖点大字「原生体验」、
// 小字「任何设备 · 免费开源」，合起来就是 README 那句「Make Your Remote Mac Native on Any Device」的短说法
// （「免费开源」是 README 原话）。上一版大字是「竖屏铺满」，主人说那只是其中一项功能，不该当主角。下面两台手机就是片子里原生屏适配那一组对比：
// 左边 ToDesk 默认显示（桌面挤在中间一条），右边 Snug 屏铺满，两格都是 ToDesk 实录；不看字也看得出「铺满了」。
// 第一版封面拿 ToDesk 的免费功能「外设键鼠 · 扩展屏」当卖点，主人说偏了：这支片子的主角是适配，封面讲适配带来的结果。
// 背后是开场那两块斜着交叠的青、蓝色板。底和开场同一种白，不动。
import { Video } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { Phone } from "../../../engine/snug/phone";
import { assets } from "../assets.gen";
import { AppIcon } from "../components/appicon";
import { REC_SQUEEZE } from "../components/todesk";
import { Plane } from "../components/planes";
import { C, DISPLAY, FPS, SANS } from "../theme";

/** 手机里那一格：右边 Snug 的 App 资源库（菜单已收起），左边 ToDesk 默认显示（片子里同一帧） */
const SHOT_S = 23;

type Layout = {
  w: number;
  h: number;
  text: { x: number; y: number; align: "center" | "left"; s: number };
  /** 左：默认显示；右：Snug */
  phones: [{ x: number; y: number; s: number; rot: number }, { x: number; y: number; s: number; rot: number }];
  planes: { x: number; y: number; len: number; thick: number; rot: number };
};

const PORTRAIT: Layout = {
  w: 1080,
  h: 1920,
  text: { x: 0, y: 110, align: "center", s: 0.94 },
  phones: [
    { x: 292, y: 1480, s: 0.76, rot: -7 },
    { x: 776, y: 1440, s: 0.84, rot: 5 },
  ],
  planes: { x: 540, y: 1440, len: 2200, thick: 300, rot: 34 },
};
const LANDSCAPE: Layout = {
  w: 1920,
  h: 1080,
  text: { x: 110, y: 110, align: "left", s: 0.84 },
  phones: [
    { x: 1268, y: 590, s: 0.74, rot: -7 },
    { x: 1664, y: 560, s: 0.8, rot: 5 },
  ],
  planes: { x: 1470, y: 540, len: 1900, thick: 280, rot: 52 },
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
          <AppIcon key={src} src={src} size={184 * s} style={{ position: "absolute", left: (k ? 370 : 100) * s - 92 * s, top: 105 * s - 92 * s }} />
        ))}
      </div>
      <div style={{ marginTop: 44 * s, display: "flex", alignItems: "baseline", gap: 28 * s, fontFamily: DISPLAY, fontWeight: 800, fontSize: 132 * s, letterSpacing: "-0.02em", color: C.ink, whiteSpace: "nowrap", lineHeight: 1 }}>
        <span>Snug</span>
        <span style={{ fontWeight: 600, fontSize: 92 * s, color: C.blue }}>×</span>
        <span>ToDesk</span>
      </div>
      <div style={{ marginTop: 34 * s, fontFamily: SANS, fontWeight: 800, fontSize: 60 * s, letterSpacing: "0.34em", marginRight: "-0.34em", color: C.ink2, whiteSpace: "nowrap" }}>适配上线</div>
      <div style={{ marginTop: 64 * s, display: "flex", alignItems: center ? "center" : "flex-start", gap: 32 * s, flexDirection: "column" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 140 * s, lineHeight: 1, color: "#FFFFFF", background: C.deep, borderRadius: 34 * s, padding: `${16 * s}px ${40 * s}px`, transform: "rotate(-4deg)", whiteSpace: "nowrap" }}>原生体验</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56 * s, color: C.ink, letterSpacing: "0.06em", whiteSpace: "nowrap" }}>任何设备 · 免费开源</div>
      </div>
    </div>
  );
};

/** 两台手机上的标签：和片子里原生屏适配那一组对比同一个样子，标签更大一点，缩成缩略图也认得出 */
const Chip: React.FC<{ text: string; dark?: boolean }> = ({ text, dark }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 104, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 24px", borderRadius: 16, background: dark ? "rgba(10,18,32,0.84)" : C.deep, color: "#FFFFFF", fontFamily: dark ? SANS : DISPLAY, fontWeight: 800, fontSize: 52, whiteSpace: "nowrap" }}>{text}</div>
  </div>
);

const Cover: React.FC<{ L: Layout }> = ({ L }) => (
  <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
    <Plane x={L.planes.x} y={L.planes.y} len={L.planes.len} thick={L.planes.thick} rot={L.planes.rot} color={C.cyan} radius={40} />
    <Plane x={L.planes.x} y={L.planes.y} len={L.planes.len} thick={L.planes.thick} rot={-L.planes.rot} color={C.blue} radius={40} />
    {L.phones.map((p, k) => (
      <Phone key={k} x={p.x} y={p.y} scale={p.s} rotate={p.rot} bar={false} ink="light">
        <Video src={staticFile(assets.recTodesk)} trimBefore={Math.round((k ? SHOT_S : REC_SQUEEZE) * FPS)} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
        <Chip text={k ? "Snug" : "默认显示"} dark={!k} />
      </Phone>
    ))}
    <Text at={L.text} />
  </AbsoluteFill>
);

export const CoverPortrait: React.FC = () => <Cover L={PORTRAIT} />;
export const CoverLandscape: React.FC = () => <Cover L={LANDSCAPE} />;
