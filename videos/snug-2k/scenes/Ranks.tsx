import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, clamp, Field, headStyle, Icon, monoStyle, outExpo, prog } from "../components/kit";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";

// 镜9 上榜（范式 brake-reticle-lock）。先是 Trendshift 的三枚徽章，一拍一枚砸下来；
// 再一刀斜切到 11-19 的 GitHub Trending 存档：表格从下面急速滚上来，急刹停在第 14 行 Snug，四角框咬住。

export const RANKS_FROM = beat(B.ranks);
export const RANKS_LEN = beat(B.wall + 1) - RANKS_FROM;
const L = (b: number) => beat(B.ranks + b) - RANKS_FROM;

const BADGES = [
  { alias: "badge1", title: "Swift 日榜第 1", sub: "11-17 → 11-19 连续三天", at: 0.5 },
  { alias: "badge2", title: "Swift 周榜第 1", sub: "Trendshift", at: 1.25 },
  { alias: "badge3", title: "全站日榜第 21", sub: "11-18", at: 2 },
] as const;
const BW = 640; // 徽章显示宽（原图 506×112）
const BH = (BW * 112) / 506;

// 表格：原图 810×1464（2 倍图，只留序号、仓库名、Star 数三列），第 14 行中线在原图 y=944，行高 66.5。
// 显示宽 1040，相对原图放大 1.28 倍，不超出原图清晰度
const TW = 1040;
const TK = TW / 810;
const ROW_Y = 944 * TK;
const ROW_H = 66.5 * TK;
const TX = 170;
const CUT = 3; // 斜切到表格的那一拍
const BRAKE = 4.6; // 急刹

export const Ranks: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, L(0.7), outExpo);
  const cut = prog(f, L(CUT), L(CUT + 0.55), Easing.bezier(0.7, 0, 0.2, 1));

  // 表格滚动：从下面冲上来，急刹到第 14 行在画面正中
  const endTop = 560 - ROW_Y;
  const sc = interpolate(f, [L(CUT + 0.1), L(BRAKE)], [0, 1], { ...clamp, easing: Easing.bezier(0.15, 0.6, 0.05, 1) });
  const top = interpolate(sc, [0, 1], [1100, endTop]);
  const vel = Math.abs(interpolate(Math.min(f + 1, L(BRAKE)), [L(CUT + 0.1), L(BRAKE)], [0, 1], { ...clamp, easing: Easing.bezier(0.15, 0.6, 0.05, 1) }) - sc) * 1500;
  const lock = spring({ frame: f - L(BRAKE), fps: FPS, config: { damping: 13, stiffness: 190 } });
  const label = prog(f, L(BRAKE + 0.2), L(BRAKE + 0.9));

  return (
    <AbsoluteFill style={{ clipPath: `inset(0 0 ${(1 - enter) * 100}% 0)` }}>
      <Field role="outreach" frame={f} motif="trophy" seed={23} tilt={-6} />

      {/* 三枚徽章 */}
      <AbsoluteFill style={{ opacity: 1 - cut, transform: `translateX(${-cut * 200}px)` }}>
        <div style={{ position: "absolute", left: 130, top: 120, ...headStyle(60, INK, 900), opacity: prog(f, L(0.2), L(0.9)) }}>Trendshift 榜单</div>
        {BADGES.map((b, i) => {
          const s = spring({ frame: f - L(b.at), fps: FPS, config: { damping: 11, stiffness: 200 } });
          if (f < L(b.at)) return null;
          const y = 290 + i * 230;
          return (
            <div key={b.alias} style={{ position: "absolute", left: 130, top: y, display: "flex", alignItems: "center", gap: 56 }}>
              <div
                style={{
                  width: BW,
                  height: BH,
                  borderRadius: BH * 0.26,
                  overflow: "hidden",
                  background: "#FFFFFF",
                  transform: `scale(${interpolate(s, [0, 1], [1.35, 1])})`,
                  opacity: Math.min(1, s * 2),
                  boxShadow: `0 ${20 * s}px ${44 * s}px -18px ${alpha(RAMP.purple[8], 0.45)}`,
                }}
              >
                <Img src={staticFile(assets[b.alias])} style={{ width: BW, height: BH, display: "block" }} />
              </div>
              <div style={{ opacity: prog(f, L(b.at + 0.15), L(b.at + 0.7)), transform: `translateX(${(1 - prog(f, L(b.at + 0.15), L(b.at + 0.7))) * -24}px)` }}>
                <div style={{ ...headStyle(58, INK, 900) }}>{b.title}</div>
                <div style={{ ...monoStyle(28, RAMP.blue[7], 700), marginTop: 6 }}>{b.sub}</div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* GitHub Trending 存档 */}
      {f >= L(CUT) ? (
        <AbsoluteFill style={{ clipPath: `polygon(${100 - cut * 130}% 0, 100% 0, 100% 100%, ${100 - cut * 130 + 18}% 100%)` }}>
          <Field role="outreach" frame={f + 300} motif="flame" seed={29} tilt={8} />
          <div
            style={{
              position: "absolute",
              left: TX,
              top,
              width: TW,
              borderRadius: 20,
              overflow: "hidden",
              background: "#FFFFFF",
              border: `1px solid ${RAMP.neutral[6]}`,
              boxShadow: `0 30px 70px -30px ${alpha(RAMP.blue[9], 0.45)}`,
              filter: vel > 3 ? `blur(${Math.min(8, vel * 0.08)}px)` : undefined,
            }}
          >
            <Img src={staticFile(assets.trendingSnug)} style={{ width: TW, display: "block" }} />
            {/* 第 14 行的底色；其余行压淡，视线只留在这一行 */}
            <div style={{ position: "absolute", left: 0, right: 0, top: ROW_Y - ROW_H / 2, height: ROW_H, background: alpha(MAIN.star, 0.3 * lock), mixBlendMode: "multiply" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: ROW_Y - ROW_H / 2, background: alpha("#FFFFFF", 0.62 * lock) }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: ROW_Y + ROW_H / 2, bottom: 0, background: alpha("#FFFFFF", 0.62 * lock) }} />
          </div>
          {/* 四角框咬住那一行 */}
          {f >= L(BRAKE) - 4 ? <RowBrackets x={TX - 18} y={560 - ROW_H / 2 - 14} w={TW + 36} h={ROW_H + 28} s={lock} /> : null}
          {/* 右边的字 */}
          <div style={{ position: "absolute", left: TX + TW + 90, top: 400, opacity: label, transform: `translateX(${(1 - label) * 30}px)` }}>
            <Icon name="flame" size={72} color={RAMP.yellow[5]} />
            <div style={{ ...headStyle(66, INK, 900), marginTop: 18, lineHeight: 1.15 }}>
              登上
              <br />
              GitHub Trending
            </div>
            <div style={{ ...monoStyle(32, RAMP.blue[7], 700), marginTop: 16 }}>11-19 · 940 Star</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const RowBrackets: React.FC<{ x: number; y: number; w: number; h: number; s: number }> = ({ x, y, w, h, s }) => {
  const arm = 34;
  const t = 5;
  const gap = (1 - s) * 60;
  const c = (k: number) => {
    const left = k === 0 || k === 3;
    const topSide = k < 2;
    return (
      <div
        key={k}
        style={{
          position: "absolute",
          width: arm,
          height: arm,
          left: left ? -gap : undefined,
          right: left ? undefined : -gap,
          top: topSide ? -gap : undefined,
          bottom: topSide ? undefined : -gap,
          borderStyle: "solid",
          borderColor: INK,
          borderWidth: `${topSide ? t : 0}px ${left ? 0 : t}px ${topSide ? 0 : t}px ${left ? t : 0}px`,
          borderRadius: 4,
        }}
      />
    );
  };
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: Math.min(1, s * 2) }}>{[0, 1, 2, 3].map(c)}</div>;
};
