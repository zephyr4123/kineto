import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { assets } from "../assets.gen";
import {
  alpha,
  clamp,
  Field,
  headStyle,
  Icon,
  metaStyle,
  outExpo,
  prog,
  shadow,
} from "../components/kit";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";

// 镜9 上榜（范式 brake-reticle-lock）。先是 Trendshift 的三枚徽章，一拍一枚从斜后方翻落、压到白色底座上；
// 再一刀斜切到 11-19 的 GitHub Trending 存档：表格从下面急速滚上来，急刹停在第 14 行 Snug，四角框咬住。

export const RANKS_FROM = beat(B.ranks);
export const RANKS_LEN = beat(B.wall + 1) - RANKS_FROM;
const L = (b: number) => beat(B.ranks + b) - RANKS_FROM;

const BADGES = [
  {
    alias: "badge1",
    title: "Swift 日榜第 1",
    sub: "连续三天 · 11-17 → 11-19",
    at: 0.5,
  },
  { alias: "badge2", title: "Swift 周榜第 1", sub: "", at: 1.25 },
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
  const sc = interpolate(f, [L(CUT + 0.1), L(BRAKE)], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.15, 0.6, 0.05, 1),
  });
  const top = interpolate(sc, [0, 1], [1100, endTop]);
  const vel =
    Math.abs(
      interpolate(Math.min(f + 1, L(BRAKE)), [L(CUT + 0.1), L(BRAKE)], [0, 1], {
        ...clamp,
        easing: Easing.bezier(0.15, 0.6, 0.05, 1),
      }) - sc,
    ) * 1500;
  const lock = spring({
    frame: f - L(BRAKE),
    fps: FPS,
    config: { damping: 13, stiffness: 190 },
  });
  const label = prog(f, L(BRAKE + 0.2), L(BRAKE + 0.9));

  return (
    <AbsoluteFill style={{ clipPath: `inset(0 0 ${(1 - enter) * 100}% 0)` }}>
      <Field role="outreach" frame={f} seed={23} tilt={-6} />

      {/* 三枚徽章 */}
      <AbsoluteFill
        style={{ opacity: 1 - cut, transform: `translateX(${-cut * 200}px)` }}
      >
        <div
          style={{
            position: "absolute",
            left: 330,
            top: 110,
            opacity: prog(f, L(0.2), L(0.9)),
          }}
        >
          <div style={{ ...headStyle(64, INK), lineHeight: 1 }}>Trendshift</div>
          <div style={{ ...metaStyle(30, RAMP.blue[8]), marginTop: 12 }}>
            GitHub 项目趋势榜
          </div>
        </div>
        {BADGES.map((b, i) => {
          const s = spring({
            frame: f - L(b.at),
            fps: FPS,
            config: { damping: 11, stiffness: 200 },
          });
          if (f < L(b.at)) return null;
          const y = 300 + i * 236;
          const t = prog(f, L(b.at + 0.15), L(b.at + 0.7));
          return (
            <div
              key={b.alias}
              style={{
                position: "absolute",
                left: 330,
                top: y,
                display: "flex",
                alignItems: "center",
                gap: 64,
              }}
            >
              {/* 徽章本身就有边框，不再垫白底板 */}
              <div
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  transform: `perspective(1400px) rotateX(${(1 - s) * 30}deg) scale(${interpolate(s, [0, 1], [1.3, 1])})`,
                  opacity: Math.min(1, s * 2),
                  boxShadow: shadow("outreach", 0.4 + 0.8 * s),
                }}
              >
                <Img
                  src={staticFile(assets[b.alias])}
                  style={{ width: BW, height: BH, display: "block" }}
                />
              </div>
              <div
                style={{
                  opacity: t,
                  transform: `translateX(${(1 - t) * -24}px)`,
                }}
              >
                <div style={{ ...headStyle(60, INK) }}>{b.title}</div>
                {b.sub ? (
                  <div
                    style={{
                      ...metaStyle(30, RAMP.blue[8], 700),
                      marginTop: 8,
                    }}
                  >
                    {b.sub}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* GitHub Trending 存档 */}
      {f >= L(CUT) ? (
        <AbsoluteFill
          style={{
            clipPath: `polygon(${100 - cut * 130}% 0, 100% 0, 100% 100%, ${100 - cut * 130 + 18}% 100%)`,
          }}
        >
          <Field role="outreach" frame={f + 300} seed={29} tilt={8} />
          {/* 表格在一扇上下渐隐的窗里滚，看得出是一长列，不是一块贴满屏的截图 */}
          <div
            style={{
              position: "absolute",
              left: TX - 60,
              top: 0,
              width: TW + 120,
              height: 1080,
              WebkitMaskImage:
                "linear-gradient(180deg, transparent 0%, #000 17%, #000 83%, transparent 100%)",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 60,
                top,
                width: TW,
                borderRadius: 24,
                overflow: "hidden",
                background: "#FFFFFF",
                boxShadow: shadow("outreach", 1.4),
                filter:
                  vel > 3 ? `blur(${Math.min(8, vel * 0.08)}px)` : undefined,
              }}
            >
              <Img
                src={staticFile(assets.trendingSnug)}
                style={{ width: TW, display: "block" }}
              />
              {/* 第 14 行的底色；其余行压淡，视线只留在这一行 */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: ROW_Y - ROW_H / 2,
                  height: ROW_H,
                  background: alpha(MAIN.star, 0.3 * lock),
                  mixBlendMode: "multiply",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 0,
                  height: ROW_Y - ROW_H / 2,
                  background: alpha("#FFFFFF", 0.62 * lock),
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: ROW_Y + ROW_H / 2,
                  bottom: 0,
                  background: alpha("#FFFFFF", 0.62 * lock),
                }}
              />
            </div>
          </div>
          {/* 四角框咬住那一行 */}
          {f >= L(BRAKE) - 4 ? (
            <RowBrackets
              x={TX - 18}
              y={560 - ROW_H / 2 - 14}
              w={TW + 36}
              h={ROW_H + 28}
              s={lock}
            />
          ) : null}
          {/* 右边的字 */}
          <div
            style={{
              position: "absolute",
              left: TX + TW + 90,
              top: 400,
              opacity: label,
              transform: `translateX(${(1 - label) * 30}px)`,
            }}
          >
            <Icon name="mark-github" size={84} color={INK} />
            <div
              style={{ ...headStyle(72, INK), marginTop: 22, lineHeight: 1.05 }}
            >
              GitHub
              <br />
              Trending
            </div>
            <div style={{ ...metaStyle(34, RAMP.blue[8], 700), marginTop: 18 }}>
              11-19 · 940 Star
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const RowBrackets: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  s: number;
}> = ({ x, y, w, h, s }) => {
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
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: Math.min(1, s * 2),
      }}
    >
      {[0, 1, 2, 3].map(c)}
    </div>
  );
};
