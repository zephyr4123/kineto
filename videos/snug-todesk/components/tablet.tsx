import { FloorShadow } from "../../../engine/snug/monitor";

// 横放的 iPad：黑边、圆角、细铝边，children 是屏幕内容（铺满 w×h，自己决定怎么放图）。
// 位置用屏幕中心 + 屏幕宽描述，和 engine/snug 的设备一致；屏幕比例默认 1.438（README 里 iPad 横屏截图的比例）。

export const TABLET_RATIO = 1 / 1.438;

export const Tablet: React.FC<{ x: number; y: number; w: number; shadow?: boolean; children: React.ReactNode }> = ({ x, y, w, shadow = true, children }) => {
  const h = w * TABLET_RATIO;
  const bezel = w * 0.03;
  return (
    <>
      {shadow ? <FloorShadow x={x} y={y + h / 2 + bezel + w * 0.04} w={w * 1.1} /> : null}
      <div style={{ position: "absolute", left: x - w / 2 - bezel - 3, top: y - h / 2 - bezel - 3, width: w + bezel * 2 + 6, height: h + bezel * 2 + 6, borderRadius: w * 0.058, background: "linear-gradient(160deg, #d9dde3, #9aa1ad)", boxShadow: "0 30px 60px rgba(10,20,50,0.22)" }} />
      <div style={{ position: "absolute", left: x - w / 2 - bezel, top: y - h / 2 - bezel, width: w + bezel * 2, height: h + bezel * 2, borderRadius: w * 0.055, background: "#0a0b0e" }} />
      <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: w * 0.026, overflow: "hidden", background: "#000" }}>{children}</div>
    </>
  );
};
