import { outExpo, outQuint, prog } from "../../../engine/motion";
import { screenPoint } from "../../../engine/snug/desk/devices";
import { TOUCH_TAPS } from "../../../engine/snug/desk/footage";
import { cam, DUAL, MAC_HERO, MON_HERO, PHONE_CENTER, PHONE_LEFT, PHONE_MAX, QUIT, READ, TOP_ROW, tilt, withCam } from "../../../engine/snug/desk/layouts";
import { Flight, Spotlight } from "../../../engine/snug/desk/marks";
import { DeskScene } from "../../../engine/snug/desk/scene";
import type { Shot, ShotKey } from "../../../engine/snug/desk/stage";
import { ASK_DISPLAY } from "../components/asklink";
import { type Phrase, Phrases, Title } from "../components/type";
import { at, EVENTS, LEAD, speedAt, TAIL, WINDOWS } from "../edl";
import { RIG } from "../rig";
import { TERM0 } from "../seams";
import { C, DISPLAY, MONO, SERIF, T } from "../theme";

// 上手（J6）：三屏实录，三个具体的场景连着走，中间不切。
// 1. Claude Code：资源库点「新建窗口」，新窗口从外接屏飞到手机、铺满、字号放大；启动 Claude Code 问一句，回复出来，手指翻看。
// 2. Safari：点 Safari，Claude 的窗口飞回外接屏，Safari 离开 MacBook 铺满手机；看网页；点「还原」，Safari 回到 Mac 原位。
// 3. ChatGPT：搜索、点开没在运行的 ChatGPT；手机键盘打字、发出、回复；在资源库里退出。
// 最后镜头回到外接屏上的 Claude Code，把它推到下一步终端的位置上。
// 三台设备、镜头、手指、窗口飞行都是 engine/snug/desk 的；这里只有这条片子的镜头关键帧和字。

export const HANDS_FROM = T.claude - LEAD;
export const HANDS_LEN = T.mcp + TAIL - HANDS_FROM;

const tap = (name: string) => TOUCH_TAPS.find((t) => t.name === name)!;

// ── Claude Code
const NEW = tap("newWindow");
const tapNew = at(NEW.t);
const extIn = at(EVENTS.extWindowIn);
const settled = at(EVENTS.extWindowSettled);
const extOut = at(EVENTS.extWindowOut);
const filled = at(EVENTS.phoneFilled);
const fontUp = at(EVENTS.fontUp);
const scroll = at(42.6);
// ── Safari
const tapSafari = at(tap("safari").t);
const claudeBack = at(EVENTS.extClaudeBack);
const claudeFull = at(EVENTS.extClaudeFull);
const safariOut = at(EVENTS.macSafariOut);
const safariIn = at(EVENTS.phoneSafari);
const browse = at(62.2);
const restorePart = at(79.2);
const back = at(EVENTS.macSafariBack);
// ── ChatGPT
const tapSearch = at(tap("search").t);
const launch = at(EVENTS.macChatgptLaunch);
const onPhone = at(92.62);
const chat = at(92.9);
const typing = at(EVENTS.typeHello);
const reply = at(98.25);
const quitPart = at(108.7);
const confirm = at(tap("quitConfirm").t);
const macBack = at(EVENTS.macChatgptBack);

// 外接屏上那扇新窗口、MacBook 上 Safari 的中心（屏幕上的比例）
const WIN = { u: (WINDOWS.ghostty.l + WINDOWS.ghostty.w / 2) / 100, v: (WINDOWS.ghostty.t + WINDOWS.ghostty.h / 2) / 100 };
const SAFARI = { u: (WINDOWS.safari.l + WINDOWS.safari.w / 2) / 100, v: (WINDOWS.safari.t + WINDOWS.safari.h / 2) / 100 };

/** 入场：手机已经在位（上一步留下的那台），两块 Mac 屏还在画外 */
const ENTER: Shot = { mon: { ...TOP_ROW.mon, x: TOP_ROW.mon.x - 760 }, mac: { ...TOP_ROW.mac, x: TOP_ROW.mac.x + 760 }, phone: TOP_ROW.phone };
/** 外接屏做主角：比原版式往下挪一点，给顶上的字让出地方 */
const MON = withCam(MON_HERO, cam(540, 925, 1));
/** 两屏联动：整体缩一点、往下挪，给顶上的字让出地方 */
const DUO = withCam(DUAL, cam(540, 860, 0.92));
/** 收尾：外接屏的画面正好落在下一步终端的位置上，另两台退到画外 */
const TERMINAL: Shot = {
  mon: { x: TERM0.x + TERM0.w / 2, y: TERM0.y + TERM0.h / 2, w: TERM0.w },
  mac: { x: 610, y: 2500, w: 800, op: 0 },
  phone: { x: 290, y: 2300, w: 400, op: 0 },
};

const KEYS: readonly ShotKey[] = [
  [HANDS_FROM, ENTER],
  [T.claude - 4, TOP_ROW, outExpo],
  [tapNew - 22, TOP_ROW],
  [tapNew + 30, TOP_ROW],
  // 新窗口在外接屏上出生：推过去看它缩小、滑走，再拉回来看它飞上手机、铺满
  [extIn - 2, MON],
  [extIn + 28, withCam(MON_HERO, cam(400, 740, 1.3)), outExpo],
  [extOut - 8, withCam(MON_HERO, cam(400, 740, 1.3))],
  [extOut + 22, MON],
  [filled + 30, PHONE_MAX],
  [scroll - 4, withCam(PHONE_MAX, cam(540, 1000, 1.05))],
  // 翻看回复：手机让到右边、侧过来
  [scroll + 40, READ],
  [T.web - 6, withCam(tilt(READ, -4, 2), cam(600, 1010, 1.06))],
  // 回资源库、点 Safari：三屏回到一排
  [tapSafari - 6, TOP_ROW],
  [claudeBack - 2, TOP_ROW],
  [claudeBack + 12, DUO, outExpo],
  [safariIn + 16, DUO],
  // 网页铺满：手机居中、侧过来一点，慢慢推近
  [browse + 26, tilt(PHONE_CENTER, 9, 2)],
  [restorePart - 10, withCam(tilt(PHONE_CENTER, -4, 2), cam(540, 1000, 1.08))],
  // 还原：MacBook 做主角
  [restorePart + 30, withCam(MAC_HERO, cam(540, 925, 1))],
  [T.chat - 4, withCam(MAC_HERO, cam(550, 900, 1.05))],
  // 搜索、冷启动：手机靠左，MacBook 在右上
  [T.chat + 34, PHONE_LEFT],
  [launch - 10, PHONE_LEFT],
  [launch + 16, withCam(PHONE_LEFT, cam(600, 900, 1.07)), outExpo],
  [onPhone + 2, withCam(PHONE_LEFT, cam(590, 920, 1.06))],
  [chat + 26, tilt(PHONE_CENTER, 8, 2)],
  [reply - 4, withCam(tilt(PHONE_CENTER, 4, 2), cam(540, 1000, 1.03))],
  [reply + 34, withCam(tilt(PHONE_CENTER, -6, 0), cam(540, 900, 1.12)), outExpo],
  [quitPart - 8, withCam(tilt(PHONE_CENTER, -8, 0), cam(540, 940, 1.16))],
  // 退出：手机左上、MacBook 在下
  [quitPart + 30, QUIT],
  [macBack + 22, withCam(QUIT, cam(600, 1010, 1.03))],
  // 回到外接屏上的 Claude Code；到位后显示器的外壳和支架淡掉，只剩那块画面交给下一步
  [T.mcp - 2, TERMINAL],
  [T.mcp + TAIL, { ...TERMINAL, mon: { ...TERMINAL.mon, op: 0 } }],
];

/** 顶上的字：一个 App 名（或功能名）加一行短语，短语跟着各自的动作出现 */
const Caption: React.FC<{ g: number; at: number; out: number; title: string; latin?: boolean; items: readonly Phrase[] }> = ({ g, at: from, out, title, latin, items }) => (
  <>
    <Title g={g} at={from} out={out} text={title} y={latin ? 192 : 196} size={latin ? 96 : 92} font={latin ? DISPLAY : SERIF} weight={latin ? 800 : 900} />
    <Phrases g={g} out={out} items={items} y={318} size={38} />
  </>
);

/** 左上角的小标：这是实录，此刻快了几倍 */
const Speed: React.FC<{ g: number }> = ({ g }) => {
  const k = prog(g, T.claude - 20, 24, outExpo) * (1 - prog(g, T.mcp - 30, 20, outQuint));
  if (k <= 0) return null;
  const x = speedAt(g);
  return (
    <div style={{ position: "absolute", left: 48, top: 110, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 600, fontSize: 26, color: C.ink2, opacity: k, whiteSpace: "nowrap" }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: "#FF4D4F", opacity: 0.55 + 0.45 * Math.sin(g / 9) }} />
      实录{x > 1.05 ? ` ${x >= 10 ? Math.round(x) : x.toFixed(1)}×` : ""}
    </div>
  );
};

export const Hands: React.FC = () => (
  <DeskScene
    rig={RIG}
    backdrop={() => null}
    offset={HANDS_FROM}
    length={HANDS_LEN}
    keys={KEYS}
    // 手机在第 10 小节头之前由上一步画（同一个位置），这里先不画，免得叠成两台
    adjust={(shot, g) => (g < T.claude ? { ...shot, phone: { ...shot.phone, op: 0 } } : shot)}
    mon={({ g }) => <Spotlight frame={g} at={settled - 4} out={extOut + 6} {...WINDOWS.ghostty} />}
    mac={({ g }) => (
      <>
        <Spotlight frame={g} at={claudeBack + 20} out={safariOut + 4} {...WINDOWS.safari} dim={0.26} />
        <Spotlight frame={g} at={back} out={T.chat + 10} {...WINDOWS.safari} />
        <Spotlight frame={g} at={macBack} out={macBack + 44} {...WINDOWS.chatgpt} />
      </>
    )}
    world={({ g, shot }) => {
      const phone = screenPoint("phone", shot.phone, 0.5, 0.5, ASK_DISPLAY);
      return (
        <>
          <Flight frame={g} at={extOut - 2} dur={filled - extOut + 4} from={screenPoint("mon", shot.mon, WIN.u, WIN.v)} to={screenPoint("phone", shot.phone, 0.5, 0.45, ASK_DISPLAY)} icon="ghostty" />
          <Flight frame={g} at={claudeBack - 4} dur={claudeFull - claudeBack} from={phone} to={screenPoint("mon", shot.mon, 0.5, 0.5)} icon="claude" bend={-0.22} />
          <Flight frame={g} at={safariOut - 8} dur={safariIn - safariOut + 8} from={screenPoint("mac", shot.mac, SAFARI.u, SAFARI.v)} to={phone} icon="safari" bend={0.25} />
          <Flight frame={g} at={onPhone - 6} dur={chat - onPhone + 14} from={screenPoint("mac", shot.mac, 0.5, 0.45)} to={phone} icon="chatgpt" bend={-0.25} />
          <Flight frame={g} at={confirm} dur={macBack - confirm + 14} from={phone} to={screenPoint("mac", shot.mac, 0.5, 0.5)} icon="chatgpt" bend={0.25} />
        </>
      );
    }}
    over={({ g }) => (
      <>
        <Speed g={g} />
        <Caption
          g={g}
          at={T.claude + 6}
          out={scroll + 8}
          title="Claude Code"
          latin
          items={[
            ["新建窗口", tapNew + 2],
            ["自动铺满", filled - 4],
            ["字号放大", fontUp],
          ]}
        />
        <Caption g={g} at={scroll + 30} out={T.web + 4} title="原生手势" items={[["跟手滚动", scroll + 44]]} />
        <Caption
          g={g}
          at={tapSafari - 4}
          out={T.chat - 2}
          title="Safari"
          latin
          items={[
            ["点开即上屏", safariIn - 20],
            ["换下即归位", back - 6],
          ]}
        />
        <Caption
          g={g}
          at={T.chat + 22}
          out={quitPart + 40}
          title="ChatGPT"
          latin
          items={[
            ["搜索打开", tapSearch + 30],
            ["手机键盘输入", typing - 4],
          ]}
        />
      </>
    )}
  />
);
