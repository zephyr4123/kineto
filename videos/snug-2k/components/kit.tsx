import { AbsoluteFill, Easing, Img, interpolate, random, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { ATLAS_ALL, ATLAS_KEY, KEY } from "../data/people";
import { INK, MONO, RAMP, ROLE, SANS, type Ramp, type Role } from "../theme";
import { OCTICONS, type OcticonName } from "./octicons";

// 全片共用的小件：背景、GitHub 式卡片、头像、图标、截图裁切、字。颜色只从 theme.ts 取。

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// Remotion 的 Easing.exp 到 t=1 只有 0.999，计数会停在差一点的数上；这里归一到正好 1
export const outExpo = (t: number) => (t >= 1 ? 1 : (1 - 2 ** (-10 * t)) / (1 - 2 ** -10));
export const outQuint = Easing.out(Easing.poly(5));
export const inOut = Easing.inOut(Easing.cubic);
export const inQuart = Easing.in(Easing.poly(4));

/** 帧 f 在 [a, b] 之间走到哪（0–1），默认缓出 */
export const prog = (f: number, a: number, b: number, ease: (t: number) => number = outExpo) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });

/** 十六进制色加透明度 */
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const rampOf = (role: Role | "neutral"): Ramp => (role === "neutral" ? RAMP.neutral : ROLE[role]);

/** 投影：同色阶第 8 级，压得低、散得开 */
export const shadow = (role: Role | "neutral", lift = 1) => {
  const r = rampOf(role);
  return `0 1px 2px ${alpha("#1F2328", 0.06)}, 0 ${18 * lift}px ${44 * lift}px -${14 * lift}px ${alpha(r[8], 0.32)}, 0 ${4 * lift}px ${10 * lift}px -${4 * lift}px ${alpha(r[8], 0.12)}`;
};

// ───────────────────────── 背景 ─────────────────────────

/** 胶片颗粒：每两帧换一种噪点，压在最上面，很淡 */
export const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.07 }) => {
  const seed = Math.floor(frame / 2) % 9;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity }}>
      <svg width="100%" height="100%">
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * 场景底：同色阶 0→白→1 的斜向渐变，两团该色的光斑慢慢漂，再压一层颗粒。
 * motif：一枚很大的 Octicon 只描边、很淡，跟这一段的内容挂钩（Star、Issue、分叉…），慢慢转。
 */
export const Field: React.FC<{ role: Role | "neutral"; frame: number; motif?: OcticonName; seed?: number; tilt?: number }> = ({
  role,
  frame,
  motif,
  seed = 1,
  tilt = 0,
}) => {
  const r = rampOf(role);
  const t = frame / 60;
  const bx = 22 + 10 * Math.sin(t * 0.35 + seed);
  const by = 28 + 8 * Math.cos(t * 0.28 + seed * 2);
  const cx = 78 + 9 * Math.cos(t * 0.31 + seed * 3);
  const cy = 74 + 9 * Math.sin(t * 0.26 + seed);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${160 + tilt}deg, ${r[0]} 0%, #FFFFFF 48%, ${r[1]} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 700px at ${bx}% ${by}%, ${alpha(r[2], 0.42)}, transparent 70%), radial-gradient(1100px 800px at ${cx}% ${cy}%, ${alpha(r[3], 0.3)}, transparent 72%)`,
        }}
      />
      {motif ? <Motif name={motif} frame={frame} color={r[3]} seed={seed} /> : null}
      <Grain frame={frame} />
    </AbsoluteFill>
  );
};

const Motif: React.FC<{ name: OcticonName; frame: number; color: string; seed: number }> = ({ name, frame, color, seed }) => {
  const rot = -12 + frame * 0.02 + seed * 7;
  return (
    <div style={{ position: "absolute", right: -260, top: -180, width: 1100, height: 1100, transform: `rotate(${rot}deg)`, opacity: 0.16 }}>
      <Icon name={name} size={1100} color={color} />
    </div>
  );
};

// ───────────────────────── 图标与头像 ─────────────────────────

export const Icon: React.FC<{ name: OcticonName; size: number; color: string; style?: React.CSSProperties }> = ({ name, size, color, style }) => {
  const o = OCTICONS[name];
  return (
    <svg width={(size * o.w) / o.h} height={size} viewBox={`0 0 ${o.w} ${o.h}`} style={{ display: "block", ...style }}>
      {o.d.map((d, i) => (
        <path key={i} d={d} fill={color} />
      ))}
    </svg>
  );
};

/** 图集里的一格：外层裁成圆（或圆角方），里面是整张图集按格子偏移的 <Img>（Remotion 会等它加载完） */
const AtlasTile: React.FC<{ src: string; cols: number; rows: number; i: number; size: number; radius: number | string; ring: number; ringColor: string; style?: React.CSSProperties }> = ({
  src,
  cols,
  rows,
  i,
  size,
  radius,
  ring,
  ringColor,
  style,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: radius,
      overflow: "hidden",
      position: "relative",
      boxShadow: ring ? `0 0 0 ${ring}px ${ringColor}` : undefined,
      flexShrink: 0,
      ...style,
    }}
  >
    <Img
      src={src}
      style={{ position: "absolute", left: -(i % cols) * size, top: -Math.floor(i / cols) * size, width: cols * size, height: rows * size, maxWidth: "none" }}
    />
  </div>
);

/** 全体头像图集里的第 i 个人，圆形；ring 是外圈白边的宽 */
export const Avatar: React.FC<{ i: number; size: number; ring?: number; ringColor?: string; style?: React.CSSProperties }> = ({
  i,
  size,
  ring = 0,
  ringColor = "#FFFFFF",
  style,
}) => (
  <AtlasTile src={staticFile(assets.avatarsAll)} cols={ATLAS_ALL.cols} rows={ATLAS_ALL.rows} i={i} size={size} radius="50%" ring={ring} ringColor={ringColor} style={style} />
);

/** 重点人物的大头像（gh:用户名 或 x:账号） */
export const KeyAvatar: React.FC<{ k: string; size: number; ring?: number; ringColor?: string; square?: boolean; style?: React.CSSProperties }> = ({
  k,
  size,
  ring = 0,
  ringColor = "#FFFFFF",
  square = false,
  style,
}) => {
  const i = KEY[k];
  if (i === undefined) throw new Error(`大头像图集里没有 ${k}`);
  return (
    <AtlasTile
      src={staticFile(assets.avatarsKey)}
      cols={ATLAS_KEY.cols}
      rows={ATLAS_KEY.rows}
      i={i}
      size={size}
      radius={square ? size * 0.22 : "50%"}
      ring={ring}
      ringColor={ringColor}
      style={style}
    />
  );
};

// ───────────────────────── 卡片与截图 ─────────────────────────

/** GitHub 式的白卡：细灰边、圆角、同色阶投影 */
export const Card: React.FC<{ role?: Role | "neutral"; lift?: number; radius?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  role = "neutral",
  lift = 1,
  radius = 16,
  style,
  children,
}) => (
  <div
    style={{
      background: "#FFFFFF",
      border: `1px solid ${alpha("#1F2328", 0.12)}`,
      borderRadius: radius,
      boxShadow: shadow(role, lift),
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

/** 截图的一块：源图 sw×sh 里 [x, y, w, h] 这一块，铺满宽 width 的框 */
export const Crop: React.FC<{ src: string; sw: number; sh: number; box: readonly [number, number, number, number]; width: number; style?: React.CSSProperties }> = ({
  src,
  sw,
  sh,
  box,
  width,
  style,
}) => {
  const [x, y, w, h] = box;
  const s = width / w;
  return (
    <div style={{ width, height: h * s, overflow: "hidden", position: "relative", ...style }}>
      <Img src={src} style={{ position: "absolute", left: -x * s, top: -y * s, width: sw * s, height: sh * s, maxWidth: "none" }} />
    </div>
  );
};

// ───────────────────────── 字 ─────────────────────────

/** 宽体粗数字（Mona Sans 125% 宽、900 重） */
export const numStyle = (size: number, color = INK): React.CSSProperties => ({
  fontFamily: SANS,
  fontStretch: "125%",
  fontWeight: 900,
  fontSize: size,
  lineHeight: 0.9,
  letterSpacing: "-0.02em",
  color,
});

/** 中文大字 */
export const headStyle = (size: number, color = INK, weight = 800): React.CSSProperties => ({
  fontFamily: SANS,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.12,
  letterSpacing: "0.01em",
  color,
});

/** 日期、读数这类小标：等宽 */
export const monoStyle = (size: number, color = INK, weight = 600): React.CSSProperties => ({
  fontFamily: MONO,
  fontWeight: weight,
  fontSize: size,
  letterSpacing: "0.02em",
  color,
  fontVariantNumeric: "tabular-nums",
});

/** 胶囊标签：底用该色第 0 级，字用第 8 级 */
export const Pill: React.FC<{ role: Role; size?: number; icon?: OcticonName; solid?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({
  role,
  size = 30,
  icon,
  solid = false,
  children,
  style,
}) => {
  const r = rampOf(role);
  const fg = solid ? "#FFFFFF" : r[8];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size * 0.32,
        padding: `${size * 0.28}px ${size * 0.62}px`,
        borderRadius: 999,
        background: solid ? r[6] : r[0],
        border: `1.5px solid ${solid ? r[6] : alpha(r[5], 0.35)}`,
        ...headStyle(size, fg, 700),
        lineHeight: 1,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {icon ? <Icon name={icon} size={size * 0.95} color={fg} /> : null}
      {children}
    </div>
  );
};

/** 同一个种子在 [a, b) 里的随机数 */
export const rnd = (seed: string | number, a = 0, b = 1) => a + (b - a) * random(seed);

// ───────────────────────── App 图标 ─────────────────────────

/** 各图标的底板范围（源图像素，量自透明边）：按底板裁切，不加框（记忆 app-icon-no-frame） */
const PLATES = {
  snugIcon: { s: 1024, box: [75, 85, 874] },
  todeskIcon: { s: 1024, box: [78, 88, 868] },
  asklinkIcon: { s: 1024, box: [91, 91, 842] },
  sunloginIcon: { s: 1024, box: [83, 83, 858] },
  iconUu: { s: 512, box: [34, 38, 444] },
  iconCrossdesk: { s: 512, box: [38, 45, 436] },
  iconRustdesk: { s: 512, box: [46, 49, 420] },
} as const;
export type AppIconName = keyof typeof PLATES;

export const AppIcon: React.FC<{ name: AppIconName; size: number; style?: React.CSSProperties }> = ({ name, size, style }) => {
  const { s, box } = PLATES[name];
  const k = size / box[2];
  return (
    <div style={{ width: size, height: size, position: "relative", overflow: "hidden", borderRadius: size * 0.225, flexShrink: 0, ...style }}>
      <Img src={staticFile(assets[name])} style={{ position: "absolute", left: -box[0] * k, top: -box[1] * k, width: s * k, height: s * k, maxWidth: "none" }} />
    </div>
  );
};

// ───────────────────────── 里程表计数器 ─────────────────────────

/**
 * 逐位滚动的计数：value 可以是小数（动画中途），每一位像里程表一样连续滚，低位滚过 9 时高位跟着进一格。
 * 每位等宽、数字在位里居中，数在变时不会左右抖；位数随数长出来（47 时没有百位）。
 */
export const Odometer: React.FC<{ value: number; size: number; color?: string; comma?: boolean; style?: React.CSSProperties }> = ({
  value,
  size,
  color = INK,
  comma = true,
  style,
}) => {
  const v = Math.max(0, value);
  const n = String(Math.floor(v)).length;
  const cw = size * 0.84;
  const lh = size;
  const cols: React.ReactNode[] = [];
  for (let p = n - 1; p >= 0; p--) {
    const unit = 10 ** p;
    const whole = Math.floor(v / unit);
    // 进位：低位都在从 9 往 0 滚的那一段时，这一位跟着滚
    const carry = p === 0 ? v - Math.floor(v) : Math.max(0, v - whole * unit - (unit - 1));
    const pos = (whole % 10) + carry;
    cols.push(
      <div key={`d${p}`} style={{ width: cw, height: lh, overflow: "hidden", position: "relative" }}>
        {[0, 1].map((k) => {
          const d = Math.floor(pos) + k;
          return (
            <div key={k} style={{ position: "absolute", left: 0, top: 0, width: cw, textAlign: "center", lineHeight: `${lh}px`, transform: `translateY(${(d - pos) * lh}px)` }}>
              {d % 10}
            </div>
          );
        })}
      </div>,
    );
    if (comma && p > 0 && p % 3 === 0) cols.push(<div key={`c${p}`} style={{ width: size * 0.28, textAlign: "center", lineHeight: `${lh}px` }}>,</div>);
  }
  return <div style={{ ...numStyle(size, color), fontVariantNumeric: "normal", display: "flex", height: lh, ...style }}>{cols}</div>;
};

// ───────────────────────── 从总起墙的一格进入 ─────────────────────────

export type Rect = { x: number; y: number; w: number; h: number; r: number };

/** 窗口从总起墙上的某一格放大到全屏（mask-wipe）：p 从 0 到 1 */
export const cellWipe = (p: number, c: Rect) => {
  const t = c.y * (1 - p);
  const l = c.x * (1 - p);
  const r = (1920 - c.x - c.w) * (1 - p);
  const b = (1080 - c.y - c.h) * (1 - p);
  return `inset(${t}px ${r}px ${b}px ${l}px round ${c.r * (1 - p)}px)`;
};
