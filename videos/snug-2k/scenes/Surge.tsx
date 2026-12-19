import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, Avatar, clamp, Field, headStyle, KeyAvatar, metaStyle, numStyle, Odometer, outExpo, prog, shadow } from "../components/kit";
import { PEOPLE } from "../data/people";
import { DAILY, dayLabel, personOf, STAR_ORDER } from "../data/stats";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";

// 镜7 一天 527 颗（自己设计）。每一天是一块方阵，由那天点 Star 的人的头像按先后一格格砌成，面积就是那天的新增；
// 七天并排在一屏里，从下往上砌。前五天很快砌好；11-18 那一块一路砌满，镜头推近到看得清人脸，途经第 500 颗（vfffz）时框住他；
// 砌满后拉回，「+527」落在它上面。最后 11-19 再砌 234 格。
// （第二版用竖柱，527 那根高过两屏，镜头一跟上去画面就只剩一根细柱；头像在落下途中半透明、浮在底座外。这一版都在一屏里，头像落定才显示。）

export const SURGE_FROM = beat(B.surge);
export const SURGE_LEN = beat(B.ranks + 1) - SURGE_FROM;
const L = (b: number) => beat(B.surge + b) - SURGE_FROM;

const DAYS7 = [0, 1, 2, 3, 4, 5, 6]; // 11-13 … 11-19
const T = 21; // 头像格
const G = 2;
const STEP = T + G;
const GAP = 36;
const BASE = 860; // 方阵底边

// 每天点 Star 的人（按先后）与方阵尺寸：略高于正方（高 ≈ 宽 × 1.25），七块并排正好铺满一屏宽
const BY_DAY = DAYS7.map((d) => STAR_ORDER.filter((i) => Math.floor(PEOPLE[i][2] / 1440) === d));
const COLS = BY_DAY.map((l) => Math.max(1, Math.ceil(Math.sqrt(l.length / 1.25))));
const ROWS = BY_DAY.map((l, d) => Math.ceil(l.length / COLS[d]));
const W = COLS.map((c) => c * STEP - G);
const X0 = (1920 - (W.reduce((a, b) => a + b, 0) + GAP * (DAYS7.length - 1))) / 2;
const BX = DAYS7.map((d) => X0 + W.slice(0, d).reduce((a, b) => a + b, 0) + GAP * d);
/** 第 d 天第 j 个人的格子：从底边往上一行行砌，每行从左到右 */
const cellOf = (d: number, j: number) => ({ x: BX[d] + (j % COLS[d]) * STEP, y: BASE - (Math.floor(j / COLS[d]) + 1) * STEP + G });

const V500 = personOf("vfffz");
const V500_POS = BY_DAY[5].indexOf(V500);

// 每块什么时候砌：[开始拍, 结束拍]
const BUILD: readonly [number, number][] = [
  [0.6, 0.7],
  [0.65, 1.15],
  [0.75, 1.3],
  [0.85, 1.55],
  [0.95, 1.5],
  [1.7, 4.5],
  [5.6, 6.8],
];
const filled = (d: number, b: number) => interpolate(b, BUILD[d], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.6, 1) }) * BY_DAY[d].length;

// 推近：以 11-18 那块的中心为原点
const C18 = { x: BX[5] + W[5] / 2, y: BASE - (ROWS[5] * STEP) / 2 };
const ZOOM = 1.42;

export const Surge: React.FC = () => {
  const f = useCurrentFrame();
  const b = interpolate(f, [0, L(8)], [0, 8]);

  // 天亮：亮色从底部升上来盖住夜色
  const dawn = prog(f, 0, L(0.9), Easing.bezier(0.45, 0, 0.15, 1));

  // 镜头：11-18 开始砌时推近，砌满后拉回
  const zin = prog(f, L(1.7), L(2.9), Easing.bezier(0.5, 0, 0.2, 1));
  const zout = prog(f, L(4.5), L(5.3), Easing.bezier(0.5, 0, 0.2, 1));
  const z = 1 + (ZOOM - 1) * zin * (1 - zout);
  // 推近时把 11-18 那块挪到画面正中偏下
  const ox = (960 - C18.x) * zin * (1 - zout);
  const oy = (560 - C18.y) * zin * (1 - zout);
  const toScreen = (x: number, y: number) => ({ x: C18.x + (x - C18.x) * z + ox, y: C18.y + (y - C18.y) * z + oy });

  // 第 500 颗
  const at500 = invertBuild(5, V500_POS + 1);
  const lock500 = spring({ frame: f - L(at500), fps: FPS, config: { damping: 14, stiffness: 170 } });
  const show500 = prog(f, L(at500), L(at500 + 0.4)) * (1 - prog(f, L(at500 + 1.6), L(at500 + 2)));

  const badge = spring({ frame: f - L(4.9), fps: FPS, config: { damping: 12, stiffness: 160 } });
  const head = prog(f, L(0.6), L(1.4));
  const p500 = cellOf(5, V500_POS);
  const s500 = toScreen(p500.x + T / 2, p500.y + T / 2);

  return (
    <AbsoluteFill style={{ clipPath: `inset(${(1 - dawn) * 100}% 0 0 0)` }}>
      <Field role="star" frame={f} seed={17} tilt={6} />
      {dawn < 1 ? <div style={{ position: "absolute", left: 0, right: 0, top: (1 - dawn) * 1080 - 4, height: 90, background: `linear-gradient(${RAMP.yellow[2]}, transparent)` }} /> : null}

      {/* 标题：推近时让开 */}
      <div style={{ position: "absolute", left: 130, top: 84, opacity: head * (1 - zin * (1 - zout)), zIndex: 5 }}>
        <div style={{ ...headStyle(64, INK) }}>每日新增 Star</div>
        <div style={{ ...metaStyle(30, RAMP.yellow[8]), marginTop: 10 }}>11-13 → 11-19</div>
      </div>

      <AbsoluteFill style={{ transform: `translate(${ox}px, ${oy}px) scale(${z})`, transformOrigin: `${C18.x}px ${C18.y}px` }}>
        {/* 底线 */}
        <div style={{ position: "absolute", left: X0 - 40, width: 1920 - 2 * X0 + 80, top: BASE + 10, height: 3, borderRadius: 2, background: alpha(INK, 0.16) }} />
        {DAYS7.map((d) => {
          const list = BY_DAY[d];
          const k = filled(d, b);
          const n = Math.floor(k);
          const is18 = d === 5;
          const done = prog(f, L(BUILD[d][1]), L(BUILD[d][1] + 0.4));
          const rows = Math.ceil(Math.max(1, n) / COLS[d]);
          return (
            <div key={d}>
              {/* 托底的白板：跟着砌上去的行数长高，头像都落在板内 */}
              {n > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: BX[d] - 8,
                    width: W[d] + 16,
                    top: BASE - rows * STEP + G - 8,
                    height: rows * STEP - G + 16,
                    borderRadius: 12,
                    background: "#FFFFFF",
                    boxShadow: shadow("star", is18 ? 1.3 : 0.8),
                  }}
                />
              ) : null}
              {list.slice(0, n).map((pi, j) => {
                const c = cellOf(d, j);
                // 刚砌上的一格：从 1.25 倍缩回原位，不透明
                const age = Math.min(1, (k - j) / 5);
                // 框住第 500 颗时，其余的人压暗，让那一格和指引线跳出来
                const dim = pi === V500 ? 1 : 1 - 0.62 * show500;
                return (
                  <div key={pi} style={{ position: "absolute", left: c.x, top: c.y, opacity: dim, transform: `scale(${1.25 - 0.25 * age})` }}>
                    <Avatar i={pi} size={T} style={{ borderRadius: 4 }} />
                  </div>
                );
              })}
              {/* 日期与当天的数 */}
              <div style={{ position: "absolute", left: BX[d] + W[d] / 2 - 90, width: 180, top: BASE + 28, textAlign: "center" }}>
                <div style={{ ...metaStyle(26, INK, is18 ? 700 : 500) }}>{dayLabel(d)}</div>
                <div style={{ ...numStyle(32, is18 ? INK : RAMP.yellow[8]), marginTop: 8, opacity: done }}>+{DAILY[d].add}</div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* 第 500 颗：框住那一格（画面坐标，不随推近变粗），旁边一张小卡 */}
      {show500 > 0.001 ? (
        <>
          <div
            style={{
              position: "absolute",
              left: s500.x - (T * z) / 2 - 7,
              top: s500.y - (T * z) / 2 - 7,
              width: T * z + 14,
              height: T * z + 14,
              borderRadius: 9,
              border: `3px solid ${INK}`,
              transform: `scale(${2.2 - 1.2 * lock500})`,
              opacity: show500,
            }}
          />
          <div style={{ position: "absolute", left: s500.x + (T * z) / 2 + 8, top: s500.y - 1.5, width: Math.max(0, toScreen(BX[5] + W[5], 0).x + 44 - s500.x - (T * z) / 2 - 8) * show500, height: 3, borderRadius: 2, background: INK }} />
          <div
            style={{
              position: "absolute",
              left: toScreen(BX[5] + W[5], 0).x + 44,
              top: s500.y - 52,
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "12px 28px 12px 12px",
              borderRadius: 999,
              background: "#FFFFFF",
              boxShadow: shadow("star", 1.2),
              opacity: show500,
              transform: `translateX(${(1 - show500) * -20}px)`,
            }}
          >
            <KeyAvatar k="gh:vfffz" size={80} />
            <div>
              <div style={{ ...headStyle(40, INK) }}>第 500 颗 Star</div>
              <div style={{ ...metaStyle(26, RAMP.yellow[8]), marginTop: 4 }}>vfffz · 11-18 10:43</div>
            </div>
          </div>
        </>
      ) : null}

      {/* +527：拉回后落在 11-18 那块上方 */}
      <div
        style={{
          position: "absolute",
          left: C18.x - 300,
          width: 600,
          top: BASE - ROWS[5] * STEP - 236,
          textAlign: "center",
          transform: `scale(${badge})`,
          transformOrigin: "50% 100%",
          opacity: Math.min(1, badge * 1.5),
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <div style={{ ...numStyle(150, INK) }}>+</div>
          <Odometer value={interpolate(f, [L(4.9), L(5.5)], [400, 527], { ...clamp, easing: outExpo })} size={150} />
        </div>
        <div style={{ ...headStyle(40, INK), marginTop: 6 }}>11-18 单日</div>
      </div>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `linear-gradient(${alpha(MAIN.star, 0)} 70%, ${alpha(MAIN.star, 0.06)})` }} />
    </AbsoluteFill>
  );
};

/** 第 d 块砌到第 n 格是第几拍：反解 filled 的缓动 */
function invertBuild(d: number, n: number) {
  const ease = Easing.bezier(0.3, 0, 0.6, 1);
  const target = n / BY_DAY[d].length;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (ease(mid) < target) lo = mid;
    else hi = mid;
  }
  return BUILD[d][0] + (BUILD[d][1] - BUILD[d][0]) * hi;
}
