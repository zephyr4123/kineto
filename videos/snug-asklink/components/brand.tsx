import { Easing, Img, interpolate, staticFile } from "remotion";
import { backOut, clamp, inOutQuint, mix, outExpo, prog, punch } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { C, T, beat } from "../theme";
import { nightAt } from "./backdrop";

// 两家的图标，和全片不收起来的那道等式。
// 开场是「Snug × 连连控」并排的大图标（两枚从头到尾都是本来的颜色，先隔开一点，手指拨开关的那一下吸到一起）；
// 随后 × 转成 ＋、两枚图标换位、Snug 退成一个虚线空位，
// 缩到画面顶上变成「连连控 ＋ ▢」。介绍连连控的那几步里观众一直看得见还差一块；
// 第 8 小节头 Snug 图标飞进空位，等式完整，一路留到落版再落回正中。

export type Spot = { cx: number; cy: number; s: number; d: number };
/** 开场：两枚大图标并排（cx、cy 是正中，s 是图标边长，d 是图标中心到正中的距离） */
export const LOCKUP: Spot = { cx: 540, cy: 930, s: 264, d: 212 };
/** 顶上的等式 */
export const HEADER: Spot = { cx: 540, cy: 128, s: 84, d: 90 };
/** 落版 */
export const FINAL: Spot = { cx: 540, cy: 470, s: 176, d: 158 };

/** 开场手指拨开关、两家接通的那一帧（第 1 小节头） */
export const CONNECT = beat(4);
/** 图标图片四周留着透明边，圆角方块只占边长的这么多（两枚图标一样，量自图片的不透明范围） */
export const TILE = 0.8047;
/** 接通之前两枚图标各往外多站开这么多 */
const APART = 46;
/** 开场两枚图标离并排的位置还差多远：手指拨开开关的那一下被吸到一起，带一点回弹 */
export const apartAt = (g: number) => APART * (1 - prog(g, CONNECT + 1, 24, backOut));
/** 吸到一起、两枚图标一起顶一下的那一帧 */
export const SNAP = CONNECT + 9;
/** 标题变等式：从第 6 拍起，1.7 拍内缩到顶上 */
export const MORPH = { from: beat(6), to: beat(7.7) } as const;
/** Snug 落进空位的那一帧 */
export const LAND = T.snug;
/** 等式落回正中 */
export const SETTLE = { from: T.outro - 34, to: T.outro + 22 } as const;

const lerpSpot = (a: Spot, b: Spot, k: number): Spot => ({ cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, s: a.s + (b.s - a.s) * k, d: a.d + (b.d - a.d) * k });

/** 第 g 帧等式摆在哪 */
export const spotAt = (g: number): Spot => {
  if (g < MORPH.to) return lerpSpot(LOCKUP, HEADER, prog(g, MORPH.from, MORPH.to - MORPH.from, inOutQuint));
  return lerpSpot(HEADER, FINAL, prog(g, SETTLE.from, SETTLE.to - SETTLE.from, inOutQuint));
};

/** 一枚 App 图标：圆角方块加一圈柔和的投影。x、y 是中心 */
export const AppIcon: React.FC<{ src: string; x: number; y: number; s: number; opacity?: number; scale?: number; glow?: number; shadow?: number }> = ({
  src,
  x,
  y,
  s,
  opacity = 1,
  scale = 1,
  glow = 0,
  shadow = 1,
}) => (
  <Img
    src={staticFile(src)}
    style={{
      position: "absolute",
      left: x - s / 2,
      top: y - s / 2,
      width: s,
      height: s,
      opacity,
      transform: `scale(${scale})`,
      filter: [
        `drop-shadow(0 ${s * 0.05 * shadow}px ${s * 0.1 * shadow}px rgba(21,18,46,${0.2 * shadow}))`,
        glow > 0 ? `drop-shadow(0 0 ${s * 0.22 * glow}px rgba(63,85,255,${0.55 * glow}))` : "",
      ].join(" "),
    }}
  />
);

/** 一道高光从图标上扫过去：按图标自己的形状裁，一闪而过，图标的颜色不变。k 从 0 到 1；dir 是扫的方向（1 向右，-1 向左） */
const Sheen: React.FC<{ src: string; x: number; y: number; s: number; k: number; dir: 1 | -1; scale?: number }> = ({ src, x, y, s, k, dir, scale = 1 }) => {
  if (k <= 0 || k >= 1) return null;
  const c = -25 + 150 * k;
  const mask = `url(${staticFile(src)})`;
  return (
    <div
      style={{
        position: "absolute",
        left: x - s / 2,
        top: y - s / 2,
        width: s,
        height: s,
        transform: `scale(${scale})`,
        WebkitMaskImage: mask,
        WebkitMaskSize: "100% 100%",
        maskImage: mask,
        maskSize: "100% 100%",
        background: `linear-gradient(${dir > 0 ? 112 : 248}deg, rgba(255,255,255,0) ${c - 11}%, rgba(255,255,255,0.72) ${c}%, rgba(255,255,255,0) ${c + 11}%)`,
        opacity: Math.sin(k * Math.PI),
      }}
    />
  );
};

/** 虚线空位：留给 Snug 的那一块。虚线慢慢走，整体轻轻呼吸，提醒「还差一块」 */
const Slot: React.FC<{ x: number; y: number; s: number; g: number; opacity: number; night: number; hot: number }> = ({ x, y, s, g, opacity, night, hot }) => {
  const r = s * 0.225;
  const w = Math.max(3, s * 0.04);
  const breathe = 0.72 + 0.28 * Math.sin(g / 14);
  const stroke = mix("#B9B0FF", C.indigo, night);
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, overflow: "visible", opacity: opacity * (breathe + (1 - breathe) * hot), transform: `scale(${1 + 0.06 * hot})` }}>
      <rect x={w / 2} y={w / 2} width={s - w} height={s - w} rx={r} fill={`rgba(${night > 0.5 ? "140,120,255" : "63,85,255"},${0.07 + 0.12 * hot})`} stroke={stroke} strokeWidth={w} strokeDasharray={`${s * 0.13} ${s * 0.09}`} strokeDashoffset={-g * 0.5} strokeLinecap="round" />
    </svg>
  );
};

/** ＋ 号（转 45° 就是 ×） */
const Plus: React.FC<{ x: number; y: number; size: number; rot: number; opacity: number; color: string }> = ({ x, y, size, rot, opacity, color }) => {
  const t = Math.max(3, size * 0.17);
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity, transform: `rotate(${rot}deg)` }}>
      <div style={{ position: "absolute", left: 0, top: (size - t) / 2, width: size, height: t, borderRadius: t, background: color }} />
      <div style={{ position: "absolute", top: 0, left: (size - t) / 2, height: size, width: t, borderRadius: t, background: color }} />
    </div>
  );
};

const flyIn = Easing.in(Easing.cubic);

/** 全片的等式。g 是成片里的帧 */
export const Equation: React.FC<{ g: number }> = ({ g }) => {
  const sp = spotAt(g);
  const night = nightAt(g);
  // 开场：两枚图标先后落定
  const inSnug = prog(g, 4, 26, backOut);
  const inAsk = prog(g, 12, 26, backOut);
  // 接通之前两枚图标隔开一点；手指拨开关的那一下被吸到一起，一起顶一下、各扫过一道高光
  const d = sp.d + apartAt(g);
  const hit = punch(g, SNAP, 0.1, 26);
  const glow = Math.max(0, (hit - 1) * 7);
  const sheen = interpolate(g, [SNAP + 1, SNAP + 23], [0, 1], clamp);
  // 换位：Snug 从左绕到右，连连控从右绕到左，走两道相反的弧
  const swap = prog(g, MORPH.from, MORPH.to - MORPH.from, inOutQuint);
  const arc = Math.sin(swap * Math.PI) * sp.s * 0.42;
  const snugX = sp.cx + d * (2 * swap - 1);
  const askX = sp.cx - d * (2 * swap - 1);
  // Snug 在换位的后半程退成空位，第 8 小节头再落回来
  const hollow = interpolate(swap, [0.3, 0.85], [0, 1], clamp);
  const landed = g >= LAND;
  const fly = interpolate(g, [LAND - 24, LAND], [0, 1], { ...clamp, easing: flyIn });
  const flying = g >= LAND - 24 && g < LAND;
  const landHit = punch(g, LAND, 0.22, 24);
  const burst = prog(g, LAND, 30, outExpo);
  const anticipate = interpolate(g, [LAND - 60, LAND - 6], [0, 1], clamp);
  // 运算符：开场时这个位置是开关（Open 场景画），换位一开始它转出来，从 × 转成 ＋
  const opK = prog(g, MORPH.from, 12, outExpo);
  const opRot = interpolate(swap, [0, 1], [45, 0]) + (landed ? 90 * prog(g, LAND, 26, outExpo) : 0);
  const opColor = mix(C.paper, C.ink, night);

  return (
    <>
      <AppIcon src={assets.asklinkIcon} x={askX} y={sp.cy + arc} s={sp.s} opacity={inAsk} scale={(0.7 + 0.3 * inAsk) * hit} glow={glow} />
      <Plus x={sp.cx} y={sp.cy} size={sp.s * 0.36} rot={opRot} opacity={opK} color={opColor} />
      {!landed ? <Slot x={snugX} y={sp.cy - arc} s={sp.s * 0.94} g={g} opacity={hollow} night={night} hot={anticipate} /> : null}
      {g < MORPH.to ? <AppIcon src={assets.snugIcon} x={snugX} y={sp.cy - arc} s={sp.s} opacity={inSnug * (1 - hollow)} scale={(0.7 + 0.3 * inSnug) * hit * (1 - 0.12 * hollow)} glow={glow} /> : null}
      {/* 高光从开关往两边扫出去 */}
      <Sheen src={assets.snugIcon} x={snugX} y={sp.cy} s={sp.s} k={sheen} dir={-1} scale={hit} />
      <Sheen src={assets.asklinkIcon} x={askX} y={sp.cy} s={sp.s} k={sheen} dir={1} scale={hit} />
      {flying ? (
        // 从画面下方冲上来，越近越快，正好在小节头撞进空位
        <AppIcon src={assets.snugIcon} x={540 + (snugX - 540) * fly} y={2080 + (sp.cy - 2080) * fly} s={sp.s} scale={3.4 - 2.4 * fly} opacity={interpolate(fly, [0, 0.25], [0, 1], clamp)} glow={0.7} />
      ) : null}
      {landed ? (
        <>
          {burst < 1 ? (
            <div
              style={{
                position: "absolute",
                left: snugX - sp.s * (0.6 + 1.5 * burst),
                top: sp.cy - sp.s * (0.6 + 1.5 * burst),
                width: sp.s * (1.2 + 3 * burst),
                height: sp.s * (1.2 + 3 * burst),
                borderRadius: "50%",
                border: `${(1 - burst) * 7 + 1}px solid ${C.indigo}`,
                opacity: (1 - burst) * 0.8,
              }}
            />
          ) : null}
          <AppIcon src={assets.snugIcon} x={snugX} y={sp.cy} s={sp.s} scale={landHit} glow={Math.max(0, (landHit - 1) * 4)} />
        </>
      ) : null}
    </>
  );
};
