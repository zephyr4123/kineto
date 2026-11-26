import { Fragment } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { backOut, clamp, easeIn, inOutQuint, outExpo, prog, punch } from "../../../engine/motion";
import { Monitor } from "../../../engine/snug/monitor";
import { type Repo, RepoCard } from "../../../engine/snug/repo";
import { Contact, Finger, Ripple } from "../../../engine/snug/touch";
import { assets } from "../assets.gen";
import { AppIcon, Cross, Wordmark } from "../components/brand";
import { Splash } from "../components/desk";
import { Footage, retime } from "../components/footage";
import { mixPose } from "../components/keys";
import { Phone } from "../components/phone";
import { DESK_PHONE, HOLD, MON, useG } from "../components/stage";
import { beat, C, MONO, NOTE, REPO_URL, SANS, SERIF, SNUG_URL, T, TOUCH, W } from "../theme";
import { HALF_GAP, NAME_TOP, SIZE, Y } from "./Lockup";
import { RESTORE_END } from "./Restore";

// 落版。显示器和手机往中间收拢、缩成 Snug 的图标（图标画的就是这几块屏），向日葵的图标从右边靠过来，中间一个乘号，
// 下面升起字标 —— 和开场是同一个画面。随后这一组整体缩小、让到上面，适配版的 GitHub 仓库卡片升上来，一根手指点亮 Star；
// 最后是两个仓库的地址和许可，跟着歌自己的渐弱收尾。

export const OUTRO_FROM = RESTORE_END;
export const OUTRO_LEN = T.end - OUTRO_FROM;

/** 设备收成图标的那一下（小节头后一拍） */
const POP = OUTRO_FROM + 24;
const PAIR = beat(49);
const NAME_AT = beat(50);
const CARD_AT = beat(51);
const STAR = beat(53);

/** 卡片上来时，图标和字标那一组缩到多大、往上让多少 */
const SMALL = 0.8;
const RISE = 262;
const CARD = { x: 90, y: 990 };
/** Star 按钮的中心 */
const STAR_AT = { x: CARD.x + 100, y: CARD.y + 175 };

export const REPO_CARD: Repo = { owner: "skyvense", name: "snug-sunlogin", desc: "让手机远程连上电脑时，拥有一块为手机而生的屏幕", lang: "Swift · MIT", dot: "#f05138" };
export const LICENSE_LINE = "MIT 开源，macOS 14+ 与 Windows 11";
const ADDRESSES = [
  ["向日葵版", REPO_URL],
  ["Snug 原版", SNUG_URL],
] as const;

const DESK = retime(
  [
    [OUTRO_FROM, HOLD.winDesk],
    [POP + 2, HOLD.winDesk],
  ],
  OUTRO_FROM,
);

export const Outro: React.FC = () => {
  const g = useG(OUTRO_FROM);
  // 设备收拢成图标
  const fold = prog(g, OUTRO_FROM, 24, inOutQuint);
  const melt = prog(g, POP - 10, 10, easeIn);
  const icon = prog(g, POP - 12, 14, outExpo);
  const pair = prog(g, PAIR, 34, outExpo);
  const cross = prog(g, PAIR + 10, 22, backOut);
  // 卡片晚半拍再上来，等字标那一组先让开
  const card = prog(g, CARD_AT + 12, 34, outExpo);
  // 图标和字标那一组让到上面
  const up = prog(g, CARD_AT - 8, 40, inOutQuint);
  const k = (at: number, dur = 26) => prog(g, at, dur, outExpo);
  // 手指：从右下伸过来，按下 Star，停一下抬走
  const fx = interpolate(g, [STAR - 46, STAR - 2], [STAR_AT.x + 620, STAR_AT.x], { ...clamp, easing: inOutQuint });
  const fy = interpolate(g, [STAR - 46, STAR - 2], [STAR_AT.y + 420, STAR_AT.y], { ...clamp, easing: inOutQuint });
  const lift = interpolate(g, [STAR - 46, STAR - 2, STAR + 10, STAR + 24], [1, 0, 0, 1], { ...clamp, easing: inOutQuint });
  const press = interpolate(g, [STAR - 3, STAR, STAR + 8, STAR + 12], [0, 1, 1, 0], clamp);
  const hand = interpolate(g, [STAR - 46, STAR - 36, STAR + 24, STAR + 40], [0, 1, 1, 0], clamp);
  const away = interpolate(g, [STAR + 10, STAR + 40], [0, 1], { ...clamp, easing: inOutQuint });
  return (
    <AbsoluteFill>
      {melt < 1 ? (
        <>
          <Monitor pose={mixPose(MON, { x: W / 2 - 17, y: Y - 27, w: 204, op: 1 - melt }, fold)}>
            <Footage src={assets.clipWinDesk} segs={DESK} />
          </Monitor>
          <Phone pose={mixPose(DESK_PHONE, { x: W / 2 + 63, y: Y + 44, w: 75, op: 1 - melt }, fold)} shadow={false}>
            <Splash />
          </Phone>
        </>
      ) : null}
      <AbsoluteFill style={{ transform: `translateY(${-RISE * up}px) scale(${1 - (1 - SMALL) * up})`, transformOrigin: `${W / 2}px ${Y}px` }}>
        <AppIcon brand="snug" x={W / 2 - HALF_GAP * pair} y={Y} size={SIZE} scale={(0.55 + 0.45 * icon) * punch(g, POP, 0.08, 18)} op={icon} />
        <AppIcon brand="sunlogin" x={W + 280 - (W / 2 - HALF_GAP + 280) * pair} y={Y} size={SIZE} rot={(1 - pair) * 24} scale={0.8 + 0.2 * pair} />
        <Cross x={W / 2} y={Y} size={68} k={cross} op={Math.min(1, cross * 1.5)} />
        <div style={{ position: "absolute", left: 0, width: W, top: NAME_TOP, display: "flex", justifyContent: "center" }}>
          <Wordmark g={g} at={NAME_AT} note={NOTE} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, opacity: card, transform: `translateY(${(1 - card) * 130}px)` }}>
        <RepoCard starred={g >= STAR} burst={prog(g, STAR, 22, outExpo)} repo={REPO_CARD} />
      </div>
      {hand > 0 ? (
        <div style={{ position: "absolute", left: 0, top: 0, opacity: hand }}>
          <Ripple x={STAR_AT.x} y={STAR_AT.y} t={g - STAR} size={1.5} color={TOUCH.color} />
          <Contact x={STAR_AT.x} y={STAR_AT.y} press={press} size={1.3} rgb={TOUCH.rgb} />
          <div style={{ position: "absolute", left: fx + away * 260, top: fy + away * 300, transform: "scale(1.25)", transformOrigin: "0 0" }}>
            <Finger lift={lift} press={press} />
          </div>
        </div>
      ) : null}
      {/* 两个仓库的地址并排写清楚：这一版在哪、原版在哪；最后一行是许可和系统要求 */}
      <div style={{ position: "absolute", left: 0, width: W, top: CARD.y + 306, display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap" }}>
        <div style={{ display: "grid", gridTemplateColumns: "auto auto", columnGap: 26, rowGap: 14, alignItems: "baseline" }}>
          {ADDRESSES.map(([label, url], i) => {
            const o = k(STAR + 28 + i * 10);
            return (
              <Fragment key={label}>
                <div style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 800, fontSize: 34, letterSpacing: "0.02em", color: C.ink, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{label}</div>
                <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 32, color: C.ink, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{url}</div>
              </Fragment>
            );
          })}
        </div>
        <div style={{ marginTop: 34, fontFamily: SANS, fontWeight: 500, fontSize: 36, letterSpacing: "0.03em", color: C.ink2, opacity: k(STAR + 52) }}>{LICENSE_LINE}</div>
      </div>
    </AbsoluteFill>
  );
};
