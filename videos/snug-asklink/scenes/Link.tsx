import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { backOut, clamp, inOutQuint, mix, outExpo, outQuint, prog, punch } from "../../../engine/motion";
import { IPhone } from "../../../engine/snug/desk/devices";
import { TOP_ROW } from "../../../engine/snug/desk/layouts";
import { DeskProvider } from "../../../engine/snug/desk/rig";
import type { Pose } from "../../../engine/snug/monitor";
import { BODY_W, onStage, SH, SW } from "../../../engine/snug/phone";
import { assets } from "../assets.gen";
import { ASK_DISPLAY, ASK_GEAR, AskLinkChrome } from "../components/asklink";
import { nightAt } from "../components/backdrop";
import { AppIcon } from "../components/brand";
import { ClipFrame } from "../components/link/clip";
import { Device, type Gadget } from "../components/link/devices";
import { Fingers, type TapStop } from "../components/pointer";
import { Title } from "../components/type";
import { HANDOFF } from "../edl";
import { RIG } from "../rig";
import { POP } from "../seams";
import { C, DISPLAY, FPS, MONO, SANS, T, beat } from "../theme";

// 连上 → 装进手机 → 加上 Snug（J3、J4、J5），一台手机从头用到尾：
// 1. 连连控的窗口从图标里展开，收进手机设备列表里的那台 Mac；手指一下下点「遠端控制」，次数一路往上数，价格一直是 0。
// 2. 连上，远程画面从手机里跳出来放大；手指在控制面板里把分辨率拨到 3840×2160，推近的画面由糊变清。
// 3. 同一块桌面收回竖屏手机：四周留边、字很小，画面压暗；平板、横屏手机、笔记本也一样。
// 4. 第 8 小节头 Snug 落位（顶上的等式画），手指在控制面板里切到 Snug 的那块屏，资源库铺满；其余设备跟着铺满。
// 手机里的界面是主人实机录屏里的帧（设备列表、控制面板、资源库），手指点到哪录屏才往后走；手机壳和连连控的黑底、按钮是代码画的。

export const LINK_FROM = T.connect;
export const LINK_LEN = T.claude - LINK_FROM;

/** 关键动作各在第几帧（都对在拍子上） */
const AT = {
  /** 窗口收进手机里的那台 Mac */
  winFly: beat(17.6),
  phoneIn: beat(17.3),
  phoneUp: beat(18.6),
  /** 一下下点「遠端控制」；第 6 小节头连上 */
  taps: [19, 20, 21, 22, 22.5, 23, 23.5].map(beat),
  spin: beat(22),
  forever: beat(23.25),
  linked: beat(24),
  /** 控制面板：点开分辨率、往上拨、点 3840×2160 */
  panelUp: beat(24.3),
  tapRes: beat(24.85),
  drag: beat(25.2),
  dragLen: 20,
  tap4k: beat(26),
  panelDown: beat(27.6),
  /** 画面收回手机 */
  back: beat(27.7),
  backLen: 38,
  /** 第 8 小节：点设置 → 点「目前顯示器」→ 点「顯示器2」；第 9 小节头面板收起，资源库铺满 */
  gear: beat(32.6),
  row: beat(33.5),
  pick: beat(34.75),
  fill: beat(36),
  /** 其余设备铺满；之后让位给三屏的桌面 */
  spread: beat(36.2),
  leave: beat(37.9),
} as const;
const LANDED = AT.back + AT.backLen;

// 手机的几个位置（x、y 是机身中心，w 是机身宽）
const OFF: Pose = { x: 540, y: 2560, w: 620 };
const HOLD: Pose = { x: 540, y: 1300, w: 620 };
const LOW: Pose = { x: 540, y: 1575, w: 520 };
const HERO: Pose = { x: 540, y: 1135, w: 640 };
/** 交给三屏舞台时的位置：和下一步的第一个镜头一样 */
const DESK: Pose = TOP_ROW.phone;

type Key = readonly [number, Pose, ((t: number) => number)?];
const KEYS: readonly Key[] = [
  [AT.phoneIn, OFF],
  [AT.phoneUp, HOLD, outExpo],
  [AT.linked, HOLD],
  [beat(24.7), LOW, inOutQuint],
  [AT.back, LOW],
  [LANDED, HERO, inOutQuint],
  [AT.spread, HERO],
  [beat(37.5), DESK, inOutQuint],
];
const poseAt = (g: number): Pose => {
  if (g <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 1; i < KEYS.length; i++) {
    const [f1, b, ease = inOutQuint] = KEYS[i];
    const [f0, a] = KEYS[i - 1];
    if (g <= f1) {
      const k = (va: number, vb: number) => interpolate(g, [f0, f1], [va, vb], { ...clamp, easing: ease });
      return { x: k(a.x, b.x), y: k(a.y, b.y), w: k(a.w, b.w) };
    }
  }
  return KEYS[KEYS.length - 1][1];
};
/** 手机屏幕上的点（440×956）落在画面哪里 */
const on = (p: Pose, px: number, py: number) => onStage(p.x, p.y, p.w / BODY_W, px, py);

// 录屏里几处要点的地方（屏幕点），从录屏的帧上量的
const UI = {
  connect: { x: 151, y: 766 },
  macRow: { x: 220, y: 348 },
  resRow: { x: 300, y: 329 },
  list: { x: 300, y: 570 },
  res4k: { x: 300, y: 621 },
  displayRow: { x: 300, y: 284 },
  display2: { x: 300, y: 432 },
} as const;
/** 远程桌面（16:9）等比缩进竖屏手机后的高度（点）：宽 440，高只有 247.5 */
const LETTER_H = (SW * 9) / 16;
/** 面板从屏幕的这个高度往下（点），上面露着远程画面的黑边 */
const PANEL_TOP = 98;
const PAGE = "#F5F5F7";

/** 设备列表那段录屏放到第几帧：平时停在列表上，每点一下「遠端控制」跳到「正在建立连线」转一会儿再回来 */
const connectFrame = (g: number) => {
  let n = 60;
  AT.taps.forEach((t, i) => {
    const last = i === AT.taps.length - 1;
    const until = last ? AT.linked + 12 : Math.min(t + 25, AT.taps[i + 1] - 7);
    if (g >= t + 3 && g < until) n = 102 + ((g - t - 3) % 20);
  });
  return n;
};
/** 分辨率那段录屏：点「解析度」后列表展开（第 23 帧起），手指往上拨时滚到底（第 73–105 帧），停在 3840×2160 露出来的地方 */
const resFrame = (g: number) => {
  if (g < AT.tapRes) return 0;
  if (g < AT.drag) return Math.min(23 + (g - AT.tapRes), 60);
  return interpolate(g, [AT.drag, AT.drag + AT.dragLen], [73, 106], clamp);
};
/** 切屏那段录屏：点「目前顯示器」后列表展开（第 23 帧起），点「顯示器2」（第 84 帧起，第 118 帧切过去） */
const switchFrame = (g: number) => {
  if (g < AT.row) return 0;
  if (g < AT.pick) return Math.min(23 + (g - AT.row), 60);
  return Math.min(84 + (g - AT.pick), 170);
};
const SWITCHED = AT.pick + (118 - 84);

/** 盖住整屏的面板：从屏幕底下升上来，k 0 = 还在底下，1 = 升到位 */
const Panel: React.FC<{ src: string; frame: number; k: number; children?: React.ReactNode }> = ({ src, frame, k, children }) =>
  k <= 0.001 ? null : (
    <div style={{ position: "absolute", left: 0, top: PANEL_TOP, width: SW, height: SH - PANEL_TOP, overflow: "hidden", borderRadius: "24px 24px 0 0", transform: `translateY(${(1 - k) * (SH - PANEL_TOP + 12)}px)` }}>
      <ClipFrame src={src} frame={frame} top={-PANEL_TOP} />
      {children}
    </div>
  );

/** 连连控在 Mac 上的窗口：从图标里展开，再缩进手机设备列表里的那台 Mac */
const MacWindow: React.FC<{ g: number }> = ({ g }) => {
  const open = prog(g, T.connect, 30, outExpo);
  const fly = prog(g, AT.winFly, AT.phoneUp - AT.winFly, inOutQuint);
  if (fly >= 1) return null;
  const row = on(HOLD, UI.macRow.x, UI.macRow.y);
  const x = POP.x + (540 - POP.x) * open + (row.x - 540) * fly;
  const y = POP.y + (790 - POP.y) * open + (row.y - 790) * fly;
  const w = (POP.s * 0.9 + (920 - POP.s * 0.9) * open) * (1 - 0.86 * fly);
  const h = (w * 1216) / 1816;
  const icon = 1 - prog(g, T.connect + 2, 12, outQuint);
  return (
    <>
      <Img
        src={staticFile(assets.asklinkMac)}
        style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: Math.min(1, open * 1.6) * (1 - prog(fly, 0.72, 0.28)), filter: `drop-shadow(0 ${30 * open}px ${60 * open}px rgba(21,18,46,0.26))` }}
      />
      {icon > 0 ? <AppIcon src={assets.asklinkIcon} x={POP.x} y={POP.y} s={POP.s} opacity={icon} scale={1 + 0.5 * open} /> : null}
    </>
  );
};

/** 连了多少次：前三下一下一个数，之后越数越快，最后数不过来了，变成 ∞ */
const countAt = (g: number) => {
  if (g >= AT.forever) return "∞";
  if (g >= AT.spin) return String(Math.round(4 * 2 ** ((g - AT.spin) / (AT.forever - AT.spin) * 7.6)));
  return String(AT.taps.filter((t) => g >= t).length);
};

const Tally: React.FC<{ g: number }> = ({ g }) => {
  const show = prog(g, AT.taps[0] - 2, 22, backOut) * (1 - prog(g, AT.linked - 2, 12, outQuint));
  if (show <= 0) return null;
  const hit = Math.max(...AT.taps.map((t) => punch(g, t, 0.16, 16)));
  const forever = g >= AT.forever;
  const pill: React.CSSProperties = {
    display: "flex",
    alignItems: "baseline",
    gap: 12,
    padding: "10px 38px 14px",
    borderRadius: 60,
    background: "rgba(255,255,255,0.86)",
    border: `1.5px solid ${C.line}`,
    boxShadow: "0 16px 40px rgba(63,85,255,0.14)",
  };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 392, display: "flex", justifyContent: "center", gap: 28, opacity: Math.min(1, show * 1.4), transform: `scale(${0.8 + 0.2 * show})` }}>
      <div style={{ ...pill, transform: `scale(${hit})` }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: forever ? 104 : 84, lineHeight: "92px", color: C.indigo, minWidth: 96, textAlign: "center", fontVariantNumeric: "tabular-nums", transform: `scale(${forever ? punch(g, AT.forever, 0.3, 22) : 1})`, display: "inline-block" }}>{countAt(g)}</span>
        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: C.ink2 }}>次</span>
      </div>
      <div style={pill}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 56, color: C.ink2 }}>¥</span>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 84, lineHeight: "92px", color: C.ink }}>0</span>
      </div>
    </div>
  );
};

/** 推近后的大画面放在这（16:9） */
const BIG = { x: 60, y: 452, w: 960, h: 540 } as const;
const ZOOM = 3.6;

/**
 * 远程画面：连上那一下从手机屏幕里跳出来放大，看完再收回手机。
 * 在外面的时候推近看左上角的菜单栏和树林：1080p 时是糊的，拨到 3840×2160 的那一下变清。
 */
const Picture: React.FC<{ g: number; pose: Pose }> = ({ g, pose }) => {
  if (g < AT.linked || g >= LANDED) return null;
  const out = prog(g, AT.linked, 34, outExpo) * (1 - prog(g, AT.back, AT.backLen, inOutQuint));
  const s = pose.w / BODY_W;
  const home = on(pose, 0, (SH - LETTER_H) / 2);
  const x = home.x + (BIG.x - home.x) * out;
  const y = home.y + (BIG.y - home.y) * out;
  const w = SW * s + (BIG.w - SW * s) * out;
  const h = (w * 9) / 16;
  const z = 1 + (ZOOM - 1) * prog(g, AT.drag - 6, 44, inOutQuint) * (1 - prog(g, beat(27.1), 28, inOutQuint));
  const sharp = prog(g, AT.tap4k, 10, outExpo);
  const scan = prog(g, AT.tap4k, 26, outQuint);
  const chip = prog(g, AT.linked + 20, 20, outExpo) * (1 - prog(g, AT.back - 8, 10, outQuint));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 22 * out, overflow: "hidden", background: "#000", boxShadow: `0 ${40 * out}px ${90 * out}px rgba(21,18,46,${0.34 * out}), 0 0 0 ${5 * out}px #0c0c12` }}>
      <Img src={staticFile(assets.desktop4k)} style={{ position: "absolute", left: 0, top: 0, width: w * z, height: h * z, filter: `blur(${1.5 * z * (1 - sharp) * out}px)` }} />
      {scan > 0 && scan < 1 ? (
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-30 + scan * 130}%`, width: "26%", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.5), rgba(255,255,255,0))" }} />
      ) : null}
      <div
        style={{
          position: "absolute",
          right: 22,
          bottom: 20,
          padding: "8px 22px",
          borderRadius: 14,
          background: sharp > 0.5 ? C.indigo : "rgba(12,12,18,0.72)",
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 32,
          color: "#fff",
          opacity: chip,
          transform: `scale(${punch(g, AT.tap4k, 0.18, 20)})`,
          transformOrigin: "100% 100%",
        }}
      >
        {sharp > 0.5 ? "3840 × 2160" : "1920 × 1080"}
      </div>
    </div>
  );
};

// 另外三台设备：先躲在手机后面露出一角（留边的样子），Snug 落位后挪到手机上方一字排开、依次铺满，最后各自退场
type Spot = { x: number; y: number; w: number; rot: number };
const GADGETS: readonly { kind: Gadget; from: Spot; peek: Spot; show: Spot; to: Spot; at: number; fill: number }[] = [
  { kind: "tablet", from: { x: -360, y: 660, w: 330, rot: -16 }, peek: { x: 150, y: 720, w: 330, rot: -7 }, show: { x: 250, y: 640, w: 400, rot: 0 }, to: { x: -420, y: 560, w: 400, rot: -8 }, at: beat(29.3), fill: beat(36.6) },
  { kind: "laptop", from: { x: 1440, y: 640, w: 330, rot: 16 }, peek: { x: 930, y: 700, w: 330, rot: 6 }, show: { x: 805, y: 625, w: 430, rot: 0 }, to: { x: 1560, y: 560, w: 430, rot: 8 }, at: beat(29.8), fill: beat(37) },
  { kind: "phoneL", from: { x: -340, y: 1680, w: 300, rot: 14 }, peek: { x: 165, y: 1590, w: 300, rot: 5 }, show: { x: 900, y: 985, w: 290, rot: 0 }, to: { x: 1480, y: 1040, w: 290, rot: 6 }, at: beat(30.3), fill: beat(37.4) },
];
const lerpSpot = (a: Spot, b: Spot, k: number): Spot => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, rot: a.rot + (b.rot - a.rot) * k });

const Gadgets: React.FC<{ g: number }> = ({ g }) => (
  <>
    {GADGETS.map(({ kind, from, peek, show, to, at, fill }, i) => {
      if (g < at) return null;
      const a = lerpSpot(from, peek, prog(g, at, 34, outExpo));
      const b = lerpSpot(a, show, prog(g, AT.spread + i * 4, 52, inOutQuint));
      const c = lerpSpot(b, to, prog(g, AT.leave + i * 4, 34, Easing.in(Easing.cubic)));
      const filled = prog(g, fill, 12, outExpo);
      const flash = interpolate(g, [fill, fill + 3, fill + 16], [0, 1, 0], clamp);
      return <Device key={kind} kind={kind} x={c.x} y={c.y} w={c.w} rot={c.rot} filled={filled} flash={flash} opacity={1 - prog(g, AT.leave + i * 4 + 16, 18)} />;
    })}
  </>
);

/** 铺满的那一下，从手机荡开的一圈：扫到哪台设备，哪台铺满 */
const Ring: React.FC<{ g: number }> = ({ g }) => {
  const k = prog(g, AT.fill, 70, outQuint);
  if (k <= 0 || k >= 1) return null;
  const r = 260 + 1050 * k;
  return <div style={{ position: "absolute", left: 540 - r, top: 1135 - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${5 * (1 - k) + 1}px solid ${C.indigo}`, opacity: 0.55 * (1 - k) }} />;
};

export const Link: React.FC = () => {
  const g = useCurrentFrame() + LINK_FROM;
  const pose = poseAt(g);
  const night = nightAt(g);
  const lightPage = g < AT.linked + 6;

  // 手指：先在设备列表上一下下点，再到控制面板里点、拨、点；Snug 落位后是设置、显示器、Snug 那块屏
  const p = (at: Pose, u: { x: number; y: number }) => on(at, u.x, u.y);
  const connectTaps: TapStop[] = AT.taps.map((t) => [t, p(HOLD, UI.connect).x, p(HOLD, UI.connect).y]);
  const dragFrom = p(LOW, UI.list);
  const resTaps: TapStop[] = [
    [AT.tapRes, p(LOW, UI.resRow).x, p(LOW, UI.resRow).y],
    [AT.drag, dragFrom.x, dragFrom.y, { frames: AT.dragLen, x: dragFrom.x, y: dragFrom.y - 150 }],
    [AT.tap4k, p(LOW, UI.res4k).x, p(LOW, UI.res4k).y],
  ];
  const snugTaps: TapStop[] = [
    [AT.gear, p(HERO, ASK_GEAR).x, p(HERO, ASK_GEAR).y],
    [AT.row, p(HERO, UI.displayRow).x, p(HERO, UI.displayRow).y],
    [AT.pick, p(HERO, UI.display2).x, p(HERO, UI.display2).y],
  ];

  const resPanel = prog(g, AT.panelUp, 18, outExpo) * (1 - prog(g, AT.panelDown, 14, inOutQuint));
  const snugPanel = prog(g, AT.gear + 4, 18, outExpo) * (1 - prog(g, AT.fill - 13, 14, inOutQuint));
  const picked = prog(g, AT.tap4k, 6, outExpo);
  const handoff = prog(g, beat(38.9), 30, inOutQuint);
  const titleInk = mix(C.paper, C.ink, night);

  const chrome = (
    <AskLinkChrome buttons={lightPage ? 0 : 1}>
      {g < AT.linked + 10 ? (
        // 设备列表和「正在建立连线」是浅色的整页，状态栏那一条换成页面的底色（录屏里是录制时的时间和红点）
        <div style={{ position: "absolute", inset: 0, background: PAGE, opacity: 1 - prog(g, AT.linked + 2, 8) }}>
          <div style={{ position: "absolute", left: 0, top: 58, width: SW, height: SH - 58, overflow: "hidden" }}>
            <ClipFrame src={assets.recConnect} frame={connectFrame(g)} top={-58} />
          </div>
        </div>
      ) : null}
      {g < LANDED ? (
        <Panel src={assets.recResolution} frame={resFrame(g)} k={resPanel}>
          {/* 点中 3840×2160：照这个列表自己选中一行的样子画（浅蓝底、左边一个蓝点） */}
          <div style={{ position: "absolute", left: 184, top: 598 - PANEL_TOP, width: 233, height: 46, borderRadius: 9, background: "rgba(63,103,224,0.13)", opacity: picked }} />
          <div style={{ position: "absolute", left: 186, top: 619 - PANEL_TOP, width: 4.5, height: 4.5, borderRadius: 3, background: "#2f5fe0", opacity: picked }} />
        </Panel>
      ) : (
        <Panel src={assets.recSwitch} frame={switchFrame(g)} k={snugPanel} />
      )}
    </AskLinkChrome>
  );

  return (
    <AbsoluteFill>
      <MacWindow g={g} />
      <Gadgets g={g} />
      <Ring g={g} />
      {g >= AT.phoneIn && g < T.claude ? (
        <DeskProvider rig={{ ...RIG, chrome, statusBar: lightPage ? "dark" : "light" }}>
          <IPhone pose={pose}>
            <div style={{ position: "absolute", inset: 0, background: "#000" }}>
              {g >= LANDED - 1 && g < SWITCHED ? <Img src={staticFile(assets.desktop4k)} style={{ position: "absolute", left: 0, top: (ASK_DISPLAY.h - LETTER_H) / 2, width: SW, height: LETTER_H }} /> : null}
              {g >= SWITCHED ? <ClipFrame src={assets.recSwitch} frame={200} top={-ASK_DISPLAY.top} /> : null}
              {handoff > 0 ? (
                // 交给三屏舞台之前，把资源库换成实录里的那一帧（两边都是资源库，App 不一样）
                <div style={{ position: "absolute", inset: 0, opacity: handoff }}>
                  <ClipFrame src={assets.phoneScreen} frame={HANDOFF * FPS} h={ASK_DISPLAY.h} />
                </div>
              ) : null}
              <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: interpolate(g, [AT.fill - 2, AT.fill + 2, AT.fill + 20], [0, 0.7, 0], clamp) }} />
            </div>
          </IPhone>
        </DeskProvider>
      ) : null}
      <Picture g={g} pose={pose} />
      <Fingers g={g} taps={connectTaps} />
      <Fingers g={g} taps={resTaps} />
      <Fingers g={g} taps={snugTaps} />
      <Title g={g} at={AT.phoneUp - 8} out={AT.linked - 4} text="免费不限次" y={236} />
      <Tally g={g} />
      <Title g={g} at={AT.linked + 8} out={AT.back + 6} text="4K 画质" y={236} />
      <Title g={g} at={LANDED - 6} out={T.snug - 8} text="整屏缩放" y={236} color={titleInk} />
      <Title g={g} at={AT.fill + 4} out={AT.leave + 14} text="每台设备　专属屏幕" y={250} size={92} />
    </AbsoluteFill>
  );
};
