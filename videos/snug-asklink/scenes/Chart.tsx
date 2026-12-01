import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { backOut, inOutQuint, outExpo, outQuint, prog, punch } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { AppIcon, LOCKUP, MORPH } from "../components/brand";
import { BODY, CARD, COL, HERO, HERO_AT, LIST, PILL_W, PILLS, ROW, lerp } from "../components/chart/layout";
import { GetButton, Glow, Header, Rank, Row } from "../components/chart/parts";
import { Fingers } from "../components/pointer";
import { Phrases, Title } from "../components/type";
import { POP } from "../seams";
import { C, SANS, T, beat } from "../theme";

// 下载（J2）：Mac App Store 的商务免费榜，全用代码画。
// 开场的连连控图标一分为二：一枚跟着等式飞到顶上，这里的一枚往后一退，落进榜单的第 5 行，卡片和另外四行从它周围长出来。
// 手指点筛选条的「远控」：前四行一页页折走，连连控升到第一，名次从 5 滚到 1；再点「获取」，进度环走满变「打开」。
// 最后图标从卡片里弹出来，停在 POP，卡片向后倒下去；下一步从 POP 把图标展开成连连控的窗口。

export const CHART_FROM = MORPH.from;
export const CHART_LEN = T.connect + 20 - CHART_FROM;

/** 关键动作各在第几帧（都对在拍子上） */
const AT = {
  /** 图标和等式那枚从同一处分开，先停几帧 */
  part: MORPH.from,
  go: MORPH.from + 6,
  /** 落到第 5 行的位置 */
  landed: MORPH.from + 52,
  /** 第 2 小节头：最后一行落定，第 5 行亮起 */
  chart: T.chart,
  top5: beat(8.5),
  /** 第 10 拍：点「远控」 */
  filter: beat(10),
  /** 第 3 小节头：点「获取」 */
  get: beat(12),
  /** 一拍半后下载完 */
  done: beat(13.5),
  /** 图标弹出来 */
  pop: beat(14.5),
  /** 字退完 */
  out: T.connect - 9,
  /** 第 4 小节头：图标交给下一步，这里不再画 */
  hand: T.connect,
} as const;

const NAMES = ["腾讯会议", "飞书", "企业微信", "钉钉"] as const;
const APP = "连连控-远程控制";

/** 榜单的种子：卡片从第 5 行图标的位置长出来 */
const SEED = { x: COL.icon, y: LIST.y + BODY + ROW * 4.5, half: 90 } as const;

/** 一下鼓包：from 起 dur 帧内升起再落回 0，峰值偏前 */
const bell = (g: number, from: number, dur: number) => {
  const u = (g - from) / dur;
  return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u ** 0.6);
};
const topple = Easing.in(Easing.cubic);

// 短语行：第二个短语出现之前，第一个短语独自居中；第二个来了再一起让到两边。
// 「App Store 直接下载」连同间隔的宽度是从渲出来的画面上量的
const SECOND_W = 404 + 40;

export const Chart: React.FC = () => {
  const g = useCurrentFrame() + CHART_FROM;

  // 卡片的外框：先从第 5 行图标的位置长成列表，筛选之后收成大卡，最后向后倒下去
  const grow = prog(g, AT.go + 33, 34, outExpo);
  const reshape = prog(g, AT.filter + 2, 42, inOutQuint);
  const cy = lerp(LIST.y, HERO.y, reshape);
  const ch = lerp(LIST.h, HERO.h, reshape);
  const rect = {
    x: lerp(SEED.x - SEED.half, CARD.x, grow),
    y: lerp(SEED.y - SEED.half, cy, grow),
    w: lerp(SEED.half * 2, CARD.w, grow),
    h: lerp(SEED.half * 2, ch, grow),
  };
  const fall = prog(g, AT.pop + 6, 46, topple);
  const cardOpacity = prog(g, AT.go + 33, 10, outExpo) * (1 - prog(g, AT.pop + 22, 28, outQuint));

  // 前四行：逐行落位（从下往上，最后一行正好在小节头落定）；筛选之后从上往下一页页折走
  const enter = (i: number) => prog(g, AT.chart - 16 - i * 5, 16, backOut);
  const folds = NAMES.map((_, i) => prog(g, AT.filter + 2 + i * 3, 20, inOutQuint));
  const heights = folds.map((f) => ROW * Math.cos((f * Math.PI) / 2));
  const tops = heights.map((_, i) => cy + BODY + heights.slice(0, i).reduce((s, h) => s + h, 0));
  /** 连连控那一行的中心 */
  const r5 = cy + BODY + heights.reduce((s, h) => s + h, 0) + ROW / 2;

  // 连连控这一行的东西在「列表里的一行」和「大卡」两组位置之间走
  const hero = prog(g, AT.filter + 6, 36, inOutQuint);
  const r5In = prog(g, AT.landed - 8, 20, outExpo);
  const lit = prog(g, AT.chart - 3, 18, outExpo) * (1 - prog(g, AT.filter + 4, 14, outExpo));

  // 图标：分开 → 往后一退落进第 5 行 → 升成大卡的主角 → 弹出来停在 POP
  const travel = prog(g, AT.go, 46, inOutQuint);
  const shrink = prog(g, AT.go - 2, 40, outQuint);
  const lift = prog(g, AT.pop + 2, 40, outExpo);
  const start = { x: LOCKUP.cx + LOCKUP.d, y: LOCKUP.cy, s: LOCKUP.s };
  const inRow = { x: lerp(start.x, COL.icon, travel), y: lerp(start.y, r5, travel ** 1.25), s: lerp(start.s, COL.iconS, shrink) };
  const inHero = { x: lerp(inRow.x, 540, hero), y: lerp(inRow.y, cy + HERO_AT.iconY, hero), s: lerp(inRow.s, HERO_AT.iconS, hero) };
  const icon = { x: lerp(inHero.x, POP.x, lift), y: lerp(inHero.y, POP.y, lift), s: lerp(inHero.s, POP.s, lift) };
  const popping = bell(g, AT.pop + 2, 40);
  // 弹出来之后各样余波都收干净，交接那一帧就是一枚不带任何修饰的图标
  const settled = g >= AT.pop + 42;
  const iconScale = settled
    ? 1
    : punch(g, AT.landed, -0.06, 14) * punch(g, AT.chart, 0.08, 22) * punch(g, AT.filter + 42, 0.05, 20) * (1 - 0.06 * bell(g, AT.pop - 9, 12)) * (1 + 0.15 * popping);

  // 名次
  const roll = prog(g, AT.filter + 6, 30, outExpo);
  const badge = prog(g, AT.filter + 12, 26, backOut);
  const rankGone = prog(g, AT.pop, 10, outExpo);

  const slide = prog(g, AT.get - 10, 28, inOutQuint);

  return (
    <AbsoluteFill>
      <Title g={g} at={AT.filter} out={AT.out} text="远控第一" y={236} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - slide) * (SECOND_W / 2)}px)` }}>
        <Phrases
          g={g}
          out={AT.out}
          y={392}
          items={[
            ["商务免费榜 Top 5", AT.top5],
            ["App Store 直接下载", AT.get],
          ]}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: rect.x,
          top: rect.y,
          width: rect.w,
          height: rect.h,
          borderRadius: CARD.r,
          background: "rgba(255,255,255,0.94)",
          border: "1.5px solid rgba(21,18,46,0.06)",
          boxShadow: "0 44px 96px rgba(63,85,255,0.17), 0 8px 24px rgba(21,18,46,0.06)",
          overflow: "hidden",
          opacity: cardOpacity,
          transformOrigin: "50% 100%",
          transform: `perspective(1900px) rotateX(${70 * fall}deg) translateY(${150 * fall}px) scale(${1 - 0.14 * fall})`,
        }}
      >
        {/* 里面是一层和画面一样大的画布：外框怎么长，里面的东西都在自己的位置上不动 */}
        <div style={{ position: "absolute", left: -rect.x - 1.5, top: -rect.y - 1.5, width: 1080, height: 1920 }}>
          <Header y={cy} show={prog(g, AT.chart - 26, 24, outExpo)} picked={prog(g, AT.filter - 1, 16, outExpo)} />
          {NAMES.map((name, i) => (
            <Row key={name} i={i} name={name} top={tops[i]} enter={enter(i)} fold={folds[i]} />
          ))}
          <Glow y={r5} on={lit} scale={punch(g, AT.chart, 0.03, 22)} />
          <div
            style={{
              position: "absolute",
              left: lerp(COL.text, 540, hero),
              top: lerp(r5 - 20, cy + HERO_AT.nameY, hero),
              transform: `translate(${-50 * hero - (1 - r5In) * 6}%, -50%)`,
              fontFamily: SANS,
              fontWeight: lerp(600, 700, hero),
              fontSize: lerp(40, 58, hero),
              color: C.ink,
              whiteSpace: "nowrap",
              opacity: r5In,
            }}
          >
            {APP}
          </div>
          <div
            style={{
              position: "absolute",
              left: lerp(COL.text, 540 - 120, hero),
              top: lerp(r5 + 22, cy + HERO_AT.barY - 8, hero),
              width: lerp(214, 240, hero),
              height: lerp(14, 16, hero),
              borderRadius: 8,
              background: "#E8E7F2",
              opacity: r5In,
            }}
          />
          <GetButton
            g={g}
            x={lerp(COL.get, 540, hero)}
            y={lerp(r5, cy + HERO_AT.getY, hero)}
            w={lerp(COL.getW, HERO_AT.getW, hero)}
            h={lerp(COL.getH, HERO_AT.getH, hero)}
            show={r5In}
            tapAt={AT.get}
            doneAt={AT.done}
          />
        </div>
      </div>

      {g < AT.hand ? (
        <AppIcon src={assets.asklinkIcon} x={icon.x} y={icon.y} s={icon.s} scale={iconScale} glow={settled ? 0 : 0.8 * popping} shadow={settled ? 1 : 1 + 0.9 * popping} />
      ) : null}
      <Rank
        x={lerp(COL.rank, 540 - HERO_AT.iconS / 2 + 12, hero)}
        y={lerp(r5, cy + HERO_AT.iconY - HERO_AT.iconS / 2 + 12, hero)}
        size={lerp(44, 62, hero)}
        roll={roll}
        badge={badge}
        opacity={r5In * (1 - rankGone)}
        scale={punch(g, AT.filter + 38, 0.16, 20) * (1 - 0.4 * rankGone)}
      />

      <Fingers g={g} taps={[[AT.filter, PILLS.x + PILLS.pad + PILL_W * 1.5, LIST.y + PILLS.y + PILLS.h / 2 + 4]]} />
      <Fingers g={g} taps={[[AT.get, 540 + 20, HERO.y + HERO_AT.getY + 6]]} />
    </AbsoluteFill>
  );
};
