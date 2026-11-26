import { AbsoluteFill, interpolate, random } from "remotion";
import { clamp, outExpo } from "../../../engine/motion";
import { H, type Palette, W } from "../theme";

// 影棚式的亮底：上浅下略深的一整幅背景纸 + 设备身后一团柔光 + 两块很淡的品牌形状（Snug 图标里的横屏和竖屏，圆角矩形）
// + 向日葵那几段才有的日光纹（一圈极淡的放射条纹，慢慢转）+ 细颗粒 + 暗角。每段换一种底色，亮相那一下从手机身后晕开。

// 细颗粒：SVG 噪声做成可平铺的小图，每帧换一个偏移
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0.9 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
)}")`;

/** 画幅：默认是成片的竖幅，横版封面传自己的宽高 */
type Size = { w: number; h: number };
const PORTRAIT: Size = { w: W, h: H };

const Layer: React.FC<{ pal: Palette; frame: number; size: Size }> = ({ pal, frame, size: { w, h } }) => {
  const t = frame / 60;
  const drift = (a: number, b: number) => Math.sin(t * a + b) * 26;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${pal.top} 0%, ${pal.mid} 52%, ${pal.floor} 100%)` }}>
      {/* 日光纹：36 道放射条纹，中心在画面中上，只露出离中心远的一圈 */}
      {pal.rays > 0 ? (
        <div
          style={{
            position: "absolute",
            left: w / 2 - 1500,
            top: h * 0.5 - 1500,
            width: 3000,
            height: 3000,
            background: `repeating-conic-gradient(from 0deg, ${pal.shape} 0deg 3.2deg, transparent 3.2deg 10deg)`,
            maskImage: "radial-gradient(closest-side, transparent 0%, transparent 24%, #000 52%, transparent 100%)",
            opacity: 0.13 * pal.rays,
            transform: `rotate(${t * 2.4}deg)`,
          }}
        />
      ) : null}
      {/* 设备身后的一团柔光 */}
      <div
        style={{
          position: "absolute",
          left: w / 2 - 780,
          top: h * 0.5 - 780,
          width: 1560,
          height: 1560,
          borderRadius: "50%",
          background: `radial-gradient(closest-side, ${pal.glow} 0%, ${pal.glow}d0 34%, ${pal.glow}00 100%)`,
        }}
      />
      {/* 品牌形状：横屏斜在左上，竖屏斜在右下，只比底色深一点 */}
      <div
        style={{
          position: "absolute",
          left: -300 + drift(0.21, 0),
          top: 60 + drift(0.17, 1),
          width: 940,
          height: 590,
          borderRadius: 90,
          background: `linear-gradient(140deg, ${pal.shape}5c 0%, ${pal.shape}00 72%)`,
          transform: "rotate(-9deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: w - 380 + drift(0.19, 2),
          top: h - 830 + drift(0.23, 3),
          width: 450,
          height: 880,
          borderRadius: 100,
          background: `linear-gradient(205deg, ${pal.shape}66 0%, ${pal.shape}00 78%)`,
          transform: "rotate(8deg)",
        }}
      />
    </AbsoluteFill>
  );
};

/** [成片帧, 这一段的底, 换底的方式（默认交叉淡入；bloom 是从 origin 晕开）, 晕开的圆心] */
export type BackKey = readonly [frame: number, pal: Palette, mode?: "fade" | "bloom", origin?: { x: number; y: number }];

const FADE = 26;
const BLOOM = 34;

export const Backdrop: React.FC<{ g: number; keys: readonly BackKey[]; size?: Size }> = ({ g, keys, size = PORTRAIT }) => {
  let i = 0;
  while (i + 1 < keys.length && g >= keys[i + 1][0]) i++;
  const [f, pal, mode = "fade", origin = { x: size.w / 2, y: size.h / 2 }] = keys[i];
  const prev = i > 0 ? keys[i - 1][1] : null;
  const dur = mode === "bloom" ? BLOOM : FADE;
  const k = prev ? interpolate(g, [f, f + dur], [0, 1], { ...clamp, easing: mode === "bloom" ? outExpo : undefined }) : 1;
  // 晕开：一个边缘很软的圆从圆心长大，盖到画面最远的角
  const reach = 2400 * k;
  const mask = mode === "bloom" && k < 1 ? `radial-gradient(circle at ${origin.x}px ${origin.y}px, #000 ${Math.max(0, reach - 260)}px, transparent ${reach}px)` : undefined;
  return (
    <AbsoluteFill>
      {prev && k < 1 ? <Layer pal={prev} frame={g} size={size} /> : null}
      <AbsoluteFill style={mask ? { maskImage: mask } : { opacity: k }}>
        <Layer pal={pal} frame={g} size={size} />
      </AbsoluteFill>
      {/* 暗角 */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 88% 72% at 50% 46%, rgba(60,40,20,0) 60%, rgba(60,40,20,0.07) 100%)" }} />
      {/* 颗粒 */}
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN,
          backgroundPosition: `${Math.floor(random(`gx${g}`) * 220)}px ${Math.floor(random(`gy${g}`) * 220)}px`,
          opacity: 0.06,
          mixBlendMode: "multiply",
        }}
      />
    </AbsoluteFill>
  );
};
