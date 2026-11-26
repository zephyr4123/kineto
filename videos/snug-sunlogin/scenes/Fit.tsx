import { AbsoluteFill, Easing } from "remotion";
import { easeIn, easeInOut, outExpo, prog, punch } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { Footage, retime } from "../components/footage";
import { type PoseKey, poseAt } from "../components/keys";
import { Phone, SH, SW } from "../components/phone";
import { HERO, HERO_NEAR, HOLD, useG } from "../components/stage";
import { drag, follow, Hand, Pinch, tap } from "../components/touch";
import { Headline } from "../components/type";
import { beat, C, T } from "../theme";

// 落差 → 亮相。手机从两枚图标让开的地方升上来，屏幕里是没装 Snug 时的样子：整块横屏桌面缩成中间一条，
// 双指放大、再拖着找（素材原样，手指按量出来的帧补上）。间奏最后那一截几乎无声，画面也只剩这几下拖动；
// 弱起的那记底鼓一到，屏幕从中缝向上下拉开，换成手机专属屏幕上的 App 资源库，手机顶大一号，底色从它身后晕成向日葵的黄。
// 之后点开 Chrome、窗口铺满、往下滚一段，停在主角位交给下一场。

export const FIT_FROM = T.problem - 6;
/** 交接给「双平台」的那一帧：手机停在 HERO_NEAR，屏幕停在 HOLD.mac */
export const FIT_END = T.platforms;
export const FIT_LEN = FIT_END - FIT_FROM;

// 点 Chrome 之后 15 帧窗口铺满：让铺满的那一格落在底鼓上，往下滚从下一记底鼓起
const TAP = beat(3) - 15;
const SCROLL = beat(4);

/** 落差那一段手机小一号，亮相时才顶到主角位 */
const SMALL = { x: 540, y: 1084, w: 520 };
const softBack = Easing.out(Easing.back(1.5));
const POSE: PoseKey[] = [
  [T.problem - 2, { x: 540, y: 2440, w: 500, rx: 26 }],
  [T.problem + 40, SMALL, outExpo],
  [T.drop - 22, SMALL],
  // 亮相前先往回缩一下
  [T.drop - 1, { ...SMALL, w: 498, y: SMALL.y + 8 }, easeIn],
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
      <Headline g={g} at={T.say - 8} out={T.drop - 6} lines={["整块桌面缩进手机"]} sub="要看清，先放大，再拖动" subAt={T.pinch - 6} />
      <Headline g={g} at={T.drop - 2} out={FIT_END - 2} lines={["手机专属屏幕"]} size={104} sub="一块与手机同比例的竖屏，窗口自动铺满" subAt={T.drop + 18} />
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
    </AbsoluteFill>
  );
};
