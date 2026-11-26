import { AbsoluteFill } from "remotion";
import { easeIn, easeInOut, outExpo, punch } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { Footage, retime } from "../components/footage";
import { type PoseKey, poseAt } from "../components/keys";
import { Phone } from "../components/phone";
import { HOLD, MACRO, NEAR, shelf, useG } from "../components/stage";
import { Hand, tap } from "../components/touch";
import { Headline } from "../components/type";
import { beat, T } from "../theme";
import { APPS_END } from "./Apps";

// AI Agent。镜头朝正中的终端推近，旁边那台浏览器让出画面。终端里跑着电脑上的命令行 Agent，
// 在手机键盘上按下回车（素材里的那一下），它开始生成；回答出来、键盘收起的那一格落在拍点上，镜头再贴上去看字。

export const AGENT_FROM = APPS_END;
/** 交接给「连上就绪」的那一帧：手机停在 MACRO，屏幕停在回答上 */
export const AGENT_END = T.connect;
export const AGENT_LEN = AGENT_END - AGENT_FROM;

const ENTER = beat(26);
const ANSWER = beat(28);
/** 小节头后一拍的那记底鼓：推近落定时顿一下 */
const LAND = beat(24.5);

const TERM_POSE: PoseKey[] = [
  [AGENT_FROM, shelf(0)],
  [AGENT_FROM + 36, NEAR, outExpo],
  [ANSWER + 4, NEAR],
  [AGENT_END, MACRO, easeInOut],
];
const SIDE_POSE: PoseKey[] = [
  [AGENT_FROM, shelf(-1)],
  [AGENT_FROM + 26, { ...shelf(-1), x: -280 }, easeIn],
];

// 回车在片段第 123.5 帧，回答在第 178 帧出来，原速要 109 帧；中间「生成中」有 FAST 帧放两倍速，让回答正好落在 ANSWER
const FAST = 109 - (ANSWER - ENTER);
const TERM = retime(
  [
    [AGENT_FROM, HOLD.termIdle],
    [ENTER, HOLD.termIdle],
    [ENTER, 123.5],
    [ENTER + 13, 130],
    [ENTER + 13 + FAST, 130 + FAST],
    [ANSWER, 178],
    [ANSWER + 8, HOLD.termDone],
    [AGENT_END, HOLD.termDone],
  ],
  AGENT_FROM,
);
const BROWSER = retime(
  [
    [AGENT_FROM, HOLD.browser],
    [AGENT_FROM + 28, HOLD.browser],
  ],
  AGENT_FROM,
);

export const Agent: React.FC = () => {
  const g = useG(AGENT_FROM);
  const side = poseAt(g, SIDE_POSE);
  // 回答出来的那一下手机顶一下、玻璃上扫过一道光
  const term = poseAt(g, TERM_POSE);
  return (
    <AbsoluteFill>
      <Headline g={g} at={AGENT_FROM + 2} out={AGENT_END - 2} lines={["AI Agent 在手机上接着用"]} y={176} size={76} sub="终端铺满竖屏，手机键盘直接输入" />
      {g < AGENT_FROM + 26 ? (
        <Phone pose={side} dim={shelf(-1).dim}>
          <Footage src={assets.clipMac} segs={BROWSER} />
        </Phone>
      ) : null}
      <Phone pose={{ ...term, w: term.w * punch(g, LAND, 0.02, 16) * punch(g, ANSWER, 0.022, 18) }} sheen={(g - ANSWER) / 34} hand={<Hand g={g} keys={tap(ENTER, 380, 859)} />}>
        <Footage src={assets.clipApps} segs={TERM} />
      </Phone>
    </AbsoluteFill>
  );
};
