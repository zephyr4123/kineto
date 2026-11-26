import { AbsoluteFill } from "remotion";
import { assets } from "../assets.gen";
import { Backdrop } from "../components/backdrop";
import { AppIcon, Cross, Wordmark } from "../components/brand";
import { Footage, type Seg } from "../components/footage";
import { Phone } from "../components/phone";
import { C, NOTE, PAL, SANS, SERIF, W } from "../theme";
import { LICENSE_LINE } from "./Outro";

// 两张封面，说的是同一件事：两家的图标和字标、一句主旨「手机专属屏幕」、「向日葵官方适配」，加三台手机 ——
// 画面都是片子里用的实录定格：Mac 的资源库、Windows 的任务管理器、终端里的 Agent。
// 竖版 1080×1920（小红书、视频号的信息流按 3:4 裁中间，要紧的字和手机都放在 240–1680 之间，裁掉的只有最底下那一行）：字在上、手机在下。
// 横版 1920×1080（B 站、YouTube）：字靠左、手机在右。

/** 定格在片段的第 c 帧 */
const freeze = (c: number): Seg[] => [[0, 1, c, 0.002]];

const Y = 356;
const SIZE = 218;
const HALF_GAP = 142;

export const CoverPortrait: React.FC = () => (
  <AbsoluteFill style={{ background: PAL.sun.mid, overflow: "hidden" }}>
    <Backdrop g={0} keys={[[0, PAL.sun]]} />
    <AppIcon brand="snug" x={W / 2 - HALF_GAP} y={Y} size={SIZE} />
    <AppIcon brand="sunlogin" x={W / 2 + HALF_GAP} y={Y} size={SIZE} />
    <Cross x={W / 2} y={Y} size={46} k={1} />
    <div style={{ position: "absolute", left: 0, width: W, top: 478, display: "flex", justifyContent: "center" }}>
      <Wordmark g={200} at={0} size={88} />
    </div>
    <div style={{ position: "absolute", left: 0, width: W, top: 640, textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 124, lineHeight: 1.16, letterSpacing: "0.02em", color: C.ink }}>手机专属屏幕</div>
      <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 500, fontSize: 46, letterSpacing: "0.05em", color: C.ink2 }}>{NOTE}</div>
    </div>
    <Phone pose={{ x: 222, y: 1392, w: 306, ry: 30 }} dim={0.12}>
      <Footage src={assets.clipWin} segs={freeze(60)} />
    </Phone>
    <Phone pose={{ x: 858, y: 1392, w: 306, ry: -30 }} dim={0.12}>
      <Footage src={assets.clipApps} segs={freeze(182)} />
    </Phone>
    <Phone pose={{ x: 540, y: 1384, w: 400 }}>
      <Footage src={assets.clipMac} segs={freeze(3)} />
    </Phone>
    <div style={{ position: "absolute", left: 0, width: W, top: 1818, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 38, letterSpacing: "0.03em", color: C.ink, whiteSpace: "nowrap" }}>{LICENSE_LINE}</div>
  </AbsoluteFill>
);

const WIDE = { w: 1920, h: 1080 };
/** 横版左边那一栏的左缘 */
const LEFT = 140;
const WIDE_ICON = 190;

export const CoverLandscape: React.FC = () => (
  <AbsoluteFill style={{ background: PAL.sun.mid, overflow: "hidden" }}>
    <Backdrop g={0} keys={[[0, PAL.sun]]} size={WIDE} />
    {/* 图标底板约占整张图的八成，往左收一点，让底板的左缘和下面的字对齐 */}
    <AppIcon brand="snug" x={LEFT + WIDE_ICON * 0.405} y={236} size={WIDE_ICON} />
    <Cross x={LEFT + WIDE_ICON * 0.405 + 124} y={236} size={40} k={1} />
    <AppIcon brand="sunlogin" x={LEFT + WIDE_ICON * 0.405 + 248} y={236} size={WIDE_ICON} />
    <div style={{ position: "absolute", left: LEFT - 6, top: 356, display: "flex" }}>
      <Wordmark g={200} at={0} size={84} />
    </div>
    <div style={{ position: "absolute", left: LEFT, top: 500, whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 150, lineHeight: 1.16, letterSpacing: "0.02em", color: C.ink }}>手机专属屏幕</div>
      <div style={{ marginTop: 18, marginLeft: 6, fontFamily: SANS, fontWeight: 500, fontSize: 54, letterSpacing: "0.05em", color: C.ink2 }}>{NOTE}</div>
    </div>
    <div style={{ position: "absolute", left: LEFT + 6, top: 922, fontFamily: SERIF, fontWeight: 700, fontSize: 38, letterSpacing: "0.03em", color: C.ink, whiteSpace: "nowrap" }}>{LICENSE_LINE}</div>
    <Phone pose={{ x: 1262, y: 566, w: 290, ry: 30 }} dim={0.12}>
      <Footage src={assets.clipWin} segs={freeze(60)} />
    </Phone>
    <Phone pose={{ x: 1774, y: 566, w: 290, ry: -30 }} dim={0.12}>
      <Footage src={assets.clipApps} segs={freeze(182)} />
    </Phone>
    <Phone pose={{ x: 1518, y: 556, w: 392 }}>
      <Footage src={assets.clipMac} segs={freeze(3)} />
    </Phone>
  </AbsoluteFill>
);
