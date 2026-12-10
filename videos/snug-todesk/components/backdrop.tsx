import { AbsoluteFill } from "remotion";
import type { Cam } from "../../../engine/snug/desk/stage";
import { C } from "../theme";
import { Plane } from "./planes";

// 三屏舞台的底：白底上两块很淡的叠印色板（青、蓝，斜着、交叠处自然叠出深一点的蓝），慢慢漂，跟镜头做 15% 的反向视差，
// 让 21 秒的实录不是一片死白。颜色和造型都是开场那两块板，不另起母题；淡到不和设备抢（不透明度 0.08–0.1）。
export const PlaneBackdrop: React.FC<{ g: number; cam: Cam }> = ({ g, cam }) => {
  const px = (540 - cam.x) * 0.15;
  const py = (960 - cam.y) * 0.15;
  const drift = g * 0.18;
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)` }}>
        <Plane x={260 + Math.sin(g / 260) * 40} y={560 + drift * 0.2} len={1900} thick={520} rot={-32} color={C.cyan} radius={60} opacity={0.1} />
        <Plane x={820 - Math.sin(g / 300) * 40} y={1420 - drift * 0.2} len={1900} thick={520} rot={-32} color={C.blue} radius={60} opacity={0.08} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
