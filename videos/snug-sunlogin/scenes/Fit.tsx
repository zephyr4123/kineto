import { AbsoluteFill, Easing } from "remotion";
import { backOut, easeIn, easeInOut, inOutQuint, outExpo, prog, punch } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { Footage, retime } from "../components/footage";
import { AppIcon, Cross } from "../components/brand";
import { kf, type PoseKey, poseAt } from "../components/keys";
import { Phone, SH, SW } from "../components/phone";
import { HERO, HERO_NEAR, HOLD, useG } from "../components/stage";
import { drag, follow, Hand, Pinch, tap } from "../components/touch";
import { Headline } from "../components/type";
import { beat, C, DISPLAY, SERIF, T, W } from "../theme";

// 落差 → 亮相。手机从两枚图标让开的地方升上来，屏幕里是没装 Snug 时的样子：整块横屏桌面缩成中间一条，
// 双指放大、再拖着找（素材原样，手指按量出来的帧补上）。间奏最后那一截几乎无声，画面也只剩这几下拖动；
// 弱起的那记底鼓一到，屏幕从中缝向上下拉开，换成手机专属屏幕上的 App 资源库，手机顶大一号，底色从它身后晕成向日葵的黄。
// 之后点开 Chrome、窗口铺满、往下滚一段，停在主角位交给下一场。
//
// 手机上方有一行字把前后两种样子的来由讲明白，像一道加法：先是「向日葵原版」；亮相前变成「向日葵 ＋ 一个空位」，
// Snug 的图标从画外飞进来、正砸在手机上，屏幕就是被它撞开的；图标再跳上去填进空位，成了「向日葵 ＋ Snug」。

export const FIT_FROM = T.problem - 6;
/** 交接给「双平台」的那一帧：手机停在 HERO_NEAR，屏幕停在 HOLD.mac */
export const FIT_END = T.platforms;
export const FIT_LEN = FIT_END - FIT_FROM;

// 点 Chrome 之后 15 帧窗口铺满：让铺满的那一格落在底鼓上，往下滚从下一记底鼓起
const TAP = beat(3) - 15;
const SCROLL = beat(4);

/** 落差那一段手机小一号，亮相时才顶到主角位 */
const SMALL = { x: 540, y: 1094, w: 500 };
const softBack = Easing.out(Easing.back(1.5));
const POSE: PoseKey[] = [
  [T.problem - 2, { x: 540, y: 2440, w: 500, rx: 26 }],
  [T.problem + 40, SMALL, outExpo],
  [T.drop - 22, SMALL],
  // 亮相前先往回缩一下
  [T.drop - 1, { ...SMALL, w: 480, y: SMALL.y + 8 }, easeIn],
  [T.drop + 22, HERO, softBack],
  // 滚完之后镜头慢慢推近一点，不让画面停死
  [SCROLL + 90, HERO],
  [FIT_END, HERO_NEAR, easeInOut],
];

// 原版那段：先定在刚连上的样子，T.pinch 起原速放（片段每帧占成片两帧）—— 双指放大占 44 帧，后面四下拖动正好赶在亮相之前
const ORIG = retime(
  [
    [FIT_FROM, 27],
    [T.pinch, 27],
    [T.drop + 16, 27 + (T.drop + 16 - T.pinch) / 2],
  ],
  FIT_FROM,
);
// Snug 那段：资源库定到点 Chrome 的那一下 → 打开、铺满 → 定一会儿 → 往下滚一段（片段第 19–60 帧）→ 定住
const MAC = retime(
  [
    [T.drop - 4, 4],
    [TAP, 4],
    [TAP, 4.5],
    [TAP + 23, 16],
    [SCROLL - 6, 16],
    [SCROLL + 86, HOLD.mac],
    [FIT_END, HOLD.mac],
  ],
  FIT_FROM,
);

// 四下往右拖：素材第 67–75、84–86、95–97、105–108 帧，画面各往右走了 114、84、99、85 点
const f = (c: number) => T.pinch + (c - 27) * 2;
const SWIPES = [
  ...drag(f(58), f(66), { x: 112, y: 566 }, { x: 226, y: 566 }, easeInOut),
  ...drag(f(75), f(77), { x: 130, y: 560 }, { x: 214, y: 560 }),
  ...drag(f(86), f(88), { x: 122, y: 566 }, { x: 221, y: 566 }),
  ...drag(f(96), f(99), { x: 132, y: 560 }, { x: 217, y: 560 }),
];
// Chrome 里往下滚的那一段，逐帧量出来的累计位移（屏幕点）
const SCROLL_CUM = [1, 3, 5, 9, 14, 21, 28, 36, 44, 54, 64, 75, 86, 98, 110, 122, 134, 147, 161, 174, 188, 201, 215, 228, 241, 254, 267, 279, 291, 303, 315, 326, 336, 345, 354, 361, 368, 374, 379, 383, 386, 388];

// —— 手机上方的那道加法 ——
const ROW_Y = 216;
/** 图标整张图的边长；底板约占八成 */
const ICON = 150;
const PLATE = ICON * 0.81;
/** 中文字号；一个字连字距占 CH */
const ZH = 68;
const CH = ZH * 1.02;
const GAP = 14;
const OP_GAP = 34;
const PLUS = 44;
/** 「Snug」的字号，和它大约多宽（只影响整行居中差几个像素） */
const LATIN = 82;
const SNUG_W = LATIN * 2.45;
// 两种排法里各件的横坐标：「[图标] 向日葵原版」和「[图标] 向日葵 ＋ [图标] Snug」，都居中
const SOLO = (() => {
  const x0 = (W - (PLATE + GAP + CH * 5)) / 2;
  return { icon: x0 + PLATE / 2, text: x0 + PLATE + GAP };
})();
const SUM = (() => {
  const x0 = (W - (PLATE + GAP + CH * 3 + OP_GAP + PLUS + OP_GAP + PLATE + GAP + SNUG_W)) / 2;
  const text = x0 + PLATE + GAP;
  const plus = text + CH * 3 + OP_GAP + PLUS / 2;
  const slot = plus + PLUS / 2 + OP_GAP + PLATE / 2;
  return { icon: x0 + PLATE / 2, text, plus, slot, name: slot + PLATE / 2 + GAP };
})();
/** 「原版」让位、加号和空位出来的那一帧：亮相前不到一秒，正好在无声的那一截里 */
const ASK = T.drop - 50;
/** Snug 的图标从起飞到砸中手机用的帧数，砸中后跳到空位用的帧数 */
const DIVE = 26;
const HOP = 20;
/** 图标落进空位的那一帧（此时离空位只剩几个像素）：空位让出来，「Snug」跟着出来 */
const DOCK = T.drop + 13;

/** Snug 图标的去向：画外右上 → 手机正中（亮相那一帧）→ 加法里的空位 */
const flight = (frame: number) => ({
  x: kf(frame, [
    [T.drop - DIVE, 1170],
    [T.drop, SMALL.x, easeIn],
    [T.drop + HOP, SUM.slot, outExpo],
  ]),
  y: kf(frame, [
    [T.drop - DIVE, 600],
    [T.drop, SMALL.y, easeIn],
    [T.drop + HOP, ROW_Y, outExpo],
  ]),
  size: kf(frame, [
    [T.drop - DIVE, 360],
    [T.drop, 210, easeIn],
    [T.drop + HOP, ICON, outExpo],
  ]),
  rot: kf(frame, [
    [T.drop - DIVE, 28],
    [T.drop, 0, easeIn],
  ]),
});

const Equation: React.FC<{ g: number }> = ({ g }) => {
  const inn = prog(g, T.phoneLand - 4, 26, outExpo);
  const out = prog(g, FIT_END - 12, 10, easeIn);
  if (inn <= 0 || out >= 1) return null;
  // m：从「向日葵原版」挪成加法的左半边
  const m = prog(g, ASK, 24, inOutQuint);
  const plus = prog(g, ASK + 12, 20, backOut);
  const slot = prog(g, ASK + 16, 16, outExpo) * (1 - prog(g, DOCK - 7, 7, easeIn));
  const name = prog(g, DOCK - 1, 22, outExpo);
  // 图标落进空位时从它身后漾开的一圈
  const ring = prog(g, DOCK, 22, outExpo);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AppIcon brand="sunlogin" x={SOLO.icon + (SUM.icon - SOLO.icon) * m} y={ROW_Y} size={ICON} scale={0.5 + 0.5 * prog(g, T.phoneLand - 4, 22, backOut)} op={inn} />
      <div
        style={{
          position: "absolute",
          left: SOLO.text + (SUM.text - SOLO.text) * m,
          top: ROW_Y - ZH * 0.61,
          fontFamily: SERIF,
          fontWeight: 900,
          fontSize: ZH,
          lineHeight: 1.2,
          letterSpacing: "0.02em",
          color: C.ink,
          whiteSpace: "nowrap",
          opacity: inn,
          transform: `translateY(${(1 - inn) * 16}px)`,
        }}
      >
        向日葵<span style={{ opacity: 1 - prog(g, ASK - 4, 12, easeIn) }}>原版</span>
      </div>
      <Cross plus x={SUM.plus} y={ROW_Y} size={PLUS} weight={0.17} k={plus} op={Math.min(1, plus * 1.5)} />
      {ring > 0 && ring < 1 ? (
        <div
          style={{
            position: "absolute",
            left: SUM.slot - PLATE / 2,
            top: ROW_Y - PLATE / 2,
            width: PLATE,
            height: PLATE,
            borderRadius: PLATE * 0.225,
            border: `${6 * (1 - ring) + 1}px solid ${C.blue}`,
            opacity: (1 - ring) * 0.7,
            transform: `scale(${1 + 0.55 * ring})`,
          }}
        />
      ) : null}
      {/* 等着被填上的空位：虚线框轻轻一呼一吸 */}
      {slot > 0 ? (
        <div
          style={{
            position: "absolute",
            left: SUM.slot - PLATE / 2,
            top: ROW_Y - PLATE / 2,
            width: PLATE,
            height: PLATE,
            borderRadius: PLATE * 0.225,
            border: `4px dashed ${C.ink2}`,
            opacity: slot * (0.42 + 0.14 * Math.sin((g - ASK) / 5)),
            transform: `scale(${0.8 + 0.2 * slot})`,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: SUM.name,
          top: ROW_Y - LATIN * 0.61,
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: LATIN,
          lineHeight: 1.2,
          letterSpacing: "-0.045em",
          color: C.ink,
          opacity: name,
          transform: `translateX(${(1 - name) * -18}px)`,
        }}
      >
        Snug
      </div>
    </AbsoluteFill>
  );
};

/** 飞进来的 Snug 图标：砸中手机前拖着几道残影，砸中的那一下顶一下 */
const Dive: React.FC<{ g: number }> = ({ g }) => {
  if (g < T.drop - DIVE) return null;
  const out = prog(g, FIT_END - 12, 10, easeIn);
  if (out >= 1) return null;
  const now = flight(g);
  const ghosts = g < T.drop ? [6, 4, 2].filter((d) => g - d >= T.drop - DIVE) : [];
  return (
    <>
      {ghosts.map((d) => {
        const p = flight(g - d);
        return <AppIcon key={d} brand="snug" x={p.x} y={p.y} size={p.size} rot={p.rot} op={0.07 * (8 - d)} />;
      })}
      <AppIcon brand="snug" x={now.x} y={now.y} size={now.size} rot={now.rot} scale={punch(g, T.drop, 0.16, 14) * punch(g, DOCK, 0.14, 14)} op={(1 - out) * prog(g, T.drop - DIVE, 6, outExpo)} />
    </>
  );
};

/** 亮相那一下从手机身后漾开的光环 */
const Halo: React.FC<{ g: number; at: number; delay: number }> = ({ g, at, delay }) => {
  const t = (g - at - delay) / 46;
  if (t <= 0 || t >= 1) return null;
  const k = Easing.out(Easing.cubic)(t);
  const w = HERO.w * (0.9 + 1.5 * k);
  const h = w * (915 / 433);
  return (
    <div
      style={{
        position: "absolute",
        left: HERO.x - w / 2,
        top: HERO.y - h / 2,
        width: w,
        height: h,
        borderRadius: w * 0.16,
        border: `${10 * (1 - k) + 1}px solid ${C.amber}`,
        boxShadow: `0 0 ${60 * (1 - k)}px rgba(255,170,40,0.8), inset 0 0 ${60 * (1 - k)}px rgba(255,170,40,0.5)`,
        opacity: (1 - k) * 0.75,
      }}
    />
  );
};

export const Fit: React.FC = () => {
  const g = useG(FIT_FROM);
  const at = poseAt(g, POSE);
  // 升上来的手机在下一记底鼓上顿一下
  const pose = { ...at, w: at.w * punch(g, T.phoneLand, 0.028, 16) };
  // 屏幕从中缝拉开：k 是拉开了多少
  const k = prog(g, T.drop - 1, 18, outExpo);
  const gap = (1 - k) * 50;
  return (
    <AbsoluteFill>
      <Equation g={g} />
      <Headline g={g} at={T.say - 8} out={T.drop - 6} lines={["整块桌面缩进手机"]} y={296} size={84} sub="要看清，先放大，再拖动" subAt={T.pinch - 6} />
      <Headline g={g} at={T.drop - 2} out={FIT_END - 2} lines={["手机专属屏幕"]} y={292} size={96} sub="一块与手机同比例的竖屏，窗口自动铺满" subAt={T.drop + 18} />
      <Halo g={g} at={T.drop} delay={0} />
      <Halo g={g} at={T.drop} delay={9} />
      <Phone
        pose={pose}
        sheen={(g - T.drop - 6) / 34}
        hand={
          <>
            <Pinch g={g} from={f(28)} to={f(49)} c={{ x: 214, y: 440 }} r0={46} r1={112} angle={-38} path={easeInOut} />
            <Hand g={g} keys={SWIPES} />
            <Hand g={g} keys={tap(TAP, 150, 825)} />
            <Hand g={g} keys={follow(SCROLL, SCROLL_CUM, 262, 668)} />
          </>
        }
      >
        {k < 1 ? (
          <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.05 * k})`, filter: k > 0 ? `brightness(${1 - 0.45 * k})` : undefined }}>
            <Footage src={assets.clipOrig} segs={ORIG} />
          </div>
        ) : null}
        {k > 0 ? (
          <>
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(${gap}% 0 ${gap}% 0)` }}>
              <div style={{ position: "absolute", inset: 0, transform: `scale(${1.1 - 0.1 * k})` }}>
                <Footage src={assets.clipMac} segs={MAC} />
              </div>
              {/* 拉开的一瞬间是一片暖光，随即退掉 */}
              <div style={{ position: "absolute", inset: 0, background: "#fff1cf", opacity: (1 - k) ** 1.5 }} />
            </div>
            {/* 上下两道亮边 */}
            {k < 1
              ? [-1, 1].map((s) => (
                  <div
                    key={s}
                    style={{
                      position: "absolute",
                      left: 0,
                      width: SW,
                      top: SH / 2 + s * (SH / 2) * k - 2,
                      height: 4,
                      background: "#fff",
                      boxShadow: "0 0 18px 6px rgba(255,190,90,0.9)",
                      opacity: 1 - k,
                    }}
                  />
                ))
              : null}
          </>
        ) : null}
      </Phone>
      <Dive g={g} />
    </AbsoluteFill>
  );
};
