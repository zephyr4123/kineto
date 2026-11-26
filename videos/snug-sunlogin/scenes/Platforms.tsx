import { AbsoluteFill } from "remotion";
import { Glyph } from "../../../engine/Glyph";
import { backOut, easeIn, inOutQuint, outExpo, prog, punch } from "../../../engine/motion";
import { UI } from "../../../engine/speakmore/icons";
import { assets } from "../assets.gen";
import { Footage, retime } from "../components/footage";
import { type PoseKey, poseAt } from "../components/keys";
import { Phone } from "../components/phone";
import { DUO_L, DUO_R, HERO_NEAR, HOLD, useG } from "../components/stage";
import { drag, Hand, Poke, tap } from "../components/touch";
import { Chars, Headline } from "../components/type";
import { beat, C, SERIF, T, W } from "../theme";
import { FIT_END } from "./Fit";

// 双平台 + App 资源库。两拍：
// 一、双系统。小节头上，主角位的那台手机往左让，屏幕里的网页被资源库的「全部」页从下面顶走，它头顶在底鼓上弹出苹果的标志（这台一直是 Mac）；
// 右边空着：一枚虚线描的 Windows 标志、一台虚线描的手机。两枚标志中间写着「双系统」。手指点一下 Windows 标志，四块窗格依次亮起，
// Windows 被控端那台手机从右边转着身子进来。
// 二、App 资源库（Snug 最要紧的功能：两台手机这时停的都是它）。下一记底鼓上，两枚标志缩小、落到各自手机的头顶当角标，标题换成「App 资源库」。
// Windows 那台在资源库里点开任务管理器、铺满、往下滚；Mac 那台在「全部」里往上划一下 —— 哪台在动，它头顶的标志就跟着顿一下。
// 停在双机位交给下一场。

export const PLATFORMS_FROM = FIT_END;
/** 交接给「任意 App」的那一帧 */
export const PLATFORMS_END = T.apps;
export const PLATFORMS_LEN = PLATFORMS_END - PLATFORMS_FROM;

/** 手指点亮 Windows 标志的那一帧 */
const TAP_OS = beat(9);
/** 第二拍：标志落到手机头顶，标题换成「App 资源库」 */
const DOCK = beat(10);
const TAP_WIN = beat(11);
const FLICK_MAC = beat(12);
const SCROLL_WIN = beat(14);
/** 小节头后一拍的那记底鼓：手机落定时顿一下，苹果标志弹出来 */
const LAND = beat(8.5);

/** 系统标志的底板：边长、中心的高度。第二拍缩成手机头顶的角标 */
const TILE = 196;
const TILE_Y = 338;
const BADGE = 104;
const BADGE_Y = 492;
/** 两枚标志中间那三个字的字号 */
const DUAL = 84;
const WIN_BLUE = "#0078d4";
/** 手机外壳的高（宽 433 时高 915），画那台虚线手机用 */
const SHELL_H = (DUO_R.w * 915) / 433;

const A: PoseKey[] = [
  [PLATFORMS_FROM, HERO_NEAR],
  [PLATFORMS_FROM + 34, DUO_L, outExpo],
];
const OFFSTAGE = { ...DUO_R, x: 1440, ry: -64 };
const B: PoseKey[] = [
  [PLATFORMS_FROM, OFFSTAGE],
  [TAP_OS + 2, OFFSTAGE],
  [TAP_OS + 40, DUO_R, outExpo],
];

/** Mac 那台换画面用的帧数 */
const PUSH = 28;
const MAC = retime(
  [
    [PLATFORMS_FROM, HOLD.mac],
    [PLATFORMS_FROM + PUSH + 2, HOLD.mac],
  ],
  PLATFORMS_FROM,
);
// 「全部」页：定到往上划的那一下（素材第 60 帧画面跳了两行），划完定住
const MAC_ALL = retime(
  [
    [PLATFORMS_FROM, 58],
    [FLICK_MAC - 3, 58],
    [FLICK_MAC - 3, 58.5],
    [FLICK_MAC + 8, HOLD.macAll],
    [PLATFORMS_END, HOLD.macAll],
  ],
  PLATFORMS_FROM,
);
// Windows 的资源库：定到点任务管理器那一下（第 42.5 帧）→ 打开、铺满 → 定住 → 滚轮往下滚一段（第 100–115 帧）→ 定住
const WIN = retime(
  [
    [PLATFORMS_FROM, 40],
    [TAP_WIN, 40],
    [TAP_WIN, 42.5],
    [TAP_WIN + 19, 52],
    [SCROLL_WIN - 4, 52],
    [SCROLL_WIN - 4, 98],
    [SCROLL_WIN + 36, HOLD.win],
    [PLATFORMS_END, HOLD.win],
  ],
  PLATFORMS_FROM,
);

/** 系统标志的底板：白色圆角方块，(x, y) 是中心、size 是边长；on 是点亮了多少，ghost 是还没点亮时那圈虚线框的不透明度 */
const Plate: React.FC<{ x: number; y: number; size: number; on: number; ghost?: number; scale?: number; op?: number; children: React.ReactNode }> = ({ x, y, size, on, ghost = 0, scale = 1, op = 1, children }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: op, transform: `scale(${scale})` }}>
    {ghost > 0 ? <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.225, border: `4px dashed ${C.ink2}`, opacity: ghost }} /> : null}
    <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.225, background: "#ffffff", boxShadow: `0 ${size * 0.1}px ${size * 0.21}px rgba(120,60,20,0.18), 0 0 0 1px rgba(120,60,20,0.06)`, opacity: on }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
  </div>
);

/** Windows 的四块窗格：没点亮时是四块淡灰，at 帧起一块接一块弹成蓝色 */
const Panes: React.FC<{ g: number; at: number; ghost: number; size: number }> = ({ g, at, ghost, size }) => {
  const side = size * 0.205;
  return (
    <div style={{ display: "grid", gridTemplateColumns: `${side}px ${side}px`, gap: size * 0.034 }}>
      {[0, 3, 3, 6].map((delay, i) => {
        const k = prog(g, at + delay, 16, backOut);
        return (
          <div key={i} style={{ position: "relative", width: side, height: side }}>
            <div style={{ position: "absolute", inset: 0, background: C.ink2, opacity: 0.3 * ghost * (1 - Math.min(1, k)) }} />
            <div style={{ position: "absolute", inset: 0, background: WIN_BLUE, opacity: Math.min(1, k * 1.6), transform: `scale(${k})` }} />
          </div>
        );
      })}
    </div>
  );
};

/** 标志被点亮、或它那台手机被碰到时，从底板身后漾开的一圈 */
const Pulse: React.FC<{ g: number; at: number; x: number; y: number; size: number; color: string; reach?: number }> = ({ g, at, x, y, size, color, reach = 0.3 }) => {
  const k = prog(g, at, 28, outExpo);
  if (k <= 0 || k >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: size * 0.225,
        border: `${6 * (1 - k) + 1}px solid ${color}`,
        opacity: (1 - k) * 0.7,
        transform: `scale(${1 + reach * k})`,
      }}
    />
  );
};

export const Platforms: React.FC = () => {
  const g = useG(PLATFORMS_FROM);
  const push = prog(g, PLATFORMS_FROM, PUSH, inOutQuint);
  const land = punch(g, LAND, 0.022, 16);
  const a = poseAt(g, A);
  const b = poseAt(g, B);
  // 两枚标志：苹果的在底鼓上从手机头顶弹出来；Windows 的先是虚线，被手指点亮
  const mac = prog(g, LAND - 12, 14, outExpo);
  const waiting = prog(g, PLATFORMS_FROM + 10, 22, outExpo);
  const lit = prog(g, TAP_OS, 12, outExpo);
  const breathe = 0.8 + 0.2 * Math.sin((g - PLATFORMS_FROM) / 6);
  const leave = prog(g, PLATFORMS_END - 12, 10, easeIn);
  // 第二拍：标志缩成角标，落到手机头顶
  const dock = prog(g, DOCK, 30, inOutQuint);
  const size = TILE + (BADGE - TILE) * dock;
  const y = TILE_Y + (BADGE_Y - TILE_Y) * dock;
  return (
    <AbsoluteFill>
      {/* 等着 Windows 那台手机的空位 */}
      {waiting > 0 && lit < 1 ? (
        <div
          style={{
            position: "absolute",
            left: DUO_R.x - DUO_R.w / 2,
            top: DUO_R.y - SHELL_H / 2,
            width: DUO_R.w,
            height: SHELL_H,
            borderRadius: DUO_R.w * 0.115,
            border: `4px dashed ${C.ink2}`,
            opacity: 0.34 * waiting * (1 - lit) * breathe,
          }}
        />
      ) : null}
      {/* 两枚标志中间的三个字 */}
      {g < DOCK + 16 ? (
        <div style={{ position: "absolute", left: 0, width: W, top: TILE_Y - DUAL * 0.62, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: DUAL, lineHeight: 1.22, letterSpacing: "0.04em", color: C.ink, whiteSpace: "nowrap" }}>
          <Chars text="双系统" g={g} at={LAND - 6} out={DOCK + 10} step={2.4} />
        </div>
      ) : null}
      <Headline g={g} at={DOCK + 4} out={PLATFORMS_END - 2} lines={["App 资源库"]} y={168} size={108} sub="打开　切换　关闭　一屏完成" />
      <Pulse g={g} at={LAND} x={DUO_L.x} y={y} size={size} color={C.orange} />
      <Pulse g={g} at={FLICK_MAC} x={DUO_L.x} y={y} size={size} color={C.orange} reach={0.36} />
      <Pulse g={g} at={TAP_OS} x={DUO_R.x} y={y} size={size} color={WIN_BLUE} reach={0.5} />
      <Pulse g={g} at={TAP_WIN} x={DUO_R.x} y={y} size={size} color={WIN_BLUE} reach={0.36} />
      <Pulse g={g} at={SCROLL_WIN} x={DUO_R.x} y={y} size={size} color={WIN_BLUE} reach={0.36} />
      <Plate x={DUO_L.x} y={y + (1 - mac) * 70 - leave * 14} size={size} on={1} op={mac * (1 - leave)} scale={(0.5 + 0.5 * mac) * punch(g, LAND, 0.1, 16) * punch(g, FLICK_MAC, 0.1, 14)}>
        <Glyph icon={UI.apple} size={size * 0.52} style={{ color: C.ink, marginTop: -size * 0.035 }} />
      </Plate>
      <Plate
        x={DUO_R.x}
        y={y - leave * 14}
        size={size}
        on={lit}
        ghost={(1 - lit) * breathe * 0.7}
        op={waiting * (1 - leave)}
        scale={(0.86 + 0.14 * waiting) * punch(g, TAP_OS, 0.12, 16) * punch(g, TAP_WIN, 0.1, 14) * punch(g, SCROLL_WIN, 0.08, 14)}
      >
        <Panes g={g} at={TAP_OS} ghost={waiting} size={size} />
      </Plate>
      <Phone
        pose={{ ...b, w: b.w * land }}
        hand={
          <>
            <Hand g={g} keys={tap(TAP_WIN, 62, 128)} />
            <Hand g={g} keys={drag(SCROLL_WIN - 2, SCROLL_WIN + 32, { x: 236, y: 660 }, { x: 236, y: 392 })} />
          </>
        }
      >
        <Footage src={assets.clipWin} segs={WIN} />
      </Phone>
      <Phone pose={{ ...a, w: a.w * land }} hand={<Hand g={g} keys={drag(FLICK_MAC - 5, FLICK_MAC + 3, { x: 214, y: 640 }, { x: 214, y: 470 })} />}>
        {/* 网页往上走，「全部」页从下面跟上来 */}
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${-push * 100}%)` }}>
          {push < 1 ? <Footage src={assets.clipMac} segs={MAC} /> : null}
          <div style={{ position: "absolute", inset: 0, transform: "translateY(100%)" }}>
            <Footage src={assets.clipMacAll} segs={MAC_ALL} />
          </div>
        </div>
      </Phone>
      <Poke g={g} stops={[{ at: TAP_OS, x: DUO_R.x + 10, y: TILE_Y + 22 }]} lead={40} />
    </AbsoluteFill>
  );
};
