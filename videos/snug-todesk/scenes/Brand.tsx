// 第 2、3 镜 国民级远控（第 16–32 拍）。
// 第 2 镜 镜头卡 riso-print-hits：ToDesk 图标和名字先弹出；一行「国民级远控」撞停瞬间裂成两份单色印版（青版、蓝版，multiply 叠在白纸上），
// 反向错位、衰减震荡，第 20 拍啪地硬切套准——两版相乘正好是叠色深蓝；套准后「上线六年」升起，下面六格一格一年依次填满。
// 第 3 镜 叠印铺满：青板从左、蓝板从右推进来盖满整屏，叠成深蓝暗场；标题按 title-demote-to-label 降成左上角门牌；
// ToDesk 图标留在台上、缩到画面中间，镜头卡 radial-ripple-phone-chips：四圈同心圆从图标往外荡开、错相呼吸，
// 八个用户头像逐个落到圈上慢慢绕着转——「用户支持数 3亿+」，数字里程表式滚出来。
// （口径是 ToDesk 对接人定的「用户支持数 3 亿+」，官网首页原话；之前用的关于页「累计服务 8 亿+ 用户」按对接人要求换掉。）
// （第二版的图标原野、第一版的点阵聚字都太密，主人说「密集恐惧症」「看不懂」，换成这种少而清楚的图形。）
// 参照 video-shotcraft demos/effects/riso-print-hits/RisoMisregistrationHit.tsx、demos/effects/radial-ripple-phone-chips、
// demos/typography/title-demote-to-label（Apache-2.0）：参数按 60 帧加倍；竖屏重排；配色换成叠印的青、蓝；
// 文案换成 ToDesk 官方口径（brief.md C2）。
import { AbsoluteFill } from "remotion";
import { assets } from "../assets.gen";
import { Ambient } from "../components/ambient";
import { AppIcon } from "../components/appicon";
import { DigitRoll } from "../components/digitroll";
import { useG } from "../components/planes";
import { bezier, EASE, mix, ramp, SpeedBlur, velocity } from "../components/shotcraft";
import { B, beat, C, DISPLAY, MONO, SANS, W } from "../theme";
import type { Cue } from "../components/sfx";

export const BRAND_FROM = beat(B.riso) - 20;
export const BRAND_LEN = beat(B.stats) + 60 - BRAND_FROM;

const HIT = beat(B.riso);
const SNAP = beat(20);
const FLOOD = beat(B.users);

// 套印错位包络（卡：A=(20,8)px 两版反向，周期 18f、τ 60f @30）
const AX = 22;
const AY = 9;
const OMEGA = (2 * Math.PI) / 36;
const TAU = 120;
const inCubic = bezier(0.55, 0.055, 0.675, 0.19);
const demoteEase = bezier(0.6, 0, 0.18, 1);

const TITLE_SIZE = 168;
/** 标题一行五个字（主人 2026-12-10：不换行、小一些），块宽按五个字算（字距 -0.02em），水平居中 */
const TITLE_W = Math.round(TITLE_SIZE * 4.9);
const TITLE = { left: Math.round((W - TITLE_W) / 2), top: 980, size: TITLE_SIZE };
/** ToDesk 图标：第 2 镜在标题上方，第 3 镜缩到同心圆中间；名字一直跟在图标正下方 */
const LOGO_A = { x: 540, y: 660, s: 280 };
const LOGO_B = { x: 540, y: 820, s: 196 };
const NAME_A = 72;
const NAME_B = 60;
/** 「上线六年」和下面那六格（一格一年；年数是主人定的，定稿后由五年改为六年） */
const YEARS = 6;
const SUB_Y = 1236;
const TRACK_Y = 1350;
const SEG_W = 104;
const SEG_GAP = 16;
const SEG_FILL = (k: number) => SNAP + 18 + k * 8;

// 门牌：标题降格的终点（左上角），scale 0.3（一行，字高约 50px）
const LABEL = { x: 92, y: 168, s: 0.3 };

const Plate: React.FC<{ color: string; dx: number; dy: number; scale?: number; blend?: "multiply" | "normal" }> = ({ color, dx, dy, scale = 1, blend = "multiply" }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${scale})`,
      transformOrigin: "30% 60%",
      mixBlendMode: blend,
      color,
      fontFamily: SANS,
      fontWeight: 900,
      fontSize: TITLE.size,
      lineHeight: 1.02,
      letterSpacing: "-0.02em",
      whiteSpace: "nowrap",
      width: TITLE_W,
      textAlign: "center",
    }}
  >
    国民级远控
  </div>
);

// ── 第 3 镜：同心圆 + 用户头像 ──
const RINGS = [190, 290, 390, 490];
const RING_IN = (k: number) => FLOOD + 22 + k * 7;
const POP = FLOOD + 40;
/** 八个头像：落在哪一圈、起始角度、大小、底色（白底深蓝人形 / 青底白人形 / 蓝底白人形） */
const AVATARS: { ring: number; deg: number; size: number; tone: 0 | 1 | 2 }[] = [
  { ring: 0, deg: 205, size: 100, tone: 0 },
  { ring: 1, deg: -40, size: 92, tone: 1 },
  { ring: 2, deg: 112, size: 84, tone: 0 },
  { ring: 1, deg: 150, size: 92, tone: 2 },
  { ring: 3, deg: -78, size: 76, tone: 0 },
  { ring: 0, deg: -20, size: 100, tone: 1 }, // 转一整镜也到不了图标正下方的字标
  { ring: 2, deg: 268, size: 84, tone: 2 },
  { ring: 3, deg: 52, size: 76, tone: 1 },
];
const AV_TONE = [
  { bg: "#FFFFFF", fg: C.deep },
  { bg: C.cyan, fg: "#FFFFFF" },
  { bg: "#4D9CFF", fg: "#FFFFFF" },
];
const Avatar: React.FC<{ size: number; tone: 0 | 1 | 2 }> = ({ size, tone }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={{ display: "block" }}>
    <defs>
      <clipPath id={`av-${tone}-${size}`}>
        <circle cx={24} cy={24} r={24} />
      </clipPath>
    </defs>
    <circle cx={24} cy={24} r={24} fill={AV_TONE[tone].bg} />
    <g clipPath={`url(#av-${tone}-${size})`} fill={AV_TONE[tone].fg}>
      <circle cx={24} cy={19} r={8.5} />
      <path d="M7 48c0-10 7.6-17 17-17s17 7 17 17z" />
    </g>
  </svg>
);

const Users: React.FC<{ g: number }> = ({ g }) => {
  const capIn = ramp(g, beat(27), 30, EASE.snappy);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {RINGS.map((r, k) => {
          const inK = ramp(g, RING_IN(k), 40, EASE.out);
          if (inK <= 0) return null;
          // 错相呼吸：每圈半径和浓淡跟着同一个正弦走，相位依次落后
          const breathe = Math.sin((g - FLOOD) / 26 - k * 0.9);
          const rr = r * mix(0.55, 1, inK) * (1 + 0.022 * breathe);
          return <circle key={k} cx={LOGO_B.x} cy={LOGO_B.y} r={rr} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={inK * (0.2 + 0.06 * breathe - k * 0.03)} />;
        })}
      </svg>
      {AVATARS.map((a, i) => {
        const at = POP + i * 5;
        const k = ramp(g, at, 26, EASE.overshoot);
        if (k <= 0) return null;
        const deg = a.deg + (g - FLOOD) * (a.ring % 2 ? -0.07 : 0.09);
        const rad = (deg * Math.PI) / 180;
        const r = RINGS[a.ring] * (1 + 0.022 * Math.sin((g - FLOOD) / 26 - a.ring * 0.9));
        const x = LOGO_B.x + Math.cos(rad) * r;
        const y = LOGO_B.y + Math.sin(rad) * r;
        return (
          <div key={i} style={{ position: "absolute", left: x - a.size / 2, top: y - a.size / 2, transform: `scale(${k.toFixed(4)})`, opacity: Math.min(1, k * 2) }}>
            <Avatar size={a.size} tone={a.tone} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1410, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 64, color: C.onDark, letterSpacing: "0.3em", paddingLeft: "0.3em", opacity: capIn, transform: `translateY(${mix(30, 0, capIn).toFixed(1)}px)` }}>
        用户支持数
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490, display: "flex", justifyContent: "center", alignItems: "flex-end", opacity: capIn }}>
        <DigitRoll value="3" g={g} start={beat(27)} fontSize={236} color={C.onDark} font={DISPLAY} />
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, lineHeight: "230px", color: C.onDark, marginLeft: 8 }}>亿+</span>
      </div>
    </>
  );
};

export const Brand: React.FC = () => {
  const g = useG(BRAND_FROM);

  // ── 第 2 镜：图标弹出 + 标题撞入裂版 ──
  const slideX = (f: number) => mix(1500, 0, ramp(f, HIT - 16, 16, inCubic));
  const split = g >= HIT && g < SNAP;
  const t = g - HIT;
  const m = split ? Math.cos(OMEGA * t) * Math.exp(-t / TAU) : 0;
  const dx = AX * m;
  const dy = AY * m;
  const pulse = g >= SNAP && g < SNAP + 8 ? 1 + 0.03 * (1 - (g - SNAP) / 8) : 1;
  const kick = t >= 0 && t < 20 ? 1 + 0.012 * Math.exp(-t / 5) : 1;
  const cam = 1 + 0.012 * ramp(g, HIT, SNAP + 120 - HIT, EASE.smooth);
  const logoIn = ramp(g, HIT - 24, 30, EASE.overshoot);
  const sub = ramp(g, SNAP + 6, 26, EASE.out);

  // ── 第 3 镜：叠印铺满 + 标题降格 + 图标缩到中间 ──
  const cyanEdge = mix(-60, W + 60, ramp(g, FLOOD - 8, 34, EASE.swift));
  const blueEdge = mix(W + 60, -60, ramp(g, FLOOD - 4, 34, EASE.swift));
  const flooded = g >= FLOOD - 8;
  const dem = ramp(g, FLOOD + 6, 52, demoteEase);
  const toWhite = ramp(g, FLOOD + 6, 24, EASE.out);
  const tx = mix(TITLE.left, LABEL.x, dem);
  const ty = mix(TITLE.top, LABEL.y, dem);
  const ts = mix(1, LABEL.s, dem);
  const subOut = ramp(g, FLOOD - 6, 16, EASE.exit);
  const labelTail = ramp(g, FLOOD + 40, 20, EASE.out);
  const lg = ramp(g, FLOOD + 2, 56, demoteEase);
  const logo = { x: mix(LOGO_A.x, LOGO_B.x, lg), y: mix(LOGO_A.y, LOGO_B.y, lg), s: mix(LOGO_A.s, LOGO_B.s, lg) };
  // 图标落到圈心那一下轻轻一弹，和第一圈荡开同步
  const settle = g >= RING_IN(0) - 4 && g < RING_IN(0) + 16 ? 1 + 0.05 * Math.sin(((g - RING_IN(0) + 4) / 20) * Math.PI) : 1;
  const push = 1 + 0.02 * ramp(g, beat(28), beat(32) - beat(28), EASE.smooth);
  const nameIn = ramp(g, HIT - 14, 20, EASE.out);
  // 名字换色赶在蓝板扫过它的那几帧（蓝板从右往左，第 FLOOD 帧前后过画面中线）
  const toWhiteName = ramp(g, FLOOD + 4, 2, EASE.linear);

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${(cam * kick).toFixed(5)})`, transformOrigin: "40% 45%" }}>
        <Ambient g={g} t0={BRAND_FROM} tone="paper" angle={34} on={ramp(g, HIT - 30, 40, EASE.out)} />
        {/* 上线六年：一行字 + 六格，一格一年依次填满 */}
        <div style={{ position: "absolute", left: 0, right: 0, top: SUB_Y, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 68, color: C.ink, letterSpacing: "0.3em", paddingLeft: "0.3em", opacity: sub * (1 - subOut), transform: `translateY(${mix(26, 0, sub).toFixed(1)}px)` }}>
          上线六年
        </div>
        <div style={{ position: "absolute", left: (W - (YEARS * SEG_W + (YEARS - 1) * SEG_GAP)) / 2, top: TRACK_Y, display: "flex", gap: SEG_GAP, opacity: sub * (1 - subOut) }}>
          {Array.from({ length: YEARS }, (_, k) => {
            const f = ramp(g, SEG_FILL(k), 12, EASE.out);
            return (
              <div key={k} style={{ position: "relative", width: SEG_W, height: 18, borderRadius: 9, background: "rgba(10,18,32,0.1)", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 9, background: k < 2 ? C.cyan : C.blue, transformOrigin: "0 50%", transform: `scaleX(${f.toFixed(4)})` }} />
              </div>
            );
          })}
        </div>

        {/* 叠印铺满：青板从左、蓝板从右，重叠处画叠色（正常混合直接画结果，不依赖跨层 multiply） */}
        {flooded ? (
          <>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.max(0, cyanEdge), background: C.cyan }} />
            <div style={{ position: "absolute", left: Math.max(0, blueEdge), top: 0, bottom: 0, right: 0, background: C.blue }} />
            <div style={{ position: "absolute", left: Math.max(0, blueEdge), top: 0, bottom: 0, width: Math.max(0, cyanEdge - Math.max(0, blueEdge)), background: C.deep }} />
            {/* 铺满以后的深蓝底上漂着同色系色板 */}
            <Ambient g={g} t0={FLOOD} tone="deep" angle={-24} on={ramp(g, FLOOD + 10, 40, EASE.out)} />
          </>
        ) : null}

        {/* 标题：撞入 → 裂版 → 套准 → 降成门牌（铺满时由两版换成白字） */}
        <div style={{ position: "absolute", left: tx, top: ty, transform: `scale(${ts})`, transformOrigin: "0 0" }}>
          {g < HIT ? (
            <SpeedBlur vx={g >= HIT - 16 ? velocity(slideX, g) : 0} amount={0.09} max={34}>
              <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${slideX(g).toFixed(1)}px)` }}>
                <Plate color={C.cyan} dx={0} dy={0} />
                <Plate color={C.blue} dx={0} dy={0} />
              </div>
            </SpeedBlur>
          ) : (
            <div style={{ opacity: 1 - toWhite }}>
              <Plate color={C.cyan} dx={-dx} dy={dy} scale={pulse} />
              <Plate color={C.blue} dx={dx} dy={-dy} scale={pulse} />
            </div>
          )}
          {toWhite > 0 ? (
            <div style={{ opacity: toWhite }}>
              <Plate color={C.onDark} dx={0} dy={0} blend="normal" />
            </div>
          ) : null}
        </div>
        {/* 门牌后缀：降格落位时从左擦入 */}
        <div
          style={{
            position: "absolute",
            left: LABEL.x + 2,
            top: LABEL.y + Math.round(1.02 * TITLE_SIZE * LABEL.s) + 14,
            fontFamily: MONO,
            fontWeight: 600,
            fontSize: 30,
            letterSpacing: "0.14em",
            color: C.onDark2,
            opacity: labelTail,
            clipPath: `inset(0 ${((1 - labelTail) * 100).toFixed(1)}% 0 0)`,
          }}
        >
          TODESK · 成就
        </div>
      </AbsoluteFill>

      {/* 第 3 镜：同心圆、头像、数字（随镜头极缓推近） */}
      {flooded ? (
        <AbsoluteFill style={{ transform: `scale(${push.toFixed(5)})`, transformOrigin: "50% 47%" }}>
          <Users g={g} />
        </AbsoluteFill>
      ) : null}
      {/* ToDesk 图标：一直在最上层，铺满时不被盖住，缩到圈心 */}
      <AppIcon
        src={assets.todeskIcon}
        size={logo.s}
        style={{ position: "absolute", left: logo.x - logo.s / 2, top: logo.y - logo.s / 2, opacity: Math.min(1, logoIn * 2), transform: `scale(${(logoIn * settle * (g >= FLOOD ? push : cam * kick)).toFixed(4)})` }}
      />
      {/* 图标下面一直跟着名字：几家远控的图标都是蓝青色调、长得像，光有图标要想一下才认得出（主人 2026-12-10，[[logo-needs-name]]）。
          字小于图标，只做补充；白底上是墨色，铺满以后换成白色 */}
      <div
        style={{
          position: "absolute",
          left: logo.x - 300,
          width: 600,
          top: logo.y + (logo.s / 2) * logoIn * (g >= FLOOD ? push : cam * kick) + mix(26, 20, lg),
          textAlign: "center",
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: mix(NAME_A, NAME_B, lg),
          letterSpacing: "-0.01em",
          color: toWhiteName > 0.5 ? C.onDark : C.ink,
          opacity: nameIn,
          transform: `translateY(${mix(18, 0, nameIn).toFixed(1)}px)`,
        }}
      >
        ToDesk
      </div>
    </AbsoluteFill>
  );
};

/** 第 16 拍撞停（全片第 1 处整画面冲击：一记重击 + 低频）、第 20 拍套准、六格逐格填满、第 24 拍铺满、圈荡开、头像弹出 */
export const BRAND_SFX: readonly Cue[] = [
  { at: HIT - 24, src: "sfxPop", vol: 0.6 },
  { at: HIT - 8, src: "sfxWhooshShort", vol: 0.5 },
  { at: HIT, src: "sfxHit", vol: 0.55 },
  { at: HIT, src: "sfxSub", vol: 0.55 },
  { at: SNAP, src: "sfxThump", vol: 0.7 },
  ...Array.from({ length: YEARS }, (_, k): Cue => ({ at: SEG_FILL(k), src: "sfxTap", vol: 0.45 })),
  { at: FLOOD + 6, src: "sfxWipe", vol: 0.45 },
  { at: RING_IN(0), src: "sfxWhoosh", vol: 0.3 },
  ...[0, 2, 4, 6].map((i): Cue => ({ at: POP + i * 5, src: "sfxPop", vol: 0.7 })),
];
