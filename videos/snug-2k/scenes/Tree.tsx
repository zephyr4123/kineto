import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import type { Rect } from "../components/kit";
import { alpha, cellWipe, Field, headStyle, Icon, KeyAvatar, Logo, metaStyle, numStyle, prog, rnd, shadow, Under } from "../components/kit";
import { B, beat, FPS, INK, RAMP } from "../theme";
import { CELLS } from "./Bento";

// 镜18 14 个项目（范式 diagram-cascade）。从总起墙「参考与下游」那一格放大进来。
// Snug 是根，先分出「参考」「下游」两枝，再一行行长出 14 个项目：连线先到、卡片后到；
// 镜头从根部拉远，看到整棵。主角（CrossDesk、OpenUU、snug-win）带色、配角白底、全量半透明；备注只写借鉴了哪一块或是哪个平台的版本。

export const TREE_FROM = beat(B.tree);
export const TREE_LEN = beat(B.proof + 1) - TREE_FROM;
const L = (b: number) => beat(B.tree + b) - TREE_FROM;

type Weight = "lead" | "support" | "all";
type Leaf = { name: string; owner?: string; star: number; note: string; w: Weight };
const REF: readonly Leaf[] = [
  { name: "CrossDesk", owner: "kunkundi", star: 14331, note: "虚拟屏", w: "lead" },
  { name: "OpenUU", owner: "onekb", star: 3137, note: "手机交互", w: "lead" },
  { name: "persona", owner: "nwverse", star: 738, note: "手机屏", w: "support" },
  { name: "PinnaceHost", owner: "hiouttime", star: 89, note: "致谢", w: "support" },
  { name: "KenFutRemote", star: 3, note: "参考清单", w: "all" },
  { name: "iwRemote", owner: "Weiney", star: 2, note: "协同使用", w: "all" },
  { name: "DisplayExt", owner: "tacshi", star: 1, note: "部分代码", w: "all" },
];
const DOWN: readonly Leaf[] = [
  { name: "snug-win", owner: "nicocart", star: 193, note: "Windows 版", w: "lead" },
  { name: "snug-win-rust", owner: "mirakyux", star: 22, note: "Windows 版", w: "support" },
  { name: "Snug for Windows", owner: "rizetngan", star: 17, note: "Windows 版", w: "support" },
  { name: "rustdesk-snug", owner: "TangSY", star: 3, note: "RustDesk 版", w: "all" },
  { name: "PocketDesk", owner: "cccignore", star: 1, note: "+ CrossDesk", w: "all" },
  { name: "snug-intel-mac", owner: "boycott96", star: 0, note: "Intel Mac 版", w: "all" },
  { name: "UUFlow", owner: "YuukiAS", star: 0, note: "扩展显示与触控", w: "all" },
];

const ROOT = { x: 960, y: 170 };
const COL_X = [150, 1010]; // 两列卡片的左边
const BRANCH_Y = 340;
const LEAF_W = 760;
const LEAF_H = 74;
const ROW0 = 418;
const ROW_GAP = 88;
const TRUNK_DX = 30; // 竖干在卡片左边外侧
const leafRect = (col: number, row: number): Rect => ({ x: COL_X[col], y: ROW0 + row * ROW_GAP, w: LEAF_W, h: LEAF_H, r: 18 });
/** 出处那一镜从 CrossDesk 这一格放大进去 */
export const CROSSDESK_LEAF = leafRect(0, 0);

const LeafCard: React.FC<{ leaf: Leaf; p: number }> = ({ leaf, p }) => {
  const lead = leaf.w === "lead";
  const all = leaf.w === "all";
  return (
    <div
      style={{
        width: LEAF_W,
        height: LEAF_H,
        borderRadius: 20,
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "0 26px 0 12px",
        background: all ? alpha("#FFFFFF", 0.7) : lead ? `radial-gradient(90% 160% at 0% 0%, ${RAMP.purple[1]}, #FFFFFF 55%)` : "#FFFFFF",
        boxShadow: all ? "none" : shadow("derived", lead ? 1.3 : 0.8),
        transform: `translateX(${(1 - p) * -40}px)`,
        opacity: p,
      }}
    >
      {leaf.owner ? (
        <KeyAvatar k={`gh:${leaf.owner}`} size={52} square />
      ) : (
        <div style={{ width: 52, height: 52, borderRadius: 12, background: RAMP.purple[1], display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="repo" size={28} color={RAMP.purple[8]} />
        </div>
      )}
      <div style={{ ...headStyle(lead ? 36 : 32, INK, 700), whiteSpace: "nowrap" }}>{leaf.name}</div>
      <div style={{ ...metaStyle(26, RAMP.purple[8], 600), whiteSpace: "nowrap", flex: 1 }}>{leaf.note}</div>
      {leaf.star > 0 ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Icon name="star-fill" size={26} color={RAMP.yellow[4]} />
          <div style={{ ...numStyle(lead ? 32 : 26, INK) }}>{leaf.star.toLocaleString("en-US")}</div>
        </div>
      ) : null}
    </div>
  );
};

export const Tree: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = prog(f, 0, L(0.9), Easing.bezier(0.7, 0, 0.15, 1));
  const root = spring({ frame: f - L(0.2), fps: FPS, config: { damping: 14, stiffness: 150 } });
  const head = prog(f, L(1.2), L(1.8));
  // 镜头：从根部推近的位置拉远到整棵
  const pull = prog(f, L(0.3), L(2.6), Easing.bezier(0.45, 0, 0.2, 1));
  const cam = interpolate(pull, [0, 1], [1.5, 1]);
  const camY = interpolate(pull, [0, 1], [ROOT.y + 120, 540]);
  const exit = prog(f, L(B.proof - B.tree), L(B.proof - B.tree + 0.9));

  const rowAt = (row: number) => 1.05 + row * 0.17;

  // 连线：根 → 两枝（先画），枝 → 竖干 → 每张卡（逐行跟着卡片到）
  const branchDraw = prog(f, L(0.55), L(1.0), Easing.bezier(0.4, 0, 0.2, 1));
  const paths: { d: string; len: number; p: number; w: number }[] = [];
  [0, 1].forEach((col) => {
    const bx = COL_X[col] - TRUNK_DX;
    paths.push({ d: `M ${ROOT.x} ${ROOT.y + 96} C ${ROOT.x} ${BRANCH_Y - 30}, ${bx} ${ROOT.y + 120}, ${bx} ${BRANCH_Y}`, len: 900, p: branchDraw, w: 5 });
    const last = ROW0 + 6 * ROW_GAP + LEAF_H / 2;
    paths.push({ d: `M ${bx} ${BRANCH_Y + 30} L ${bx} ${last}`, len: last - BRANCH_Y, p: prog(f, L(1.0), L(rowAt(6) + 0.1)), w: 4 });
    for (let r = 0; r < 7; r++) {
      const y = ROW0 + r * ROW_GAP + LEAF_H / 2;
      paths.push({ d: `M ${bx} ${y} L ${COL_X[col]} ${y}`, len: TRUNK_DX, p: prog(f, L(rowAt(r) - 0.1), L(rowAt(r))), w: 4 });
    }
  });

  return (
    <AbsoluteFill style={{ clipPath: cellWipe(wipe, CELLS.derived) }}>
      <Field role="derived" frame={f} seed={53} tilt={7}>
        <Under blur={34} opacity={0.2}>
          {[...REF, ...DOWN].map((l, k) =>
            l.owner ? (
              <div key={l.name} style={{ position: "absolute", left: rnd(`tr-x${k}`) * 1900 - 100, top: rnd(`tr-y${k}`) * 1100 - 100 + Math.sin(f / 90 + k) * 20 }}>
                <KeyAvatar k={`gh:${l.owner}`} size={160 + rnd(`tr-s${k}`) * 160} square />
              </div>
            ) : null,
          )}
        </Under>
      </Field>
      <AbsoluteFill style={{ transform: `translateY(${(540 - camY) * cam}px) scale(${cam})`, transformOrigin: "50% 50%", opacity: 1 - exit * 0.4 }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {paths.map((p, i) => (
            <path key={i} d={p.d} fill="none" stroke={RAMP.purple[8]} strokeWidth={p.w} strokeLinecap="round" strokeDasharray={p.len * 1.2} strokeDashoffset={p.len * 1.2 * (1 - p.p)} />
          ))}
        </svg>
        {/* 根 */}
        <div style={{ position: "absolute", left: ROOT.x - 60, top: ROOT.y - 70, transform: `scale(${root})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <Logo name="snugIcon" size={120} label="Snug" shade="derived" gap={10} />
        </div>
        {/* 两枝 */}
        {(["参考", "下游"] as const).map((label, col) => {
          const s = spring({ frame: f - L(0.95), fps: FPS, config: { damping: 13, stiffness: 170 } });
          return (
            <div key={label} style={{ position: "absolute", left: COL_X[col] - TRUNK_DX - 30, top: BRANCH_Y - 30, transform: `scale(${s})`, transformOrigin: "30px 30px", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 60, height: 60, borderRadius: 30, background: INK, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: shadow("derived", 0.8) }}>
                <Icon name={col === 0 ? "link" : "repo-forked"} size={30} color={RAMP.purple[2]} />
              </div>
              <div style={{ ...headStyle(46, INK, 700) }}>{label}</div>
              <div style={{ ...numStyle(40, RAMP.purple[8]) }}>7</div>
            </div>
          );
        })}
        {/* 14 张卡 */}
        {[REF, DOWN].map((list, col) =>
          list.map((leaf, row) => {
            const r = leafRect(col, row);
            const p = prog(f, L(rowAt(row)), L(rowAt(row) + 0.35), Easing.out(Easing.cubic));
            return (
              <div key={leaf.name} style={{ position: "absolute", left: r.x, top: r.y }}>
                <LeafCard leaf={leaf} p={p} />
              </div>
            );
          }),
        )}
      </AbsoluteFill>
      {/* 标题：拉远之后在右上角 */}
      <div style={{ position: "absolute", right: 110, top: 96, textAlign: "right", opacity: head * (1 - exit), transform: `translateY(${(1 - head) * 16}px)` }}>
        <div style={{ ...headStyle(60, INK, 700) }}>14 个项目</div>
      </div>
    </AbsoluteFill>
  );
};
