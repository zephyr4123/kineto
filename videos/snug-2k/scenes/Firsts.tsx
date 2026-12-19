import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, Avatar, Card, clamp, Crop, Field, headStyle, Icon, inOut, KeyAvatar, metaStyle, Odometer, outExpo, Pill, prog, shadow } from "../components/kit";
import { FIRST_SHOTS } from "../data/firsts";
import { STAR_ORDER, starsAt } from "../data/stats";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";

// 段1 起点：开源之初（11-13 → 11-16）的「第一次」（镜4，范式 timeline-travel）接里程碑上的人（镜3，范式 avatar-bracket-carousel）。
// 一条时间轨道，镜头沿轨道往右走、在每件事上停一拍：开源、v2.0、X 首帖（附第一支宣传片）、首个社区 Star、首个 Issue、首个 PR，
// 每件事立着它真实的截图；X 首帖下面是那支宣传片的五帧。右上角的 Star 数跟着时间走；每多一颗，背后就虚化地多出一个人。
// 随后轨道退后，对焦框居中，框里的头像按真实先后一路滚到第 100 颗，正好落在旋律进来的那一拍；
// 再拉远，对焦框缩成一格，前 247 位点 Star 的人从它周围一圈圈铺开，数到 11-16 结束时的 247。

export const FIRSTS_FROM = beat(B.firsts);
export const FIRSTS_LEN = beat(B.day2 + 0.8) - FIRSTS_FROM;
const L = (b: number) => beat(B.firsts + b) - FIRSTS_FROM;

// 11-13 0 点起的分钟数
const at = (day: number, hh: number, mm: number) => (day - 13) * 1440 + hh * 60 + mm;

type EventSpec = {
  label: string;
  when: string;
  land: number;
  minute: number;
  /** 截图（FIRST_SHOTS 里的名字）、作者头像、或自绘的仓库名 */
  shot?: keyof typeof FIRST_SHOTS;
  avatar?: string;
  repo?: boolean;
  /** 截图显示的宽 */
  w?: number;
  /** 截图下面再放第一支宣传片的五帧（X 首帖附的就是它） */
  promo?: boolean;
};
const EVENTS: readonly EventSpec[] = [
  { label: "开源", when: "11-13 11:26", repo: true, w: 700, land: 1.6, minute: at(13, 11, 26) },
  { label: "v2.0", when: "11-13 19:27", shot: "firstRelease", w: 900, land: 3.8, minute: at(13, 19, 27) },
  { label: "X 首帖", when: "11-14 15:30", shot: "firstX", w: 860, land: 6, minute: at(14, 15, 30), promo: true },
  { label: "首个社区 Star", when: "11-14 15:33", avatar: "gh:qinmenghua", land: 7.4, minute: at(14, 15, 33) },
  { label: "首个 Issue", when: "11-14 18:51", shot: "firstIssue", w: 1000, land: 9.2, minute: at(14, 18, 51) },
  { label: "首个 PR", when: "11-14 18:53", shot: "firstPr", w: 980, land: 11.2, minute: at(14, 18, 53) },
];
const SP = 1120; // 相邻两件事在轨道上的间距
const EX = (i: number) => 760 + i * SP;
const FOCUS = 900; // 停下时这件事在画面上的横坐标
const TRACK_Y = 850;
const CARD_BOTTOM = TRACK_Y - 76;

// 对焦框
const ROLL_A = 14.2; // 开始往第 100 颗滚
const ROLL_B = 17; // 锁定第 100 颗（第 32 拍，旋律进来）
const PULL = 18.6; // 拉远成 247 格
const SLOT = 200;

// 247 格的排法：19 列 × 13 行
const GCOLS = 19;
const GROWS = 13;
const GT = 56;
const GG = 9;

const GH = GROWS * GT + (GROWS - 1) * GG;
const GX = 130;
const GY = (1080 - GH) / 2 + 10;
const cell = (k: number) => ({ x: GX + (k % GCOLS) * (GT + GG), y: GY + Math.floor(k / GCOLS) * (GT + GG) });
const C100 = cell(99);

export const Firsts: React.FC = () => {
  const f = useCurrentFrame();

  // 整页从下面升上来，盖住时间轴
  const rise = prog(f, 0, L(1.1), outExpo);

  // 镜头沿轨道走：每件事落定前 0.6 秒起步，落定时刚好停在 FOCUS
  const camKeys = EVENTS.flatMap((e, i) => (i === 0 ? [] : [L(e.land) - 38, L(e.land) - 4]));
  const camVals = EVENTS.flatMap((_, i) => (i === 0 ? [] : [FOCUS - EX(i - 1), FOCUS - EX(i)]));
  const cam = interpolate(f, camKeys, camVals, { ...clamp, easing: inOut });

  // 轨道退后：第 ROLL_A 拍起整条往后退、变淡
  const back = prog(f, L(ROLL_A - 0.6), L(ROLL_A + 0.8), inOut);
  // 拉远：第 PULL 拍起
  const pull = prog(f, L(PULL), L(PULL + 2.2), Easing.bezier(0.6, 0, 0.1, 1));

  // 右上的数：随事件的时刻走；滚第 100 颗时跟着滚；拉远时数到 247
  const landed = EVENTS.filter((e) => f >= L(e.land));
  const lastLanded = landed[landed.length - 1];
  const baseCount = lastLanded ? Math.max(starsAt(lastLanded.minute), lastLanded.avatar ? 2 : 0) : 0;
  const rollT = interpolate(f, [L(ROLL_A), L(ROLL_B)], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.08, 1) });
  const gridT = interpolate(f, [L(PULL + 0.6), L(PULL + 5.5)], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const count = f < L(ROLL_A) ? baseCount : f < L(PULL + 0.6) ? interpolate(rollT, [0, 1], [starsAt(at(14, 18, 53)), 100]) : interpolate(gridT, [0, 1], [100, 247]);

  // 对焦框里的头像队列：位置量 pos 是「第几颗」（从 1 起，1 是作者本人）
  const pos = interpolate(rollT, [0, 1], [2, 100]);
  const lockIn = spring({ frame: f - L(ROLL_A - 0.4), fps: FPS, config: { damping: 16, stiffness: 150 } });
  const lock100 = spring({ frame: f - L(ROLL_B), fps: FPS, config: { damping: 12, stiffness: 170 } });
  const rollSpeed = Math.abs(interpolate(f + 1, [L(ROLL_A), L(ROLL_B)], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.08, 1) }) - rollT) * 98;

  // 对焦框：滚的时候在画面中央，拉远时落到 247 格里第 100 格
  const slotSize = interpolate(pull, [0, 1], [SLOT, GT]);
  const scx = interpolate(pull, [0, 1], [960, C100.x + GT / 2]);
  const scy = interpolate(pull, [0, 1], [450, C100.y + GT / 2]);
  const pulse = 1 + 0.1 * Math.sin(Math.PI * clamp01((f - L(ROLL_B)) / 16));
  const slotIn = prog(f, L(ROLL_A - 0.5), L(ROLL_A));

  // 框旁的字
  const capB = prog(f, L(ROLL_B + 0.1), L(ROLL_B + 0.9)) * (1 - prog(f, L(PULL), L(PULL + 0.6)));
  const capC = prog(f, L(PULL + 3), L(PULL + 4));

  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - rise) * 1080}px)`, boxShadow: `0 -30px 80px ${alpha(RAMP.green[8], 0.25)}`, overflow: "hidden" }}>
      <Field role="community" frame={f} seed={7} tilt={10} />

      {/* 前 247 位点 Star 的人：拉远时才出场。先从第 100 格向外一圈圈铺出前 100 位，再按先后逐个补到 247（头像是内容，不作背景） */}
      {pull > 0
        ? STAR_ORDER.slice(0, 247).map((pi, k) => {
            if (k === 0 || k === 99) return null;
            const { x, y } = cell(k);
            let s: number;
            if (k < 99) {
              const dist = Math.hypot(x - C100.x, y - C100.y);
              s = spring({ frame: f - L(PULL + 0.3) - (dist / 1000) * 46, fps: FPS, config: { damping: 15, stiffness: 170 } });
            } else {
              s = Easing.out(Easing.cubic)(clamp01((count - k) / 2.5));
            }
            if (s <= 0.001) return null;
            return (
              <div key={k} style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, s * 1.5), transform: `scale(${s})` }}>
                <Avatar i={pi} size={GT} ring={2} />
              </div>
            );
          })
        : null}

      {/* 轨道与事件 */}
      <AbsoluteFill
        style={{
          transform: `translateX(${cam}px) translateY(${back * 60}px) scale(${1 - back * 0.12})`,
          transformOrigin: `${FOCUS - cam}px ${TRACK_Y}px`,
          opacity: 1 - back,
          filter: back > 0.01 ? `blur(${back * 8}px)` : undefined,
        }}
      >
        <div style={{ position: "absolute", left: EX(0) - 600, width: EX(EVENTS.length - 1) - EX(0) + 1600, top: TRACK_Y - 2, height: 4, borderRadius: 2, background: alpha(INK, 0.2) }} />
        <div style={{ position: "absolute", left: EX(0) - 600, width: Math.max(0, FOCUS - cam - EX(0) + 600), top: TRACK_Y - 2, height: 4, borderRadius: 2, background: INK }} />
        {EVENTS.map((e, i) => (
          <EventCard key={e.label} e={e} x={EX(i)} f={f} landF={L(e.land)} />
        ))}
      </AbsoluteFill>

      {/* 右上：Star 数 */}
      <div
        style={{
          position: "absolute",
          right: 120,
          top: interpolate(pull, [0, 1], [104, 560]),
          display: "flex",
          alignItems: "center",
          gap: 22,
          opacity: prog(f, L(0.6), L(1.6)),
          transform: `scale(${interpolate(pull, [0, 1], [1, 0.9])})`,
          transformOrigin: "100% 0%",
        }}
      >
        <Icon name="star-fill" size={84} color={MAIN.star} style={{ filter: `drop-shadow(0 6px 10px ${alpha(RAMP.green[8], 0.3)})` }} />
        <Odometer value={count} size={140} />
      </div>

      {/* 对焦框与框里的头像队列 */}
      {slotIn > 0 ? (
        <div style={{ position: "absolute", left: scx - slotSize / 2, top: scy - slotSize / 2, width: slotSize, height: slotSize, opacity: slotIn }}>
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: slotSize / 2, boxShadow: shadow("community", 1.2) }}>
            {[-2, -1, 0, 1, 2].map((k) => {
              const n = Math.round(pos) + k; // 第 n 颗
              if (n < 1 || n > 247) return null;
              const d = n - pos;
              const step = slotSize * 1.02;
              const blur = Math.min(6, rollSpeed * 0.9);
              return (
                <div key={n} style={{ position: "absolute", left: 0, top: d * step, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity: Math.max(0, 1 - Math.abs(d) * 0.5) }}>
                  {n === 2 ? <KeyAvatar k="gh:qinmenghua" size={slotSize} /> : n === 100 ? <KeyAvatar k="gh:detailyang" size={slotSize} /> : <Avatar i={STAR_ORDER[n - 1]} size={slotSize} />}
                </div>
              );
            })}
          </div>
          <Brackets size={slotSize} scale={pulse * (0.7 + 0.3 * lockIn)} color={pull > 0.5 ? "#FFFFFF" : INK} />
          {/* 锁定第 100 颗时的一圈涟漪 */}
          {f >= L(ROLL_B) ? (
            <div style={{ position: "absolute", inset: -lock100 * 40, borderRadius: "50%", border: `3px solid ${alpha(INK, 0.6 * (1 - prog(f, L(ROLL_B), L(ROLL_B + 1.2))))}` }} />
          ) : null}
        </div>
      ) : null}

      {/* 框旁的字 */}
      <Caption x={960 - 300} y={450 + SLOT / 2 + 44} o={capB} title="第 100 颗 Star" who="detailyang" when="11-15 20:42" />
      <div style={{ position: "absolute", right: 120, top: 330, textAlign: "right", opacity: capC, transform: `translateY(${(1 - capC) * 20}px)` }}>
        <div style={{ ...headStyle(96, INK) }}>开源之初</div>
        <div style={{ ...metaStyle(34, RAMP.green[8], 700), marginTop: 10 }}>11-13 → 11-16</div>
      </div>
    </AbsoluteFill>
  );
};

/** 轨道上的一件事：上面是标签和真实截图，竖线连到轨道上的节点，节点下是时刻 */
const EventCard: React.FC<{ e: EventSpec; x: number; f: number; landF: number }> = ({ e, x, f, landF }) => {
  const s = spring({ frame: f - landF + 10, fps: FPS, config: { damping: 15, stiffness: 140 } });
  if (s <= 0.001) return null;
  const node = spring({ frame: f - landF + 14, fps: FPS, config: { damping: 11, stiffness: 220 } });
  const stem = prog(f, landF - 8, landF + 6);
  const tag = prog(f, landF - 2, landF + 12);
  const shot = e.shot ? FIRST_SHOTS[e.shot] : null;
  const w = e.w ?? 600;
  const h = shot ? (shot.h * w) / shot.w : e.avatar ? 270 : 150;
  const pad = shot ? 26 : 0;
  const stripH = e.promo ? PROMO_GAP + promoFrameW(w + pad * 2) * (960 / 540) : 0;
  const cardH = h + pad * 2 + stripH;
  const top = CARD_BOTTOM - cardH;
  return (
    <>
      {/* 节点与时刻 */}
      <div style={{ position: "absolute", left: x - 13, top: TRACK_Y - 13, width: 26, height: 26, borderRadius: 13, background: INK, boxShadow: "0 0 0 6px #FFFFFF", transform: `scale(${node})` }} />
      <div style={{ position: "absolute", left: x - 200, width: 400, top: TRACK_Y + 34, textAlign: "center", ...metaStyle(32, INK, 700), opacity: tag }}>{e.when}</div>
      {/* 竖线 */}
      <div style={{ position: "absolute", left: x - 1.5, top: CARD_BOTTOM, width: 3, height: (TRACK_Y - CARD_BOTTOM) * stem, background: alpha(INK, 0.55) }} />
      {/* 卡 */}
      <div
        style={{
          position: "absolute",
          left: x - (w + pad * 2) / 2,
          top,
          width: w + pad * 2,
          transform: `translateY(${(1 - s) * 70}px) scale(${0.9 + 0.1 * s})`,
          transformOrigin: "50% 100%",
          opacity: Math.min(1, s * 1.5),
        }}
      >
        <Pill role="community" solid size={38} style={{ position: "absolute", left: e.avatar ? "50%" : 0, top: -86, transform: e.avatar ? "translateX(-50%)" : undefined, opacity: tag }}>
          {e.label}
        </Pill>
        {shot && e.shot ? (
          <>
            <Card role="community" lift={1.2} radius={22} style={{ padding: pad }}>
              <Img src={staticFile(assets[e.shot])} style={{ width: w, height: h, display: "block" }} />
            </Card>
            {e.promo ? <PromoStrip width={w + pad * 2} f={f} landF={landF} /> : null}
          </>
        ) : e.avatar ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ position: "relative" }}>
              <KeyAvatar k={e.avatar} size={210} ring={7} style={{ boxShadow: shadow("community", 1.2) }} />
              <div style={{ position: "absolute", right: -4, bottom: 0, width: 72, height: 72, borderRadius: 36, background: MAIN.star, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 5px #FFFFFF" }}>
                <Icon name="star-fill" size={40} color="#FFFFFF" />
              </div>
            </div>
            <div style={{ ...metaStyle(30, INK, 700) }}>{e.avatar.slice(3)}</div>
          </div>
        ) : (
          <Card role="community" lift={1.2} radius={22} style={{ padding: "34px 40px", display: "flex", alignItems: "center", gap: 24 }}>
            <Icon name="repo" size={58} color={INK} />
            <div style={{ ...metaStyle(52, INK, 600), whiteSpace: "nowrap" }}>
              zephyr4123 / <span style={{ fontWeight: 800 }}>snug</span>
            </div>
            <div style={{ ...metaStyle(28, INK, 600), padding: "6px 16px", borderRadius: 999, border: `2px solid ${alpha(INK, 0.2)}` }}>Public</div>
          </Card>
        )}
      </div>
    </>
  );
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// 第一支宣传片（snug-promo，竖版 1080×1920，1:34）的五帧：素材是五帧并排的一张 2700×960 图
const PROMO_N = 5;
const PROMO_GAP = 22;
const PROMO_SEP = 14;
const promoFrameW = (width: number) => (width - PROMO_SEP * (PROMO_N - 1)) / PROMO_N;

/** 帖子下面一排五帧，像胶片一样依次翻上来；左上角标明「第一支宣传片」 */
const PromoStrip: React.FC<{ width: number; f: number; landF: number }> = ({ width, f, landF }) => {
  const fw = promoFrameW(width);
  const fh = fw * (960 / 540);
  const tag = prog(f, landF + 26, landF + 44);
  return (
    <div style={{ position: "relative", marginTop: PROMO_GAP, display: "flex", gap: PROMO_SEP }}>
      {Array.from({ length: PROMO_N }, (_, i) => {
        const s = spring({ frame: f - landF - 6 - i * 4, fps: FPS, config: { damping: 15, stiffness: 150 } });
        return (
          <div
            key={i}
            style={{
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: shadow("community", 0.9),
              opacity: Math.min(1, s * 1.6),
              transform: `perspective(900px) rotateX(${(1 - s) * -70}deg) translateY(${(1 - s) * 30}px)`,
              transformOrigin: "50% 0%",
            }}
          >
            <Crop src={staticFile(assets.promoFrames)} sw={2700} sh={960} box={[i * 540, 0, 540, 960]} width={fw} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: -12, top: -18, opacity: tag, transform: `translateY(${(1 - tag) * 12}px)` }}>
        <Pill role="community" size={30} icon="device-mobile">
          第一支宣传片 · 1:34
        </Pill>
      </div>
      {/* 竖版视频，不是截图：中间一枚播放键 */}
      <div style={{ position: "absolute", left: width / 2 - 34, top: fh / 2 - 34, width: 68, height: 68, borderRadius: 34, background: alpha(INK, 0.72), display: "flex", alignItems: "center", justifyContent: "center", opacity: tag }}>
        <svg width={26} height={26} viewBox="0 0 24 24">
          <path d="M8 5.5v13l11-6.5z" fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
};

/** 四角对焦框 */
const Brackets: React.FC<{ size: number; scale: number; color: string }> = ({ size, scale, color }) => {
  const arm = Math.max(14, size * 0.2);
  const t = Math.max(3, size * 0.035);
  const o = size * 0.12;
  const corner = (r: number) => (
    <div
      key={r}
      style={{
        position: "absolute",
        width: arm,
        height: arm,
        left: r === 0 || r === 3 ? -o : undefined,
        right: r === 1 || r === 2 ? -o : undefined,
        top: r < 2 ? -o : undefined,
        bottom: r >= 2 ? -o : undefined,
        borderColor: color,
        borderStyle: "solid",
        borderWidth: `${r < 2 ? t : 0}px ${r === 1 || r === 2 ? t : 0}px ${r >= 2 ? t : 0}px ${r === 0 || r === 3 ? t : 0}px`,
        borderTopLeftRadius: r === 0 ? t * 2 : 0,
        borderTopRightRadius: r === 1 ? t * 2 : 0,
        borderBottomRightRadius: r === 2 ? t * 2 : 0,
        borderBottomLeftRadius: r === 3 ? t * 2 : 0,
      }}
    />
  );
  return <div style={{ position: "absolute", inset: 0, transform: `scale(${scale})` }}>{[0, 1, 2, 3].map(corner)}</div>;
};

const Caption: React.FC<{ x: number; y: number; o: number; title: string; who: string; when: string }> = ({ x, y, o, title, who, when }) =>
  o <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: 600, textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <div style={{ ...headStyle(60, INK) }}>{title}</div>
      <div style={{ ...metaStyle(30, RAMP.green[8], 700), marginTop: 8 }}>
        {who} · {when}
      </div>
    </div>
  );
