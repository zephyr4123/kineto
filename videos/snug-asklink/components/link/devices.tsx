import { Img, staticFile } from "remotion";
import { assets } from "../../assets.gen";

// 手机以外的三台设备：平板、横屏手机、笔记本。只画轮廓和屏幕，屏幕里先是同一块 16:9 桌面等比缩进去（四周留边），
// Snug 落位之后换成各自铺满的画面（取自 Snug README 的截图）。

export type Gadget = "tablet" | "phoneL" | "laptop";
/** 屏幕的宽高比、外框圆角和边框（按屏幕宽度的比例）、铺满后的画面 */
const SPEC: Record<Gadget, { ratio: number; radius: number; rim: number; fill: string }> = {
  tablet: { ratio: 1180 / 820, radius: 0.05, rim: 0.035, fill: assets.fillTablet },
  phoneL: { ratio: 2.05, radius: 0.085, rim: 0.022, fill: assets.fillLandscape },
  laptop: { ratio: 1470 / 923, radius: 0.028, rim: 0.022, fill: assets.fillLaptop },
};

/**
 * x、y 是屏幕中心，w 是屏幕宽。filled 0 = 桌面缩在里面留边，1 = 铺满；flash 是铺满那一下屏幕上的一道亮光（0–1）。
 */
export const Device: React.FC<{ kind: Gadget; x: number; y: number; w: number; rot?: number; opacity?: number; filled: number; flash?: number }> = ({
  kind,
  x,
  y,
  w,
  rot = 0,
  opacity = 1,
  filled,
  flash = 0,
}) => {
  if (opacity <= 0.01) return null;
  const { ratio, radius, rim, fill } = SPEC[kind];
  const h = w / ratio;
  const b = w * rim;
  // 16:9 的桌面等比放进屏幕：宽的屏幕左右留边，窄的上下留边
  const dw = Math.min(w, h * (16 / 9));
  const dh = dw / (16 / 9);
  return (
    <div style={{ position: "absolute", left: x - w / 2 - b, top: y - h / 2 - b, width: w + b * 2, opacity, transform: `rotate(${rot}deg)`, transformOrigin: `${w / 2 + b}px ${h / 2 + b}px` }}>
      <div style={{ width: w + b * 2, height: h + b * 2, borderRadius: w * radius + b, background: "linear-gradient(160deg,#2b2d36,#0d0e13)", boxShadow: "0 26px 60px rgba(21,18,46,0.3), inset 0 0 0 1.5px rgba(255,255,255,0.14)" }}>
        <div style={{ position: "absolute", left: b, top: b, width: w, height: h, borderRadius: w * radius, overflow: "hidden", background: "#000" }}>
          <Img src={staticFile(assets.desktop4k)} style={{ position: "absolute", left: (w - dw) / 2, top: (h - dh) / 2, width: dw, height: dh, opacity: 1 - filled }} />
          <Img src={staticFile(fill)} style={{ position: "absolute", inset: 0, width: w, height: h, objectFit: "cover", objectPosition: "0 0", opacity: filled, transform: `scale(${1.08 - 0.08 * filled})` }} />
          <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.85 * flash }} />
        </div>
      </div>
      {kind === "laptop" ? (
        // 笔记本的底座：一条比屏幕略宽的薄板，前沿有个开盖的缺口
        <div style={{ position: "relative", left: -w * 0.07, width: w * 1.14 + b * 2, height: w * 0.034, borderRadius: `${w * 0.006}px ${w * 0.006}px ${w * 0.03}px ${w * 0.03}px`, background: "linear-gradient(180deg,#d9dbe3,#a9acb8)", boxShadow: "0 14px 26px rgba(21,18,46,0.22)" }}>
          <div style={{ position: "absolute", left: "42%", width: "16%", top: 0, height: w * 0.012, borderRadius: `0 0 ${w * 0.012}px ${w * 0.012}px`, background: "#8f93a1" }} />
        </div>
      ) : null}
    </div>
  );
};
