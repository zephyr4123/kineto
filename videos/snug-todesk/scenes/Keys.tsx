// 第 9 镜 移动端外接键鼠（第 68–76 拍；功能名照 ToDesk 对接人给的叫法，原为「外设键鼠」）：横放在支架上的手机，键盘、鼠标从上方落到桌面上接好（element-body-moves 的接触影：
// 悬空时影子大而淡、落地时收紧变实，落地有一下回弹），敲的字一个个落进手机里的远程 Mac，鼠标一推，远程的指针跟着去点「保存」。
// 最后键鼠收走、支架淡掉，手机转成竖拿、放大到下一镜的位置，屏幕换成 ToDesk 实录的第一帧——桌面挤在中间一条（接 J3）。
// 进场：一道斜切的边带着青、蓝两条色带从左扫到右，把上一镜（年末限免）推走，斜边角度取自 ToDesk 图标的斜色板。
// 参照 video-shotcraft demos/ui-entrance/element-body-moves（Apache-2.0）。键盘、鼠标、支架是通用外形。
import { Video } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { Landscape, LH, LW, Phone } from "../../../engine/snug/phone";
import { assets } from "../assets.gen";
import { Cursor, Wallpaper } from "../components/desk";
import { PHONE_J3, REC_SQUEEZE } from "../components/todesk";
import { Ambient } from "../components/ambient";
import { useG } from "../components/planes";
import { EASE, mix, ramp, rand, softShadow } from "../components/shotcraft";
import { B, beat, C, FPS, H, SANS, W } from "../theme";
import type { Cue } from "../components/sfx";

export const KEYS_FROM = beat(B.keys) - 8;
export const KEYS_LEN = beat(B.squeeze) + 2 - KEYS_FROM;

const WIPE = beat(B.keys) - 6;
const WIPE_DUR = 24;
const LAND_KB = beat(69);
const LAND_MS = beat(69.6);
const TYPE0 = beat(70);
const TYPE_STEP = 5;
const LINES = ["周会纪要", "1. 新版本本周发布", "2. 移动端支持外接键鼠"];
const TEXT = LINES.join("\n");
const TYPE_END = TYPE0 + TEXT.replace(/\n/g, "").length * TYPE_STEP;
const MOUSE = TYPE_END + 8;
const CLICK = MOUSE + 26;
const HINGE = beat(74.7);
const HINGE_DUR = beat(B.squeeze) - HINGE;

const PH0 = { x: 540, y: 760, s: 0.92 };

// ── 键盘：五排键，最后一排是空格 ──
const KB = { x: 450, y: 1300, w: 760, h: 270 };
const ROWS = [14, 14, 13, 12, 0];
type Key = { x: number; y: number; w: number; h: number };
const KEYS: Key[] = (() => {
  const pad = 22;
  const gap = 8;
  const kh = (KB.h - pad * 2 - gap * 4) / 5;
  const out: Key[] = [];
  ROWS.forEach((n, r) => {
    const y = pad + r * (kh + gap);
    if (n === 0) {
      out.push({ x: pad + 150, y, w: KB.w - pad * 2 - 300, h: kh });
      return;
    }
    const kw = (KB.w - pad * 2 - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) out.push({ x: pad + i * (kw + gap), y, w: kw, h: kh });
  });
  return out;
})();

const Keyboard: React.FC<{ g: number; hot: number }> = ({ g, hot }) => (
  <div style={{ position: "relative", width: KB.w, height: KB.h, borderRadius: 26, background: "linear-gradient(180deg, #F6F7FA, #DCE0E7)", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.9), inset 0 -3px 0 rgba(0,0,0,0.06)" }}>
    {KEYS.map((k, i) => {
      const on = i === hot && g >= TYPE0 && g < TYPE_END;
      return <div key={i} style={{ position: "absolute", left: k.x, top: k.y + (on ? 2 : 0), width: k.w, height: k.h, borderRadius: 8, background: on ? C.blue : "#FFFFFF", boxShadow: on ? "none" : "0 2px 0 rgba(10,18,32,0.14)" }} />;
    })}
  </div>
);

const Mouse: React.FC = () => (
  <div style={{ position: "relative", width: 124, height: 212, borderRadius: 62, background: "linear-gradient(160deg, #FFFFFF, #DCE0E7)", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.9)" }}>
    <div style={{ position: "absolute", left: 61, top: 14, width: 2, height: 60, background: "rgba(10,18,32,0.12)" }} />
  </div>
);

/** 落桌：悬空（抬高、放大、影子大而淡）→ 落地收紧，落地后回弹一下 */
const drop = (g: number, at: number) => {
  const t = ramp(g, at - 22, 22, EASE.inCubic);
  const bounce = g >= at && g < at + 16 ? Math.sin(((g - at) / 16) * Math.PI) * 0.35 : 0;
  const lift = 1 - t + bounce * 0.12;
  return { y: -120 * lift, s: 1 + 0.06 * lift, shadowBlur: 20 + 70 * lift, shadowA: 0.24 - 0.14 * lift, op: ramp(g, at - 26, 8, EASE.out) };
};

/** 手机里的远程 Mac：壁纸 + 一个文档窗口，字一个个落进去 */
const Remote: React.FC<{ g: number }> = ({ g }) => {
  const n = Math.max(0, Math.floor((g - TYPE0) / TYPE_STEP) + 1);
  let left = g < TYPE0 ? 0 : n;
  const shown = LINES.map((l) => {
    const s = l.slice(0, Math.max(0, left));
    left -= l.length;
    return s;
  });
  const mv = ramp(g, MOUSE, 24, EASE.swift);
  const cur = { x: mix(700, 610, mv), y: mix(330, 364, mv) };
  const flash = g >= CLICK && g < CLICK + 10 ? 1 : 0;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Wallpaper w={LW} h={LH} />
      <div style={{ position: "absolute", left: 220, top: 66, width: 516, height: 330, borderRadius: 14, background: "#FFFFFF", boxShadow: "0 12px 30px rgba(10,30,70,0.22)", overflow: "hidden" }}>
        <div style={{ height: 34, background: "#F2F4F8", display: "flex", alignItems: "center", gap: 7, paddingLeft: 12 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <div key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />
          ))}
        </div>
        <div style={{ padding: "18px 26px", fontFamily: SANS, color: C.ink, whiteSpace: "pre" }}>
          {shown.map((s, i) => (
            <div key={i} style={{ fontSize: i === 0 ? 30 : 23, fontWeight: i === 0 ? 800 : 500, lineHeight: i === 0 ? "44px" : "38px", minHeight: i === 0 ? 44 : 38 }}>
              {s}
              {g >= TYPE0 && g < TYPE_END + 20 && s.length < LINES[i].length && s.length > 0 ? <span style={{ display: "inline-block", width: 2, height: "1em", background: C.blue, verticalAlign: "-0.12em" }} /> : null}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", right: 22, bottom: 18, padding: "8px 22px", borderRadius: 10, background: flash ? C.deep : C.blue, color: "#FFFFFF", fontFamily: SANS, fontWeight: 700, fontSize: 20 }}>保存</div>
      </div>
      <Cursor x={cur.x} y={cur.y} size={24} press={flash} />
    </div>
  );
};

export const Keys: React.FC = () => {
  const g = useG(KEYS_FROM);
  const wipe = ramp(g, WIPE, WIPE_DUR, EASE.smooth);
  const edge = mix(-600, W + 600, wipe);
  const tilt = 520;
  const hinge = ramp(g, HINGE, HINGE_DUR, EASE.smooth);
  const away = ramp(g, HINGE - 4, 20, EASE.inCubic);
  const kb = drop(g, LAND_KB);
  const ms = drop(g, LAND_MS);
  const typedCount = Math.floor((g - TYPE0) / TYPE_STEP);
  const hot = Math.floor(rand(typedCount * 7.3 + 1) * (KEYS.length - 1));
  const msMove = ramp(g, MOUSE, 24, EASE.swift);
  const ph = { x: mix(PH0.x, PHONE_J3.x, hinge), y: mix(PH0.y, PHONE_J3.y, hinge), s: mix(PH0.s, PHONE_J3.s, hinge) };
  const rot = mix(-90, 0, hinge);
  const portrait = ramp(g, HINGE + 6, 18, EASE.out);
  const title = ramp(g, beat(68.3), 24, EASE.out) * (1 - away);
  const tag = ramp(g, beat(68.6), 24, EASE.outBack) * (1 - away);
  const bg = hinge;
  return (
    <>
    <AbsoluteFill style={{ clipPath: wipe < 1 ? `polygon(-2000px 0, ${edge + tilt}px 0, ${edge - tilt}px ${H}px, -2000px ${H}px)` : undefined }}>
      <AbsoluteFill style={{ background: C.paper }} />
      <Ambient g={g} t0={KEYS_FROM} tone="paper" angle={24} flip />
      <AbsoluteFill style={{ background: C.ink, opacity: bg }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", alignItems: "center", gap: 28, opacity: title, transform: `translateY(${mix(30, 0, title).toFixed(1)}px)` }}>
        {/* 七个字比别章的标题长，字号从 128 收到 104，连「免费」角标一行放得下 */}
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 104, color: C.ink, letterSpacing: "0.04em", whiteSpace: "nowrap" }}>移动端外接键鼠</span>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.onDark, background: C.blue, borderRadius: 22, padding: "8px 26px", transform: `scale(${tag.toFixed(4)}) rotate(-6deg)` }}>免费</span>
      </div>
      {/* 支架 */}
      <div style={{ opacity: 1 - away }}>
        <div style={{ position: "absolute", left: PH0.x - 26, top: 930, width: 52, height: 110, borderRadius: 10, background: "linear-gradient(90deg, #BFC5CF, #DDE1E8)" }} />
        <div style={{ position: "absolute", left: PH0.x - 190, top: 1030, width: 380, height: 30, borderRadius: 15, background: "linear-gradient(180deg, #E3E6EC, #B9BFC9)", boxShadow: softShadow(10) }} />
      </div>
      {/* 键盘、鼠标 */}
      <div style={{ position: "absolute", left: KB.x - KB.w / 2, top: KB.y - KB.h / 2 + away * 700, opacity: kb.op * (1 - away) }}>
        <div style={{ position: "absolute", left: 20, right: 20, top: KB.h - 30, height: 40, borderRadius: "50%", background: `rgba(10,18,32,${kb.shadowA.toFixed(3)})`, filter: `blur(${kb.shadowBlur.toFixed(1)}px)` }} />
        <div style={{ transform: `translateY(${kb.y.toFixed(1)}px) scale(${kb.s.toFixed(4)})` }}>
          <Keyboard g={g} hot={hot} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 935 - 62 - msMove * 26, top: 1300 - 106 - msMove * 18 + away * 700, opacity: ms.op * (1 - away) }}>
        <div style={{ position: "absolute", left: 10, right: 10, top: 180, height: 40, borderRadius: "50%", background: `rgba(10,18,32,${ms.shadowA.toFixed(3)})`, filter: `blur(${(ms.shadowBlur * 0.7).toFixed(1)}px)` }} />
        <div style={{ transform: `translateY(${ms.y.toFixed(1)}px) scale(${ms.s.toFixed(4)})` }}>
          <Mouse />
        </div>
      </div>
      {/* 手机 */}
      <Phone x={ph.x} y={ph.y} scale={ph.s} rotate={rot} bar={false} ink="light">
        <Landscape opacity={1 - portrait}>
          <Remote g={g} />
        </Landscape>
        {portrait > 0 ? (
          <div style={{ position: "absolute", inset: 0, opacity: portrait }}>
            <Video src={staticFile(assets.recTodesk)} trimBefore={Math.round(REC_SQUEEZE * FPS)} playbackRate={0.05} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} objectFit="fill" />
          </div>
        ) : null}
      </Phone>
    </AbsoluteFill>
      {/* 斜切边上的两条色带：画在裁切层外面，压在新旧两场的交界上 */}
      {wipe > 0 && wipe < 1 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <polygon points={`${edge + tilt},0 ${edge + tilt + 60},0 ${edge - tilt + 60},${H} ${edge - tilt},${H}`} fill={C.blue} />
          <polygon points={`${edge + tilt - 40},0 ${edge + tilt + 10},0 ${edge - tilt + 10},${H} ${edge - tilt - 40},${H}`} fill={C.cyan} style={{ mixBlendMode: "multiply" }} />
        </svg>
      ) : null}
    </>
  );
};

/** 斜切边扫过一声、键盘鼠标落桌、逐字敲键（两种键声交替）、点「保存」、手机竖起来一声嗖 */
export const KEYS_SFX: readonly Cue[] = [
  { at: WIPE + 12, src: "sfxWipe", vol: 0.45 },
  { at: LAND_KB, src: "sfxThump", vol: 0.6 },
  { at: LAND_MS, src: "sfxThump", vol: 0.3 },
  ...Array.from({ length: TEXT.replace(/\n/g, "").length }, (_, i): Cue => ({ at: TYPE0 + i * TYPE_STEP, src: i % 2 ? "sfxType2" : "sfxType1", vol: 0.25 })),
  { at: CLICK, src: "sfxClick", vol: 1 },
  { at: HINGE + 30, src: "sfxWhoosh", vol: 0.4 },
];
