import { AbsoluteFill, Easing, Img, interpolate, random, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { ATLAS_ALL, ATLAS_KEY, KEY } from "../data/people";
import { INK, RAMP, ROLE, SANS, type Ramp, type Role } from "../theme";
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

/** 投影：贴地的一层短影加一层散开的远影，都取该段色阶的深色，不用灰 */
export const shadow = (role: Role | "neutral", lift = 1) => {
  const r = rampOf(role);
  const deep = role === "neutral" ? INK : r[8];
  const far = role === "neutral" ? INK : r[7];
  return [
    `0 1px 2px ${alpha(deep, 0.12)}`,
    `0 ${8 * lift}px ${18 * lift}px -${6 * lift}px ${alpha(deep, 0.22)}`,
    `0 ${34 * lift}px ${70 * lift}px -${26 * lift}px ${alpha(far, 0.42)}`,
  ].join(", ");
};

// ───────────────────────── 背景 ─────────────────────────

/** 胶片颗粒：每两帧换一种噪点，压在最上面，很淡 */
export const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.06 }) => {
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
 * 场景底：像影棚的无缝背景纸。该段色阶第 1→3 级由上到下的渐变（中段的颜色，白卡片和截图压上去才分得出来），
 * 顶上一盏慢慢游走的柔光，底部和四角压暗成「地面」；children 是垫在底下的真实内容（见 Under），最上面一层颗粒。
 */
export const Field: React.FC<{ role: Role | "neutral"; frame: number; seed?: number; tilt?: number; children?: React.ReactNode }> = ({
  role,
  frame,
  seed = 1,
  tilt = 0,
  children,
}) => {
  const r = rampOf(role);
  const n = role === "neutral";
  const [top, mid, low] = n ? [r[0], r[2], r[4]] : [r[1], r[2], r[3]];
  const t = frame / 60;
  const lx = 50 + 16 * Math.sin(t * 0.22 + seed);
  const ly = 8 + 6 * Math.cos(t * 0.18 + seed * 2);
  const px = 18 + 12 * Math.cos(t * 0.17 + seed * 3);
  const py = 70 + 8 * Math.sin(t * 0.21 + seed);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${172 + tilt}deg, ${top} 0%, ${mid} 52%, ${low} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(1300px 820px at ${lx}% ${ly}%, ${alpha("#FFFFFF", 0.55)}, transparent 68%)`,
            `radial-gradient(900px 700px at ${px}% ${py}%, ${alpha(r[0], 0.5)}, transparent 70%)`,
          ].join(", "),
        }}
      />
      {children}
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(150% 62% at 50% 118%, ${alpha(r[n ? 6 : 3], 0.4)}, transparent 62%)`,
            `radial-gradient(135% 125% at 50% 38%, transparent 58%, ${alpha(r[n ? 7 : 4], 0.2)} 100%)`,
          ].join(", "),
        }}
      />
      <Grain frame={frame} />
    </AbsoluteFill>
  );
};

/** 垫在底下的真实内容：放大、深度虚化成大块的色彩起伏，正片叠底到该段的底色里，只留下质感和层次 */
export const Under: React.FC<{ blur?: number; opacity?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  blur = 40,
  opacity = 0.2,
  style,
  children,
}) => <AbsoluteFill style={{ filter: `blur(${blur}px) saturate(0.7)`, opacity, mixBlendMode: "multiply", ...style }}>{children}</AbsoluteFill>;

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

/** 白卡：大圆角、同色阶两层投影，不描边 */
export const Card: React.FC<{ role?: Role | "neutral"; lift?: number; radius?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  role = "neutral",
  lift = 1,
  radius = 24,
  style,
  children,
}) => (
  <div
    style={{
      background: "#FFFFFF",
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

/** 大数字：Mona Sans 略宽（112%）、800 重，数字等宽，计数时不左右跳 */
export const numStyle = (size: number, color = INK): React.CSSProperties => ({
  fontFamily: SANS,
  fontStretch: "112%",
  fontWeight: 800,
  fontSize: size,
  lineHeight: 0.9,
  letterSpacing: "-0.035em",
  fontVariantNumeric: "tabular-nums",
  color,
});

/** 中文标题：思源黑体 700，不用 800/900（中文过粗显得笨，也压不住旁边的宽体数字） */
export const headStyle = (size: number, color = INK, weight = 700): React.CSSProperties => ({
  fontFamily: SANS,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.15,
  letterSpacing: "0.02em",
  color,
});

/** 日期、读数、用户名：和数字同一家族的常宽字，数字等宽；不用等宽字体（这不是技术片） */
export const metaStyle = (size: number, color = INK, weight = 600): React.CSSProperties => ({
  fontFamily: SANS,
  fontWeight: weight,
  fontSize: size,
  letterSpacing: "0.01em",
  color,
});

/** 胶囊标签：solid 为墨底白字（贴纸式，压在任何底色上都清楚），否则白底墨字、带投影；icon 用该段主色 */
export const Pill: React.FC<{ role: Role; size?: number; icon?: OcticonName; solid?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({
  role,
  size = 30,
  icon,
  solid = false,
  children,
  style,
}) => {
  const r = rampOf(role);
  const fg = solid ? "#FFFFFF" : INK;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size * 0.34,
        padding: `${size * 0.3}px ${size * 0.66}px`,
        borderRadius: 999,
        background: solid ? INK : "#FFFFFF",
        boxShadow: solid ? undefined : shadow(role, 0.5),
        ...headStyle(size, fg, 700),
        lineHeight: 1,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {icon ? <Icon name={icon} size={size * 0.95} color={solid ? r[2] : r[5]} /> : null}
      {children}
    </div>
  );
};

/** 同一个种子在 [a, b) 里的随机数 */
export const rnd = (seed: string | number, a = 0, b = 1) => a + (b - a) * random(seed);

// ───────────────────────── App 图标 ─────────────────────────

/** 去掉投影边的标志（data/logos.py 按图标自身轮廓取透明边），按名字取；画多大就是底板多大，不裁切、不加框 */
const LOGOS = {
  snugIcon: assets.logoSnug,
  todeskIcon: assets.logoTodesk,
  asklinkIcon: assets.logoAsklink,
  sunloginIcon: assets.logoSunlogin,
  iconUu: assets.logoUu,
  iconCrossdesk: assets.logoCrossdesk,
  iconRustdesk: assets.logoRustdesk,
} as const;
export type AppIconName = keyof typeof LOGOS;

/** shade：沿图标轮廓投下的软影，取该段色阶的深色（不是底板、不是描边）；null 不投影 */
export const AppIcon: React.FC<{ name: AppIconName; size: number; shade?: Role | "neutral" | null; style?: React.CSSProperties }> = ({
  name,
  size,
  shade = "neutral",
  style,
}) => {
  const deep = shade === null ? null : shade === "neutral" ? INK : rampOf(shade)[8];
  return (
    <Img
      src={staticFile(LOGOS[name])}
      style={{
        width: size,
        height: size,
        display: "block",
        flexShrink: 0,
        filter: deep ? `drop-shadow(0 ${size * 0.06}px ${size * 0.09}px ${alpha(deep, 0.28)})` : undefined,
        ...style,
      }}
    />
  );
};

/** 标志加名字：名字在正下方一行加粗（记忆 logo-needs-name） */
export const Logo: React.FC<{ name: AppIconName; size: number; label: string; color?: string; shade?: Role | "neutral" | null; gap?: number; style?: React.CSSProperties }> = ({
  name,
  size,
  label,
  color = INK,
  shade,
  gap,
  style,
}) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: gap ?? size * 0.14, ...style }}>
    <AppIcon name={name} size={size} shade={shade} />
    <div style={{ ...headStyle(Math.max(22, size * 0.24), color, 700), lineHeight: 1, whiteSpace: "nowrap" }}>{label}</div>
  </div>
);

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
