import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, cellWipe, Field, headStyle, Pill, prog, shadow } from "../components/kit";
import { PROOF } from "../data/proof";
import { B, beat, INK, MAIN, RAMP } from "../theme";
import { CROSSDESK_LEAF } from "./Tree";

// 镜19 README 里的 Snug（范式 scanline-annotate-focus）。三张原文都截自对方仓库首页的 README。
// 标题第四版叫「项目与出处」，主人看不明白，改为直说画面里是什么。从树上 CrossDesk 那一格放大进来。
// 每一对：左边是项目本身（GitHub 的仓库卡片），右边是它写着 Snug 的原文；一条扫描线往下扫，扫到那一句就用四角框锁住，
// 再把那一句放大到看得清，旁边打出「项目 · 借鉴的部分」。三对依次横推：CrossDesk、OpenUU（参考），snug-win（下游）。

export const PROOF_FROM = beat(B.proof);
export const PROOF_LEN = beat(B.press + 0.8) - PROOF_FROM;
const L = (b: number) => beat(B.proof + b) - PROOF_FROM;

type Pair = { kind: "参考" | "下游"; card: "cardCrossdesk" | "cardOpenuu" | "cardSnugWin"; proof: keyof typeof PROOF; label: string };
const PAIRS: readonly Pair[] = [
  { kind: "参考", card: "cardCrossdesk", proof: "proofCrossdesk", label: "CrossDesk · 虚拟屏" },
  { kind: "参考", card: "cardOpenuu", proof: "proofOpenuu", label: "OpenUU · 手机交互" },
  { kind: "下游", card: "cardSnugWin", proof: "proofSnugWin", label: "snug-win · Windows 版" },
];
const SPAN = 2; // 每对 2 拍

// 上下排布：仓库卡片在左上，说明在它右边；原文窗口在下方铺满宽度，锁定前字也看得清
const CARD = { x: 110, y: 190, w: 560, h: 280 };
const WIN = { x: 110, y: 520, w: 1700, h: 470 };
const SIDE = { x: 730, y: 214 };

const Corners: React.FC<{ x: number; y: number; w: number; h: number; color: string; snap: number }> = ({ x, y, w, h, color, snap }) => {
  const o = (1 - snap) * 26;
  const arm = 26;
  const st = { position: "absolute" as const, width: arm, height: arm, borderColor: color, borderStyle: "solid" as const };
  return (
    <div style={{ position: "absolute", left: x - 10 - o, top: y - 10 - o, width: w + 20 + 2 * o, height: h + 20 + 2 * o, opacity: snap }}>
      <div style={{ ...st, left: 0, top: 0, borderWidth: "5px 0 0 5px" }} />
      <div style={{ ...st, right: 0, top: 0, borderWidth: "5px 5px 0 0" }} />
      <div style={{ ...st, left: 0, bottom: 0, borderWidth: "0 0 5px 5px" }} />
      <div style={{ ...st, right: 0, bottom: 0, borderWidth: "0 5px 5px 0" }} />
    </div>
  );
};

const PairView: React.FC<{ pair: Pair; f: number }> = ({ pair, f }) => {
  const P = PROOF[pair.proof];
  const [hx, hy, hw, hh] = P.hl;
  const fit = Math.min((WIN.w - 70) / P.w, (WIN.h - 70) / P.h);
  const zoomTo = Math.min(1.3, (WIN.w - 90) / hw);
  // 扫描 → 锁定 → 放大（f 是这一对自己的帧）
  const scan = prog(f, L(0.3), L(0.8), Easing.inOut(Easing.quad));
  const lock = prog(f, L(0.8), L(0.95), Easing.out(Easing.back(2)));
  const zoom = prog(f, L(0.95), L(1.35), Easing.bezier(0.6, 0, 0.15, 1));
  const label = prog(f, L(1.15), L(1.5));
  const s = interpolate(zoom, [0, 1], [fit, zoomTo]);
  // 锁定的句子在窗口里的位置：先在适配位置，放大时移到窗口中间
  const fx = (WIN.w - P.w * fit) / 2;
  const fy = (WIN.h - P.h * fit) / 2;
  // 放大后：那一句尽量居中，但原图比窗口宽时不让窗口里露出空白，比窗口窄时整张居中
  const fitAxis = (win: number, size: number, center: number) => (size <= win ? (win - size) / 2 : Math.min(0, Math.max(win - size, win / 2 - center)));
  const zx = fitAxis(WIN.w, P.w * zoomTo, (hx + hw / 2) * zoomTo);
  const zy = fitAxis(WIN.h, P.h * zoomTo, (hy + hh / 2) * zoomTo);
  const ox = interpolate(zoom, [0, 1], [fx, zx]);
  const oy = interpolate(zoom, [0, 1], [fy, zy]);
  const scanY = fy + interpolate(scan, [0, 1], [0, (hy + hh / 2) * fit]);
  const color = RAMP.purple[8];

  return (
    <>
      <div style={{ position: "absolute", left: SIDE.x, top: SIDE.y }}>
        <Pill role="derived" solid icon={pair.kind === "参考" ? "link" : "repo-forked"} size={32}>
          {pair.kind}
        </Pill>
      </div>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 24, overflow: "hidden", boxShadow: shadow("derived", 1.2) }}>
        <Img src={staticFile(assets[pair.card])} style={{ width: CARD.w, height: CARD.h, display: "block" }} />
      </div>
      {/* 连接：卡片 → 原文 */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${CARD.x + CARD.w / 2} ${CARD.y + CARD.h + 8} L ${CARD.x + CARD.w / 2} ${WIN.y - 8}`} stroke={alpha(color, 0.55)} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 28, overflow: "hidden", background: "#FFFFFF", boxShadow: shadow("derived", 1.4) }}>
        <div style={{ position: "absolute", left: ox, top: oy, width: P.w * s, height: P.h * s }}>
          <Img src={staticFile(assets[pair.proof])} style={{ width: P.w * s, height: P.h * s, display: "block" }} />
          {/* 锁住的那一句打底色 */}
          <div style={{ position: "absolute", left: hx * s - 6, top: hy * s - 4, width: hw * s + 12, height: hh * s + 8, borderRadius: 8, background: alpha(MAIN.star, 0.42 * lock), mixBlendMode: "multiply" }} />
          <Corners x={hx * s} y={hy * s} w={hw * s} h={hh * s} color={color} snap={lock} />
        </div>
        {/* 扫描线 */}
        {scan > 0 && lock < 1 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: scanY, height: 4, background: color, opacity: 0.85 * (1 - lock) }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 4, height: 70, background: `linear-gradient(180deg, transparent, ${alpha(color, 0.12)})` }} />
          </div>
        ) : null}
      </div>
      {/* 说明 */}
      <div style={{ position: "absolute", left: SIDE.x, top: SIDE.y + 84, display: "flex", alignItems: "center", gap: 18, opacity: label, transform: `translateX(${(1 - label) * -24}px)` }}>
        <div style={{ ...headStyle(66, INK), whiteSpace: "nowrap" }}>{pair.label}</div>
      </div>
    </>
  );
};

export const Proof: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = prog(f, 0, L(0.8), Easing.bezier(0.7, 0, 0.15, 1));
  const head = prog(f, L(0.4), L(0.9));
  return (
    <AbsoluteFill style={{ clipPath: cellWipe(wipe, CROSSDESK_LEAF) }}>
      <Field role="derived" frame={f} seed={59} tilt={-10} />
      <div style={{ position: "absolute", left: 110, top: 72, opacity: head, ...headStyle(56, INK) }}>README 里的 Snug</div>
      {PAIRS.map((pair, i) => {
        const start = L(i * SPAN);
        const enter = i === 0 ? 1 : prog(f, start - L(0.05), start + L(0.45) - L(0), Easing.bezier(0.7, 0, 0.15, 1));
        const leave = i === PAIRS.length - 1 ? 0 : prog(f, L((i + 1) * SPAN) - L(0.05), L((i + 1) * SPAN + 0.45), Easing.bezier(0.7, 0, 0.15, 1));
        if (enter <= 0 || leave >= 1) return null;
        return (
          <AbsoluteFill key={pair.proof} style={{ transform: `translateX(${(1 - enter) * 1920 - leave * 1920}px)` }}>
            <PairView pair={pair} f={f - start} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
