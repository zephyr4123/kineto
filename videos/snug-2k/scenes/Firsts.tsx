import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { alpha, Avatar, clamp, Field, headStyle, Icon, inOut, KeyAvatar, monoStyle, Odometer, outExpo, prog, rnd } from "../components/kit";
import type { OcticonName } from "../components/octicons";
import { STAR_ORDER, starsAt } from "../data/stats";
import { B, beat, FPS, INK, INK_MUTED, MAIN, RAMP } from "../theme";

// 段1 起点：头四天的「第一次」（镜4，范式 list-stack-press）接里程碑上的人（镜3，范式 avatar-bracket-carousel）。
// 左边五张卡按时间一张张从下面飞上来摞起，每落一张整摞压一下；右边的 Star 数跟着时间走。
// 第一颗社区 Star 落进右边的对焦框；随后卡片退后，对焦框居中，框里的头像按真实先后一路滚到第 100 颗，正好落在旋律进来的那一拍；
// 再拉远，对焦框原来只是前 247 位点 Star 的人里的一格，数到 11-16 结束时的 247。

export const FIRSTS_FROM = beat(B.firsts);
export const FIRSTS_LEN = beat(B.day2 + 0.8) - FIRSTS_FROM;
const L = (b: number) => beat(B.firsts + b) - FIRSTS_FROM;

// 11-13 0 点起的分钟数
const at = (day: number, hh: number, mm: number) => (day - 13) * 1440 + hh * 60 + mm;

type CardSpec = { icon: OcticonName; color: string; tint: string; label: string; meta: string; who?: string; tag?: string; land: number; minute: number };
const CARDS: readonly CardSpec[] = [
  { icon: "repo", color: INK, tint: RAMP.neutral[2], label: "开源", meta: "11-13 11:26", tag: "zephyr4123/snug", land: 1.6, minute: at(13, 11, 26) },
  { icon: "tag", color: MAIN.community, tint: RAMP.green[0], label: "2.0 发布", meta: "11-13 19:27", tag: "手机专属屏幕", land: 3.8, minute: at(13, 19, 27) },
  { icon: "megaphone", color: MAIN.outreach, tint: RAMP.blue[0], label: "在 X 发帖", meta: "11-14 15:30", who: "gh:zephyr4123", land: 6, minute: at(14, 15, 30) },
  { icon: "issue-opened", color: MAIN.community, tint: RAMP.green[0], label: "第一条 Issue", meta: "#1 · 11-14 18:51", who: "gh:gaofeng21cn", land: 9.2, minute: at(14, 18, 51) },
  { icon: "git-pull-request", color: MAIN.community, tint: RAMP.green[0], label: "第一份 PR", meta: "#2 · 11-14 18:53", who: "gh:gaofeng21cn", land: 11.2, minute: at(14, 18, 53) },
];
const CARD_W = 960;
const CARD_H = 136;
const GAP = 20;
const STACK_X = 130;
const STACK_Y = 190;

// 对焦框
const FIRST_LOCK = 7.4; // 第一颗社区 Star 落进框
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

  // 卡片退后：第 ROLL_A 拍起整摞往左后方退、变淡
  const back = prog(f, L(ROLL_A - 0.6), L(ROLL_A + 0.8), inOut);
  // 拉远：第 PULL 拍起
  const pull = prog(f, L(PULL), L(PULL + 2.2), Easing.bezier(0.6, 0, 0.1, 1));

  // 右边的数：随卡片的时刻走；滚第 100 颗时跟着滚；拉远时数到 247
  const landed = CARDS.filter((c) => f >= L(c.land));
  const lastLanded = landed[landed.length - 1];
  const baseCount = lastLanded ? starsAt(lastLanded.minute) : 0;
  const firstCommunity = f >= L(FIRST_LOCK) ? 2 : 0;
  const rollT = interpolate(f, [L(ROLL_A), L(ROLL_B)], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.08, 1) });
  const gridT = interpolate(f, [L(PULL + 0.6), L(PULL + 5.5)], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const count =
    f < L(ROLL_A) ? Math.max(baseCount, firstCommunity) : f < L(PULL + 0.6) ? interpolate(rollT, [0, 1], [starsAt(at(14, 18, 53)), 100]) : interpolate(gridT, [0, 1], [100, 247]);

  // 对焦框里的头像队列：位置量 pos 是「第几颗」（从 1 起，1 是作者本人）
  const pos = f < L(ROLL_A) ? 2 : interpolate(rollT, [0, 1], [2, 100]);
  const lockIn = spring({ frame: f - L(FIRST_LOCK), fps: FPS, config: { damping: 16, stiffness: 150 } });
  const lock100 = spring({ frame: f - L(ROLL_B), fps: FPS, config: { damping: 12, stiffness: 170 } });
  const rollSpeed = Math.abs(interpolate(f + 1, [L(ROLL_A), L(ROLL_B)], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.08, 1) }) - rollT) * 98;

  // 对焦框的位置：先在右上，滚的时候到画面中央，拉远时落到 247 格里第 100 格
  const slotCenter0 = { x: 1530, y: 560 };
  const slotCenter1 = { x: 960, y: 470 };
  const toCenter = prog(f, L(ROLL_A - 0.6), L(ROLL_A + 0.6), inOut);
  const scx0 = interpolate(toCenter, [0, 1], [slotCenter0.x, slotCenter1.x]);
  const scy0 = interpolate(toCenter, [0, 1], [slotCenter0.y, slotCenter1.y]);
  const slotSize = interpolate(pull, [0, 1], [SLOT, GT]);
  const scx = interpolate(pull, [0, 1], [scx0, C100.x + GT / 2]);
  const scy = interpolate(pull, [0, 1], [scy0, C100.y + GT / 2]);
  const pulse = 1 + 0.07 * Math.sin(Math.PI * clamp01((f - L(FIRST_LOCK)) / 14)) + 0.1 * Math.sin(Math.PI * clamp01((f - L(ROLL_B)) / 16));

  // 对焦框旁边的字
  const capA = prog(f, L(FIRST_LOCK + 0.2), L(FIRST_LOCK + 1)) * (1 - prog(f, L(ROLL_A - 0.6), L(ROLL_A)));
  const capB = prog(f, L(ROLL_B + 0.1), L(ROLL_B + 0.9)) * (1 - prog(f, L(PULL), L(PULL + 0.6)));
  const capC = prog(f, L(PULL + 3), L(PULL + 4));

  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - rise) * 1080}px)`, boxShadow: `0 -30px 80px ${alpha(RAMP.green[8], 0.25)}`, overflow: "hidden" }}>
      <Field role="community" frame={f} motif="people" seed={7} tilt={10} />

      {/* 左：五张卡 */}
      <AbsoluteFill
        style={{
          transform: `translate(${-back * 260}px, ${back * 40}px) scale(${1 - back * 0.22})`,
          transformOrigin: "0% 40%",
          opacity: 1 - back,
          filter: back > 0.01 ? `blur(${back * 6}px)` : undefined,
        }}
      >
        {CARDS.map((c, i) => {
          const landF = L(c.land);
          const fly = interpolate(f, [landF - 22, landF], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0.05, 0.25, 1.12) });
          if (f < landF - 22) return null;
          // 后面的卡落下时，前面已落定的整摞被压一下
          const press = CARDS.slice(i + 1).reduce((a, n) => {
            const t = f - L(n.land);
            return a + (t >= 0 && t <= 10 ? Math.sin((t / 10) * Math.PI) * 7 : 0);
          }, 0);
          const tilt = (1 - fly) * (i % 2 ? 3 : -3);
          const y = STACK_Y + i * (CARD_H + GAP);
          return (
            <div
              key={c.label}
              style={{
                position: "absolute",
                left: STACK_X,
                top: y,
                width: CARD_W,
                height: CARD_H,
                transform: `translateY(${(1 - fly) * 700 + press}px) rotate(${tilt}deg) scale(${1.06 - 0.06 * fly})`,
                opacity: interpolate(fly, [0, 0.2], [0, 1], clamp),
              }}
            >
              <GhCard c={c} f={f} landF={landF} />
            </div>
          );
        })}
      </AbsoluteFill>

      {/* 右上：Star 数 */}
      <div
        style={{
          position: "absolute",
          right: 130,
          top: interpolate(pull, [0, 1], [150, 560]),
          display: "flex",
          alignItems: "center",
          gap: 22,
          opacity: prog(f, L(0.6), L(1.6)),
          transform: `scale(${interpolate(pull, [0, 1], [1, 0.9])})`,
          transformOrigin: "100% 0%",
        }}
      >
        <Icon name="star-fill" size={84} color={MAIN.star} />
        <Odometer value={count} size={150} />
      </div>

      {/* 拉远后：前 247 位点 Star 的人 */}
      {pull > 0
        ? STAR_ORDER.slice(0, 247).map((pi, k) => {
            if (k === 99) return null;
            const { x, y } = cell(k);
            // 由第 100 格向外一圈圈出现
            const d = Math.hypot((x - C100.x) / (GT + GG), (y - C100.y) / (GT + GG));
            const t0 = L(PULL + 0.4) + d * 3.2 + rnd(`g${k}`, 0, 6);
            const s = spring({ frame: f - t0, fps: FPS, config: { damping: 15, stiffness: 160 } });
            if (s <= 0.001) return null;
            const after100 = k >= 100;
            return (
              <div key={k} style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, opacity: after100 ? interpolate(gridT, [(k - 100) / 147 - 0.05, (k - 100) / 147], [0, 1], clamp) : 1 }}>
                <Avatar i={pi} size={GT} ring={2} />
              </div>
            );
          })
        : null}

      {/* 对焦框与框里的头像队列 */}
      {f >= L(FIRST_LOCK) - 12 ? (
        <div style={{ position: "absolute", left: scx - slotSize / 2, top: scy - slotSize / 2, width: slotSize, height: slotSize, opacity: prog(f, L(FIRST_LOCK) - 12, L(FIRST_LOCK)) }}>
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: slotSize / 2 }}>
            {[-2, -1, 0, 1, 2].map((k) => {
              const n = Math.round(pos) + k; // 第 n 颗
              if (n < 1 || n > 247) return null;
              const d = n - pos;
              const step = slotSize * 1.02;
              const blur = Math.min(6, rollSpeed * 0.9);
              return (
                <div key={n} style={{ position: "absolute", left: 0, top: d * step, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity: Math.max(0, 1 - Math.abs(d) * 0.5) }}>
                  {n === 2 ? (
                    <KeyAvatar k="gh:qinmenghua" size={slotSize} />
                  ) : n === 100 ? (
                    <KeyAvatar k="gh:detailyang" size={slotSize} />
                  ) : (
                    <Avatar i={STAR_ORDER[n - 1]} size={slotSize} />
                  )}
                </div>
              );
            })}
          </div>
          <Brackets size={slotSize} scale={pulse * (0.7 + 0.3 * lockIn)} color={pull > 0.5 ? RAMP.yellow[4] : INK} />
          {/* 锁定第 100 颗时的一圈涟漪 */}
          {f >= L(ROLL_B) ? (
            <div
              style={{
                position: "absolute",
                inset: -lock100 * 40,
                borderRadius: "50%",
                border: `3px solid ${alpha(MAIN.star, 1 - prog(f, L(ROLL_B), L(ROLL_B + 1.2)))}`,
              }}
            />
          ) : null}
        </div>
      ) : null}

      {/* 框旁的字 */}
      <Caption x={slotCenter0.x - SLOT / 2} y={slotCenter0.y + SLOT / 2 + 34} o={capA} title="第一颗社区 Star" who="qinmenghua" when="11-14 15:33" align="left" />
      <Caption x={960 - 300} y={470 + SLOT / 2 + 40} o={capB} title="第 100 颗 Star" who="detailyang" when="11-15 20:42" align="center" />
      <div style={{ position: "absolute", right: 130, top: 330, textAlign: "right", opacity: capC, transform: `translateY(${(1 - capC) * 20}px)` }}>
        <div style={{ ...headStyle(84, INK, 900) }}>头四天</div>
        <div style={{ ...monoStyle(32, RAMP.green[7], 700), marginTop: 10 }}>11-13 → 11-16</div>
      </div>
    </AbsoluteFill>
  );
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** 一张卡：左边状态图标，中间名称与时刻，右边是人或仓库 */
const GhCard: React.FC<{ c: CardSpec; f: number; landF: number }> = ({ c, f, landF }) => {
  // 落定后滞后几帧，名称下面长出一道底色（只这一下，不扫光）
  const mark = prog(f, landF + 3, landF + 14);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#FFFFFF",
        borderRadius: 18,
        border: `1px solid ${RAMP.neutral[6]}`,
        boxShadow: `0 1px 0 ${alpha(INK, 0.04)}, 0 18px 40px -18px ${alpha(RAMP.green[8], 0.35)}`,
        display: "flex",
        alignItems: "center",
        padding: "0 34px 0 28px",
        gap: 26,
      }}
    >
      <div style={{ width: 72, height: 72, borderRadius: 36, background: c.tint, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon name={c.icon} size={38} color={c.color} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <div style={{ position: "absolute", left: -4, right: -4, bottom: 4, height: 16, borderRadius: 4, background: alpha(c.color === INK ? RAMP.yellow[2] : c.color, 0.22), transform: `scaleX(${mark})`, transformOrigin: "0 50%" }} />
          <div style={{ ...headStyle(46, INK, 800), position: "relative" }}>{c.label}</div>
        </div>
        <div style={{ ...monoStyle(24, INK_MUTED, 600), marginTop: 6 }}>{c.meta}</div>
      </div>
      {c.who ? (
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <KeyAvatar k={c.who} size={56} ring={3} ringColor={RAMP.neutral[2]} />
          <div style={{ ...monoStyle(24, INK, 700) }}>{c.who.slice(3)}</div>
        </div>
      ) : c.tag ? (
        <div style={{ ...monoStyle(24, INK, 700), padding: "10px 18px", borderRadius: 999, border: `1px solid ${RAMP.neutral[6]}`, background: RAMP.neutral[1] }}>{c.tag}</div>
      ) : null}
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

const Caption: React.FC<{ x: number; y: number; o: number; title: string; who: string; when: string; align: "left" | "center" }> = ({ x, y, o, title, who, when, align }) =>
  o <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: align === "center" ? 600 : 520, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <div style={{ ...headStyle(52, INK, 900) }}>{title}</div>
      <div style={{ ...monoStyle(26, RAMP.green[7], 700), marginTop: 8 }}>
        {who} · {when}
      </div>
    </div>
  );
