import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, clamp, Field, headStyle, Icon, inOut, KeyAvatar, metaStyle, numStyle, Odometer, outExpo, prog, rnd, shadow } from "../components/kit";
import { DECK, DECK_CELL } from "../data/deck";
import { B, beat, INK, MAIN, RAMP } from "../theme";

// 镜16 + 镜17 一镜到底。
// 前半（范式 cast-ensemble）：12 份已合并的 PR 摆在中间，9 个带头像和名字的光标从四面飞进来，各自点中自己的那份，卡片描上那人的颜色、打勾。
// 后半（范式 deck-deal-flyin）：光标退场，其余 70 张 Issue、PR 截图越发越快地甩进整版，镜头同时拉远、缓缓横移；
// 拉远只拉到标题还读得出的距离（卡宽约 550 像素），整版铺出画面之外，靠横移让更多卡从画面里经过。
// 第三版拉到整版全入画，卡只剩 290 像素宽，又带 3D 倾斜，字糊成一片；现在只用平面变换，文字按最终尺寸栅格化。
// 底下的总数跟着发牌一路滚到 60 Issue、26 PR、164 Fork、42 个版本。

export const CAST_FROM = beat(B.cast);
export const CAST_LEN = beat(B.tree + 0.9) - CAST_FROM;
const L = (b: number) => beat(B.cast + b) - CAST_FROM;
const DEAL = B.deal - B.cast; // 后半从这一拍开始

// 世界坐标：一张卡 880×148，格距 904×168，整版 6 列 14 行
const CW = 880;
const CH = 148;
const PX = 904;
const PY = 168;
const COLS = 6;
const ROWS = 14;
const slotXY = (c: number, r: number) => ({ x: c * PX, y: r * PY });

const deckIndex = (kind: "issue" | "pr", n: number) => DECK.findIndex((d) => d.kind === kind && d.n === n);

// 被采纳的 12 份，摆在第 2–3 列、第 4–9 行；nexmoe 的 4 份在最上面一块
type Who = { login: string; prs: readonly number[]; color: string };
const WHO: readonly Who[] = [
  { login: "nexmoe", prs: [58, 73, 78, 79], color: RAMP.purple[5] },
  { login: "wenghaoping", prs: [80], color: RAMP.blue[5] },
  { login: "BruceY-rgb", prs: [15], color: RAMP.green[5] },
  { login: "eltociear", prs: [40], color: RAMP.yellow[6] },
  { login: "11ze", prs: [39], color: RAMP.purple[6] },
  { login: "lixiaoshuang79", prs: [36], color: RAMP.blue[6] },
  { login: "end080101", prs: [59], color: RAMP.green[6] },
  { login: "YaoS-Code", prs: [43], color: RAMP.yellow[7] },
  { login: "Jiangxy02", prs: [91], color: RAMP.purple[7] },
];
const BLOCK: { di: number; c: number; r: number; who: number }[] = [];
{
  let k = 0;
  WHO.forEach((w, wi) =>
    w.prs.forEach((n) => {
      BLOCK.push({ di: deckIndex("pr", n), c: 2 + (k % 2), r: 4 + Math.floor(k / 2), who: wi });
      k++;
    }),
  );
}
const BLOCK_C = { x: 2 * PX + CW / 2 + PX / 2, y: 4 * PY + (6 * PY - (PY - CH)) / 2 };

// 其余的卡按时间先后，从中间那一块往外一圈圈填
const used = new Set(BLOCK.map((b) => `${b.c},${b.r}`));
const freeSlots = Array.from({ length: COLS * ROWS }, (_, i) => ({ c: i % COLS, r: Math.floor(i / COLS) }))
  .filter((s) => !used.has(`${s.c},${s.r}`))
  .map((s) => ({ ...s, d: Math.hypot((s.c * PX + CW / 2 - BLOCK_C.x) / PX, ((s.r * PY + CH / 2 - BLOCK_C.y) / PY) * 1.4) }))
  .sort((a, b) => a.d - b.d);
const blockSet = new Set(BLOCK.map((b) => b.di));
const REST = DECK.map((d, di) => ({ d, di }))
  .filter(({ di }) => !blockSet.has(di))
  .sort((a, b) => a.d.n - b.d.n)
  .map(({ di }, k) => ({ di, ...freeSlots[k], k }));
const N = REST.length;
const BOARD_C = { x: (COLS * PX - (PX - CW)) / 2, y: (ROWS * PY - (PY - CH)) / 2 };

const S1 = 0.75; // 前半的镜头倍率：两列卡片左右各留出放名字牌的地方
const S2 = 0.62; // 拉远后的倍率：一屏约三列半，标题读得出
const SCREEN_C = { x: 960, y: 590 };

const DeckCard: React.FC<{ di: number; hl?: number; color?: string }> = ({ di, hl = 0, color = MAIN.derived }) => {
  const col = di % DECK_CELL.cols;
  const row = Math.floor(di / DECK_CELL.cols);
  return (
    <div
      style={{
        width: CW,
        height: CH,
        borderRadius: 22,
        background: "#FFFFFF",
        boxShadow: `${hl > 0 ? `0 0 0 ${5 * hl}px ${color}, ` : ""}${shadow("community", 1 + hl * 0.8)}`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", left: 18, top: (CH - DECK_CELL.h) / 2, width: DECK_CELL.w, height: DECK_CELL.h, overflow: "hidden" }}>
        <Img
          src={staticFile(assets.deck)}
          style={{ position: "absolute", left: -col * DECK_CELL.w, top: -row * DECK_CELL.h, width: DECK_CELL.w * DECK_CELL.cols, height: DECK_CELL.h * Math.ceil(DECK.length / DECK_CELL.cols), maxWidth: "none" }}
        />
      </div>
    </div>
  );
};

const Pointer: React.FC<{ color: string }> = ({ color }) => (
  <svg width={40} height={46} viewBox="0 0 40 46" style={{ position: "absolute", left: -4, top: -3, overflow: "visible" }}>
    <path d="M4 3 L4 37 L13.5 28.5 L20 43 L27 40 L20.5 26 L33 25 Z" fill={color} stroke="#FFFFFF" strokeWidth={3.2} strokeLinejoin="round" />
  </svg>
);

export const Cast: React.FC = () => {
  const f = useCurrentFrame();
  // 进场：整页从下往上推进来（反馈那一镜同时往上推走）
  const push = prog(f, 0, L(0.7), Easing.bezier(0.7, 0, 0.15, 1));
  const head1 = prog(f, L(0.5), L(1)) * (1 - prog(f, L(DEAL), L(DEAL + 0.3)));
  const head2 = prog(f, L(DEAL + 0.3), L(DEAL + 0.8));

  // 镜头：前半盯住中间那一块，后半拉远、抬起
  const pull = inOut(prog(f, L(DEAL), L(DEAL + 1.6)));
  const s = Math.exp(interpolate(pull, [0, 1], [Math.log(S1), Math.log(S2)]));
  // 横移：拉远的同时往右上方慢慢走，一直走到出场
  const drift = prog(f, L(DEAL), L(B.tree - B.cast + 0.9));
  const cx = interpolate(pull, [0, 1], [BLOCK_C.x, BOARD_C.x]) - 380 * pull + 760 * drift;
  const cy = interpolate(pull, [0, 1], [BLOCK_C.y, BOARD_C.y]) + 180 * pull - 360 * drift;
  const tiltZ = pull * -4;
  const toScreen = (x: number, y: number) => ({ x: SCREEN_C.x + (x - cx) * s, y: SCREEN_C.y + (y - cy) * s });

  // 发牌：越发越快
  const dealAt = (k: number) => L(DEAL + 0.15) + (L(DEAL + 1.45) - L(DEAL + 0.15)) * (1 - (1 - k / N) ** 2);
  const dealt = prog(f, L(DEAL + 0.15), L(DEAL + 1.45), (t) => 1 - (1 - t) ** 2);

  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - push) * 1080}px)`, boxShadow: `0 -30px 60px ${alpha(RAMP.green[9], 0.25 * (1 - push))}` }}>
      <Field role="community" frame={f} seed={47} tilt={-6} />

      {/* 整版：世界坐标的卡片，放在一个随镜头变换的层里 */}
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1,
            height: 1,
            transformOrigin: "0 0",
            transform: `translate(${SCREEN_C.x}px, ${SCREEN_C.y}px) rotate(${tiltZ}deg) scale(${s}) translate(${-cx}px, ${-cy}px)`,
          }}
        >
          {BLOCK.map((b, k) => {
            const p = slotXY(b.c, b.r);
            const rise = prog(f, L(0.2 + k * 0.04), L(0.75 + k * 0.04), outExpo);
            const hit = L(WHO_AT(b.who));
            const hl = prog(f, hit, hit + 8) * (1 - 0.6 * pull);
            return (
              <div key={b.di} style={{ position: "absolute", left: p.x, top: p.y + (1 - rise) * 260, opacity: rise }}>
                <DeckCard di={b.di} hl={hl} color={WHO[b.who].color} />
                <div
                  style={{
                    position: "absolute",
                    right: -18,
                    top: -18,
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                    background: WHO[b.who].color,
                    border: "4px solid #FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${interpolate(f - hit, [0, 6, 12], [0, 1.25, 1], clamp) * (1 - pull)})`,
                  }}
                >
                  <Icon name="check" size={32} color="#FFFFFF" />
                </div>
              </div>
            );
          })}
          {REST.map((r) => {
            const at = dealAt(r.k);
            const t = prog(f, at, at + 18, outExpo);
            if (t <= 0) return null;
            const p = slotXY(r.c, r.r);
            const ang = Math.atan2(p.y + CH / 2 - BOARD_C.y, p.x + CW / 2 - BOARD_C.x) + (rnd(`deal-a${r.k}`) - 0.5) * 0.8;
            const far = 2600 * (1 - t);
            return (
              <div
                key={r.di}
                style={{
                  position: "absolute",
                  left: p.x + Math.cos(ang) * far,
                  top: p.y + Math.sin(ang) * far,
                  transform: `rotate(${(rnd(`deal-r${r.k}`) - 0.5) * 50 * (1 - t)}deg) scale(${1 + 0.25 * (1 - t)})`,
                }}
              >
                <DeckCard di={r.di} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* 光标：屏幕坐标 */}
      {WHO.map((w, wi) => {
        const first = BLOCK.find((b) => b.who === wi)!;
        const slot = slotXY(first.c, first.r);
        const left = first.c === 2;
        const target = toScreen(slot.x + (left ? 26 : CW - 26), slot.y + (w.prs.length > 1 ? CH + (PY - CH) / 2 : CH * 0.55));
        const arrive = L(WHO_AT(wi));
        const t = prog(f, arrive - 26, arrive, Easing.bezier(0.3, 0, 0.1, 1));
        const ang = (wi / WHO.length) * Math.PI * 2 + 0.6;
        const sx = 960 + Math.cos(ang) * 1300;
        const sy = 540 + Math.sin(ang) * 900;
        const bend = (rnd(`cursor${wi}`) - 0.5) * 500;
        const mx = (sx + target.x) / 2 + Math.sin(ang) * bend;
        const my = (sy + target.y) / 2 - Math.cos(ang) * bend;
        const u = 1 - t;
        const x = u * u * sx + 2 * u * t * mx + t * t * target.x;
        const y = u * u * sy + 2 * u * t * my + t * t * target.y;
        const idle = Math.max(0, f - arrive);
        const wx = Math.sin(idle * 0.09 + wi) * 7;
        const wy = Math.cos(idle * 0.07 + wi * 2) * 5;
        const press = interpolate(f - arrive, [0, 3, 9], [1, 0.82, 1], clamp);
        const ring = prog(f, arrive, arrive + 20, outExpo);
        const gone = prog(f, L(DEAL), L(DEAL + 0.45));
        if (t <= 0) return null;
        return (
          <div key={w.login} style={{ position: "absolute", left: x + wx, top: y + wy, opacity: 1 - gone, transform: `scale(${(1 - 0.4 * gone) * press})`, transformOrigin: "0 0" }}>
            {ring > 0 && ring < 1 ? (
              <div style={{ position: "absolute", left: -40 * ring, top: -40 * ring, width: 80 * ring, height: 80 * ring, borderRadius: "50%", border: `4px solid ${alpha(w.color, 1 - ring)}` }} />
            ) : null}
            <div style={{ transform: left ? "scaleX(-1)" : undefined }}>
              <Pointer color={w.color} />
            </div>
            <div
              style={{
                position: "absolute",
                ...(left ? { right: 26 } : { left: 30 }),
                top: 36,
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "6px 16px 6px 6px",
                borderRadius: 999,
                background: w.color,
                boxShadow: `0 12px 24px -12px ${alpha(INK, 0.5)}`,
                whiteSpace: "nowrap",
              }}
            >
              <KeyAvatar k={`gh:${w.login}`} size={36} ring={2} ringColor="#FFFFFF" />
              <div style={{ ...metaStyle(23, "#FFFFFF", 800) }}>{w.login}</div>
              {w.prs.length > 1 ? <div style={{ ...metaStyle(21, alpha("#FFFFFF", 0.92), 700) }}>× {w.prs.length}</div> : null}
            </div>
          </div>
        );
      })}

      {/* 前半标题 */}
      <div style={{ position: "absolute", left: 110, top: 70, opacity: head1, display: "flex", alignItems: "center", gap: 24 }}>
        <Icon name="git-merge" size={58} color={INK} />
        <div style={{ ...headStyle(62, INK) }}>已合并 PR</div>
        <div style={{ ...numStyle(62, RAMP.green[8]), marginLeft: 10 }}>12</div>
        <div style={{ ...metaStyle(32, INK, 600), marginLeft: 6 }}>9 人</div>
      </div>

      {/* 后半：总数 */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 58%, ${alpha("#FFFFFF", 0.55 * head2)})` }} />
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 64,
          display: "flex",
          gap: 64,
          padding: "30px 60px",
          borderRadius: 40,
          background: "#FFFFFF",
          boxShadow: shadow("community", 1.6),
          opacity: head2,
          transform: `translateX(-50%) translateY(${(1 - head2) * 40}px)`,
          whiteSpace: "nowrap",
        }}
      >
        {(
          [
            [60, "Issue", "issue-opened"],
            [26, "PR", "git-pull-request"],
            [164, "Fork", "repo-forked"],
            [42, "版本", "tag"],
          ] as const
        ).map(([n, label, icon]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Icon name={icon} size={44} color={RAMP.green[5]} />
            <Odometer value={n * dealt} size={80} color={INK} />
            <div style={{ ...headStyle(38, RAMP.green[8]) }}>{label}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** 第 wi 位贡献者的光标在第几拍点中（相对本镜开头） */
function WHO_AT(wi: number) {
  return 0.95 + wi * 0.13;
}
