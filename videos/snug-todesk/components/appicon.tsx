import { Img, staticFile } from "remotion";

// App 图标素材都是 macOS 图标模板：画布里底板只占中间 80.5%（1024 里的 824、512 里的 412），四周是透明边和一圈很淡的自带投影。
// 以前直接给整张图加圆角和阴影，阴影描的是画布的方框，底板外面就多出一圈框（第二版后主人指出「框框套框框」）。
// 这里按底板裁：size 就是底板的边长，图片按 1/0.805 放大、居中摆，外层不加圆角、阴影、底色——只留图标本身。
const TILE = 824 / 1024;

export const AppIcon: React.FC<{ src: string; size: number; style?: React.CSSProperties }> = ({ src, size, style }) => {
  const full = size / TILE;
  const off = (full - size) / 2;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0, ...style }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: -off, top: -off, width: full, height: full, maxWidth: "none" }} />
    </div>
  );
};
