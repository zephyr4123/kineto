import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, Field, headStyle, Icon, metaStyle, outExpo, prog, shadow } from "../components/kit";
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
      <Field role="outreach" frame={f} seed={31} tilt={14} />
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
                        borderRadius: 20,
                        overflow: "hidden",
                        background: "#FFFFFF",
                        boxShadow: shadow("outreach", 1),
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
      {/* 墙往下压暗一点，标题牌立在上面 */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 55%, ${alpha(RAMP.blue[8], 0.28)})` }} />
      <div
        style={{
          position: "absolute",
          left: 120,
          bottom: 110,
          opacity: title,
          transform: `translateY(${(1 - title) * 40}px)`,
          display: "flex",
          alignItems: "center",
          gap: 30,
          padding: "30px 48px 30px 30px",
          borderRadius: 32,
          background: INK,
          boxShadow: shadow("outreach", 1.6),
        }}
      >
        <div style={{ width: 92, height: 92, borderRadius: 46, background: RAMP.blue[3], display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="book" size={48} color={INK} />
        </div>
        <div>
          <div style={{ ...headStyle(64, "#FFFFFF", 700), lineHeight: 1 }}>榜单与日报</div>
          <div style={{ ...metaStyle(30, RAMP.blue[2], 700), marginTop: 14 }}>
            {WALL.length} 处收录 · 11-16 → 11-24
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
