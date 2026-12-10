// 第 12 镜 上手（第 96–144 拍）：三屏实录（snug-demo 录的外接屏、MacBook、手机），三件事连着走、中间不切，各 16 拍。
// 1. Claude Code：资源库点「新建窗口」，新窗口从外接屏飞到手机、铺满、字号放大；启动 Claude Code 问一句，回复出来，手指翻看。
// 2. Safari：点 Safari，Claude 的窗口飞回外接屏，Safari 离开 MacBook 铺满手机；看网页；点「还原」，Safari 回到 Mac 原位。
// 3. ChatGPT：搜索、点开没在运行的 ChatGPT；手机键盘打字、发出、回复。
// 手机外观换成 ToDesk 的（顶上黑边、两个胶囊、录像左右裁到 2:1，见 rig.tsx）。三台设备、镜头、手指、窗口飞行是 engine/snug/desk 的，
// 镜头关键帧沿用 snug-asklink 上手一段的走位（同一份素材、同一套事件），每段的字照 title-demote-to-label 先站稳再降成门牌。
import { outExpo, outQuint, prog } from "../../../engine/motion";
import { screenPoint } from "../../../engine/snug/desk/devices";
import { TOUCH_TAPS } from "../../../engine/snug/desk/footage";
import { cam, DUAL, MAC_HERO, MON_HERO, PHONE_CENTER, PHONE_LEFT, PHONE_MAX, READ, TOP_ROW, tilt, withCam } from "../../../engine/snug/desk/layouts";
import { Flight, Spotlight } from "../../../engine/snug/desk/marks";
import { DeskScene } from "../../../engine/snug/desk/scene";
import type { Shot, ShotKey } from "../../../engine/snug/desk/stage";
import { PlaneBackdrop } from "../components/backdrop";
import { TitleDemote } from "../components/caption";
import { TODESK_DISPLAY } from "../components/todesk";
import type { Cue } from "../components/sfx";
import { at, EDL, EVENTS, LEAD, speedAt, T, TAIL, WINDOWS } from "../edl";
import { RIG } from "../rig";
import { C, MONO } from "../theme";

export const HANDS_FROM = T.claude - LEAD;
export const HANDS_LEN = T.end + TAIL - HANDS_FROM;

const tap = (name: string) => TOUCH_TAPS.find((t) => t.name === name)!;

// ── Claude Code
const tapNew = at(tap("newWindow").t);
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

const WIN = { u: (WINDOWS.ghostty.l + WINDOWS.ghostty.w / 2) / 100, v: (WINDOWS.ghostty.t + WINDOWS.ghostty.h / 2) / 100 };
const SAFARI = { u: (WINDOWS.safari.l + WINDOWS.safari.w / 2) / 100, v: (WINDOWS.safari.t + WINDOWS.safari.h / 2) / 100 };

/** 入场：手机已经在位（上一镜交过来的那台），两块 Mac 屏还在画外 */
const ENTER: Shot = { mon: { ...TOP_ROW.mon, x: TOP_ROW.mon.x - 760 }, mac: { ...TOP_ROW.mac, x: TOP_ROW.mac.x + 760 }, phone: TOP_ROW.phone };
const MON = withCam(MON_HERO, cam(540, 925, 1));
const DUO = withCam(DUAL, cam(540, 860, 0.92));
/** 结尾：手机居中特写停住，落版的叠印从两侧盖上来 */
const LAST = withCam(tilt(PHONE_CENTER, -4, 2), cam(540, 960, 1.06));

const KEYS: readonly ShotKey[] = [
  [HANDS_FROM, ENTER],
  [T.claude - 4, TOP_ROW, outExpo],
  [tapNew - 22, TOP_ROW],
  [tapNew + 30, TOP_ROW],
  [extIn - 2, MON],
  [extIn + 28, withCam(MON_HERO, cam(400, 740, 1.3)), outExpo],
  [extOut - 8, withCam(MON_HERO, cam(400, 740, 1.3))],
  [extOut + 22, MON],
  [filled + 30, PHONE_MAX],
  [scroll - 4, withCam(PHONE_MAX, cam(540, 1000, 1.05))],
  [scroll + 30, READ],
  [T.web - 6, withCam(tilt(READ, -4, 2), cam(600, 1010, 1.06))],
  [tapSafari - 6, TOP_ROW],
  [claudeBack - 2, TOP_ROW],
  [claudeBack + 12, DUO, outExpo],
  [safariIn + 16, DUO],
  [browse + 26, tilt(PHONE_CENTER, 9, 2)],
  [restorePart - 10, withCam(tilt(PHONE_CENTER, -4, 2), cam(540, 1000, 1.08))],
  [restorePart + 30, withCam(MAC_HERO, cam(540, 925, 1))],
  [T.chat - 4, withCam(MAC_HERO, cam(550, 900, 1.05))],
  [T.chat + 34, PHONE_LEFT],
  [launch - 10, PHONE_LEFT],
  [launch + 16, withCam(PHONE_LEFT, cam(600, 900, 1.07)), outExpo],
  [onPhone + 2, withCam(PHONE_LEFT, cam(590, 920, 1.06))],
  [chat + 26, tilt(PHONE_CENTER, 8, 2)],
  [reply - 4, withCam(tilt(PHONE_CENTER, 4, 2), cam(540, 1000, 1.03))],
  [T.end, LAST],
  [T.end + TAIL, withCam(tilt(PHONE_CENTER, -6, 2), cam(540, 960, 1.1))],
];

/** 右上角的小标：这是实录，此刻快了几倍 */
const Speed: React.FC<{ g: number }> = ({ g }) => {
  const k = prog(g, T.claude - 20, 24, outExpo) * (1 - prog(g, T.end - 30, 20, outQuint));
  if (k <= 0) return null;
  const x = speedAt(g);
  return (
    <div style={{ position: "absolute", right: 56, top: 104, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 600, fontSize: 28, color: C.ink2, opacity: k, whiteSpace: "nowrap" }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: "#FF4D4F", opacity: 0.55 + 0.45 * Math.sin(g / 9) }} />
      实录{x > 1.05 ? ` ${x >= 10 ? Math.round(x) : x.toFixed(1)}×` : ""}
    </div>
  );
};

export const Hands: React.FC = () => (
  <DeskScene
    rig={RIG}
    backdrop={(g, c) => <PlaneBackdrop g={g} cam={c} on={Math.min(1, Math.max(0, (g - HANDS_FROM) / 40))} />}
    offset={HANDS_FROM}
    length={HANDS_LEN}
    keys={KEYS}
    // 上一镜的手机停在同一个位置，这台在入场的前 16 帧里淡入，屏幕内容从 ToDesk 实录过渡到三屏实录
    adjust={(shot, g) => (g < HANDS_FROM + 16 ? { ...shot, phone: { ...shot.phone, op: (g - HANDS_FROM) / 16 } } : shot)}
    mon={({ g }) => <Spotlight frame={g} at={settled - 4} out={extOut + 6} {...WINDOWS.ghostty} />}
    mac={({ g }) => (
      <>
        <Spotlight frame={g} at={claudeBack + 20} out={safariOut + 4} {...WINDOWS.safari} dim={0.26} />
        <Spotlight frame={g} at={back} out={T.chat + 10} {...WINDOWS.safari} />
      </>
    )}
    world={({ g, shot }) => {
      const phone = screenPoint("phone", shot.phone, 0.5, 0.5, TODESK_DISPLAY);
      return (
        <>
          <Flight frame={g} at={extOut - 2} dur={filled - extOut + 4} from={screenPoint("mon", shot.mon, WIN.u, WIN.v)} to={screenPoint("phone", shot.phone, 0.5, 0.45, TODESK_DISPLAY)} icon="ghostty" />
          <Flight frame={g} at={claudeBack - 4} dur={claudeFull - claudeBack} from={phone} to={screenPoint("mon", shot.mon, 0.5, 0.5)} icon="claude" bend={-0.22} />
          <Flight frame={g} at={safariOut - 8} dur={safariIn - safariOut + 8} from={screenPoint("mac", shot.mac, SAFARI.u, SAFARI.v)} to={phone} icon="safari" bend={0.25} />
          <Flight frame={g} at={onPhone - 6} dur={chat - onPhone + 14} from={screenPoint("mac", shot.mac, 0.5, 0.45)} to={phone} icon="chatgpt" bend={-0.25} />
        </>
      );
    }}
    over={({ g }) => (
      <>
        <Speed g={g} />
        <TitleDemote
          g={g}
          at={T.claude + 4}
          out={T.web - 8}
          title="Claude Code"
          latin
          items={[
            ["新建窗口", tapNew + 2],
            ["自动铺满", filled - 4],
            ["字号放大", fontUp],
          ]}
        />
        <TitleDemote
          g={g}
          at={T.web + 2}
          out={T.chat - 6}
          title="Safari"
          latin
          items={[
            ["点开即上屏", safariIn - 20],
            ["换下即归位", back - 6],
          ]}
        />
        <TitleDemote
          g={g}
          at={T.chat + 2}
          out={T.end - 4}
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

/** 三屏里每一次手指点按一声轻点（只算剪进片子里的）、四次窗口飞行各一声嗖、三个标题落定各一声闷响、ChatGPT 打字一段键声 */
export const HANDS_SFX: readonly Cue[] = [
  ...TOUCH_TAPS.filter((t) => EDL.inCut(t.t) && at(t.t) < T.end).map((t): Cue => ({ at: at(t.t), src: "sfxTap", vol: 0.9 })),
  { at: extOut - 2 + Math.round((filled - extOut + 4) / 2), src: "sfxWhooshShort", vol: 0.35 },
  { at: claudeBack - 4 + Math.round((claudeFull - claudeBack) / 2), src: "sfxWhooshShort", vol: 0.3 },
  { at: safariOut - 8 + Math.round((safariIn - safariOut + 8) / 2), src: "sfxWhooshShort", vol: 0.35 },
  { at: onPhone - 6 + Math.round((chat - onPhone + 14) / 2), src: "sfxWhooshShort", vol: 0.35 },
  ...[T.claude, T.web, T.chat].map((t): Cue => ({ at: t + 14, src: "sfxThump", vol: 0.3 })),
  { at: typing, src: "sfxKeyboard", vol: 0.3 },
];
