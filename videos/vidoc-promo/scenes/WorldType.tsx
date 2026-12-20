import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { MARK } from "../components/Brand";
import { Cell } from "../components/Cell";
import { Cursor } from "../components/Cursor";
import { Cmd, Num, Rise } from "../components/type";
import { at, B, C, clamp01, ease, H, hit, KAI, mix, MONO, SOFT, W } from "../theme";
import { camAt, cameraFor, colX, FLY, GATE_Y, PHRASES, project, ROW_Y, RUN, runCursor, sideAt, srcAt } from "./world-model";

// 长镜头上的字与交互。题固定在左下、命令固定在右下，画面是主角；刻度、台词跟着空间走。

const FILE = "zhandi1.mp4";
const BASE = 64; // 题与命令离底边的距离

// ───────── 散开：现状 ─────────
const PAINS = [["没有方向", 20], ["细节靠猜", 24], ["帧图散落", 28]] as const;
const Pains: React.FC<{ b: number }> = ({ b }) => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    <div style={{ position: "absolute", top: 336 }}><Rise text="Agent 看视频" b={b} on={17.6} off={30.6} size={88} /></div>
    {PAINS.map(([t, on]) => <div key={t} style={{ position: "absolute", top: 462 }}><Rise text={t} b={b} on={on} off={on + (on === 28 ? 2.6 : 3.3)} size={190} gap={0.11} /></div>)}
  </AbsoluteFill>
);

// ───────── 五帧收成标志 ─────────
const MARK_W = 560;
const CELLS = [{ src: assets.atlasMain, cols: 8, rows: 7, cell: 5 }, { src: assets.atlasMix, cols: 8, rows: 8, cell: 46 }, { src: assets.atlasMain, cols: 8, rows: 7, cell: 22 }, { src: assets.atlasMix, cols: 8, rows: 8, cell: 60 }, { src: assets.atlasMix, cols: 8, rows: 8, cell: 12 }];
const STARTS = [[-260, 980], [330, -260], [1010, 1330], [2120, 200], [2180, 1120]] as const;

const Logo: React.FC<{ b: number }> = ({ b }) => {
  const small = at(b, 39.3, 1.6, ease.inOut), out = at(b, 47.1, 1.2, ease.in);
  const k = MARK_W / MARK.w;
  return (
    <AbsoluteFill style={{ transform: `translateY(${-small * 178 - out * 420}px) scale(${1 - small * 0.48})`, transformOrigin: "50% 42%", opacity: 1 - out }}>
      {MARK.dots.map(([cx, cy, o], i) => {
        const on = B.logo - 1.45 + i * 0.2;
        const p = at(b, on, 1.6, ease.inOut), c = at(b, on + 0.7, 1, ease.inOut), tint = at(b, B.logo + 0.35 + i * 0.16, 1.5, ease.soft);
        const x1 = W / 2 - MARK_W / 2 + cx * k, y1 = 212 + cy * k, d = MARK.r * 2 * k;
        const w = mix(460, d, c), h = mix(259, d, c);
        const x = mix(STARTS[i][0], x1, p), y = mix(STARTS[i][1], y1, p) - Math.sin(p * Math.PI) * 60;
        const pop = 1 + 0.07 * hit(b, B.logo + 0.35 + i * 0.16, 0.35);
        if (b < on) return null;
        return (
          <div key={i} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: mix(10, d / 2, c), overflow: "hidden", opacity: mix(1, o, tint), transform: `rotate(${(1 - p) * (i % 2 ? 26 : -22)}deg) scale(${pop})`, boxShadow: `0 24px 60px rgba(20,18,16,${0.34 * (1 - tint)})` }}>
            <Cell {...CELLS[i]} w={w} h={h} />
            <AbsoluteFill style={{ background: C.blue, opacity: tint }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 590, width: W, display: "flex", justifyContent: "center", overflow: "hidden", height: 190 }}>
        {[..."vidoc"].map((ch, i) => (
          <span key={i} style={{ ...SOFT, fontSize: 178, lineHeight: "178px", fontWeight: 640, letterSpacing: "-0.035em", color: C.ink, transform: `translateY(${(1 - at(b, 33.6 + i * 0.1, 1.3)) * 115}%)` }}>{ch}</span>
        ))}
      </div>
      <div style={{ position: "absolute", top: 808, width: W, display: "flex", justifyContent: "center" }}><Rise text="Agent 视频精读" b={b} on={35.6} off={39.2} size={72} color={C.ink} /></div>
    </AbsoluteFill>
  );
};

// ───────── Agent 输入框 ─────────
const ASK = `用 vidoc 拆解 ${FILE}，逆向出提示词`;
const Ask: React.FC<{ b: number }> = ({ b }) => {
  const inn = at(b, 40, 1.4), out = at(b, 47.15, 0.9, ease.in), press = hit(b, 47, 0.25);
  if (b < 40) return null;
  const n = Math.round(at(b, 41.2, 4.4, ease.line) * [...ASK].length);
  const line = (bottom: boolean): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, height: 3, [bottom ? "bottom" : "top"]: 0, background: press > 0.05 ? C.blue : C.ink, opacity: 0.85, transform: `scaleX(${inn})` });
  const typed = [...ASK].slice(0, n).join("");
  return (
    <div style={{ position: "absolute", left: 270, width: 1380, top: 640, height: 168, opacity: 1 - out, transform: `translateY(${out * 60}px) scale(${1 - press * 0.012})` }}>
      <div style={line(false)} /><div style={line(true)} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 30, paddingLeft: 18, opacity: clamp01(inn * 1.6) }}>
        <span style={{ fontFamily: MONO, fontSize: 56, fontWeight: 700, color: C.blue }}>❯</span>
        <span style={{ fontFamily: `"Mona Sans Mono", "LXGW WenKai"`, fontSize: 52, color: C.ink, whiteSpace: "pre", display: "flex", alignItems: "center" }}>
          {typed.split(/(vidoc|zhandi1\.mp4)/).map((s, i) => <span key={i} style={i % 2 ? { fontWeight: 700, color: s === "vidoc" ? C.blue : C.ink } : undefined}>{s}</span>)}
          <span style={{ display: "inline-block", width: 26, height: 58, marginLeft: 6, background: C.ink, opacity: b < 41.2 || (b > 45.6 && b < 47) ? (Math.floor(b * 2) % 2 ? 0.15 : 1) : b > 47 ? 0 : 1 }} />
        </span>
      </div>
    </div>
  );
};

// ───────── 时间刻度 ─────────
const clock = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;
const Ruler: React.FC<{ b: number }> = ({ b }) => {
  if (b < B.browse + 0.6 || b > B.frame + 1.4) return null;
  const cam = cameraFor(camAt(b));
  const inn = at(b, B.browse + 0.9, 1) * (1 - at(b, B.frame + 0.1, 0.9, ease.line));
  return (
    <>
      {Array.from({ length: 56 }, (_, i) => {
        const p = project(cam, colX(i), ROW_Y - 0.5, 0);
        const pitch = p.size * 1.7, ten = i % 10 === 0, a = (ten ? 1 : clamp01((pitch - 130) / 60)) * inn;
        if (a < 0.02 || p.x < -80 || p.x > W + 80) return null;
        const size = Math.max(30, Math.min(44, pitch * 0.17));
        return (
          <div key={i} style={{ position: "absolute", left: p.x, top: p.y + 10, opacity: a }}>
            <div style={{ position: "absolute", left: -1.5, top: 0, width: 3, height: 16, background: C.blue, opacity: ten ? 1 : 0.4 }} />
            <Num size={size} color={ten ? C.blue : C.inkSub} style={{ position: "absolute", top: 24, transform: "translateX(-50%)" }}>{clock(i)}</Num>
          </div>
        );
      })}
    </>
  );
};

// ───────── 裁切 ─────────
/** 裁切区，占画面的比例：「無畏艦」标签与舰桥 */
const CROP = { x0: 0.255, y0: 0.27, x1: 0.49, y1: 0.47 };
const Crop: React.FC<{ b: number }> = ({ b }) => {
  if (b < 66 || b > B.run + 0.4) return null;
  const drag = at(b, 67, 1.5, ease.inOut), lift = at(b, 68.9, 1.3, ease.inOut), back = at(b, B.run - 0.75, 0.75, ease.in);
  const x0 = CROP.x0 * W, y0 = CROP.y0 * H, x1 = mix(x0, CROP.x1 * W, drag), y1 = mix(y0, CROP.y1 * H, drag);
  const cw = (CROP.x1 - CROP.x0) * W, ch = (CROP.y1 - CROP.y0) * H, up = lift * (1 - back);
  const k = mix(1, 2.42 + 0.05 * Math.max(0, b - 69.6), up), cx = mix(x0 + cw / 2, W / 2, up), cy = mix(y0 + ch / 2, 500, up);
  const enter = at(b, 66.1, 0.95, ease.soft), leave = at(b, 69.3, 1, ease.in);
  const mx = b < 67 ? mix(760, x0, enter) : x1 + leave * 260, my = b < 67 ? mix(1150, y0, enter) : y1 + leave * 620;
  const shade = Math.max(at(b, 67, 0.6) * 0.42, up * 0.72) * (1 - back);
  return (
    <AbsoluteFill>
      {b >= 67 && lift === 0 ? (
        <div style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, outline: `3px solid ${C.white}`, boxShadow: `0 0 0 4000px rgba(10,10,12,${shade})` }} />
      ) : null}
      {lift > 0 ? (
        <>
          <AbsoluteFill style={{ background: "#0A0A0C", opacity: shade }} />
          <div style={{ position: "absolute", left: cx, top: cy, width: cw, height: ch, transform: `translate(-50%,-50%) scale(${k})`, overflow: "hidden", outline: `${3 / k}px solid ${C.white}`, boxShadow: `0 ${16 * up}px ${40 * up}px rgba(0,0,0,.6)`, opacity: 1 - at(b, B.run - 0.1, 0.3, ease.line) }}>
            <Img src={staticFile(assets.bf1Dreadnought)} style={{ position: "absolute", width: W, height: H, maxWidth: "none", left: -x0, top: -y0 }} />
          </div>
        </>
      ) : null}
      {b > 66 && leave < 1 ? <Cursor x={mx} y={my} press={b > 66.95 && b < 68.6 ? 1 : 0} ring={b > 67 && b < 68 ? b - 67 : 0} ringColor={C.white} /> : null}
    </AbsoluteFill>
  );
};

// ───────── 连续帧的时间码 ─────────
const RunClock: React.FC<{ b: number }> = ({ b }) => {
  const a = at(b, 74, 0.8) * (1 - at(b, 78.6, 0.6, ease.line));
  if (a <= 0) return null;
  const t = RUN + 0.5 + Math.round(runCursor(b)) / 30;
  return (
    <div style={{ position: "absolute", top: 792, width: W, textAlign: "center", opacity: a }}>
      <Num size={78} color={C.blue}>{`0:${t.toFixed(2)}`}</Num>
    </div>
  );
};

// ───────── 台词 ─────────
/** 第 t 秒对应第几拍 */
const beatOf = (t: number) => B.fly + (t - 5.5) / (60 / 130);
const Lines: React.FC<{ b: number }> = ({ b }) => {
  if (b < 83 || b > B.read) return null;
  const q = sideAt(b), cam = cameraFor(camAt(b)), s = srcAt(b), gone = at(b, B.read - 2.2, 0.8, ease.line);
  return (
    <>
      {PHRASES.map((p, i) => {
        const on = beatOf(p.t), next = i + 1 < PHRASES.length ? beatOf(PHRASES[i + 1].t) : 1e9;
        if (q < 0.5) {
          const show = Math.max(on - 0.1, 91.2);
          if (next < show + 2) return null;
          if (b < show || i === PHRASES.length - 1) return null;
          const o = at(b, Math.min(next - 0.8, on + 3.5), 0.65, ease.in);
          if (o >= 1) return null;
          const k = mix(0.72, 1, at(b, show, 0.9)) * (1 + (b - show) * 0.012) * (1 + o * 1.1);
          const words = p.en.split(" ");
          return (
            <div key={p.t} style={{ position: "absolute", top: 676, width: W, textAlign: "center", opacity: (1 - o) * (1 - clamp01(q * 4)), transform: `scale(${k})`, transformOrigin: "50% 0%" }}>
              <div style={{ ...SOFT, fontSize: p.big ? 168 : 96, fontWeight: 640, lineHeight: 1.08, letterSpacing: "-0.02em", color: p.big ? C.red : C.ink }}>
                {words.map((w, j) => <span key={j} style={{ opacity: at(b, show + j * 0.3, 0.35, ease.line) }}>{w}{j < words.length - 1 ? " " : ""}</span>)}
              </div>
              <div style={{ fontFamily: KAI, fontSize: p.big ? 64 : 54, lineHeight: 1.3, color: C.ink, opacity: at(b, show + 0.6, 0.6, ease.line) }}>{p.zh}</div>
            </div>
          );
        }
        const pt = project(cam, FLY[0], FLY[1] - 3.2, FLY[2] - (p.t - s) * 9);
        return (
          <div key={p.t} style={{ position: "absolute", left: pt.x, top: pt.y, opacity: clamp01(q * 2.4 - 1.4) * (1 - gone), whiteSpace: "nowrap" }}>
            <div style={{ position: "absolute", left: -2, top: -40, width: 3, height: 130, background: C.red }} />
            <div style={{ ...SOFT, fontSize: 44, fontWeight: 620, color: C.ink, paddingLeft: 18, lineHeight: 1.15 }}>{p.en}</div>
            <div style={{ fontFamily: KAI, fontSize: 42, color: C.ink, paddingLeft: 18, lineHeight: 1.3 }}>{p.zh}</div>
          </div>
        );
      })}
    </>
  );
};

const Playhead: React.FC<{ b: number }> = ({ b }) => {
  const q = sideAt(b), a = at(b, B.side + 2.6, 1) * (1 - at(b, B.read - 2.3, 0.6, ease.line));
  if (q < 0.8 || a <= 0) return null;
  const cam = cameraFor(camAt(b)), top = project(cam, FLY[0], GATE_Y + 1.5, FLY[2]), bot = project(cam, FLY[0], FLY[1] - 2.2, FLY[2]);
  return (
    <div style={{ position: "absolute", left: W / 2 - 2, top: top.y, width: 4, height: (bot.y - top.y) * a, background: C.red }}>
      <Num size={46} color={C.red} style={{ position: "absolute", top: -58, left: 2, transform: "translateX(-50%)", opacity: a }}>{`0:${srcAt(b).toFixed(1).padStart(4, "0")}`}</Num>
    </div>
  );
};

// ───────── 题与命令 ─────────
const TITLES: readonly { on: number; off: number; text: string; light?: boolean }[] = [
  { on: 49, off: 53.6, text: "逐秒浏览" },
  { on: 54.4, off: 63.4, text: "剧变补帧" },
  { on: 65.7, off: 68.3, text: "原画面取帧", light: true },
  { on: 69, off: 71.3, text: "局部放大", light: true },
  { on: 74, off: 78.6, text: "连续帧" },
  { on: 81.4, off: 90.4, text: "声音图表" },
  { on: 91.2, off: 102.8, text: "语音转写" },
  { on: 106, off: 109.6, text: "同一条时间轴" },
];
const CMDS = [
  { on: 49.6, off: 63.4, text: `vidoc browse ${FILE}` },
  { on: 74.5, off: 78.6, text: `vidoc frame ${FILE} 0:27.5..0:28.5` },
  { on: 82, off: 90.4, text: `vidoc audio ${FILE}` },
  { on: 92, off: 102.8, text: `vidoc speech ${FILE}` },
] as const;
const CMDS_DARK = [
  { on: 66.1, off: 68.3, text: `vidoc frame ${FILE} 0:22.5` },
  { on: 69.2, off: 71.3, text: `vidoc frame ${FILE} 0:22.5 --crop 0.255,0.27,0.49,0.47` },
] as const;

export const WorldType: React.FC<{ b: number }> = ({ b }) => (
  <AbsoluteFill>
    {b < 33 ? <Pains b={b} /> : null}
    {b > 29 && b < 48.4 ? <Logo b={b} /> : null}
    {b < 48.4 ? <Ask b={b} /> : null}
    <Ruler b={b} />
    <Crop b={b} />
    <RunClock b={b} />
    <Lines b={b} />
    <Playhead b={b} />
    {TITLES.map((t) => <Rise key={t.text} text={t.text} b={b} on={t.on} off={t.off} size={t.light ? 84 : 112} color={t.light ? C.white : C.ink} style={{ position: "absolute", left: 84, bottom: t.light ? 12 : BASE - 22 }} />)}
    <Cmd b={b} lines={CMDS} size={36} style={{ right: 84, bottom: BASE, width: "max-content", minWidth: 800 }} />
    <Cmd b={b} lines={CMDS_DARK} size={34} color={C.white} accent="#8FB0FF" style={{ right: 84, bottom: 40, minWidth: 800 }} />
  </AbsoluteFill>
);
