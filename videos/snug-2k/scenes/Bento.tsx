import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import type { Rect } from "../components/kit";
import { alpha, AppIcon, Avatar, Field, headStyle, Icon, monoStyle, outExpo, prog } from "../components/kit";
import type { OcticonName } from "../components/octicons";
import { PEOPLE } from "../data/people";
import { ROLE_BIT } from "../data/stats";
import { B, beat, FPS, INK, MAIN, RAMP, type Role } from "../theme";

// 镜12 总起（范式 bento-light-up）：11-20 到 12-10 这一段分四章，先在一面墙上逐格点亮，每格一个总数配一个图形。
// 后面每一章都从这面墙上自己那一格放大进去（mask-wipe，见 kit 的 cellWipe）。

export const BENTO_FROM = beat(B.bento);
export const BENTO_LEN = beat(B.remotes + 1) - BENTO_FROM;
const L = (b: number) => beat(B.bento + b) - BENTO_FROM;

const M = 100;
const G = 28;
/** 四格的位置：后面各章从这里放大进去 */
export const CELLS: Record<"remotes" | "community" | "derived" | "press", Rect> = {
  remotes: { x: M, y: M + 60, w: 760, h: 1080 - 2 * M - 60, r: 36 },
  community: { x: M + 760 + G, y: M + 60, w: 1920 - 2 * M - 760 - G, h: 420, r: 36 },
  derived: { x: M + 760 + G, y: M + 60 + 420 + G, w: (1920 - 2 * M - 760 - G - G) / 2, h: 1080 - 2 * M - 60 - 420 - G, r: 36 },
  press: { x: M + 760 + G + (1920 - 2 * M - 760 - G - G) / 2 + G, y: M + 60 + 420 + G, w: (1920 - 2 * M - 760 - G - G) / 2, h: 1080 - 2 * M - 60 - 420 - G, r: 36 },
};

const ISSUE_PR_PEOPLE = PEOPLE.map((p, i) => [p, i] as const)
  .filter(([p]) => p[4] & (ROLE_BIT.issue | ROLE_BIT.pr))
  .map(([, i]) => i);

const Cell: React.FC<{ c: Rect; role: Role; at: number; f: number; icon: OcticonName; kicker: string; title: string; children?: React.ReactNode }> = ({ c, role, at, f, icon, kicker, title, children }) => {
  const s = spring({ frame: f - L(at), fps: FPS, config: { damping: 16, stiffness: 150 } });
  const lit = prog(f, L(at + 0.1), L(at + 0.6));
  const ramp = RAMP[role === "star" ? "yellow" : role === "community" ? "green" : role === "derived" ? "purple" : "blue"];
  return (
    <div
      style={{
        position: "absolute",
        left: c.x,
        top: c.y,
        width: c.w,
        height: c.h,
        borderRadius: c.r,
        overflow: "hidden",
        transform: `scale(${interpolate(s, [0, 1], [0.92, 1])})`,
        opacity: Math.min(1, s * 2),
        background: `linear-gradient(155deg, #FFFFFF 30%, ${alpha(ramp[0], 0.6 + 0.4 * lit)})`,
        border: `2px solid ${alpha(ramp[lit > 0.5 ? 4 : 2], 0.3 + 0.7 * lit)}`,
        boxShadow: `0 ${30 * lit}px ${60 * lit}px -30px ${alpha(ramp[8], 0.45)}`,
      }}
    >
      <div style={{ position: "absolute", left: 44, top: 40, display: "flex", alignItems: "center", gap: 14 }}>
        <Icon name={icon} size={36} color={MAIN[role]} />
        <div style={{ ...monoStyle(26, ramp[7], 700) }}>{kicker}</div>
      </div>
      <div style={{ position: "absolute", left: 44, top: 96, ...headStyle(c.w > 700 ? 92 : 64, INK, 900), whiteSpace: "nowrap" }}>{title}</div>
      {children}
    </div>
  );
};

export const Bento: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, L(0.6), outExpo);
  const icons = ["sunloginIcon", "asklinkIcon", "todeskIcon", "iconUu", "iconCrossdesk", "iconRustdesk"] as const;
  const names = ["向日葵", "连连控", "ToDesk", "UU远程", "CrossDesk", "RustDesk"];
  const rc = CELLS.remotes;
  const cc = CELLS.community;

  return (
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${(1 - enter) * 100}%)` }}>
      <Field role="neutral" frame={f} seed={37} tilt={0} />
      <div style={{ position: "absolute", left: M, top: 64, display: "flex", alignItems: "baseline", gap: 24, opacity: prog(f, L(0.1), L(0.6)) }}>
        <div style={{ ...headStyle(50, INK, 900) }}>一起做，走出去</div>
        <div style={{ ...monoStyle(28, RAMP.neutral[9], 700) }}>11-20 → 12-10</div>
      </div>

      <Cell c={rc} role="outreach" at={0.3} f={f} icon="device-desktop" kicker="远控" title="6 家远控">
        <div style={{ position: "absolute", left: 44, right: 44, top: 260, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", rowGap: 40 }}>
          {icons.map((n, i) => {
            const s = spring({ frame: f - L(0.5) - i * 4, fps: FPS, config: { damping: 13, stiffness: 160 } });
            return (
              <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `scale(${s})` }}>
                <AppIcon name={n} size={128} style={{ boxShadow: `0 14px 28px -14px ${alpha(RAMP.blue[9], 0.45)}` }} />
                <div style={{ ...headStyle(28, INK, 800) }}>{names[i]}</div>
              </div>
            );
          })}
        </div>
      </Cell>

      <Cell c={cc} role="community" at={0.9} f={f} icon="issue-opened" kicker="社区" title="60 Issue · 26 PR">
        <div style={{ position: "absolute", left: 44, bottom: 44, display: "flex" }}>
          {ISSUE_PR_PEOPLE.slice(0, 26).map((pi, k) => {
            const s = spring({ frame: f - L(1.1) - k * 1.2, fps: FPS, config: { damping: 14, stiffness: 180 } });
            return <Avatar key={pi} i={pi} size={66} ring={4} style={{ marginLeft: k ? -16 : 0, transform: `scale(${s})` }} />;
          })}
        </div>
      </Cell>

      <Cell c={CELLS.derived} role="derived" at={1.5} f={f} icon="repo-forked" kicker="参考与下游" title="14 个项目">
        <div style={{ position: "absolute", left: 44, bottom: 40, display: "flex", gap: 14 }}>
          {Array.from({ length: 7 }, (_, k) => (
            <div key={k} style={{ opacity: prog(f, L(1.7) + k * 3, L(1.7) + k * 3 + 10) }}>
              <Icon name="repo" size={34} color={k < 2 ? MAIN.derived : alpha(MAIN.derived, 0.45)} />
            </div>
          ))}
        </div>
      </Cell>

      <Cell c={CELLS.press} role="outreach" at={2.1} f={f} icon="book" kicker="文章与帖子" title="约 10 篇">
        <div style={{ position: "absolute", left: 44, bottom: 44, ...monoStyle(24, RAMP.blue[7], 700) }}>中文为主 · 1 篇英文</div>
      </Cell>
    </AbsoluteFill>
  );
};
