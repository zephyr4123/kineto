import { AbsoluteFill, Easing, spring, useCurrentFrame } from "remotion";
import type { AppIconName } from "../components/kit";
import { alpha, AppIcon, cellWipe, Field, headStyle, Logo, metaStyle, Pill, prog, shadow } from "../components/kit";
import { B, beat, FPS, INK, RAMP } from "../theme";
import { CellCarry, CELLS } from "./Bento";

// 镜14 6 家远控（范式 integration-hub-map，分两拍到位）。Snug 居中；左边三家官方邀请适配先接通，
// 每家一张白色名牌（图标、名称、适配日期），实线；右边三家兼容随后接上，只有图标和名称，虚线。轻重一眼分开。

export const REMOTES_FROM = beat(B.remotes);
export const REMOTES_LEN = beat(B.feedback + 1) - REMOTES_FROM;
const L = (b: number) => beat(B.remotes + b) - REMOTES_FROM;

type Node = { icon: AppIconName; name: string; date: string; y: number; at: number; kind?: string };
const OFFICIAL: readonly Node[] = [
  { icon: "sunloginIcon", name: "向日葵", date: "11-18", y: 300, at: 0.8 },
  { icon: "asklinkIcon", name: "连连控", date: "11-30", y: 560, at: 1.25 },
  { icon: "todeskIcon", name: "ToDesk", date: "12-10", y: 820, at: 1.7 },
];
const COMPAT: readonly Node[] = [
  { icon: "iconUu", name: "UU远程", date: "11-13", y: 300, at: 2.9, kind: "商业远控" },
  { icon: "iconCrossdesk", name: "CrossDesk", date: "11-23", y: 560, at: 3.2, kind: "开源远控" },
  { icon: "iconRustdesk", name: "RustDesk", date: "12-03", y: 820, at: 3.5, kind: "开源远控" },
];
const HUB = { x: 960, y: 560 };
const LX = 470; // 左边图标中心
const RX = 1450;
const IC = 116;

export const Remotes: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = prog(f, 0, L(0.9), Easing.bezier(0.7, 0, 0.15, 1));
  const hub = spring({ frame: f - L(0.4), fps: FPS, config: { damping: 14, stiffness: 140 } });
  const headL = prog(f, L(0.6), L(1.2));
  const headR = prog(f, L(2.7), L(3.3));

  const link = (n: Node, side: -1 | 1) => {
    const x = side < 0 ? LX : RX;
    const draw = prog(f, L(n.at - 0.35), L(n.at), Easing.bezier(0.4, 0, 0.2, 1));
    const pop = spring({ frame: f - L(n.at), fps: FPS, config: { damping: 12, stiffness: 180 } });
    const pulse = prog(f, L(n.at), L(n.at + 0.6), Easing.out(Easing.quad));
    // 连线：从图标边到 Snug 边的一条三次曲线
    const x0 = x + side * -(IC / 2 + 24);
    const x1 = HUB.x + side * (90 + 10);
    const cx = (x0 + x1) / 2;
    const d = `M ${x0} ${n.y} C ${cx} ${n.y}, ${cx} ${HUB.y}, ${x1} ${HUB.y}`;
    const len = Math.hypot(x1 - x0, HUB.y - n.y) * 1.25;
    // 接通的那一下，一个点沿线从图标跑到 Snug（三次曲线上按参数取点）
    const t = pulse;
    const u = 1 - t;
    const dot = pulse > 0 && pulse < 1 ? { x: u * u * u * x0 + 3 * u * u * t * cx + 3 * u * t * t * cx + t * t * t * x1, y: u * u * u * n.y + 3 * u * u * t * n.y + 3 * u * t * t * HUB.y + t * t * t * HUB.y } : null;
    return { x, draw, pop, d, len, dot };
  };

  const t = f / 60;
  return (
    <AbsoluteFill style={{ clipPath: cellWipe(wipe, CELLS.remotes) }}>
      <Field role="outreach" frame={f} seed={41} tilt={-8}>
        {/* Snug 身后几圈同心圆，缓慢转动的虚线，给中心一个落点 */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {[190, 300, 430].map((r, i) => (
            <circle
              key={r}
              cx={HUB.x}
              cy={HUB.y}
              r={r * (0.9 + 0.1 * hub)}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.5 - i * 0.12}
              strokeWidth={2}
              strokeDasharray={i === 0 ? undefined : "2 14"}
              strokeLinecap="round"
              transform={`rotate(${t * (i % 2 ? 6 : -4)} ${HUB.x} ${HUB.y})`}
            />
          ))}
        </svg>
      </Field>
      <CellCarry id="remotes" p={wipe} />

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[...OFFICIAL.map((n) => [n, -1] as const), ...COMPAT.map((n) => [n, 1] as const)].map(([n, side]) => {
          const k = link(n, side);
          return (
            <g key={n.name}>
              <path
                d={k.d}
                fill="none"
                stroke={side < 0 ? RAMP.blue[8] : alpha(INK, 0.5)}
                strokeWidth={side < 0 ? 6 : 3}
                strokeLinecap="round"
                strokeDasharray={side < 0 ? k.len : undefined}
                strokeDashoffset={side < 0 ? k.len * (1 - k.draw) : undefined}
                opacity={side < 0 ? 1 : k.draw}
                style={side < 0 ? undefined : { strokeDasharray: "3 12" }}
              />
              {k.dot ? <circle cx={k.dot.x} cy={k.dot.y} r={10} fill={side < 0 ? RAMP.blue[8] : INK} stroke="#FFFFFF" strokeWidth={4} /> : null}
            </g>
          );
        })}
      </svg>

      {/* Snug */}
      <div style={{ position: "absolute", left: HUB.x - 100, top: HUB.y - 100, width: 200, transform: `scale(${hub})` }}>
        <Logo name="snugIcon" size={200} label="Snug" shade="outreach" />
      </div>

      {/* 左：官方邀请适配 */}
      <div style={{ position: "absolute", left: 120, top: 112, opacity: headL, transform: `translateY(${(1 - headL) * 16}px)` }}>
        <Pill role="outreach" solid icon="check-circle-fill" size={34}>
          官方邀请适配
        </Pill>
      </div>
      {OFFICIAL.map((n) => {
        const k = link(n, -1);
        return (
          <div
            key={n.name}
            style={{
              position: "absolute",
              right: 1920 - (LX + IC / 2 + 20),
              top: n.y - 70,
              height: 140,
              display: "flex",
              alignItems: "center",
              gap: 26,
              padding: "0 22px 0 34px",
              borderRadius: 34,
              background: "#FFFFFF",
              boxShadow: shadow("outreach", 1.1),
              transform: `scale(${k.pop})`,
              transformOrigin: "100% 50%",
              opacity: Math.min(1, k.pop * 2),
            }}
          >
            <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
              <div style={{ ...headStyle(46, INK), lineHeight: 1 }}>{n.name}</div>
              <div style={{ ...metaStyle(28, RAMP.blue[8], 700), marginTop: 12 }}>{n.date}</div>
            </div>
            <AppIcon name={n.icon} size={IC - 20} shade="outreach" />
          </div>
        );
      })}

      {/* 右：兼容 */}
      <div style={{ position: "absolute", left: RX - IC / 2, top: 112, opacity: headR, transform: `translateY(${(1 - headR) * 16}px)` }}>
        <Pill role="outreach" icon="link" size={34}>
          兼容
        </Pill>
      </div>
      {COMPAT.map((n) => {
        const k = link(n, 1);
        return (
          <div key={n.name} style={{ position: "absolute", left: RX - IC / 2, top: n.y - IC / 2, display: "flex", alignItems: "center", gap: 26, transform: `scale(${k.pop})`, transformOrigin: `${IC / 2}px 50%` }}>
            <AppIcon name={n.icon} size={IC - 16} shade="outreach" />
            <div style={{ whiteSpace: "nowrap" }}>
              <div style={{ ...headStyle(40, INK), lineHeight: 1 }}>{n.name}</div>
              <div style={{ ...metaStyle(26, RAMP.blue[9], 600), marginTop: 10 }}>{n.kind}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
