import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, Field, headStyle, monoStyle, outExpo, prog } from "../components/kit";
import { B, beat, FPS, INK, RAMP } from "../theme";

// 镜8 X 上的推荐（范式 deck-deal + card-stack 抽牌）：七条推荐按时间先后发牌，排成一把扇；
// 正中是 nexmoe 那条（主角），发完后它从扇里被抽出来放大，其余退后，交给下一镜（那一晚）。

export const RECS_FROM = beat(B.recs);
export const RECS_LEN = beat(B.night + 1) - RECS_FROM;
const L = (b: number) => beat(B.recs + b) - RECS_FROM;

export type XCard = { alias: keyof typeof assets; h: number; deal: number };
/** 截图都是 1096 宽；h 是原图高 */
const CW = 360;
// 扇面里的位置（左到右）；deal 是发到这一位的先后（按发帖时间）
const FAN: readonly XCard[] = [
  { alias: "xRyrenz", h: 1508, deal: 3 },
  { alias: "xLxfater", h: 746, deal: 0 },
  { alias: "xJaywcjlove", h: 1947, deal: 2 },
  { alias: "xNexmoe", h: 1398, deal: 1 },
  { alias: "xWeiwei", h: 1616, deal: 4 },
  { alias: "xA89eef", h: 1608, deal: 5 },
  { alias: "xJustLikeBit", h: 1832, deal: 6 },
];
const MAX_H = 520;
const dispH = (h: number) => Math.min(MAX_H, (h * CW) / 1096);

/** 抽出来之后 nexmoe 卡的位置与大小：下一镜从这里接 */
export const HERO = { cx: 960, cy: 560, w: 540 } as const;
export const heroH = (HERO.w * 1398) / 1096;

const DEAL0 = 0.5;
const DEAL_STEP = 0.42;
const PULL = 4.6;

export const Recs: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, L(0.8), outExpo);
  const pull = prog(f, L(PULL), L(PULL + 1.6), Easing.bezier(0.6, 0, 0.12, 1));
  const head = prog(f, L(0.4), L(1.2)) * (1 - prog(f, L(PULL), L(PULL + 0.8)));

  return (
    <AbsoluteFill style={{ clipPath: `polygon(${(1 - enter) * 112}% 0, 112% 0, 112% 100%, ${(1 - enter) * 112 - 12}% 100%)` }}>
      <Field role="outreach" frame={f} motif="megaphone" seed={11} tilt={-12} />

      {/* 标题 */}
      <div style={{ position: "absolute", left: 130, top: 96, opacity: head, transform: `translateY(${(1 - head) * 20}px)`, display: "flex", alignItems: "center", gap: 24 }}>
        <XLogo size={64} />
        <div>
          <div style={{ ...headStyle(64, INK, 900) }}>X 上的推荐</div>
          <div style={{ ...monoStyle(28, RAMP.blue[7], 700), marginTop: 4 }}>11-17 → 11-20 · 7 条</div>
        </div>
      </div>

      {FAN.map((c, i) => {
        const isHero = c.alias === "xNexmoe";
        const k = i - 3;
        const t0 = L(DEAL0 + c.deal * DEAL_STEP);
        const s = spring({ frame: f - t0, fps: FPS, config: { damping: 17, stiffness: 120 } });
        if (f < t0) return null;
        // 扇面里的落点
        const fx = 960 + k * 236;
        const fy = 600 + k * k * 16;
        const rot = k * 4.2;
        // 从右下方飞进来
        const sx = 2300;
        const sy = 1300;
        let x = interpolate(s, [0, 1], [sx, fx]);
        let y = interpolate(s, [0, 1], [sy, fy]);
        let r = interpolate(s, [0, 1], [24, rot]);
        let w = CW;
        let o = 1;
        let blur = 0;
        // 等发完：整把扇轻轻浮动
        const float = Math.sin((f - L(DEAL0)) / 50 + i) * 4;
        y += float * prog(f, L(3.4), L(4));
        if (isHero) {
          x = interpolate(pull, [0, 1], [x, HERO.cx]);
          y = interpolate(pull, [0, 1], [y, HERO.cy]);
          r = interpolate(pull, [0, 1], [r, 0]);
          w = interpolate(pull, [0, 1], [CW, HERO.w]);
        } else {
          y += pull * 260;
          x += pull * k * 90;
          o = 1 - pull * 0.75;
          blur = pull * 8;
        }
        const h = isHero ? (w * 1398) / 1096 : dispH(c.h);
        const lift = isHero ? 1 + pull : 1;
        return (
          <div
            key={c.alias}
            style={{
              position: "absolute",
              left: x - w / 2,
              top: y - h / 2,
              width: w,
              height: h,
              transform: `rotate(${r}deg)`,
              zIndex: isHero ? 20 : 10 - Math.abs(k),
              opacity: o,
              filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
            }}
          >
            <XShot alias={c.alias} w={w} h={h} srcH={c.h} lift={lift} video={isHero ? prog(f, L(PULL + 0.8), L(PULL + 1.8)) : 0} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 一张推荐卡：白底圆角、按高度裁，超出部分底部渐隐 */
export const XShot: React.FC<{ alias: keyof typeof assets; w: number; h: number; srcH: number; lift?: number; video?: number }> = ({ alias, w, h, srcH, lift = 1, video = 0 }) => {
  const full = (srcH * w) / 1096;
  const cut = full > h + 1;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: w * 0.045,
        overflow: "hidden",
        background: "#FFFFFF",
        border: `1px solid ${alpha(INK, 0.1)}`,
        boxShadow: `0 ${12 * lift}px ${36 * lift}px -${10 * lift}px ${alpha(RAMP.blue[9], 0.32 + 0.1 * lift)}, 0 2px 6px ${alpha(INK, 0.06)}`,
        position: "relative",
        WebkitMaskImage: cut ? "linear-gradient(180deg, #000 82%, transparent)" : undefined,
      }}
    >
      <Img src={staticFile(assets[alias])} style={{ width: w, height: full, display: "block" }} />
      {/* nexmoe 那条附的视频：第一帧是白的，换成第 1 秒的 Snug 字标 */}
      {alias === "xNexmoe" && video > 0 ? <NexmoeVideo w={w} o={video} /> : null}
    </div>
  );
};

/** 视频框在卡片截图里的位置（原图像素，量自截图）：左 32、上 214、宽 1032、高 1036；视频是竖的 720×1280，居中裁 */
const NexmoeVideo: React.FC<{ w: number; o: number }> = ({ w, o }) => {
  const k = w / 1096;
  const vw = 1032 * k;
  const vh = 1036 * k;
  const ih = (vw * 1280) / 720;
  return (
    <div style={{ position: "absolute", left: 32 * k, top: 214 * k, width: vw, height: vh, borderRadius: 30 * k, overflow: "hidden", opacity: o }}>
      <Img src={staticFile(assets.xNexmoeVideo)} style={{ position: "absolute", left: 0, width: vw, height: ih, top: (vh - ih) / 2 }} />
    </div>
  );
};

/** X 的字标，用字画（避免引入外部标志文件） */
const XLogo: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: INK, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 10px 24px -10px ${alpha(INK, 0.5)}` }}>
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24">
      <path fill="#FFFFFF" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  </div>
);

