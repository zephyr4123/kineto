import { AbsoluteFill } from "remotion";
import { UI } from "../../../engine/speakmore/icons";
import { inOutQuint, outExpo, prog, punch } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { Footage, retime } from "../components/footage";
import { type PoseKey, poseAt } from "../components/keys";
import { Phone } from "../components/phone";
import { DUO_L, DUO_R, HERO_NEAR, HOLD, useG } from "../components/stage";
import { drag, Hand, tap } from "../components/touch";
import { Headline, Tag } from "../components/type";
import { beat, T } from "../theme";
import { FIT_END } from "./Fit";

// 双平台。小节头上，主角位的那台手机往左让，屏幕里的网页被资源库的「全部」页从下面顶走；另一台从右边转着身子进来，是 Windows 被控端。
// 两台各演各的：Windows 那台点开任务管理器、铺满、往下滚；Mac 那台在「全部」里往上划一下。停在双机位交给下一场。

export const PLATFORMS_FROM = FIT_END;
/** 交接给「任意 App」的那一帧 */
export const PLATFORMS_END = T.apps;
export const PLATFORMS_LEN = PLATFORMS_END - PLATFORMS_FROM;

const TAP_WIN = beat(10);
const FLICK_MAC = beat(12);
const SCROLL_WIN = beat(14);
/** 小节头后一拍的那记底鼓：两台手机落定时顿一下 */
const LAND = beat(8.5);

const A: PoseKey[] = [
  [PLATFORMS_FROM, HERO_NEAR],
  [PLATFORMS_FROM + 34, DUO_L, outExpo],
];
const B: PoseKey[] = [
  [PLATFORMS_FROM, { ...DUO_R, x: 1440, ry: -64 }],
  [PLATFORMS_FROM + 38, DUO_R, outExpo],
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

export const Platforms: React.FC = () => {
  const g = useG(PLATFORMS_FROM);
  const push = prog(g, PLATFORMS_FROM, PUSH, inOutQuint);
  const land = punch(g, LAND, 0.022, 16);
  const a = poseAt(g, A);
  const b = poseAt(g, B);
  return (
    <AbsoluteFill>
      <Headline g={g} at={PLATFORMS_FROM + 2} out={PLATFORMS_END - 2} lines={["Mac 和 Windows 都支持"]} y={176} size={76} sub="手机端 iPhone、Android 均可" />
      <Tag g={g} at={PLATFORMS_FROM + 14} out={PLATFORMS_END - 6} x={DUO_L.x} y={468} text="macOS" icon={UI.apple} size={42} />
      <Tag g={g} at={PLATFORMS_FROM + 20} out={PLATFORMS_END - 4} x={DUO_R.x} y={468} text="Windows" icon={UI.windows} size={42} />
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
    </AbsoluteFill>
  );
};
