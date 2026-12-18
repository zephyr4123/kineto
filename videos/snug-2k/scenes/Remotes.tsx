import { AbsoluteFill, Easing, spring, useCurrentFrame } from "remotion";
import type { AppIconName } from "../components/kit";
import { alpha, AppIcon, cellWipe, Field, headStyle, monoStyle, prog } from "../components/kit";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";
import { CELLS } from "./Bento";

// 镜14 6 家远控（范式 integration-hub-map，分两拍到位）。Snug 居中；左边三家官方邀请适配先接通，各标「官方邀请」和日期；
// 右边三家兼容随后接上。连线先到、图标后到，接通的那一下线上跑过一个点。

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
    const color = side < 0 ? MAIN.outreach : alpha(INK, 0.45);
    // 接通的那一下，一个点沿线从图标跑到 Snug（三次曲线上按参数取点）
    const t = pulse;
    const u = 1 - t;
    const dot = pulse > 0 && pulse < 1 ? { x: u * u * u * x0 + 3 * u * u * t * cx + 3 * u * t * t * cx + t * t * t * x1, y: u * u * u * n.y + 3 * u * u * t * n.y + 3 * u * t * t * HUB.y + t * t * t * HUB.y } : null;
    return { x, draw, pop, d, len, color, dot };
  };

  return (
    <AbsoluteFill style={{ clipPath: cellWipe(wipe, CELLS.remotes) }}>
      <Field role="outreach" frame={f} motif="device-desktop" seed={41} tilt={-8} />

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[...OFFICIAL.map((n) => [n, -1] as const), ...COMPAT.map((n) => [n, 1] as const)].map(([n, side]) => {
          const k = link(n, side);
          return (
            <g key={n.name}>
              <path d={k.d} fill="none" stroke={k.color} strokeWidth={side < 0 ? 5 : 3} strokeLinecap="round" strokeDasharray={k.len} strokeDashoffset={k.len * (1 - k.draw)} strokeOpacity={0.9} />
              {k.dot ? <circle cx={k.dot.x} cy={k.dot.y} r={9} fill={side < 0 ? MAIN.outreach : INK} /> : null}
            </g>
          );
        })}
      </svg>

      {/* Snug */}
      <div style={{ position: "absolute", left: HUB.x - 90, top: HUB.y - 90, transform: `scale(${hub})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <AppIcon name="snugIcon" size={180} style={{ boxShadow: `0 30px 60px -24px ${alpha(RAMP.blue[9], 0.55)}` }} />
        <div style={{ ...headStyle(44, INK, 900) }}>Snug</div>
      </div>

      {/* 左：官方邀请适配 */}
      <div style={{ position: "absolute", left: LX - IC / 2 - 30, top: 118, opacity: headL, transform: `translateY(${(1 - headL) * 16}px)` }}>
        <div style={{ ...headStyle(52, INK, 900) }}>官方邀请适配</div>
      </div>
      {OFFICIAL.map((n) => {
        const k = link(n, -1);
        return (
          <div key={n.name} style={{ position: "absolute", left: LX - IC / 2, top: n.y - IC / 2, display: "flex", alignItems: "center", gap: 22, transform: `scale(${k.pop})`, transformOrigin: `${IC / 2}px 50%`, flexDirection: "row-reverse", justifyContent: "flex-end", width: IC }}>
            <AppIcon name={n.icon} size={IC} style={{ boxShadow: `0 16px 34px -16px ${alpha(RAMP.blue[9], 0.5)}` }} />
            <div style={{ position: "absolute", right: IC + 26, top: 4, textAlign: "right", whiteSpace: "nowrap" }}>
              <div style={{ ...headStyle(44, INK, 900) }}>{n.name}</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 12, marginTop: 8 }}>
                <div style={{ ...headStyle(24, "#FFFFFF", 800), background: MAIN.outreach, padding: "5px 14px", borderRadius: 999 }}>官方邀请</div>
                <div style={{ ...monoStyle(26, RAMP.blue[7], 700) }}>{n.date}</div>
              </div>
            </div>
          </div>
        );
      })}

      {/* 右：兼容 */}
      <div style={{ position: "absolute", left: RX - IC / 2, top: 118, opacity: headR, transform: `translateY(${(1 - headR) * 16}px)` }}>
        <div style={{ ...headStyle(52, INK, 900) }}>兼容</div>
      </div>
      {COMPAT.map((n) => {
        const k = link(n, 1);
        return (
          <div key={n.name} style={{ position: "absolute", left: RX - IC / 2, top: n.y - IC / 2, display: "flex", alignItems: "center", gap: 26, transform: `scale(${k.pop})`, transformOrigin: `${IC / 2}px 50%` }}>
            <AppIcon name={n.icon} size={IC} style={{ boxShadow: `0 16px 34px -16px ${alpha(INK, 0.35)}` }} />
            <div style={{ whiteSpace: "nowrap" }}>
              <div style={{ ...headStyle(40, INK, 800) }}>{n.name}</div>
              <div style={{ ...monoStyle(26, alpha(INK, 0.62), 700), marginTop: 6 }}>
                {n.kind} · {n.date}
              </div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center", ...monoStyle(26, RAMP.blue[7], 700), opacity: prog(f, L(3.8), L(4.4)) }}>
        6 家远控
      </div>
    </AbsoluteFill>
  );
};
