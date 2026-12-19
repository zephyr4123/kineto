import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, Field, headStyle, inOut, KeyAvatar, metaStyle, outExpo, prog, rnd, shadow } from "../components/kit";
import { B, beat, FPS, INK, RAMP } from "../theme";

// 镜8 X 上的推荐（范式 deck-deal + card-stack 抽牌）：七条推荐按发帖先后一张张落到右边的一摞上，每张都是真实截图，
// 左边同步列出发帖的人和时刻。发完后左边 nexmoe 那一行被选中，它那张从摞里抽出来放到正中，交给下一镜（那一晚）。

export const RECS_FROM = beat(B.recs);
export const RECS_LEN = beat(B.night + 1) - RECS_FROM;
const L = (b: number) => beat(B.recs + b) - RECS_FROM;

type Rec = { alias: keyof typeof assets; h: number; who: string; name: string; when: string };
/** 按发帖时间排；截图都是 1096 宽，h 是原图高 */
const RECS: readonly Rec[] = [
  { alias: "xLxfater", h: 746, who: "x:lxfater", name: "铁锤人", when: "11-17 19:26" },
  { alias: "xNexmoe", h: 1398, who: "x:nexmoe", name: "Nexmoe", when: "11-17 21:10" },
  { alias: "xJaywcjlove", h: 1947, who: "x:jaywcjlove", name: "小弟调调", when: "11-17 22:16" },
  { alias: "xRyrenz", h: 1508, who: "x:Ryrenz", name: "Ren", when: "11-19 10:03" },
  { alias: "xWeiwei", h: 1616, who: "x:weiwei2018831", name: "魏咕咕响", when: "11-19 10:15" },
  { alias: "xA89eef", h: 1608, who: "x:a89eef9371", name: "Apple哥", when: "11-20 15:14" },
  { alias: "xJustLikeBit", h: 1832, who: "x:JustLikeBit", name: "如比特", when: "11-20 15:20" },
];
const CW = 600;
const MAX_H = 700;
const PILE = { x: 1280, y: 540 };

/** 抽出来之后 nexmoe 卡的位置与大小：下一镜从这里接 */
export const HERO = { cx: 960, cy: 560, w: 540 } as const;
export const heroH = (HERO.w * 1398) / 1096;

const DEAL0 = 0.5;
const DEAL_STEP = 0.5;
const PICK = 4.1; // 左边选中 nexmoe 那一行
const PULL = 4.6;
const ROW_H = 98;
const LIST_TOP = 290;

export const Recs: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, L(0.8), outExpo);
  const pull = prog(f, L(PULL), L(PULL + 1.6), Easing.bezier(0.6, 0, 0.12, 1));
  const leave = prog(f, L(PULL), L(PULL + 0.9), inOut);
  const head = prog(f, L(0.4), L(1.2));
  const pick = prog(f, L(PICK), L(PICK + 0.4));

  return (
    <AbsoluteFill style={{ clipPath: `polygon(${(1 - enter) * 112}% 0, 112% 0, 112% 100%, ${(1 - enter) * 112 - 12}% 100%)` }}>
      <Field role="outreach" frame={f} seed={11} tilt={-12} />

      {/* 左：标题与发帖的人 */}
      <div style={{ position: "absolute", left: 120, top: 120, opacity: 1 - leave, transform: `translateX(${-leave * 120}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: head, transform: `translateY(${(1 - head) * 20}px)` }}>
          <XLogo size={72} />
          <div>
            <div style={{ ...headStyle(64, INK, 700), lineHeight: 1 }}>X 推荐</div>
            <div style={{ ...metaStyle(30, RAMP.blue[8], 700), marginTop: 10 }}>11-17 → 11-20 · 7 条</div>
          </div>
        </div>
      </div>
      {RECS.map((r, i) => {
        const t0 = L(DEAL0 + i * DEAL_STEP) + 10;
        const s = spring({ frame: f - t0, fps: FPS, config: { damping: 18, stiffness: 160 } });
        if (s <= 0.001) return null;
        const hero = r.alias === "xNexmoe";
        const sel = hero ? pick : 0;
        return (
          <div
            key={r.who}
            style={{
              position: "absolute",
              left: 120 - 14,
              top: LIST_TOP + i * ROW_H - 12,
              width: 560,
              height: ROW_H - 10,
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: "0 14px",
              borderRadius: 999,
              background: alpha(INK, sel),
              opacity: Math.min(1, s * 1.4) * (1 - leave),
              transform: `translateX(${(1 - s) * -60 - leave * 120}px)`,
            }}
          >
            <KeyAvatar k={r.who} size={66} ring={4} />
            <div style={{ ...headStyle(36, sel > 0.5 ? "#FFFFFF" : INK, 700), flex: 1 }}>{r.name}</div>
            <div style={{ ...metaStyle(28, sel > 0.5 ? RAMP.blue[1] : RAMP.blue[8], 700), marginRight: 18 }}>{r.when}</div>
          </div>
        );
      })}

      {/* 右：一摞真实截图 */}
      {RECS.map((r, i) => {
        const hero = r.alias === "xNexmoe";
        const t0 = L(DEAL0 + i * DEAL_STEP);
        if (f < t0) return null;
        const s = spring({ frame: f - t0, fps: FPS, config: { damping: 17, stiffness: 120 } });
        const fx = PILE.x + rnd(`rx${i}`, -46, 46);
        const fy = PILE.y + rnd(`ry${i}`, -26, 26);
        const rot = rnd(`rr${i}`, -5, 5);
        let x = interpolate(s, [0, 1], [2400, fx]);
        let y = interpolate(s, [0, 1], [1250, fy]);
        let rr = interpolate(s, [0, 1], [22, rot]);
        let w = CW;
        let o = 1;
        let blur = 0;
        if (hero) {
          x = interpolate(pull, [0, 1], [x, HERO.cx]);
          y = interpolate(pull, [0, 1], [y, HERO.cy]);
          rr = interpolate(pull, [0, 1], [rr, 0]);
          w = interpolate(pull, [0, 1], [CW, HERO.w]);
        } else {
          y += pull * 300;
          x += pull * (i - 3) * 80;
          o = 1 - pull * 0.8;
          blur = pull * 10;
        }
        const h = hero ? (w * 1398) / 1096 : Math.min(MAX_H, (r.h * w) / 1096);
        return (
          <div
            key={r.alias}
            style={{
              position: "absolute",
              left: x - w / 2,
              top: y - h / 2,
              width: w,
              height: h,
              transform: `rotate(${rr}deg)`,
              zIndex: hero && pull > 0 ? 20 : i,
              opacity: o,
              filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
            }}
          >
            <XShot alias={r.alias} w={w} h={h} srcH={r.h} lift={hero ? 1 + pull : 1} video={hero ? prog(f, L(PULL + 0.8), L(PULL + 1.8)) : 0} />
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
        boxShadow: shadow("outreach", 0.9 + 0.4 * lift),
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

