// 第 13 镜 落版（第 144 拍到片尾）：
//   叠印铺满：青、蓝两块斜边色板从两侧盖住三屏舞台，交叠处是两色相乘的深蓝——全片的母题第二次当转场用（第 3 镜是竖边，这里是斜边）。
//   合影：镜头卡 outro-group-photo-launch——片子里演过的东西（六个平台的设备、键盘鼠标、四个 App 图标、8 亿+、4.7 分、免费）
//     从四方带着旋转飞来，每 4 帧一个、真过冲落位，围成一圈；字标 Snug × ToDesk 逐字压印登场时它们退到后排。
//     第 156 拍（歌的最后一记鼓）字标压下：全片第 3 处整画面冲击。字标站满一秒多（R1）。
//   落版卡：合影散开，字标升到上方，两张卡依次升起：ToDesk 去哪下，Snug 的 GitHub；指针点一下 Star。
// 参照 video-shotcraft demos/outro/outro-group-photo-launch（Apache-2.0）：飞入曲线 bezier(0.34, 1.4, 0.44, 1)，帧数按 60 帧加倍。
import { AbsoluteFill, Img, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { Cursor } from "../components/desk";
import { Device, DEVICE_SIZE, OS } from "../components/os";
import { Ambient } from "../components/ambient";
import { Plane, useG } from "../components/planes";
import { bezier, EASE, mix, ramp, softShadow } from "../components/shotcraft";
import { B, beat, C, DISPLAY, END, H, MONO, REPO_URL, SANS, W } from "../theme";
import type { Cue } from "../components/sfx";

export const OUTRO_FROM = beat(B.outro) - 10;
export const OUTRO_LEN = END - OUTRO_FROM;

const FLOOD = beat(B.outro) - 8;
const CUE0 = beat(145.5);
const CUE_STEP = 4;
const FLY = 26;
const FLY_EASE = bezier(0.34, 1.4, 0.44, 1);
const ICONS_IN = beat(152);
const WORD = beat(153.5);
const SLAM = beat(B.lockup);
const SPLIT = beat(159);
const CARDS = SPLIT + 18;
const STAR = CARDS + 70;

type Item = { key: string; node: React.ReactNode; w: number; h: number };
const chip = (text: React.ReactNode, w: number) => (
  <div style={{ width: w, height: 96, borderRadius: 48, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 46, color: C.deep, whiteSpace: "nowrap" }}>{text}</div>
);
const appIcon = (src: string) => <Img src={staticFile(src)} style={{ width: 132, height: 132, borderRadius: 30, boxShadow: "0 0 0 2px rgba(255,255,255,0.2)" }} />;
const ITEMS: Item[] = [
  ...OS.map((os) => ({ key: os.key, node: <Device os={os} />, ...DEVICE_SIZE[os.device] })),
  { key: "claude", node: appIcon(assets.iconClaude), w: 132, h: 132 },
  { key: "safari", node: appIcon(assets.iconSafari), w: 132, h: 132 },
  { key: "chatgpt", node: appIcon(assets.iconChatgpt), w: 132, h: 132 },
  { key: "ghostty", node: appIcon(assets.iconGhostty), w: 132, h: 132 },
  { key: "users", node: chip("8 亿+", 230), w: 230, h: 96 },
  { key: "rating", node: chip(<><span style={{ color: "#FFB800", marginRight: 10 }}>★</span>4.7</>, 210), w: 210, h: 96 },
  { key: "free", node: chip("免费", 180), w: 180, h: 96 },
  {
    key: "keyboard",
    node: (
      <div style={{ width: 250, height: 90, borderRadius: 16, background: "#FFFFFF", display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 5, padding: 12, boxSizing: "border-box" }}>
        {Array.from({ length: 27 }, (_, i) => (
          <div key={i} style={{ borderRadius: 4, background: "#DDE3EC" }} />
        ))}
      </div>
    ),
    w: 250,
    h: 90,
  },
  { key: "mouse", node: <div style={{ width: 74, height: 124, borderRadius: 37, background: "#FFFFFF" }} />, w: 74, h: 124 },
];
// 落位：上下两道弧（椭圆的上半、下半），中间一条留给字标，不压字；交替上下排，飞来时上下两边都有动静
const TOP_N = Math.ceil(ITEMS.length / 2);
const SPOT = ITEMS.map((_, i) => {
  const top = i % 2 === 0;
  const k = Math.floor(i / 2);
  const n = top ? TOP_N : ITEMS.length - TOP_N;
  const t = n === 1 ? 0.5 : k / (n - 1);
  const a = top ? mix(Math.PI * 1.13, Math.PI * 1.87, t) : mix(Math.PI * 0.13, Math.PI * 0.87, 1 - t);
  const r = 1 + 0.06 * Math.sin(i * 2.7);
  return { x: 540 + Math.cos(a) * 420 * r, y: 900 + Math.sin(a) * 660 * r, rot: Math.sin(i * 1.9) * 8 };
});

const Flood: React.FC<{ g: number }> = ({ g }) => {
  if (g < FLOOD) return null;
  const tilt = 360;
  const c = mix(-tilt - 40, W + tilt + 40, ramp(g, FLOOD, 34, EASE.swift));
  const b = mix(W + tilt + 40, -tilt - 40, ramp(g, FLOOD + 4, 34, EASE.swift));
  // 青板：斜边左侧；蓝板：斜边右侧；两者交叠的部分画成深蓝（不靠 mix-blend，见 planes.tsx 的说明）
  const cyan = `polygon(-2000px 0, ${c + tilt}px 0, ${c - tilt}px ${H}px, -2000px ${H}px)`;
  const blue = `polygon(${b + tilt}px 0, 4000px 0, 4000px ${H}px, ${b - tilt}px ${H}px)`;
  return (
    <>
      <AbsoluteFill style={{ background: C.cyan, clipPath: cyan }} />
      <AbsoluteFill style={{ background: C.blue, clipPath: blue }} />
      <AbsoluteFill style={{ clipPath: cyan }}>
        <AbsoluteFill style={{ background: C.deep, clipPath: blue }} />
      </AbsoluteFill>
    </>
  );
};

const LOCK_Y = 900;
const Lockup: React.FC<{ g: number }> = ({ g }) => {
  const up = ramp(g, SPLIT, 40, EASE.smooth);
  const y = mix(LOCK_Y, 580, up);
  const s = mix(1, 0.78, up);
  const icon = (k: number) => ramp(g, ICONS_IN + k * 6, 26, EASE.outBack);
  const xDraw = ramp(g, ICONS_IN + 8, 20, EASE.out);
  const slam = g >= SLAM && g < SLAM + 18 ? Math.sin(((g - SLAM) / 18) * Math.PI) : 0;
  const word = (i: number) => ramp(g, WORD + i * 4, 22, EASE.out);
  const L = ["S", "n", "u", "g"];
  const R = ["T", "o", "D", "e", "s", "k"];
  const letter = (ch: string, i: number) => {
    const k = word(i);
    return (
      <span key={`${ch}${i}`} style={{ display: "inline-block", opacity: k, transform: `scale(${mix(1.6, 1, k).toFixed(3)})`, filter: `blur(${mix(6, 0, k).toFixed(1)}px)` }}>
        {ch}
      </span>
    );
  };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `translateY(${(y - LOCK_Y).toFixed(1)}px) scale(${(s * (1 - 0.04 * slam)).toFixed(4)})`, transformOrigin: `540px ${LOCK_Y}px` }}>
      <Plane x={540} y={LOCK_Y - 150} len={150} thick={34} rot={40} color={C.cyan} draw={xDraw} radius={6} />
      <Plane x={540} y={LOCK_Y - 150} len={150} thick={34} rot={-40} color={C.blue} draw={xDraw} from="end" radius={6} blend="normal" opacity={0.92} />
      {[assets.snugIcon, assets.todeskIcon].map((src, k) => (
        <Img key={src} src={staticFile(src)} style={{ position: "absolute", left: 540 + (k ? 170 : -170) - 110, top: LOCK_Y - 150 - 110, width: 220, height: 220, borderRadius: 50, boxShadow: softShadow(24, { color: "#001a44", strength: 1.2 }), transform: `scale(${icon(k).toFixed(4)})` }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: LOCK_Y + 30, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, fontFamily: DISPLAY, fontWeight: 800, fontSize: 128, color: "#FFFFFF", letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
        <span>{L.map((ch, i) => letter(ch, i))}</span>
        <span style={{ fontWeight: 600, fontSize: 96, color: C.cyan, opacity: word(4) }}>×</span>
        <span>{R.map((ch, i) => letter(ch, i + 5))}</span>
      </div>
    </div>
  );
};

const EndCard: React.FC<{ g: number; at: number; y: number; icon: string; name: string; line: string; star?: boolean }> = ({ g, at, y, icon, name, line, star }) => {
  const k = ramp(g, at, 34, EASE.out);
  const pressed = star && g >= STAR && g < STAR + 8;
  const starred = star && g >= STAR + 2;
  const pop = star && g >= STAR + 2 && g < STAR + 20 ? 1 + 0.18 * Math.sin(((g - STAR - 2) / 18) * Math.PI) : 1;
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: y, height: 236, borderRadius: 44, background: "#FFFFFF", boxShadow: softShadow(30, { color: "#001a44", strength: 1.3 }), opacity: k, transform: `translateY(${mix(80, 0, k).toFixed(1)}px)`, display: "flex", alignItems: "center", padding: "0 44px", boxSizing: "border-box", gap: 34 }}>
      <Img src={staticFile(icon)} style={{ width: 140, height: 140, borderRadius: 32, boxShadow: "0 0 0 1.5px rgba(10,18,32,0.08)" }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 64, color: C.ink, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{name}</div>
        <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 32, color: C.ink2, marginTop: 10, whiteSpace: "nowrap" }}>{line}</div>
      </div>
      {star ? (
        <div style={{ width: 92, height: 92, flexShrink: 0, borderRadius: 46, display: "flex", alignItems: "center", justifyContent: "center", background: starred ? C.blue : "#F1F3F7", fontSize: 52, transform: `scale(${pressed ? 0.9 : 1})` }}>
          <span style={{ display: "inline-block", color: starred ? "#FFD84D" : C.ink2, transform: `scale(${pop.toFixed(3)})` }}>★</span>
        </div>
      ) : null}
    </div>
  );
};

export const Outro: React.FC = () => {
  const g = useG(OUTRO_FROM);
  const back = ramp(g, WORD - 10, 30, EASE.out);
  const scatter = ramp(g, SPLIT - 4, 30, EASE.inCubic);
  const slam = g >= SLAM && g < SLAM + 16 ? 10 * Math.exp(-(g - SLAM) / 3.6) * Math.cos((g - SLAM) * 2.3) : 0;
  const cur = (() => {
    const fly = ramp(g, STAR - 34, 30, EASE.swift);
    return { x: mix(1010, 902, fly), y: mix(1900, 1412, fly) };
  })();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Flood g={g} />
      {/* 铺满以后的底：同色系色板慢慢漂（和全片的叠印母题一致） */}
      <Ambient g={g} t0={FLOOD} tone="deep" angle={-36} on={ramp(g, FLOOD + 30, 40, EASE.out)} />
      <AbsoluteFill style={{ transform: `translateY(${slam.toFixed(1)}px)` }}>
        {g >= SLAM && g < SLAM + 30 ? (
          <div style={{ position: "absolute", left: 540 - mix(120, 900, ramp(g, SLAM, 30, EASE.out)), top: LOCK_Y - 60 - mix(120, 900, ramp(g, SLAM, 30, EASE.out)), width: 2 * mix(120, 900, ramp(g, SLAM, 30, EASE.out)), height: 2 * mix(120, 900, ramp(g, SLAM, 30, EASE.out)), borderRadius: "50%", border: "6px solid rgba(255,255,255,0.6)", opacity: 1 - ramp(g, SLAM, 30, EASE.out) }} />
        ) : null}
        {ITEMS.map((it, i) => {
          const at = CUE0 + i * CUE_STEP;
          const p = ramp(g, at, FLY, FLY_EASE);
          if (g < at) return null;
          const s = SPOT[i];
          const dx = s.x - 540;
          const dy = s.y - 900;
          const far = 2.2;
          const out = scatter;
          const x = mix(540 + dx * far, s.x, p) + dx * out * 1.4;
          const y = mix(900 + dy * far, s.y, p) + dy * out * 1.4 + Math.sin((g - at) / 22 + i) * 6 * p;
          const rot = mix(s.rot + (i % 2 ? 40 : -40), s.rot, p);
          return (
            <div key={it.key} style={{ position: "absolute", left: x - it.w / 2, top: y - it.h / 2, width: it.w, height: it.h, transform: `rotate(${rot.toFixed(2)}deg) scale(${(1 - 0.12 * back).toFixed(3)})`, opacity: (1 - 0.3 * back) * (1 - out) }}>
              {it.node}
            </div>
          );
        })}
        <Lockup g={g} />
        <EndCard g={g} at={CARDS} y={1010} icon={assets.todeskIcon} name="ToDesk" line="todesk.com" />
        <EndCard g={g} at={CARDS + 12} y={1290} icon={assets.snugIcon} name="Snug" line={REPO_URL} star />
        {g >= STAR - 34 ? <Cursor x={cur.x} y={cur.y} size={56} press={g >= STAR && g < STAR + 8 ? 1 : 0} /> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 铺满一声扫过；合影每隔几个一声短嗖；字标前一道上扬，第 156 拍字标压下（全片第 3 处整画面冲击）；两张卡升起；点 Star */
export const OUTRO_SFX: readonly Cue[] = [
  { at: FLOOD + 14, src: "sfxWipe", vol: 0.5 },
  ...ITEMS.filter((_, i) => i % 3 === 0).map((_, j): Cue => ({ at: CUE0 + j * 3 * CUE_STEP + 14, src: "sfxWhooshShort", vol: 0.22 })),
  { at: ICONS_IN + 12, src: "sfxPop", vol: 0.9 },
  { at: ICONS_IN + 18, src: "sfxPop", vol: 0.8 },
  { at: SLAM, src: "sfxRiser", vol: 0.3 },
  { at: SLAM, src: "sfxHit", vol: 0.65 },
  { at: SLAM, src: "sfxSub", vol: 0.6 },
  { at: CARDS + 16, src: "sfxWhooshShort", vol: 0.3 },
  { at: CARDS + 28, src: "sfxWhooshShort", vol: 0.25 },
  { at: STAR, src: "sfxClick", vol: 1 },
  { at: STAR + 4, src: "sfxPop", vol: 1 },
];
