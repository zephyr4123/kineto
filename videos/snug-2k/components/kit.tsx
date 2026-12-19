import { AbsoluteFill, Easing, Img, interpolate, random, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { ATLAS_ALL, ATLAS_KEY, KEY } from "../data/people";
import { NUMERALS } from "../data/numerals";
import { INK, KAI, RAMP, ROLE, SERIF, type Ramp, type Role } from "../theme";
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

/** 投影：贴地的一道细影、一层短影、一层散开的远影；取该段色阶第 6 级（中性色取墨色），底色浅了，影也跟着轻 */
export const shadow = (role: Role | "neutral", lift = 1) => {
  const tint = role === "neutral" ? INK : rampOf(role)[6];
  const k = role === "neutral" ? 0.55 : 1;
  return [
    `0 1px 2px ${alpha(INK, 0.06)}`,
    `0 ${10 * lift}px ${22 * lift}px -${8 * lift}px ${alpha(tint, 0.2 * k)}`,
    `0 ${40 * lift}px ${80 * lift}px -${30 * lift}px ${alpha(tint, 0.36 * k)}`,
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

/** 来回缓动：0 → 1 → 0，一个来回 2·half 帧 */
const swing = (frame: number, half: number, phase: number) => (1 - Math.cos((frame / half) * Math.PI + phase)) / 2;

/** 四角星（星尘里和五角星穿插） */
const SPARKLE = "M8 0c.4 3.6 1.9 5.6 8 8-6.1 2.4-7.6 4.4-8 8-.4-3.6-1.9-5.6-8-8 6.1-2.4 7.6-4.4 8-8Z";

/** 星尘三层：远处小而虚、近处大而实，越近越快（帧/屏高），边漂边闪 */
const DUST_LAYERS = [
  { n: 26, size: [10, 16], blur: 1.2, screen: 34 * 60, tone: 2, o: [0.25, 0.6] },
  { n: 18, size: [22, 34], blur: 0, screen: 22 * 60, tone: 3, o: [0.4, 0.85] },
  { n: 9, size: [40, 60], blur: 0, screen: 15 * 60, tone: -1, o: [0.75, 1] },
] as const;

const Stardust: React.FC<{ r: Ramp; frame: number; seed: number }> = ({ r, frame, seed }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    {DUST_LAYERS.flatMap((L, li) =>
      Array.from({ length: L.n }, (_, i) => {
        const k = `${seed}-${li}-${i}`;
        const sz = rnd(`sz${k}`, L.size[0], L.size[1]);
        const span = 1080 + 2 * L.size[1];
        // 往上漂：起点随机，走完一屏用 L.screen 帧，出了顶边从底下接回
        const y = ((((rnd(`y${k}`) * span - (frame / L.screen) * span) % span) + span) % span) - L.size[1];
        const x = rnd(`x${k}`) * 1920 + Math.sin(frame / rnd(`w${k}`, 140, 260) + rnd(`p${k}`, 0, 6)) * 40;
        const tw = swing(frame, rnd(`t${k}`, 72, 156), rnd(`q${k}`, 0, 6));
        const near = L.tone < 0;
        const fill = near ? "#FFFFFF" : r[L.tone === 2 ? 2 : 3];
        return (
          <svg
            key={k}
            width={sz}
            height={sz}
            viewBox="0 0 16 16"
            style={{
              position: "absolute",
              left: x - sz / 2,
              top: y,
              opacity: L.o[0] + (L.o[1] - L.o[0]) * tw,
              transform: `scale(${0.7 + 0.45 * tw}) rotate(${36 * tw}deg)`,
              filter: [L.blur ? `blur(${L.blur}px)` : "", near ? `drop-shadow(0 6px 10px ${alpha(r[6], 0.28)})` : ""].join(" ") || undefined,
            }}
          >
            <path fill={fill} d={(i + li) % 3 === 0 ? SPARKLE : OCTICONS["star-fill-16"].d[0]} />
          </svg>
        );
      }),
    )}
  </AbsoluteFill>
);

/**
 * 场景底（B1 流光 + P1 星尘，主人选定）：白到该段色阶第 0–1 级的浅渐变，四团浅色光各自来回漂（幅度约 400 像素、
 * 5–8 秒一程，看得出在流），三层星尘往上漂。children 垫在光与星尘之间（如远控一镜的同心圆）；头像是内容，不作底。
 * neutral 用四种语义色的浅色光，给总起那种四色都在的镜头。
 */
export const Field: React.FC<{ role: Role | "neutral"; frame: number; seed?: number; tilt?: number; dust?: boolean; children?: React.ReactNode }> = ({
  role,
  frame,
  seed = 1,
  tilt = 0,
  dust = true,
  children,
}) => {
  const n = role === "neutral";
  const r = n ? ROLE.star : rampOf(role);
  const tints = n ? [RAMP.yellow[1], RAMP.blue[1], RAMP.green[0], RAMP.purple[1]] : [r[1], r[2], "#FFFFFF", r[0]];
  const ph = seed * 1.7;
  const blobs = [
    { l: -360, t: -300, w: 1400, h: 1100, dx: 460, dy: 180, s: [1, 1.25], half: 360, c: `radial-gradient(closest-side, ${tints[0]}, transparent)` },
    { l: 860, t: 330, w: 1500, h: 1150, dx: -520, dy: -160, s: [1.15, 0.9], half: 480, c: `radial-gradient(closest-side, ${alpha(tints[1], 0.73)}, ${alpha(tints[1], 0.2)} 60%, transparent)` },
    { l: 560, t: -360, w: 1100, h: 950, dx: 380, dy: -280, s: [1, 1], half: 300, c: `radial-gradient(closest-side, ${n ? tints[2] : "#FFFFFF"}, transparent)` },
    { l: -260, t: 560, w: 1000, h: 850, dx: -300, dy: 240, s: [0.9, 1.2], half: 420, c: `radial-gradient(closest-side, ${tints[3]}, transparent)` },
  ];
  return (
    // 末尾一层纯白垫底：渐变末端是半透明的，没有它转场时会透出上一镜
    <AbsoluteFill style={{ background: `linear-gradient(${160 + tilt}deg, #FFFFFF 0%, ${n ? RAMP.neutral[1] : r[0]} 58%, ${alpha(n ? RAMP.blue[0] : r[1], 0.6)} 100%), #FFFFFF`, overflow: "hidden" }}>
      {blobs.map((b, i) => {
        const p = swing(frame, b.half, ph + i * 1.3);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.l,
              top: b.t,
              width: b.w,
              height: b.h,
              borderRadius: "50%",
              background: b.c,
              transform: `translate(${b.dx * p}px, ${b.dy * p}px) scale(${b.s[0] + (b.s[1] - b.s[0]) * p})`,
            }}
          />
        );
      })}
      {children}
      {dust ? <Stardust r={r} frame={frame} seed={seed} /> : null}
      <Grain frame={frame} />
    </AbsoluteFill>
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

/** Fraunces 的轴：软角、俏皮字形打开，光学尺寸随字号（9–144） */
export const frauncesAxes = (size: number) => `"SOFT" 100, "WONK" 1, "opsz" ${Math.round(Math.min(144, Math.max(9, size)))}`;

/** 数字：Fraunces，默认 500 重；Fraunces 只有比例数字，计数用 Odometer（每位定宽） */
export const numStyle = (size: number, color = INK, weight = 500): React.CSSProperties => ({
  fontFamily: SERIF,
  fontWeight: weight,
  fontVariationSettings: frauncesAxes(size),
  fontSize: size,
  lineHeight: 1,
  letterSpacing: "-0.02em",
  color,
});

/** 标题与中文：霞鹜文楷（只有一个字重，不加粗），略放字距 */
export const headStyle = (size: number, color = INK): React.CSSProperties => ({
  fontFamily: KAI,
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.2,
  letterSpacing: "0.04em",
  color,
});

/** 日期、读数、用户名：西文和数字走 Fraunces，夹着的中文落到霞鹜文楷 */
export const metaStyle = (size: number, color = INK, weight = 500): React.CSSProperties => ({
  fontFamily: SERIF,
  fontWeight: weight,
  fontVariationSettings: frauncesAxes(size),
  fontSize: size,
  letterSpacing: "0.01em",
  color,
});

/** 胶囊标签：solid 为该段第 5 级色底白字（四色上白字都过 4.5:1；第二版用墨底，整片显得重），否则白底墨字；都带同色投影 */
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
        background: solid ? r[5] : "#FFFFFF",
        boxShadow: shadow(role, solid ? 0.4 : 0.5),
        ...headStyle(size, fg),
        lineHeight: 1,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {icon ? <Icon name={icon} size={size * 0.95} color={solid ? r[1] : r[5]} /> : null}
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
    <div style={{ ...headStyle(Math.max(22, size * 0.24), color), lineHeight: 1, whiteSpace: "nowrap" }}>{label}</div>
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
  const cw = size * 0.62;
  const lh = size;
  const cols: React.ReactNode[] = [];
  for (let p = n - 1; p >= 0; p--) {
    const unit = 10 ** p;
    const whole = Math.floor(v / unit);
    // 进位：低位都在从 9 往 0 滚的那一段时，这一位跟着滚
    const carry = p === 0 ? v - Math.floor(v) : Math.max(0, v - whole * unit - (unit - 1));
    const pos = (whole % 10) + carry;
    cols.push(
      // 上下沿各淡出一小段：滚动中露出的半个数字是渐隐的，不是一刀切开
      <div key={`d${p}`} style={{ width: cw, height: lh, overflow: "hidden", position: "relative", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 9%, #000 91%, transparent 100%)" }}>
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
    if (comma && p > 0 && p % 3 === 0) cols.push(<div key={`c${p}`} style={{ width: size * 0.24, textAlign: "center", lineHeight: `${lh}px` }}>,</div>);
  }
  return <div style={{ ...numStyle(size, color), letterSpacing: 0, display: "flex", height: lh, ...style }}>{cols}</div>;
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

// ───────────────────────── 字形画的大数字 ─────────────────────────

/** 字形框的上下沿（字体单位，y 向上）：数字顶在 1438，逗号最低到 −358 */
const N_TOP = 1460;
const N_BOTTOM = -400;
type NumeralChar = keyof typeof NUMERALS.glyphs;

/** 一串数字按 Fraunces 字形排开后的宽、高与基线（像素） */
export const numeralBox = (text: string, size: number) => {
  const k = size / NUMERALS.upm;
  const width = [...text].reduce((w, ch) => w + NUMERALS.glyphs[ch as NumeralChar].adv, 0) * k;
  return { width, height: (N_TOP - N_BOTTOM) * k, baseline: N_TOP * k, capTop: (N_TOP - NUMERALS.capHeight) * k };
};

/** 内腔遮罩：内轮廓按它自己的外框拉伸，任何字号都严丝合缝 */
const HOLE_MASK = (() => {
  const [x0, y0, x1, y1] = NUMERALS.zeroInner.box;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x1 - x0} ${y1 - y0}" preserveAspectRatio="none"><path d="${NUMERALS.zeroInner.d}"/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();

/**
 * 按字形画的大数字（wght 400），每个字是一个 SVG，宽高可精确计算。
 * glyph(i) 给第 i 个字加样式（逐字进场用）；hole 在第 hole.index 个字（必须是 0）的内腔里放东西，content 拿到内腔的宽高。
 */
export const Numeral: React.FC<{
  text: string;
  size: number;
  color?: string;
  glyph?: (i: number) => React.CSSProperties | undefined;
  hole?: { index: number; content: (w: number, h: number) => React.ReactNode; style?: React.CSSProperties };
  style?: React.CSSProperties;
}> = ({ text, size, color = INK, glyph, hole, style }) => {
  const k = size / NUMERALS.upm;
  const { height } = numeralBox(text, size);
  const [hx0, hy0, hx1, hy1] = NUMERALS.zeroInner.box;
  return (
    <div style={{ display: "flex", height, ...style }}>
      {[...text].map((ch, i) => {
        const g = NUMERALS.glyphs[ch as NumeralChar];
        if (!g) throw new Error(`Numeral 不认识「${ch}」`);
        const w = g.adv * k;
        const withHole = hole && hole.index === i;
        if (withHole && ch !== "0") throw new Error(`hole 只能放在 0 上，第 ${i} 个字是「${ch}」`);
        const hw = (hx1 - hx0) * k;
        const hh = (hy1 - hy0) * k;
        return (
          <div key={i} style={{ position: "relative", width: w, height, flexShrink: 0, ...glyph?.(i) }}>
            <svg width={w} height={height} viewBox={`0 ${-N_TOP} ${g.adv} ${N_TOP - N_BOTTOM}`} style={{ display: "block", overflow: "visible" }}>
              <path d={g.d} fill={color} transform="scale(1,-1)" />
            </svg>
            {withHole ? (
              <div
                style={{
                  position: "absolute",
                  left: hx0 * k,
                  top: (N_TOP - hy1) * k,
                  width: hw,
                  height: hh,
                  overflow: "hidden",
                  WebkitMaskImage: HOLE_MASK,
                  maskImage: HOLE_MASK,
                  WebkitMaskSize: "100% 100%",
                  maskSize: "100% 100%",
                  ...hole.style,
                }}
              >
                {hole.content(hw, hh)}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
