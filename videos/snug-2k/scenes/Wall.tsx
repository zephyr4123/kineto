import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, Field, headStyle, Icon, monoStyle, outExpo, prog } from "../components/kit";
import { WALL } from "../data/wall";
import { B, beat, INK, MAIN, RAMP } from "../theme";

// 镜10 榜单与日报全量（范式 page-waterfall-wall）。12 张真实截图分四列铺在一面斜墙上，各列以不同速度上下滚；
// 每张都裁到写着 Snug 的那一行，那一行打着底色，所以不读字也看得出每张里都有 Snug。

export const WALL_FROM = beat(B.wall);
export const WALL_LEN = beat(B.k1000 + 0.6) - WALL_FROM;
const L = (b: number) => beat(B.wall + b) - WALL_FROM;

const TW = 600; // 每张宽（裁图 1500×940）
const TH = (TW * 940) / 1500;
const K = TW / 1500;
const GAP = 34;
const COLS = 4;
const SPEED = [1.2, -0.9, 1.5, -1.1]; // 每帧移动的像素（正数往上）

export const Wall: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, L(0.8), outExpo);
  const title = prog(f, L(0.5), L(1.2));

  return (
    <AbsoluteFill style={{ clipPath: `inset(${(1 - enter) * 100}% 0 0 0)` }}>
      <Field role="outreach" frame={f} motif="book" seed={31} tilt={14} />
      <AbsoluteFill style={{ perspective: 2000 }}>
        <div
          style={{
            position: "absolute",
            left: 960 - (COLS * (TW + GAP)) / 2,
            top: -420,
            width: COLS * (TW + GAP),
            height: 2000,
            transform: `rotateX(26deg) rotateZ(-12deg) scale(${interpolate(enter, [0, 1], [1.5, 1.05])})`,
            transformOrigin: "50% 40%",
          }}
        >
          {Array.from({ length: COLS }, (_, c) => {
            const shift = (f * SPEED[c] * 4) % ((TH + GAP) * 3);
            return (
              <div key={c} style={{ position: "absolute", left: c * (TW + GAP), top: -shift - (c % 2) * 180 }}>
                {Array.from({ length: 9 }, (_, r) => {
                  const w = WALL[(c * 3 + r * 5) % WALL.length];
                  const [hx, hy, hw, hh] = w.hl;
                  return (
                    <div
                      key={r}
                      style={{
                        position: "absolute",
                        top: r * (TH + GAP),
                        width: TW,
                        height: TH,
                        borderRadius: 16,
                        overflow: "hidden",
                        background: "#FFFFFF",
                        border: `1px solid ${RAMP.neutral[6]}`,
                        boxShadow: `0 24px 50px -24px ${alpha(RAMP.blue[9], 0.4)}`,
                      }}
                    >
                      <Img src={staticFile(assets[w.alias])} style={{ width: TW, height: TH, display: "block" }} />
                      <div style={{ position: "absolute", left: hx * K, top: hy * K, width: hw * K, height: hh * K, borderRadius: 6, background: alpha(MAIN.star, 0.45), mixBlendMode: "multiply" }} />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* 下方压一层渐变，标题落在上面 */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 52%, ${alpha(RAMP.blue[0], 0.92)} 78%)` }} />
      <div style={{ position: "absolute", left: 130, bottom: 110, opacity: title, transform: `translateY(${(1 - title) * 30}px)`, display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="book" size={50} color="#FFFFFF" />
        </div>
        <div>
          <div style={{ ...headStyle(72, INK, 900) }}>榜单与日报收录</div>
          <div style={{ ...monoStyle(30, RAMP.blue[7], 700), marginTop: 6 }}>11-16 → 11-24</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
