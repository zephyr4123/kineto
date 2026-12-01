import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { backOut, inOutQuint, outExpo, outQuint, prog, punch } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { AppIcon, LOCKUP, MORPH } from "../components/brand";
import { NEAR, ROW, WIDE, WIN, type View, lerp, onScreen, rowY } from "../components/chart/layout";
import { StoreWindow, TOP } from "../components/chart/store";
import { Fingers } from "../components/pointer";
import { Phrases, Title } from "../components/type";
import { POP } from "../seams";
import { C, T, beat } from "../theme";

// 下载（J2）：Mac App Store 的商务免费榜，照真实窗口和真实榜单画（见 components/chart）。
// 开场的连连控图标一分为二：一枚跟着等式飞到顶上，这里的一枚往后一退，落进榜单第 5 行它自己的位置，窗口和前四行同时出现。
// 镜头从整扇窗口推近到榜单这一栏；第 10 拍前四行让到后面、第 5 行圈出来（圈是片子加的标注，不是 App Store 的东西）；
// 第 3 小节头手指点这一行的「获取」，进度环走满变「打开」。最后图标从行里弹出来停在 POP，窗口向后倒下去。

export const CHART_FROM = MORPH.from;
export const CHART_LEN = T.connect + 20 - CHART_FROM;

/** 关键动作各在第几帧（都对在拍子上） */
const AT = {
  /** 图标和等式那枚从同一处分开，先停几帧 */
  go: MORPH.from + 6,
  /** 落到第 5 行的位置 */
  landed: MORPH.from + 52,
  /** 第 2 小节头：最后一行落定；镜头开始推近 */
  chart: T.chart,
  top5: beat(8.5),
  near: beat(9.7),
  /** 第 10 拍：圈出第 5 行 */
  focus: beat(10),
  /** 第 3 小节头：点「获取」 */
  get: beat(12),
  /** 一拍半后下载完 */
  done: beat(13.5),
  /** 图标弹出来 */
  pop: beat(14.5),
  /** 字退完 */
  out: T.connect - 9,
} as const;

const LAST = TOP.length - 1;
const topple = Easing.in(Easing.cubic);
/** 一下鼓包：from 起 dur 帧内升起再落回 0，峰值偏前 */
const bell = (g: number, from: number, dur: number) => {
  const u = (g - from) / dur;
  return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u ** 0.6);
};

// 短语行：第二个短语出现之前，第一个短语独自居中；第二个来了再一起让到两边。
// 「App Store 直接下载」连同间隔的宽度是从渲出来的画面上量的
const SECOND_W = 404 + 40;

export const Chart: React.FC = () => {
  const g = useCurrentFrame() + CHART_FROM;

  // 镜头：整扇窗口 → 推近到榜单这一栏
  const push = prog(g, AT.chart + 2, AT.near - AT.chart - 2, inOutQuint);
  const view: View = { s: lerp(WIDE.s, NEAR.s, push), ox: lerp(WIDE.ox, NEAR.ox, push), x: lerp(WIDE.x, NEAR.x, push), y: lerp(WIDE.y, NEAR.y, push) };
  const slot = onScreen(view, ROW.icon.x, rowY(LAST));

  // 窗口：图标快落位时浮出来；最后向后倒下去
  const rise = prog(g, AT.go + 16, 30, outExpo);
  const fall = prog(g, AT.pop + 6, 46, topple);
  const opacity = prog(g, AT.go + 16, 14, outExpo) * (1 - prog(g, AT.pop + 22, 28, outQuint));
  // 前四行从下往上一行行出现，第 1 行正好在小节头落定；连连控那一行跟着图标落位
  const rows = TOP.map((_, i) => (i === LAST ? prog(g, AT.landed - 8, 20, outExpo) : prog(g, AT.chart - 16 - i * 5, 16, backOut)));
  const focus = prog(g, AT.focus, 18, outExpo) * (1 - prog(g, AT.pop - 4, 14, outQuint));

  // 图标：分开 → 往后一退落进第 5 行 → 跟着镜头推近 → 弹出来停在 POP
  const travel = prog(g, AT.go, 46, inOutQuint);
  const shrink = prog(g, AT.go - 2, 40, outQuint);
  const lift = prog(g, AT.pop + 2, 40, outExpo);
  const start = { x: LOCKUP.cx + LOCKUP.d, y: LOCKUP.cy, s: LOCKUP.s };
  const docked = { x: lerp(start.x, slot.x, travel), y: lerp(start.y, slot.y, travel ** 1.25), s: lerp(start.s, ROW.icon.s * view.s, shrink) };
  const icon = { x: lerp(docked.x, POP.x, lift), y: lerp(docked.y, POP.y, lift), s: lerp(docked.s, POP.s, lift) };
  // 弹出来之后各样余波都收干净，交接那一帧就是一枚不带任何修饰的图标
  const settled = g >= AT.pop + 42;
  const iconScale = settled ? 1 : punch(g, AT.landed, -0.06, 14) * punch(g, AT.chart, 0.08, 22) * punch(g, AT.focus, 0.1, 22) * (1 - 0.06 * bell(g, AT.pop - 9, 12)) * (1 + 0.15 * bell(g, AT.pop + 2, 40));
  // 停在行里的时候影子收小，和旁边几枚图标一样贴着页面；飞着和弹出来的时候影子放开
  const shadow = lerp(1, 0.3, travel) + 0.7 * lift;

  const tap = onScreen(NEAR, ROW.get.x, rowY(LAST));
  const slide = prog(g, AT.get - 10, 28, inOutQuint);
  // 圈出第 5 行的框（画面坐标）
  const ringA = onScreen(view, 252, rowY(LAST) - 37);
  const ringB = onScreen(view, 686, rowY(LAST) + 37);

  return (
    <AbsoluteFill>
      <Title g={g} at={AT.focus} out={AT.out} text="远控第一" y={236} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - slide) * (SECOND_W / 2)}px)` }}>
        <Phrases
          g={g}
          out={AT.out}
          y={382}
          items={[
            ["商务免费榜 Top 5", AT.top5],
            ["App Store 直接下载", AT.get],
          ]}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: view.x,
          top: view.y,
          width: (WIN.w - view.ox) * view.s,
          height: WIN.h * view.s,
          borderRadius: WIN.r * view.s,
          overflow: "hidden",
          background: "#fff",
          boxShadow: "0 44px 96px rgba(63,85,255,0.18), 0 10px 28px rgba(21,18,46,0.10), 0 0 0 1px rgba(21,18,46,0.10)",
          opacity,
          transformOrigin: "50% 100%",
          transform: `perspective(2200px) translateY(${(1 - rise) * 70 + fall * 150}px) rotateX(${fall * 46}deg) scale(${0.94 + 0.06 * rise - 0.12 * fall})`,
        }}
      >
        <div style={{ position: "absolute", left: -view.ox * view.s, top: 0, width: WIN.w, height: WIN.h, transformOrigin: "0 0", transform: `scale(${view.s})` }}>
          <StoreWindow g={g} rows={rows} dim={focus} tapAt={AT.get} doneAt={AT.done} />
        </div>
      </div>

      {focus > 0 ? (
        <div
          style={{
            position: "absolute",
            left: ringA.x,
            top: ringA.y,
            width: ringB.x - ringA.x,
            height: ringB.y - ringA.y,
            borderRadius: 13 * view.s,
            border: `4px solid ${C.indigo}`,
            background: "rgba(63,85,255,0.05)",
            boxShadow: "0 0 0 10px rgba(63,85,255,0.10), 0 18px 44px rgba(63,85,255,0.20)",
            opacity: focus,
            transform: `scale(${1.05 - 0.05 * focus})`,
          }}
        />
      ) : null}

      {g < T.connect ? <AppIcon src={assets.asklinkIcon} x={icon.x} y={icon.y} s={icon.s} scale={iconScale} shadow={shadow} opacity={1} /> : null}

      <Fingers g={g} taps={[[AT.get, tap.x, tap.y]]} />
    </AbsoluteFill>
  );
};
