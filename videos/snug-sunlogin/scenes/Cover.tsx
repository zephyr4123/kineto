import { AbsoluteFill } from "remotion";
import { assets } from "../assets.gen";
import { Backdrop } from "../components/backdrop";
import { AppIcon, Cross, Wordmark } from "../components/brand";
import { Footage, type Seg } from "../components/footage";
import { Phone } from "../components/phone";
import { C, PAL, SANS, SERIF, W } from "../theme";
import { LICENSE_LINE } from "./Outro";

// 竖版封面 1080×1920（小红书、视频号的信息流按 3:4 裁中间，要紧的字和手机都放在 240–1680 之间，裁掉的只有最底下那一行）。
// 上面是两家的图标和字标，中间一句主旨，下面三台手机 —— 画面都是片子里用的实录定格：Mac 的资源库、Windows 的任务管理器、终端里的 Agent。

/** 定格在片段的第 c 帧 */
const freeze = (c: number): Seg[] => [[0, 1, c, 0.002]];

const Y = 356;
const SIZE = 218;
const HALF_GAP = 142;

export const Cover: React.FC = () => (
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
      <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 500, fontSize: 46, letterSpacing: "0.02em", color: C.ink2 }}>向日葵远控电脑，窗口铺满手机</div>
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
