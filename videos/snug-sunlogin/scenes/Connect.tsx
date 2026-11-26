import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { clamp, easeIn, inOutQuint, outExpo, prog, punch } from "../../../engine/motion";
import { Monitor } from "../../../engine/snug/monitor";
import { assets } from "../assets.gen";
import { Panel, PanelTag, Splash } from "../components/desk";
import { Footage, retime } from "../components/footage";
import { type PoseKey, poseAt } from "../components/keys";
import { onPhone, Phone, scaleOf, SH, SW } from "../components/phone";
import { DESK_PHONE, EXTRA, HOLD, MACRO, MON, useG } from "../components/stage";
import { Hand, tap } from "../components/touch";
import { Headline, Note } from "../components/type";
import { beat, T } from "../theme";
import { AGENT_END } from "./Agent";

// 连上就绪。镜头从终端的特写拉开：手机退到右下、屏幕暗下去，一台显示器从上面落下来（Mac 的桌面是素材里的原图）。
// 手机上点一下向日葵 → 显示器右边滑出一块和手机同比例的屏幕（Snug 在电脑上建的那块屏）→ 它的画面飞进手机，手机亮起资源库。
// 再点开一个 App：电脑上那块屏和手机里是同一个画面。两块屏用的是同一段素材、同一套时间。

export const CONNECT_FROM = AGENT_END;
/** 交接给「断开还原」的那一帧 */
export const CONNECT_END = T.restore;
export const CONNECT_LEN = CONNECT_END - CONNECT_FROM;

const TAP_ICON = beat(34);
const EXTRA_AT = beat(35);
const LIGHT = beat(36);
const TAP_APP = beat(38);
/** 小节头后一拍的那记底鼓：显示器和手机落定时顿一下 */
const LAND = beat(32.5);
/** 画面从电脑上那块屏飞到手机里用的帧数 */
const FLY = 24;

const PHONE: PoseKey[] = [
  [CONNECT_FROM, MACRO],
  [CONNECT_FROM + 40, DESK_PHONE, outExpo],
];
const MONITOR: PoseKey[] = [
  [CONNECT_FROM, { ...MON, y: -460, rx: -26 }],
  [CONNECT_FROM + 44, MON, outExpo],
];

const TERM = retime(
  [
    [CONNECT_FROM, HOLD.termDone],
    [CONNECT_FROM + 30, HOLD.termDone],
  ],
  CONNECT_FROM,
);
// 资源库定到点 Chrome 的那一下 → 打开、铺满 → 定住
const MAC = retime(
  [
    [EXTRA_AT - 2, 4],
    [TAP_APP, 4],
    [TAP_APP, 4.5],
    [TAP_APP + 23, HOLD.chrome],
    [CONNECT_END, HOLD.chrome],
  ],
  CONNECT_FROM,
);

export const Connect: React.FC = () => {
  const g = useG(CONNECT_FROM);
  const phone = poseAt(g, PHONE);
  const lit = g >= LIGHT;
  // 手机亮起的那一下顶一下
  const land = punch(g, LAND, 0.02, 16);
  const pose = { ...phone, w: phone.w * land * punch(g, LIGHT, 0.045, 18) };
  const mon = poseAt(g, MONITOR);
  const dark = prog(g, CONNECT_FROM, 24, inOutQuint);
  const out = prog(g, EXTRA_AT, 30, outExpo);
  // 飞进手机的那一份画面：从电脑上那块屏的位置、大小，变到手机屏幕的位置、大小
  const fly = interpolate(g, [LIGHT - FLY, LIGHT], [0, 1], { ...clamp, easing: inOutQuint });
  const s = scaleOf(DESK_PHONE);
  const to = onPhone(DESK_PHONE, SW / 2, SH / 2);
  return (
    <AbsoluteFill>
      <Headline g={g} at={CONNECT_FROM + 6} out={CONNECT_END - 2} lines={["连上向日葵，自动就绪"]} y={184} size={88} />
      <Note g={g} at={EXTRA_AT + 6} out={CONNECT_END - 2} lines={["电脑上多出一块", "手机比例的屏幕"]} x={84} y={1196} />
      {/* 电脑上的那块屏：先画，被显示器挡着，从它身后往右滑出来 */}
      {g >= EXTRA_AT ? (
        <Panel x={EXTRA.x - (1 - out) * (EXTRA.w + 60)} y={EXTRA.y} w={EXTRA.w} op={Math.min(1, out * 3)}>
          <Footage src={assets.clipMac} segs={MAC} />
        </Panel>
      ) : null}
      <Monitor pose={{ ...mon, w: mon.w * land }}>
        <Img src={staticFile(assets.macDesk)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      </Monitor>
      <PanelTag x={EXTRA.x} y={EXTRA.y + (EXTRA.w * SH) / SW / 2 + 16} op={prog(g, EXTRA_AT + 14, 22, outExpo) * (1 - prog(g, CONNECT_END - 10, 8, easeIn))} text="Snug 手机屏" />
      <Phone pose={pose} hand={<><Hand g={g} keys={tap(TAP_ICON, SW / 2, 400)} /><Hand g={g} keys={tap(TAP_APP, 150, 825)} /></>}>
        {lit ? <Footage src={assets.clipMac} segs={MAC} /> : null}
        {dark < 1 ? <Footage src={assets.clipApps} segs={TERM} /> : null}
        {lit ? null : <Splash op={dark} pulse={g - TAP_ICON} />}
      </Phone>
      {fly > 0 && fly < 1 ? (
        <Panel
          x={EXTRA.x + (to.x - EXTRA.x) * fly}
          y={EXTRA.y + (to.y - EXTRA.y) * fly}
          w={EXTRA.w + (SW * s - EXTRA.w) * fly}
          r={0.07 + (40 / SW - 0.07) * fly}
          glow={1 - fly * 0.6}
          op={Math.min(1, fly * 4)}
        >
          <Footage src={assets.clipMac} segs={MAC} />
        </Panel>
      ) : null}
    </AbsoluteFill>
  );
};
