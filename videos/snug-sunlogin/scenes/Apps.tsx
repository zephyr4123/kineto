import { AbsoluteFill } from "remotion";
import { outExpo, prog, punch } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { Footage, retime } from "../components/footage";
import { kf, mixPose } from "../components/keys";
import { Phone } from "../components/phone";
import { DUO_L, DUO_R, HOLD, shelf, useG } from "../components/stage";
import { follow, Hand, tap } from "../components/touch";
import { Headline } from "../components/type";
import { beat, T } from "../theme";
import { PLATFORMS_END } from "./Platforms";

// 任意 App。镜头沿着一排手机横着滑过去：双机位的两台往左退成侧面的陪衬，后面依次滑到正中的是文档、浏览器、终端 ——
// 每一格都在半小节头上起步。浏览器到正中时往下滚一段，终端到正中时在手机键盘上敲了一个问号。停在终端居中交给下一场。

export const APPS_FROM = PLATFORMS_END;
/** 交接给「AI Agent」的那一帧：终端在正中，浏览器在它左边 */
export const APPS_END = T.agent;
export const APPS_LEN = APPS_END - APPS_FROM;

const TO_BROWSER = beat(18);
const TO_TERM = beat(21);
const TYPE = beat(23);
/** 浏览器滑到正中后，下一记底鼓上开始往下滚 */
const SCROLL = beat(19);
/** 小节头后一拍的那记底鼓：正中那台落定时顿一下 */
const LAND = beat(16.5);

/** 正中是第几台：0 Mac、1 Windows、2 文档、3 浏览器、4 终端 */
const focus = (g: number) =>
  kf(
    g,
    [
      [APPS_FROM, 0.25],
      [APPS_FROM + 36, 2],
      [TO_BROWSER, 2],
      [TO_BROWSER + 34, 3],
      [TO_TERM, 3],
      [TO_TERM + 34, 4],
    ],
    outExpo,
  );

const still = (clipFrame: number) =>
  retime(
    [
      [APPS_FROM, clipFrame],
      [APPS_END, clipFrame],
    ],
    APPS_FROM,
  );
const MAC_ALL = still(HOLD.macAll);
const WIN = still(HOLD.win);
const DOC = still(12);
// 浏览器：滑到正中后往下滚第二段（片段第 69–131 帧），两倍速放，赶在滑走之前滚完
const BROWSER = retime(
  [
    [APPS_FROM, 66],
    [SCROLL - 2, 66],
    [SCROLL - 2, 67],
    [SCROLL + 63, HOLD.browser],
    [APPS_END, HOLD.browser],
  ],
  APPS_FROM,
);
// 终端：已经敲了一个斜杠，停在命令列表上；TYPE 那一下敲问号（片段第 70.5 帧），键盘随后切回字母
const TERM = retime(
  [
    [APPS_FROM, 68],
    [TYPE, 68],
    [TYPE, 70.5],
    [TYPE + 31, 86],
    [TYPE + 31, HOLD.termIdle],
    [APPS_END, HOLD.termIdle],
  ],
  APPS_FROM,
);
// 网页第二段滚动逐帧量出来的累计位移（屏幕点）
const SCROLL_CUM = [
  1, 3, 5, 7, 10, 14, 18, 24, 29, 36, 43, 50, 57, 65, 73, 81, 90, 99, 108, 118, 128, 139, 150, 160, 172, 183, 194, 206, 217, 229, 241, 253, 264, 276, 288, 299, 311, 322, 333, 344, 355, 365,
  375, 385, 395, 404, 412, 421, 429, 436, 443, 450, 457, 463, 469, 474, 479, 482, 485, 488, 490, 492, 493,
];

export const Apps: React.FC = () => {
  const g = useG(APPS_FROM);
  const p = focus(g);
  // 双机位的两台先从原地并进这一排
  const join = prog(g, APPS_FROM, 40, outExpo);
  const items = [
    { i: 0, from: DUO_L, node: <Footage src={assets.clipMacAll} segs={MAC_ALL} />, hand: null },
    { i: 1, from: DUO_R, node: <Footage src={assets.clipWin} segs={WIN} />, hand: null },
    { i: 2, from: null, node: <Footage src={assets.clipApps} segs={DOC} />, hand: null },
    { i: 3, from: null, node: <Footage src={assets.clipMac} segs={BROWSER} />, hand: <Hand g={g} keys={follow(SCROLL, SCROLL_CUM, 268, 778, 1)} /> },
    { i: 4, from: null, node: <Footage src={assets.clipApps} segs={TERM} />, hand: <Hand g={g} keys={tap(TYPE, 330, 792)} /> },
  ]
    .map((it) => {
      const slot = shelf(it.i - p);
      const pose = it.from ? mixPose(it.from, slot, join) : slot;
      return { ...it, pose: it.i === 2 ? { ...pose, w: pose.w * punch(g, LAND, 0.022, 16) } : pose, dim: slot.dim * (it.from ? join : 1) };
    })
    // 出了画面的不画；离正中远的先画，正中的压在最上面
    .filter(({ pose }) => pose.x > -260 && pose.x < 1340)
    .sort((a, b) => Math.abs(b.i - p) - Math.abs(a.i - p));
  return (
    <AbsoluteFill>
      <Headline g={g} at={APPS_FROM + 2} out={APPS_END - 2} lines={["任意 App 都能用"]} y={176} size={96} sub="窗口自动铺满，字号跟着放大" />
      {items.map(({ i, pose, dim, node, hand }) => (
        <Phone key={i} pose={pose} dim={dim} hand={hand}>
          {node}
        </Phone>
      ))}
    </AbsoluteFill>
  );
};
