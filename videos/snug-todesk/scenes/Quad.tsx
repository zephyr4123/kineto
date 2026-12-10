// 第 7 镜 其余四项免费功能（第 60–64 拍）：镜头卡 quad-split-parallel-scenes——硬切成 2×2 四宫格，四格各跑一个微场景，
// 关键动作互相错开 6–12 帧、从不齐动，靠并行密度把四个功能一口气交代完；四格按明度做棋盘交错，格间 8px 深缝 + 圆角。
// 正中一枚「免费」圆章压住十字缝。退场时四格各自往外角飞散（inCubic），露出底下的年末限免。
// 参照 video-shotcraft demos/rhythm/quad-split-parallel-scenes（Apache-2.0）；四个图形都是通用外形，不画真实 App。
import { AbsoluteFill } from "remotion";
import { Wallpaper } from "../components/desk";
import { useG } from "../components/planes";
import { EASE, mix, ramp } from "../components/shotcraft";
import { B, beat, C, H, SANS, W } from "../theme";
import type { Cue } from "../components/sfx";

export const QUAD_FROM = beat(B.quad);
export const QUAD_LEN = beat(B.unlock) + 30 - QUAD_FROM;
const Q = QUAD_FROM;
const OUT = beat(B.unlock) - 4;
const OUT_DUR = 24;

const G = 8;
const QW = (W - 3 * G) / 2;
const QH = (H - 3 * G) / 2;

const Label: React.FC<{ text: string; color: string; g: number; at: number }> = ({ text, color, g, at }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: QH - 190, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 52, color, letterSpacing: "0.02em", whiteSpace: "nowrap", opacity: ramp(g, at, 14, EASE.out), transform: `translateY(${mix(20, 0, ramp(g, at, 18, EASE.snappy)).toFixed(1)}px)` }}>
    {text}
  </div>
);

/** 小窗模式：手机里的远程桌面缩成右上角一个浮窗，露出手机主屏 */
const MiniWindow: React.FC<{ g: number }> = ({ g }) => {
  const k = ramp(g, Q + 8, 30, EASE.snappy);
  const pw = 300;
  const ph = 600;
  const x0 = (QW - pw) / 2;
  const y0 = 90;
  const win = { x: mix(0, pw - 158, k), y: mix(0, 54, k), w: mix(pw, 140, k), h: mix(ph, 96, k) };
  return (
    <>
      <div style={{ position: "absolute", left: x0 - 10, top: y0 - 10, width: pw + 20, height: ph + 20, borderRadius: 52, background: "#0A0D14" }} />
      <div style={{ position: "absolute", left: x0, top: y0, width: pw, height: ph, borderRadius: 44, overflow: "hidden", background: "#DDE6F3" }}>
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 30 + (i % 4) * 64, top: 110 + Math.floor(i / 4) * 80, width: 46, height: 46, borderRadius: 12, background: ["#9DB8E8", "#B8CCEC", "#7FA6E6", "#C9D7EE"][(i * 7) % 4] }} />
        ))}
        <div style={{ position: "absolute", left: win.x, top: win.y, width: win.w, height: win.h, borderRadius: mix(0, 14, k), overflow: "hidden", boxShadow: `0 ${10 * k}px ${24 * k}px rgba(10,30,70,${0.3 * k})` }}>
          <Wallpaper w={win.w} h={win.h} menu={false} />
          <div style={{ position: "absolute", left: win.w * 0.2, top: win.h * 0.3, width: win.w * 0.6, height: win.h * 0.4, borderRadius: 6 * (1 - k) + 3, background: "#FFFFFF" }} />
        </div>
      </div>
    </>
  );
};

/** 移动端屏幕共享：手机上的画面顺着一串点传上去，出现在显示器上 */
const SharedScreen: React.FC<{ g: number }> = ({ g }) => {
  const show = ramp(g, Q + 26, 18, EASE.out);
  const card = (w: number, h: number) => (
    <div style={{ width: w, height: h, borderRadius: w * 0.05, overflow: "hidden", background: "#FFFFFF", position: "relative" }}>
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: h * 0.52, background: `linear-gradient(135deg, ${C.cyan}, ${C.blue})` }} />
      <div style={{ position: "absolute", left: w * 0.1, top: h * 0.62, width: w * 0.7, height: h * 0.08, borderRadius: 4, background: "#D5DDEA" }} />
      <div style={{ position: "absolute", left: w * 0.1, top: h * 0.76, width: w * 0.48, height: h * 0.08, borderRadius: 4, background: "#E3E8F0" }} />
    </div>
  );
  const mon = { x: (QW - 400) / 2, y: 70, w: 400, h: 250 };
  const ph = { x: (QW - 150) / 2, y: 470, w: 150, h: 300 };
  return (
    <>
      <div style={{ position: "absolute", left: mon.x - 12, top: mon.y - 12, width: mon.w + 24, height: mon.h + 24, borderRadius: 18, background: "#FFFFFF" }} />
      <div style={{ position: "absolute", left: mon.x, top: mon.y, width: mon.w, height: mon.h, borderRadius: 8, background: "#0A1220", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ opacity: show, transform: `scale(${mix(0.6, 1, show).toFixed(3)})` }}>{card(150, 230)}</div>
      </div>
      <div style={{ position: "absolute", left: QW / 2 - 50, top: mon.y + mon.h + 12, width: 100, height: 14, borderRadius: 7, background: "#FFFFFF" }} />
      {Array.from({ length: 4 }, (_, i) => {
        const t = ((g - Q - 10) / 22 + i / 4) % 1;
        const on = g > Q + 10 ? 1 : 0;
        return <div key={i} style={{ position: "absolute", left: QW / 2 - 8, top: mix(ph.y - 20, mon.y + mon.h + 40, t), width: 16, height: 16, borderRadius: 8, background: C.cyan, opacity: on * Math.sin(t * Math.PI) }} />;
      })}
      <div style={{ position: "absolute", left: ph.x - 8, top: ph.y - 8, width: ph.w + 16, height: ph.h + 16, borderRadius: 30, background: "#FFFFFF" }} />
      <div style={{ position: "absolute", left: ph.x, top: ph.y }}>{card(ph.w, ph.h)}</div>
    </>
  );
};

/** 远程开机：按下电源键，黑着的显示器亮起来 */
const PowerOn: React.FC<{ g: number }> = ({ g }) => {
  const press = g >= Q + 20 && g < Q + 28 ? Math.sin(((g - Q - 20) / 8) * Math.PI) : 0;
  const lit = ramp(g, Q + 26, 20, EASE.out);
  const ripple = ramp(g, Q + 22, 26, EASE.out);
  const mon = { x: (QW - 400) / 2, y: 90, w: 400, h: 250 };
  return (
    <>
      <div style={{ position: "absolute", left: mon.x - 12, top: mon.y - 12, width: mon.w + 24, height: mon.h + 24, borderRadius: 18, background: "#FFFFFF" }} />
      <div style={{ position: "absolute", left: mon.x, top: mon.y, width: mon.w, height: mon.h, borderRadius: 8, background: "#05070B", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: lit }}>
          <Wallpaper w={mon.w} h={mon.h} />
        </div>
      </div>
      <div style={{ position: "absolute", left: QW / 2 - 12, top: mon.y + mon.h + 12, width: 24, height: 40, background: "#FFFFFF" }} />
      <div style={{ position: "absolute", left: QW / 2 - 70, top: mon.y + mon.h + 48, width: 140, height: 16, borderRadius: 8, background: "#FFFFFF" }} />
      {ripple > 0 && ripple < 1 ? <div style={{ position: "absolute", left: QW / 2 - 140 * mix(0.6, 1.3, ripple), top: 610 - 140 * mix(0.6, 1.3, ripple), width: 280 * mix(0.6, 1.3, ripple), height: 280 * mix(0.6, 1.3, ripple), borderRadius: "50%", border: "5px solid #FFFFFF", opacity: 1 - ripple }} /> : null}
      <div style={{ position: "absolute", left: QW / 2 - 84, top: 526, width: 168, height: 168, borderRadius: "50%", background: "#FFFFFF", transform: `scale(${(1 - 0.12 * press).toFixed(3)})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={86} height={86} viewBox="0 0 24 24" fill="none" stroke={lit > 0.5 ? C.blue : C.ink} strokeWidth={2.6} strokeLinecap="round">
          <path d="M7.5 6.3a7.5 7.5 0 1 0 9 0" />
          <path d="M12 3v8" />
        </svg>
      </div>
    </>
  );
};

/** 麦克风映射：手机麦克风的声音一圈圈传到电脑，电脑屏上的声波跟着跳 */
const MicMap: React.FC<{ g: number }> = ({ g }) => {
  const on = ramp(g, Q + 30, 12, EASE.out);
  const lap = { x: (QW - 380) / 2, y: 100, w: 380, h: 240 };
  return (
    <>
      <div style={{ position: "absolute", left: lap.x - 12, top: lap.y - 12, width: lap.w + 24, height: lap.h + 20, borderRadius: "16px 16px 4px 4px", background: "#FFFFFF" }} />
      <div style={{ position: "absolute", left: lap.x, top: lap.y, width: lap.w, height: lap.h, borderRadius: 6, background: "#0A1220", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        {Array.from({ length: 11 }, (_, i) => {
          const amp = on * (0.25 + 0.75 * Math.abs(Math.sin((g - Q) * 0.21 + i * 0.9) * Math.sin((g - Q) * 0.07 + i)));
          return <div key={i} style={{ width: 14, height: 18 + 150 * amp, borderRadius: 7, background: i % 3 === 1 ? C.cyan : "#FFFFFF" }} />;
        })}
      </div>
      <div style={{ position: "absolute", left: lap.x - 40, top: lap.y + lap.h + 8, width: lap.w + 80, height: 20, borderRadius: "4px 4px 14px 14px", background: "#FFFFFF" }} />
      {[0, 1, 2].map((i) => {
        const t = (((g - Q - 30) / 30 + i / 3) % 1 + 1) % 1;
        return g > Q + 30 ? <div key={i} style={{ position: "absolute", left: QW / 2 - mix(70, 210, t), top: 610 - mix(70, 210, t), width: mix(140, 420, t), height: mix(140, 420, t), borderRadius: "50%", border: `6px solid ${C.ink}`, opacity: (1 - t) * 0.5, clipPath: "inset(0 0 55% 0)" }} /> : null;
      })}
      <div style={{ position: "absolute", left: QW / 2 - 84, top: 526, width: 168, height: 168, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={86} height={86} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round">
          <rect x="9" y="2.5" width="6" height="11" rx="3" fill={C.ink} />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
          <path d="M12 17.5V21" />
        </svg>
      </div>
    </>
  );
};

const CELLS = [
  { bg: C.paper, ink: C.ink, name: "小窗模式", Body: MiniWindow, label: Q + 4, dir: [-1, -1] },
  { bg: C.deep, ink: C.onDark, name: "移动端屏幕共享", Body: SharedScreen, label: Q + 10, dir: [1, -1] },
  { bg: C.blue, ink: C.onDark, name: "远程开机", Body: PowerOn, label: Q + 16, dir: [-1, 1] },
  { bg: C.cyan, ink: C.ink, name: "麦克风映射", Body: MicMap, label: Q + 22, dir: [1, 1] },
] as const;

export const Quad: React.FC = () => {
  const g = useG(QUAD_FROM);
  const out = ramp(g, OUT, OUT_DUR, EASE.inCubic);
  const badge = ramp(g, Q + 2, 22, EASE.outBack) * (1 - ramp(g, OUT - 6, 12, EASE.inCubic));
  return (
    <AbsoluteFill style={{ background: out > 0 ? "transparent" : C.ink }}>
      {CELLS.map((c, i) => {
        const x = G + (i % 2) * (QW + G);
        const y = G + Math.floor(i / 2) * (QH + G);
        const dx = c.dir[0] * out * 700;
        const dy = c.dir[1] * out * 1000;
        return (
          <div key={c.name} style={{ position: "absolute", left: x, top: y, width: QW, height: QH, borderRadius: 22, overflow: "hidden", background: c.bg, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${(c.dir[0] * c.dir[1] * out * 8).toFixed(2)}deg)` }}>
            <c.Body g={g} />
            <Label text={c.name} color={c.ink} g={g} at={c.label} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: W / 2 - 104, top: H / 2 - 104, width: 208, height: 208, borderRadius: "50%", background: "#FFFFFF", border: `8px solid ${C.ink}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${badge.toFixed(4)}) rotate(-10deg)` }}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.blue }}>免费</span>
      </div>
    </AbsoluteFill>
  );
};

/** 硬切进四格一声快门，「免费」章盖下，四格各自的关键动作错拍发声，飞散一声嗖 */
export const QUAD_SFX: readonly Cue[] = [
  { at: Q, src: "sfxShutter", vol: 0.35 },
  { at: Q + 10, src: "sfxThump", vol: 0.4 },
  { at: Q + 12, src: "sfxWhooshShort", vol: 0.2 },
  { at: Q + 20, src: "sfxClick", vol: 1 },
  { at: Q + 26, src: "sfxPop", vol: 0.7 },
  { at: OUT + 12, src: "sfxWhoosh", vol: 0.45 },
];
