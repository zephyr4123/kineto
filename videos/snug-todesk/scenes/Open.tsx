// 第 1 镜 开场（第 0–16 拍）：镜头卡 brand-ink-open 的结构——先画一个记号，再逐字压印字标、打字机副标、停满一秒、上浮消散。
// 卡里的墨线十字准星换成两块叠印色板：青板、蓝板先后斜着划过整屏，交叉处相乘出深蓝，就是一个巨大的「×」；
// 然后收成字标中间那个小「×」，两边的图标弹进来，「Snug」「ToDesk」逐字压印，「适配上线」打出来。
// 参照 video-shotcraft demos/typography/brand-ink-open/BrandInkOpen.tsx（Apache-2.0），时长按 60 帧加倍、按拍子重排。
import { AbsoluteFill, Img, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { Ambient } from "../components/ambient";
import { Plane, useG } from "../components/planes";
import { EASE, mix, ramp, softShadow } from "../components/shotcraft";
import { B, beat, C, DISPLAY, SANS } from "../theme";
import type { Cue } from "../components/sfx";

export const OPEN_FROM = beat(B.open);
export const OPEN_LEN = beat(B.riso) - OPEN_FROM;

/** 字标中间那个「×」的位置和大小 */
const X_AT = { x: 540, y: 1000 };
const X_LEN = 132;
const X_THICK = 30;
/** 两块色板：大的时候铺过整屏，小的时候是「×」的两笔 */
/** 大的时候更陡（竖屏上下也铺满），收小时转到 40° */
const ANGLE_BIG = 58;
const ANGLE = 40;
const W_HALF = 540;

const WORD_L = "Snug";
const WORD_R = "ToDesk";
const KICKER = "适配上线";

export const Open: React.FC = () => {
  const g = useG(OPEN_FROM);
  // 画「×」：第一笔青板 0–2 拍长出，第二笔蓝板 2–4 拍长出（卡里准星先竖后横的节奏）
  const draw1 = ramp(g, beat(0), beat(2) - beat(0), EASE.swift);
  const draw2 = ramp(g, beat(2), beat(4) - beat(2), EASE.swift);
  // 第 6–8 拍收成字标里的小「×」
  const shrink = ramp(g, beat(6), beat(8) - beat(6), EASE.smooth);
  // 大的时候极缓地推近一点，让静止的那两拍也在呼吸
  const creep = 1 + 0.04 * ramp(g, beat(3), beat(6) - beat(3), EASE.smooth) * (1 - shrink);
  const len = mix(3600, X_LEN, shrink) * creep;
  const thick = mix(420, X_THICK, shrink) * creep;
  const cx = mix(540, X_AT.x, shrink);
  const cy = mix(960, X_AT.y, shrink);
  const rot = mix(ANGLE_BIG, ANGLE, shrink);

  // 退场：第 15 拍起 14 帧上浮 + 缩小 + 淡出，交给下一镜撞进来的标题
  const out = ramp(g, beat(14.95), 14, EASE.exit);

  // 两枚图标第 7.5 拍起从「×」两侧弹出去
  const icon = (i: number) => ramp(g, beat(7.5) + i * 4, 30, EASE.overshoot);
  // 字标逐字压印：从「×」向两边，第 i 个字 delay = 9 拍 + 4i 帧，每字 24 帧（卡里 3f/12f@30 的两倍）
  const glyph = (i: number) => ramp(g, beat(9) + i * 4, 24, EASE.out);
  // 副标打字机：第 11 拍起，每字 6 帧（卡里 3f/字@30）
  const kickStart = beat(11);
  const kickChars = Math.max(0, Math.min(KICKER.length, Math.floor((g - kickStart) / 6) + 1));
  const kickDone = kickStart + KICKER.length * 6;
  const cursorOn = g >= kickStart && (g < kickDone || (g < beat(14) && Math.floor((g - kickDone) / 16) % 2 === 0));

  const press = (ch: string, t: number, key: string) => (
    <span
      key={key}
      style={{
        display: "inline-block",
        opacity: t,
        transform: `scale(${1.6 - 0.6 * t})`,
        transformOrigin: "center bottom",
        filter: `blur(${((1 - t) * 6).toFixed(2)}px)`,
      }}
    >
      {ch}
    </span>
  );

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 1 - out, transform: `translateY(${-out * 40}px) scale(${1 - out * 0.12})`, transformOrigin: "50% 52%" }}>
        {/* 大「×」收小的同时，同角度的淡色板留在底上慢慢漂 */}
        <Ambient g={g} t0={OPEN_FROM} tone="paper" angle={ANGLE_BIG} on={shrink} />
        <Plane x={cx} y={cy} len={len} thick={thick} rot={rot} color={C.cyan} draw={draw1} from="start" />
        <Plane x={cx} y={cy} len={len} thick={thick} rot={-rot} color={C.blue} draw={draw2} from="end" />

        {/* 两枚图标：从「×」后面弹到两侧 */}
        {[assets.snugIcon, assets.todeskIcon].map((src, i) => {
          const t = icon(i);
          const side = i === 0 ? -1 : 1;
          const size = 214;
          return (
            <Img
              key={src}
              src={staticFile(src)}
              style={{
                position: "absolute",
                left: X_AT.x + side * mix(0, 170, t) - size / 2,
                top: 650 - size / 2,
                width: size,
                height: size,
                borderRadius: size * 0.225,
                opacity: Math.min(1, t * 3),
                transform: `scale(${mix(0.4, 1, t)})`,
                boxShadow: softShadow(14, { color: "#0b2a5c", strength: 0.9 }),
              }}
            />
          );
        })}

        {/* 字标：「×」两侧各一半，从中间往外逐字压印 */}
        <div
          style={{
            position: "absolute",
            top: X_AT.y - 66,
            right: W_HALF + 84,
            fontFamily: DISPLAY,
            fontWeight: 800,
            fontSize: 120,
            lineHeight: 1,
            letterSpacing: "-0.035em",
            color: C.ink,
            whiteSpace: "pre",
          }}
        >
          {WORD_L.split("").map((ch, k) => press(ch, glyph(WORD_L.length - 1 - k), `l${k}`))}
        </div>
        <div
          style={{
            position: "absolute",
            top: X_AT.y - 66,
            left: W_HALF + 84,
            fontFamily: DISPLAY,
            fontWeight: 800,
            fontSize: 120,
            lineHeight: 1,
            letterSpacing: "-0.035em",
            color: C.ink,
            whiteSpace: "pre",
          }}
        >
          {WORD_R.split("").map((ch, k) => press(ch, glyph(k), `r${k}`))}
        </div>

        {/* 副标：打字机 + 青色块光标 */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1146,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 58,
            letterSpacing: "0.34em",
            color: C.ink2,
            height: 70,
          }}
        >
          <span style={{ whiteSpace: "pre", marginLeft: "0.34em" }}>{g >= kickStart ? KICKER.slice(0, kickChars) : ""}</span>
          <span style={{ display: "inline-block", width: 10, height: 56, marginLeft: 2, background: C.cyan, opacity: cursorOn ? 1 : 0 }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 开场的音效：两块板滑进来各一声嗖、收成「×」一声短嗖、图标弹出、字标压印、「适配上线」逐字敲出，第 16 拍前一道上扬 */
export const OPEN_SFX: readonly Cue[] = [
  { at: beat(1), src: "sfxWoosh", vol: 0.45 },
  { at: beat(3), src: "sfxWoosh", vol: 0.4 },
  { at: beat(7.2), src: "sfxWhooshShort", vol: 0.45 },
  { at: beat(7.5) + 10, src: "sfxPop", vol: 1 },
  { at: beat(7.5) + 16, src: "sfxPop", vol: 0.9 },
  { at: beat(9) + 14, src: "sfxThump", vol: 0.45 },
  ...KICKER.split("").map((_, i): Cue => ({ at: beat(11) + i * 6, src: i % 2 ? "sfxType2" : "sfxType1", vol: 0.3 })),
  { at: beat(B.riso), src: "sfxRiser", vol: 0.3 },
];
