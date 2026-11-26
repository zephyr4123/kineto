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
import { beat, C, T } from "../theme";
import { FIT_END } from "./Fit";

// 双平台。这一场不写字，用两枚系统标志来演：小节头上，主角位的那台手机往左让，屏幕里的网页被资源库的「全部」页从下面顶走，
// 它头顶在底鼓上弹出苹果的标志（这台一直是 Mac）。右边空着：一枚虚线描的 Windows 标志、一台虚线描的手机，等着被点亮。
// 手指点一下 Windows 标志，四块窗格依次亮起，Windows 被控端那台手机从右边转着身子进来。
// 之后两台各演各的：Windows 那台点开任务管理器、铺满、往下滚；Mac 那台在「全部」里往上划一下 —— 哪台在动，它头顶的标志就跟着顿一下。
// 停在双机位交给下一场。

export const PLATFORMS_FROM = FIT_END;
/** 交接给「任意 App」的那一帧 */
export const PLATFORMS_END = T.apps;
export const PLATFORMS_LEN = PLATFORMS_END - PLATFORMS_FROM;

/** 手指点亮 Windows 标志的那一帧 */
const TAP_OS = beat(9);
const TAP_WIN = beat(10);
const FLICK_MAC = beat(12);
const SCROLL_WIN = beat(14);
/** 小节头后一拍的那记底鼓：手机落定时顿一下，苹果标志弹出来 */
const LAND = beat(8.5);

/** 系统标志的底板：边长、中心的高度 */
const TILE = 212;
const TILE_Y = 338;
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

/** 系统标志的底板：白色圆角方块，on 是点亮了多少；ghost 是还没点亮时那圈虚线框的不透明度 */
const Plate: React.FC<{ x: number; on: number; ghost?: number; scale?: number; op?: number; dy?: number; children: React.ReactNode }> = ({ x, on, ghost = 0, scale = 1, op = 1, dy = 0, children }) => (
  <div style={{ position: "absolute", left: x - TILE / 2, top: TILE_Y - TILE / 2 + dy, width: TILE, height: TILE, opacity: op, transform: `scale(${scale})` }}>
    {ghost > 0 ? <div style={{ position: "absolute", inset: 0, borderRadius: TILE * 0.225, border: `4px dashed ${C.ink2}`, opacity: ghost }} /> : null}
    <div style={{ position: "absolute", inset: 0, borderRadius: TILE * 0.225, background: "#ffffff", boxShadow: "0 20px 44px rgba(120,60,20,0.18), 0 0 0 1px rgba(120,60,20,0.06)", opacity: on }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
  </div>
);

/** Windows 的四块窗格：没点亮时是四块淡灰，at 帧起一块接一块弹成蓝色 */
const Panes: React.FC<{ g: number; at: number; ghost: number }> = ({ g, at, ghost }) => {
  const side = TILE * 0.205;
  return (
    <div style={{ display: "grid", gridTemplateColumns: `${side}px ${side}px`, gap: TILE * 0.034 }}>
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
const Pulse: React.FC<{ g: number; at: number; x: number; color: string; reach?: number }> = ({ g, at, x, color, reach = 0.3 }) => {
  const k = prog(g, at, 28, outExpo);
  if (k <= 0 || k >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - TILE / 2,
        top: TILE_Y - TILE / 2,
        width: TILE,
        height: TILE,
        borderRadius: TILE * 0.225,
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
      <Pulse g={g} at={LAND} x={DUO_L.x} color={C.orange} />
      <Pulse g={g} at={FLICK_MAC} x={DUO_L.x} color={C.orange} reach={0.2} />
      <Pulse g={g} at={TAP_OS} x={DUO_R.x} color={WIN_BLUE} reach={0.5} />
      <Pulse g={g} at={TAP_WIN} x={DUO_R.x} color={WIN_BLUE} reach={0.2} />
      <Pulse g={g} at={SCROLL_WIN} x={DUO_R.x} color={WIN_BLUE} reach={0.2} />
      <Plate x={DUO_L.x} on={1} op={mac * (1 - leave)} dy={(1 - mac) * 70 - leave * 14} scale={(0.5 + 0.5 * mac) * punch(g, LAND, 0.1, 16) * punch(g, FLICK_MAC, 0.07, 14)}>
        <Glyph icon={UI.apple} size={TILE * 0.52} style={{ color: C.ink, marginTop: -TILE * 0.035 }} />
      </Plate>
      <Plate
        x={DUO_R.x}
        on={lit}
        ghost={(1 - lit) * breathe * 0.7}
        op={waiting * (1 - leave)}
        dy={-leave * 14}
        scale={(0.86 + 0.14 * waiting) * punch(g, TAP_OS, 0.12, 16) * punch(g, TAP_WIN, 0.07, 14) * punch(g, SCROLL_WIN, 0.05, 14)}
      >
        <Panes g={g} at={TAP_OS} ghost={waiting} />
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
