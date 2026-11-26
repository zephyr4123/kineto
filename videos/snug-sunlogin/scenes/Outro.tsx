import { AbsoluteFill } from "remotion";
import { backOut, easeIn, inOutQuint, outExpo, prog, punch } from "../../../engine/motion";
import { Monitor } from "../../../engine/snug/monitor";
import { type Repo, RepoCard } from "../../../engine/snug/repo";
import { assets } from "../assets.gen";
import { AppIcon, Cross, Wordmark } from "../components/brand";
import { Splash } from "../components/desk";
import { Footage, retime } from "../components/footage";
import { mixPose } from "../components/keys";
import { Phone } from "../components/phone";
import { DESK_PHONE, HOLD, MON, useG } from "../components/stage";
import { Poke } from "../components/touch";
import { beat, C, MAINTAINER, NOTE, SANS, SERIF, T, W } from "../theme";
import { HALF_GAP, NAME_TOP, SIZE, Y } from "./Lockup";
import { RESTORE_END } from "./Restore";

// 落版。显示器和手机往中间收拢、缩成 Snug 的图标（图标画的就是这几块屏），向日葵的图标从右边靠过来，中间一个乘号，
// 下面升起字标 —— 和开场是同一个画面。随后这一组整体缩小、让到上面，下面依次升起两张 GitHub 仓库卡片：
// 先是向日葵版（大的那张，上面写明由向日葵官方独立开发与维护），再是 Snug 原版（小一号）。
// 两个仓库各归各的：向日葵版是向日葵那边基于 Snug 做的适配，开发和维护都在他们那边，所以它排在前面、先点它的 Star。
// 一根手指先点亮向日葵版的 Star，再点原版的；最后一行是许可和系统要求，跟着歌自己的渐弱收尾。

export const OUTRO_FROM = RESTORE_END;
export const OUTRO_LEN = T.end - OUTRO_FROM;

/** 设备收成图标的那一下（小节头后一拍） */
const POP = OUTRO_FROM + 24;
const PAIR = beat(49);
const NAME_AT = beat(50);
const CARD_AT = beat(51);
const SECOND_AT = beat(51.75);
const STAR = beat(53);
const STAR_2 = beat(54);

/** 卡片上来时，图标和字标那一组缩到多大、往上让多少 */
const SMALL = 0.8;
const RISE = 350;
/** 仓库卡片是 900×250；原版那张缩成 MINOR 倍，居中摆在下面 */
const CARD = { x: 90, y: 940 };
const MINOR = 0.86;
const CARD_2 = { x: (W - 900 * MINOR) / 2, y: 1326 };
/** 两张卡片上 Star 按钮的中心（按钮在卡片里的 100, 175） */
const STAR_AT = { x: CARD.x + 100, y: CARD.y + 175 };
const STAR_2_AT = { x: CARD_2.x + 100 * MINOR, y: CARD_2.y + 175 * MINOR };

// 卡片上的简介取各自 GitHub 仓库简介的第一句
const SUNLOGIN_REPO: Repo = { owner: "skyvense", name: "snug-sunlogin", desc: "Snug 的向日葵（AweSun）移植版", lang: "Swift · MIT", dot: "#f05138" };
const SNUG_REPO: Repo = { owner: "zephyr4123", name: "snug", desc: "让远程 Mac 在任意设备上获得原生级体验", lang: "Swift · MIT", dot: "#f05138" };
export const LICENSE_LINE = "MIT 开源　macOS 14+ / Windows 11";

/** 卡片上方的一行：这是哪一版、谁在做。strong 时后半句也用正文色（向日葵版那行要读得清） */
const Caption: React.FC<{ x: number; y: number; k: number; label: string; text: string; size: number; strong?: boolean }> = ({ x, y, k, label, text, size, strong = false }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "baseline", gap: size * 0.5, whiteSpace: "nowrap", opacity: k, transform: `translateY(${(1 - k) * 16}px)` }}>
    <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: size, letterSpacing: "0.02em", color: C.ink }}>{label}</span>
    <span style={{ fontFamily: SANS, fontWeight: strong ? 600 : 500, fontSize: size * 0.84, letterSpacing: "0.03em", color: strong ? C.ink : C.ink2 }}>{text}</span>
  </div>
);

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
  const second = prog(g, SECOND_AT + 12, 34, outExpo);
  // 图标和字标那一组让到上面
  const up = prog(g, CARD_AT - 8, 40, inOutQuint);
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
      <Caption x={CARD.x + 8} y={CARD.y - 76} k={prog(g, CARD_AT + 20, 30, outExpo)} label="向日葵版" text={MAINTAINER} size={46} strong />
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, opacity: card, transform: `translateY(${(1 - card) * 130}px)` }}>
        <RepoCard starred={g >= STAR} burst={prog(g, STAR, 22, outExpo)} repo={SUNLOGIN_REPO} />
      </div>
      <Caption x={CARD_2.x + 8} y={CARD_2.y - 66} k={prog(g, SECOND_AT + 20, 30, outExpo)} label="原版" text="Snug 开源项目" size={40} />
      <div style={{ position: "absolute", left: CARD_2.x, top: CARD_2.y, opacity: second, transform: `translateY(${(1 - second) * 130}px) scale(${MINOR})`, transformOrigin: "0 0" }}>
        <RepoCard starred={g >= STAR_2} burst={prog(g, STAR_2, 22, outExpo)} repo={SNUG_REPO} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: W,
          top: CARD_2.y + 250 * MINOR + 62,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: 36,
          letterSpacing: "0.03em",
          color: C.ink2,
          whiteSpace: "nowrap",
          opacity: prog(g, STAR + 20, 26, outExpo),
        }}
      >
        {LICENSE_LINE}
      </div>
      <Poke
        g={g}
        stops={[
          { at: STAR, ...STAR_AT },
          { at: STAR_2, ...STAR_2_AT },
        ]}
        lead={46}
      />
    </AbsoluteFill>
  );
};
