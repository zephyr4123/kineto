import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, Avatar, clamp, Field, headStyle, KeyAvatar, metaStyle, numStyle, Odometer, outExpo, prog, shadow } from "../components/kit";
import { PEOPLE } from "../data/people";
import { DAILY, dayLabel, personOf, STAR_ORDER } from "../data/stats";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";

// 镜7 一天 527 颗（自己设计）。每一天是一根柱子，柱子由那天点 Star 的人的头像一格格砌成。
// 天亮了：亮色从底部升上来盖住夜色。前五天很快砌好；11-18 那一根一路往上长，镜头跟着往上摇，长出画面；
// 途经第 500 颗（vfffz）时框住他；长完是「+527」。镜头落回来，11-19 再砌 234 格。

export const SURGE_FROM = beat(B.surge);
export const SURGE_LEN = beat(B.ranks + 1) - SURGE_FROM;
const L = (b: number) => beat(B.surge + b) - SURGE_FROM;

const DAYS7 = [0, 1, 2, 3, 4, 5, 6]; // 11-13 … 11-19
const PER_ROW = 8;
const T = 26; // 头像格
const G = 3;
const STEP = T + G;
const COL_W = PER_ROW * STEP - G;
const COL_GAP = 34;
const X0 = (1920 - (DAYS7.length * COL_W + (DAYS7.length - 1) * COL_GAP)) / 2;
const BASE = 900; // 柱底

// 每天点 Star 的人（按先后）
const BY_DAY = DAYS7.map((d) => STAR_ORDER.filter((i) => Math.floor(PEOPLE[i][2] / 1440) === d));
const V500 = personOf("vfffz");
const V500_POS = BY_DAY[5].indexOf(V500);

// 每根柱子什么时候砌：[开始拍, 结束拍]
const BUILD: readonly [number, number][] = [
  [0.5, 0.7],
  [0.6, 1.1],
  [0.7, 1.3],
  [0.8, 1.6],
  [0.9, 1.5],
  [1.6, 4.6],
  [5.6, 6.8],
];
const SEG = (d: number) => (t: number) => interpolate(t, BUILD[d], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.6, 1) });

const colTop = (n: number) => BASE - Math.ceil(n / PER_ROW) * STEP;

export const Surge: React.FC = () => {
  const f = useCurrentFrame();
  const beatNow = interpolate(f, [0, L(8)], [0, 8]);

  // 天亮：亮色从底部升上来
  const dawn = prog(f, 0, L(0.9), Easing.bezier(0.45, 0, 0.15, 1));

  // 11-18 那根长到哪了；镜头跟着它的顶往上摇，之后落回
  const grown18 = SEG(5)(beatNow) * BY_DAY[5].length;
  const top18 = colTop(grown18);
  // 第 500 颗出现后先停住一秒多，让人看清，再追上柱顶
  const t500 = interpolate(V500_POS / BY_DAY[5].length, [0, 1], BUILD[5]);
  const cap = interpolate(f, [L(t500 + 1.3), L(t500 + 1.9)], [600, 1600], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const follow = Math.min(Math.max(0, 340 - top18), cap);
  const back = prog(f, L(5.3), L(6.3), Easing.bezier(0.5, 0, 0.2, 1));
  const camY = follow * (1 - back) + back * 0;
  // 落回后整体缩一点，柱顶仍然出画
  const zoom = 1 - back * 0.08;

  // 第 500 颗
  const lock500 = spring({ frame: f - L(t500), fps: FPS, config: { damping: 14, stiffness: 170 } });
  const show500 = prog(f, L(t500), L(t500 + 0.5)) * (1 - prog(f, L(t500 + 1.9), L(t500 + 2.4)));

  // +527
  const badge = spring({ frame: f - L(4.6), fps: FPS, config: { damping: 12, stiffness: 160 } });
  const head = prog(f, L(0.6), L(1.4));

  const cx = (d: number) => X0 + d * (COL_W + COL_GAP);

  return (
    <AbsoluteFill style={{ clipPath: `inset(${(1 - dawn) * 100}% 0 0 0)` }}>
      <Field role="star" frame={f} seed={17} tilt={6} />
      {/* 天亮的前沿：一道暖色 */}
      {dawn < 1 ? <div style={{ position: "absolute", left: 0, right: 0, top: (1 - dawn) * 1080 - 4, height: 90, background: `linear-gradient(${RAMP.yellow[2]}, transparent)` }} /> : null}

      {/* 标题 */}
      <div style={{ position: "absolute", left: 130, top: 84, opacity: head * (1 - prog(f, L(1.8), L(2.4))) + head * prog(f, L(5.8), L(6.6)), zIndex: 5 }}>
        <div style={{ ...headStyle(64, INK, 700) }}>每日新增 Star</div>
        <div style={{ ...metaStyle(30, RAMP.yellow[8], 700), marginTop: 8 }}>11-13 → 11-19</div>
      </div>

      <AbsoluteFill style={{ transform: `translateY(${camY}px) scale(${zoom})`, transformOrigin: "50% 100%" }}>
        {DAYS7.map((d) => {
          const list = BY_DAY[d];
          const k = SEG(d)(beatNow);
          const shown = Math.floor(k * list.length);
          const x = cx(d);
          const is18 = d === 5;
          const rows = Math.ceil(Math.min(list.length, shown + 1) / PER_ROW);
          return (
            <div key={d}>
              {/* 柱身：白色底座，头像砌在上面 */}
              {shown > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: x - 10,
                    width: COL_W + 20,
                    top: BASE - rows * STEP - 10,
                    height: rows * STEP + 10,
                    borderRadius: "16px 16px 4px 4px",
                    background: "#FFFFFF",
                    boxShadow: shadow("star", 1),
                  }}
                />
              ) : null}
              {list.slice(0, shown + 1).map((pi, j) => {
                if (j >= list.length) return null;
                const col = j % PER_ROW;
                const row = Math.floor(j / PER_ROW);
                // 刚砌上去的那几格从上面落下来
                const age = (k * list.length - j) / 6;
                if (age <= 0) return null;
                const drop = Math.max(0, 1 - age);
                const o = Math.min(1, age + 0.2);
                return (
                  <div key={pi} style={{ position: "absolute", left: x + col * STEP, top: BASE - (row + 1) * STEP - drop * 26, opacity: o }}>
                    <Avatar i={pi} size={T} style={{ borderRadius: 5 }} />
                  </div>
                );
              })}
              {/* 柱底：日期与当天的数 */}
              <div style={{ position: "absolute", left: x - 20, width: COL_W + 40, top: BASE + 18, textAlign: "center" }}>
                <div style={{ ...metaStyle(28, INK, is18 ? 800 : 600) }}>{dayLabel(d)}</div>
                <div style={{ ...numStyle(32, is18 ? INK : RAMP.yellow[8]), marginTop: 8, opacity: prog(f, L(BUILD[d][1]), L(BUILD[d][1] + 0.4)) }}>
                  +{DAILY[d].add}
                </div>
              </div>
            </div>
          );
        })}
        {/* 底线 */}
        <div style={{ position: "absolute", left: X0 - 40, width: 1920 - 2 * X0 + 80, top: BASE + 4, height: 3, borderRadius: 2, background: alpha(INK, 0.18) }} />

        {/* 第 500 颗：框住那一格，旁边一张小卡 */}
        {show500 > 0.001
          ? (() => {
              const col = V500_POS % PER_ROW;
              const row = Math.floor(V500_POS / PER_ROW);
              const x = cx(5) + col * STEP;
              const y = BASE - (row + 1) * STEP;
              return (
                <>
                  <div
                    style={{
                      position: "absolute",
                      left: x - 6,
                      top: y - 6,
                      width: T + 12,
                      height: T + 12,
                      borderRadius: 8,
                      border: `3px solid ${INK}`,
                      transform: `scale(${2.2 - 1.2 * lock500})`,
                      opacity: show500,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      right: 1920 - (x - 70),
                      top: y - 46,
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "12px 24px 12px 12px",
                      borderRadius: 999,
                      background: "#FFFFFF",
                      boxShadow: shadow("star", 1.2),
                      opacity: show500,
                      transform: `translateX(${(1 - show500) * 20}px)`,
                    }}
                  >
                    <KeyAvatar k="gh:vfffz" size={76} />
                    <div>
                      <div style={{ ...headStyle(38, INK, 700) }}>第 500 颗</div>
                      <div style={{ ...metaStyle(26, RAMP.yellow[8], 700) }}>vfffz · 11-18 10:43</div>
                    </div>
                  </div>
                </>
              );
            })()
          : null}

        {/* +527：骑在柱顶上 */}
        <div
          style={{
            position: "absolute",
            left: cx(5) + COL_W / 2 - 260,
            width: 520,
            top: Math.min(top18, colTop(BY_DAY[5].length)) - 200,
            textAlign: "center",
            transform: `scale(${badge})`,
            transformOrigin: "50% 100%",
            opacity: Math.min(1, badge * 1.5),
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <div style={{ ...numStyle(150, INK), lineHeight: 1 }}>+</div>
            <Odometer value={interpolate(f, [L(4.6), L(5.2)], [400, 527], { ...clamp, easing: outExpo })} size={150} />
          </div>
          <div style={{ ...headStyle(42, INK, 700), marginTop: 12 }}>11-18 单日</div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `linear-gradient(${alpha(MAIN.star, 0)} 70%, ${alpha(MAIN.star, 0.08)})` }} />
    </AbsoluteFill>
  );
};
