import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, Field, headStyle, metaStyle, outExpo, prog, shadow } from "../components/kit";
import { WALL } from "../data/wall";
import { B, beat, INK, MAIN, RAMP } from "../theme";

const SHIFT = 250; // 墙整体右移，左边留给标题

// 镜10 榜单与日报全量（范式 page-waterfall-wall）。12 张真实截图分四列铺在一面斜墙上，各列以不同速度上下滚；
// 每张都裁到写着 Snug 的那一行，那一行由荧光笔一张接一张划亮，所以不读字也看得出每张里都有 Snug。
// 左边一层浅色的雾托住标题，不垫底板（第二版的深色标题牌像模板，去掉）。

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
            left: 960 + SHIFT - (COLS * (TW + GAP)) / 2,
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
                  // 荧光笔：各张错开时间从左往右划过 Snug 那一行
                  const mark = prog(f, L(0.9) + ((c * 7 + r * 4) % 13) * 7, L(0.9) + ((c * 7 + r * 4) % 13) * 7 + 16, outExpo);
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
                      <div style={{ position: "absolute", left: hx * K - 4, top: hy * K, width: (hw * K + 8) * mark, height: hh * K, borderRadius: 6, background: alpha(MAIN.star, 0.5), mixBlendMode: "multiply" }} />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* 左边一层浅雾托住标题 */}
      <AbsoluteFill style={{ background: `linear-gradient(90deg, ${alpha(RAMP.blue[0], 0.985)} 0%, ${alpha(RAMP.blue[0], 0.93)} 26%, ${alpha(RAMP.blue[0], 0)} 52%)` }} />
      <div style={{ position: "absolute", left: 130, top: 392, opacity: title, transform: `translateX(${(1 - title) * -40}px)` }}>
        <div style={{ ...headStyle(96, INK), lineHeight: 1.1 }}>
          榜单
          <br />
          与日报
        </div>
        <div style={{ width: 120 * title, height: 6, borderRadius: 3, background: MAIN.star, margin: "34px 0 26px" }} />
        <div style={{ ...metaStyle(36, RAMP.blue[8]) }}>{WALL.length} 处收录</div>
        <div style={{ ...metaStyle(30, RAMP.blue[7]), marginTop: 10 }}>11-16 → 11-24</div>
      </div>
    </AbsoluteFill>
  );
};
