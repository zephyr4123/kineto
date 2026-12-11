import { AbsoluteFill } from "remotion";
import { C, H, W } from "../theme";
import { Plane } from "./planes";

// 纯色场景的活底：还是开场那套叠印色板（两家图标的母题），三块宽板 + 两条细条，各沿自己的方向匀速平移、
// 垂直方向慢慢摆、整体角度微微晃，宽板慢、细条快，读得出前后景深。交叠处自然叠出第三个色。
// 不画白底、不发光、不模糊：底色由各镜自己铺，这里只叠在上面。
// tone 按底色挑板子的颜色和浓淡：白底用青、蓝相乘；色底用同色系深浅板（白、青、深蓝）正常叠；墨色底只压一点深蓝，保持够暗。

export type Tone = "paper" | "cyan" | "blue" | "deep" | "ink";

type Ink = { a: string; b: string; oa: number; ob: number; blend: "multiply" | "normal" };
const INK: Record<Tone, Ink> = {
  paper: { a: C.cyan, b: C.blue, oa: 0.16, ob: 0.11, blend: "multiply" },
  cyan: { a: "#FFFFFF", b: C.blue, oa: 0.2, ob: 0.12, blend: "normal" },
  blue: { a: C.cyan, b: C.deep, oa: 0.16, ob: 0.7, blend: "normal" },
  deep: { a: C.cyan, b: C.blue, oa: 0.13, ob: 0.6, blend: "normal" },
  ink: { a: C.cyan, b: C.deep, oa: 0.07, ob: 0.32, blend: "normal" },
};

type Slab = { u: number; v: number; len: number; thick: number; ink: "a" | "b"; speed: number; sway: number; o: number };
// u、v：画面里的相对位置；speed：沿板长方向每帧平移的像素；sway：垂直方向摆幅；板子够长（4200），一镜十几秒也漂不出画
const SLABS: Slab[] = [
  { u: 0.18, v: 0.2, len: 4200, thick: 520, ink: "a", speed: 0.55, sway: 46, o: 1 },
  { u: 0.86, v: 0.58, len: 4200, thick: 420, ink: "b", speed: -0.45, sway: 52, o: 1 },
  { u: 0.3, v: 0.94, len: 4200, thick: 360, ink: "b", speed: 0.38, sway: 40, o: 0.8 },
  { u: 0.62, v: 0.36, len: 4200, thick: 64, ink: "a", speed: -1.6, sway: 24, o: 1.3 },
  { u: 0.22, v: 0.74, len: 4200, thick: 40, ink: "b", speed: 1.9, sway: 20, o: 1.2 },
];

export const Ambient: React.FC<{
  /** 成片帧 */
  g: number;
  /** 这一镜起点的成片帧：平移按镜内时间算（第 4 秒左右走到排布位），不随全片时长越漂越远 */
  t0: number;
  tone: Tone;
  /** 板子的角度（度）：每镜换一个，同一色调里有变化 */
  angle?: number;
  /** 左右镜像，再换一种排布 */
  flip?: boolean;
  /** 整体不透明度 0–1（入场、退场用） */
  on?: number;
}> = ({ g, t0, tone, angle = -32, flip = false, on = 1 }) => {
  if (on <= 0) return null;
  const ink = INK[tone];
  const rot = angle + Math.sin(g / 420) * 2.2;
  const r = (rot * Math.PI) / 180;
  const ax = Math.cos(r);
  const ay = Math.sin(r);
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: on, pointerEvents: "none" }}>
      {SLABS.map((s, i) => {
        const d = s.speed * (g - t0 - 240);
        const n = Math.sin(g / (180 + i * 37) + i * 1.7) * s.sway;
        const u = flip ? 1 - s.u : s.u;
        const x = u * W + d * ax - n * ay;
        const y = s.v * H + d * ay + n * ax;
        const color = s.ink === "a" ? ink.a : ink.b;
        const o = Math.min(1, (s.ink === "a" ? ink.oa : ink.ob) * s.o);
        return <Plane key={i} x={x} y={y} len={s.len} thick={s.thick} rot={flip ? -rot : rot} color={color} radius={Math.min(60, s.thick / 2)} opacity={o} blend={ink.blend} />;
      })}
    </AbsoluteFill>
  );
};
