import { AbsoluteFill, Img, staticFile } from "remotion";
import { easeIn, outExpo, prog, punch } from "../../../engine/motion";
import { Monitor } from "../../../engine/snug/monitor";
import { assets } from "../assets.gen";
import { Panel, PanelTag, Splash } from "../components/desk";
import { Footage, retime } from "../components/footage";
import { kf } from "../components/keys";
import { Phone, SH, SW } from "../components/phone";
import { DESK_PHONE, EXTRA, HOLD, MON, useG } from "../components/stage";
import { Hand, tap } from "../components/touch";
import { Headline, Note } from "../components/type";
import { beat, T } from "../theme";
import { CONNECT_END } from "./Connect";

// 断开还原。三样东西原地翻个面，换成 Windows 被控端：显示器上是素材里的 Windows 桌面，手机里是远控中的任务管理器。
// 手机上点「结束远控」、再点「确认」（素材里的那两下）→ 手机回到没连上的样子，电脑上那块手机屏缩回显示器身后，
// 原先开在手机屏上的窗口飞回电脑桌面（素材原样，落在底鼓上）。

export const RESTORE_FROM = CONNECT_END;
/** 交接给落版的那一帧 */
export const RESTORE_END = T.outro;
export const RESTORE_LEN = RESTORE_END - RESTORE_FROM;

const CLOSE = beat(42);
const CONFIRM = beat(44);
const BACK = beat(46);
/** 翻到侧面、换内容的那一帧；翻回正面落在小节头后一拍的那记底鼓上 */
const TURN = RESTORE_FROM + 10;
const LAND = beat(40.5);

/** 翻面：先加速转到侧面，换了内容再从另一边转回来；delay 让三样东西错开几帧 */
const flip = (g: number, delay: number) =>
  kf(g, [
    [RESTORE_FROM + delay, 0],
    [TURN + delay, -90, easeIn],
    [TURN + delay, 90],
    [TURN + delay + 14, 0, outExpo],
  ]);

const CHROME = retime(
  [
    [RESTORE_FROM, HOLD.chrome],
    [TURN + 6, HOLD.chrome],
  ],
  RESTORE_FROM,
);
// Windows 桌面：定在远控中的样子，BACK 前 12 帧起原速放 —— 第 84–88 帧窗口从右边飞回来
const DESK = retime(
  [
    [TURN, 40],
    [BACK - 12, 40],
    [BACK - 12, 79],
    [BACK + 20, HOLD.winDesk],
    [RESTORE_END, HOLD.winDesk],
  ],
  RESTORE_FROM,
);
// 手机：工具栏开着 → 点结束远控（第 18.5 帧）弹出确认框 → 点确认（第 35.5 帧）→ 转圈
const END = retime(
  [
    [TURN, 10],
    [CLOSE, 10],
    [CLOSE, 18.5],
    [CLOSE + 23, 30],
    [CONFIRM, 30],
    [CONFIRM, 35.5],
    [CONFIRM + 25, 48],
    [CONFIRM + 40, 48],
  ],
  RESTORE_FROM,
);
// 电脑上那块手机屏里是同一个任务管理器（没有手机端的工具栏和弹框，那些是向日葵 App 自己的界面）
const TASKS = retime(
  [
    [TURN, 60],
    [BACK + 4, 60],
  ],
  RESTORE_FROM,
);

export const Restore: React.FC = () => {
  const g = useG(RESTORE_FROM);
  // 断开后那块屏缩回显示器身后
  const gone = prog(g, BACK - 44, 30, easeIn);
  const off = prog(g, CONFIRM + 18, 16, outExpo);
  const tag = prog(g, TURN + 16, 20, outExpo) * (1 - prog(g, BACK - 50, 10, easeIn));
  const land = punch(g, LAND, 0.02, 16);
  const mon = { ...MON, ry: flip(g, 0), w: MON.w * land * punch(g, BACK, 0.02, 18) };
  return (
    <AbsoluteFill>
      <Headline g={g} at={RESTORE_FROM + 6} out={RESTORE_END - 2} lines={["断开即还原"]} y={176} size={104} />
      {/* 两行各跟着自己说的那件事出来：屏缩回去时一行，窗口飞回来时一行 */}
      <Note g={g} at={BACK - 44} out={RESTORE_END - 2} lines={["手机屏移除"]} x={84} y={1190} size={54} />
      <Note g={g} at={BACK - 2} out={RESTORE_END - 2} lines={["窗口归位"]} x={84} y={1190 + 54 * 1.42} size={54} />
      {gone < 1 ? (
        <Panel x={EXTRA.x - gone * (EXTRA.w + 60)} y={EXTRA.y} w={EXTRA.w} ry={flip(g, 3)} op={1 - gone ** 3}>
          {g < TURN + 3 ? <Footage src={assets.clipMac} segs={CHROME} /> : <Footage src={assets.clipWin} segs={TASKS} />}
        </Panel>
      ) : null}
      <Monitor pose={mon}>
        {g < TURN ? <Img src={staticFile(assets.macDesk)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : <Footage src={assets.clipWinDesk} segs={DESK} />}
      </Monitor>
      <PanelTag x={EXTRA.x} y={EXTRA.y + (EXTRA.w * SH) / SW / 2 + 16} op={tag} text="Snug 手机屏" />
      <Phone pose={{ ...DESK_PHONE, ry: flip(g, 6), w: DESK_PHONE.w * land }} hand={<><Hand g={g} keys={tap(CLOSE, 39, 550)} /><Hand g={g} keys={tap(CONFIRM, 275, 516)} /></>}>
        {g < TURN + 6 ? <Footage src={assets.clipMac} segs={CHROME} /> : off < 1 ? <Footage src={assets.clipEnd} segs={END} /> : null}
        <Splash op={off} />
      </Phone>
    </AbsoluteFill>
  );
};
