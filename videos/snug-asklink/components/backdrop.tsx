import { AbsoluteFill, interpolate, interpolateColors, random, useCurrentFrame } from "remotion";
import { clamp, inOutQuint } from "../../../engine/motion";
import { C, H, T, W, bar } from "../theme";

// 全片的底：瓷白底上三团色晕缓缓流动、互相渗开；每一步换一组配比（颜色、位置、大小都在变），整体色调不变。
// 上面再浮一层很淡的光尘，转场时有一道光带扫过。暗场只有一处：桌面缩进手机的那一小节。

type Blob = readonly [x: number, y: number, r: number, color: string, opacity: number];
type Look = {
  base: string;
  blobs: readonly [Blob, Blob, Blob];
  /** 点阵的浓淡（交给 AI 那段用） */
  dots: number;
  /** 正中一圈彩色光环的浓淡（Snug 落位那一下用） */
  halo: number;
};

const LOOKS = {
  open: {
    base: C.paper,
    blobs: [
      [240, 300, 720, C.hazeBlue, 0.95],
      [1020, 1620, 720, C.hazeViolet, 0.9],
      [180, 1740, 430, C.hazeMint, 0.8],
    ],
    dots: 0,
    halo: 0,
  },
  chart: {
    base: C.paper,
    blobs: [
      [930, 270, 756, "#C6D6FF", 0.95],
      [150, 1470, 684, C.hazeRose, 0.7],
      [930, 1830, 468, C.hazeBlue, 0.8],
    ],
    dots: 0,
    halo: 0,
  },
  connect: {
    base: "#F6FBFD",
    blobs: [
      [300, 420, 720, C.hazeMint, 0.9],
      [1050, 1530, 756, "#BCD9FF", 0.95],
      [90, 1830, 396, C.hazeViolet, 0.6],
    ],
    dots: 0,
    halo: 0,
  },
  night: {
    base: C.night,
    blobs: [
      [120, 700, 560, C.indigo, 0.5],
      [600, 560, 520, C.violet, 0.45],
      [1020, 400, 460, C.mint, 0.34],
    ],
    dots: 0,
    halo: 0,
  },
  snug: {
    base: "#FBFAFF",
    blobs: [
      [200, 380, 640, C.hazeBlue, 0.6],
      [900, 1560, 640, C.hazeViolet, 0.55],
      [860, 420, 420, C.hazeMint, 0.5],
    ],
    dots: 0,
    halo: 1,
  },
  claude: {
    base: C.paper,
    blobs: [
      [210, 1590, 756, C.hazeViolet, 0.7],
      [990, 210, 612, "#CFE0FF", 0.9],
      [520, 980, 420, C.hazeMint, 0.3],
    ],
    dots: 0,
    halo: 0,
  },
  web: {
    base: "#F6FBFD",
    blobs: [
      [900, 1500, 720, C.hazeMint, 0.75],
      [160, 300, 660, C.hazeBlue, 0.85],
      [1000, 520, 380, C.hazeViolet, 0.45],
    ],
    dots: 0,
    halo: 0,
  },
  chat: {
    base: C.paper,
    blobs: [
      [180, 1380, 700, C.hazeRose, 0.6],
      [940, 300, 700, C.hazeViolet, 0.8],
      [300, 240, 400, C.hazeBlue, 0.6],
    ],
    dots: 0,
    halo: 0,
  },
  mcp: {
    base: "#F3F2FF",
    blobs: [
      [990, 1410, 684, "#C9C2FF", 0.85],
      [90, 210, 540, C.hazeMint, 0.6],
      [420, 1880, 480, C.hazeBlue, 0.5],
    ],
    dots: 1,
    halo: 0,
  },
} satisfies Record<string, Look>;

/** [从这一帧起换成这个底, 底, 换过去用几帧]。首尾共用 open */
const KEYS: readonly (readonly [number, Look, number])[] = [
  [0, LOOKS.open, 1],
  [T.chart - 30, LOOKS.chart, 60],
  [T.connect - 30, LOOKS.connect, 60],
  // 暗场：收着的那一小节里压下去，Snug 落位的小节头一下亮回来
  [T.fit + 36, LOOKS.night, 46],
  [T.snug - 4, LOOKS.snug, 16],
  [T.claude - 40, LOOKS.claude, 70],
  [T.web - 30, LOOKS.web, 70],
  [T.chat - 30, LOOKS.chat, 70],
  [T.mcp - 20, LOOKS.mcp, 60],
  [T.outro - 30, LOOKS.open, 70],
];

const mixLook = (a: Look, b: Look, k: number): Look => {
  const n = (x: number, y: number) => x + (y - x) * k;
  const c = (x: string, y: string) => interpolateColors(k, [0, 1], [x, y]);
  const blob = (p: Blob, q: Blob): Blob => [n(p[0], q[0]), n(p[1], q[1]), n(p[2], q[2]), c(p[3], q[3]), n(p[4], q[4])];
  return { base: c(a.base, b.base), blobs: [blob(a.blobs[0], b.blobs[0]), blob(a.blobs[1], b.blobs[1]), blob(a.blobs[2], b.blobs[2])], dots: n(a.dots, b.dots), halo: n(a.halo, b.halo) };
};

const lookAt = (g: number): Look => {
  let cur: Look = KEYS[0][1];
  for (let i = 1; i < KEYS.length; i++) {
    const [f, look, dur] = KEYS[i];
    if (g < f) break;
    cur = g >= f + dur ? look : mixLook(cur, look, interpolate(g, [f, f + dur], [0, 1], { ...clamp, easing: inOutQuint }));
  }
  return cur;
};

/** 画面有多暗（0 亮，1 暗场）：压在底上的字和线照这个换成浅色 */
export const nightAt = (g: number) => {
  const fall = interpolate(g, [T.fit + 36, T.fit + 82], [0, 1], { ...clamp, easing: inOutQuint });
  const rise = interpolate(g, [T.snug - 4, T.snug + 12], [0, 1], { ...clamp, easing: inOutQuint });
  return fall * (1 - rise);
};

/** 把 #RRGGBB 或 rgba(...) 拆成 "r,g,b"：色晕要自己配透明度 */
const toRgb = (color: string) => {
  if (color.startsWith("#")) {
    const n = Number.parseInt(color.slice(1), 16);
    return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  }
  const m = color.match(/[\d.]+/g) ?? ["255", "255", "255"];
  return `${Math.round(Number(m[0]))},${Math.round(Number(m[1]))},${Math.round(Number(m[2]))}`;
};

/** 一团色晕：中心实、边缘化开；位置和大小各按自己的周期慢慢游动 */
const Haze: React.FC<{ blob: Blob; i: number; g: number }> = ({ blob, i, g }) => {
  const [x, y, r, color, o] = blob;
  const p1 = 520 + i * 130;
  const p2 = 610 + i * 90;
  const dx = Math.sin((g / p1) * Math.PI * 2 + i * 2.1) * 110 + Math.sin((g / (p2 * 0.47)) * Math.PI * 2 + i) * 34;
  const dy = Math.cos((g / p2) * Math.PI * 2 + i * 1.3) * 130 + Math.cos((g / (p1 * 0.41)) * Math.PI * 2 + i * 0.7) * 30;
  const rr = r * (1 + 0.07 * Math.sin((g / (p1 * 0.8)) * Math.PI * 2 + i * 4));
  // 边缘用几档透明度化开，不叠 blur 滤镜（大面积模糊逐帧渲染很慢）
  const c = toRgb(color);
  const stop = (a: number) => `rgba(${c},${(a * o).toFixed(3)})`;
  return (
    <div
      style={{
        position: "absolute",
        left: x + dx - rr,
        top: y + dy - rr,
        width: rr * 2,
        height: rr * 2,
        borderRadius: "50%",
        background: `radial-gradient(closest-side, ${stop(1)} 0%, ${stop(0.78)} 28%, ${stop(0.36)} 58%, ${stop(0.1)} 82%, ${stop(0)} 100%)`,
      }}
    />
  );
};

/** 光尘：二十来粒很淡的小光点慢慢往上飘，离得近的大一点、快一点 */
const Dust: React.FC<{ g: number; night: number }> = ({ g, night }) => (
  <>
    {Array.from({ length: 22 }, (_, i) => {
      const depth = 0.35 + random(`dust-d-${i}`) * 0.65;
      const speed = 0.18 + depth * 0.42;
      const x = random(`dust-x-${i}`) * W + Math.sin(g / (90 + i * 7) + i) * 26 * depth;
      const y = H + 40 - ((random(`dust-y-${i}`) * (H + 80) + g * speed) % (H + 80));
      const r = 2 + depth * 5;
      const tw = 0.55 + 0.45 * Math.sin(g / (26 + i * 3) + i * 1.7);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - r,
            top: y - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background: `radial-gradient(closest-side, rgba(255,255,255,${0.9 - 0.3 * night}), rgba(255,255,255,0))`,
            boxShadow: `0 0 ${r * 2}px rgba(${night > 0.5 ? "170,150,255" : "120,140,255"},${0.22 * depth})`,
            opacity: tw * depth * (0.75 + 0.25 * night),
          }}
        />
      );
    })}
  </>
);

/** 一道斜着扫过去的光带：at 起 dur 帧内从左下扫到右上 */
export const Sweep: React.FC<{ g: number; at: number; dur?: number; tint?: string }> = ({ g, at, dur = 40, tint = "255,255,255" }) => {
  if (g < at || g > at + dur) return null;
  const k = interpolate(g, [at, at + dur], [0, 1], { ...clamp, easing: inOutQuint });
  const o = Math.sin(k * Math.PI);
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: -700,
          top: -400,
          width: 560,
          height: H + 1200,
          transform: `translateX(${-200 + k * 2300}px) rotate(24deg)`,
          background: `linear-gradient(90deg, rgba(${tint},0), rgba(${tint},${0.55 * o}) 45%, rgba(${tint},${0.75 * o}) 50%, rgba(${tint},${0.55 * o}) 55%, rgba(${tint},0))`,
        }}
      />
    </AbsoluteFill>
  );
};

/** 全片的底。g 是成片里的帧 */
export const Aurora: React.FC<{ g: number }> = ({ g }) => {
  const look = lookAt(g);
  const night = nightAt(g);
  return (
    <AbsoluteFill style={{ background: look.base, overflow: "hidden" }}>
      {look.blobs.map((b, i) => (
        <Haze key={i} blob={b} i={i} g={g} />
      ))}
      {look.halo > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: W / 2 - 620,
            top: 880 - 620,
            width: 1240,
            height: 1240,
            borderRadius: "50%",
            opacity: 0.8 * look.halo,
            transform: `rotate(${g * 0.5}deg) scale(${0.92 + 0.08 * look.halo})`,
            background: `conic-gradient(from 200deg, ${C.hazeBlue}, ${C.hazeViolet}, ${C.hazeMint}, ${C.hazeRose}, ${C.hazeBlue})`,
            WebkitMaskImage: "radial-gradient(closest-side, transparent 30%, #000 56%, transparent 100%)",
            maskImage: "radial-gradient(closest-side, transparent 30%, #000 56%, transparent 100%)",
          }}
        />
      ) : null}
      {look.dots > 0.01 ? (
        <AbsoluteFill
          style={{
            opacity: look.dots,
            backgroundImage: "radial-gradient(rgba(63,85,255,0.16) 2px, transparent 2.6px)",
            backgroundSize: "54px 54px",
            backgroundPosition: `${(g * 0.12) % 54}px ${(g * 0.2) % 54}px`,
            WebkitMaskImage: "radial-gradient(120% 70% at 50% 62%, #000 30%, transparent 85%)",
            maskImage: "radial-gradient(120% 70% at 50% 62%, #000 30%, transparent 85%)",
          }}
        />
      ) : null}
      <Dust g={g} night={night} />
      {/* 换底的时候扫一道光：下载、连上、上手三处；别的衔接各有各的手法，不靠它 */}
      <Sweep g={g} at={T.chart - 26} />
      <Sweep g={g} at={T.snug - 6} dur={34} tint="210,200,255" />
      <Sweep g={g} at={bar(19) - 16} tint="225,220,255" />
    </AbsoluteFill>
  );
};

/** 场景单独预览时用的底 */
export const Backdrop: React.FC<{ offset?: number }> = ({ offset = 0 }) => <Aurora g={useCurrentFrame() + offset} />;
