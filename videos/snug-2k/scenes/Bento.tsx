import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import type { Rect } from "../components/kit";
import { alpha, Avatar, Field, headStyle, KeyAvatar, Logo, numStyle, outExpo, prog, shadow } from "../components/kit";
import { PRESS } from "../data/press";
import { PEOPLE } from "../data/people";
import { ROLE_BIT } from "../data/stats";
import { B, beat, FPS, INK, ROLE, type Role } from "../theme";

// 镜12 总起（范式 bento-light-up）：11-20 到 12-10 这一段分四章，先在一面墙上逐格点亮。每格是那一章自己颜色的小舞台，
// 放着真实的东西（远控图标、提 Issue 和 PR 的人、14 个项目的作者、文章截图），配一个总数。
// 后面每一章都从这面墙上自己那一格放大进去（mask-wipe，见 kit 的 cellWipe），格子的颜色就是下一章的底色。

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

const OWNERS = ["kunkundi", "onekb", "nicocart", "nwverse", "hiouttime", "mirakyux", "rizetngan", "TangSY", "cccignore", "Weiney", "tacshi", "boycott96", "YuukiAS"];
const PRESS_THUMBS = ["pressSmzdm1201", "pressSina", "pressSmzdm1129"] as const;

type CellId = keyof typeof CELLS;
const CELL_ROLE: Record<CellId, Role> = { remotes: "outreach", community: "community", derived: "derived", press: "outreach" };
const CELL_AT: Record<CellId, number> = { remotes: 0.3, community: 0.9, derived: 1.5, press: 2.1 };
const CELL_TITLE: Record<CellId, string> = { remotes: "6 家远控", community: "60 Issue · 26 PR", derived: "14 个项目", press: "约 10 篇文章" };
const ICONS = ["sunloginIcon", "asklinkIcon", "todeskIcon", "iconUu", "iconCrossdesk", "iconRustdesk"] as const;
const NAMES = ["向日葵", "连连控", "ToDesk", "UU远程", "CrossDesk", "RustDesk"];

/** 一格的样子（不含位置与进场）：底色、标题、格里的东西。f 是 Bento 的帧；下一章转场时用 BENTO_LEN 画它落定的样子 */
export const CellFace: React.FC<{ id: CellId; f: number }> = ({ id, f }) => {
  const c = CELLS[id];
  const role = CELL_ROLE[id];
  const r = ROLE[role];
  const t = f / 60;
  return (
    <div
      style={{
        position: "relative",
        width: c.w,
        height: c.h,
        borderRadius: c.r,
        overflow: "hidden",
        // 调子取该色第 0–2 级，比第二版浅一档；顶上一团白光缓慢游走
        background: `radial-gradient(70% 80% at ${30 + 10 * Math.sin(t * 0.4 + CELL_AT[id])}% 0%, ${alpha("#FFFFFF", 0.7)}, transparent 70%), linear-gradient(165deg, ${r[0]}, ${r[1]} 50%, ${r[2]})`,
      }}
    >
      <div style={{ position: "absolute", left: 48, top: 40, ...headStyle(c.w > 700 ? 84 : 60, INK), whiteSpace: "nowrap" }}>{CELL_TITLE[id]}</div>
      {id === "remotes" ? (
        <div style={{ position: "absolute", left: 48, right: 48, top: 240, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", rowGap: 46 }}>
          {ICONS.map((n, i) => {
            const s = spring({ frame: f - L(0.5) - i * 4, fps: FPS, config: { damping: 13, stiffness: 160 } });
            return (
              <div key={n} style={{ transform: `scale(${s})` }}>
                <Logo name={n} size={132} label={NAMES[i]} shade="outreach" />
              </div>
            );
          })}
        </div>
      ) : null}
      {id === "community" ? (
        <div style={{ position: "absolute", left: 48, bottom: 48, display: "flex" }}>
          {ISSUE_PR_PEOPLE.slice(0, 13).map((pi, k) => {
            const s = spring({ frame: f - L(1.1) - k * 1.2, fps: FPS, config: { damping: 14, stiffness: 180 } });
            return <Avatar key={pi} i={pi} size={84} ring={5} style={{ marginLeft: k ? -22 : 0, transform: `scale(${s})` }} />;
          })}
        </div>
      ) : null}
      {id === "derived" ? (
        <div style={{ position: "absolute", left: 48, right: 48, bottom: 44, display: "flex", flexWrap: "wrap", gap: 12 }}>
          {OWNERS.map((o, k) => {
            const s = spring({ frame: f - L(1.7) - k * 2, fps: FPS, config: { damping: 14, stiffness: 180 } });
            return <KeyAvatar key={o} k={`gh:${o}`} size={58} square ring={3} style={{ transform: `scale(${s})` }} />;
          })}
        </div>
      ) : null}
      {id === "press"
        ? PRESS_THUMBS.map((a, k) => {
            const s = spring({ frame: f - L(2.3) - k * 4, fps: FPS, config: { damping: 15, stiffness: 160 } });
            const p = PRESS[a];
            const w = 320;
            return (
              <div
                key={a}
                style={{
                  position: "absolute",
                  left: 44 + k * 26,
                  top: 140 + k * 38,
                  width: w,
                  padding: 12,
                  borderRadius: 16,
                  background: "#FFFFFF",
                  boxShadow: shadow("outreach", 0.7),
                  transform: `translateY(${(1 - s) * 40}px) rotate(${(k - 1) * 2}deg)`,
                  opacity: Math.min(1, s * 2),
                }}
              >
                <Img src={staticFile(assets[a])} style={{ width: w, height: (p.h * w) / p.w, display: "block" }} />
              </div>
            );
          })
        : null}
    </div>
  );
};

/**
 * 下一章进场时垫在新底上的那一格：从它在墙上的位置推近到画面正中、放大，再淡出，
 * 让观众看见「推进了这一格」，而不是一块空白色块在变大。p 是下一章 cellWipe 的进度。
 */
export const CellCarry: React.FC<{ id: CellId; p: number }> = ({ id, p }) => {
  if (p >= 1) return null;
  const c = CELLS[id];
  const k = interpolate(p, [0, 1], [1, Math.min(1920 / c.w, 1080 / c.h) * 1.15]);
  const cx = interpolate(p, [0, 1], [c.x + c.w / 2, 960]);
  const cy = interpolate(p, [0, 1], [c.y + c.h / 2, 540]);
  return (
    <div style={{ position: "absolute", left: cx - c.w / 2, top: cy - c.h / 2, transform: `scale(${k})`, opacity: 1 - prog(p, 0.45, 1) }}>
      <CellFace id={id} f={BENTO_LEN} />
    </div>
  );
};

export const Bento: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, L(0.6), outExpo);

  return (
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${(1 - enter) * 100}%)` }}>
      <Field role="neutral" frame={f} seed={37} tilt={0} />
      <div style={{ position: "absolute", left: M, top: 70, ...numStyle(52, INK), opacity: prog(f, L(0.1), L(0.6)) }}>11-20 → 12-10</div>
      {(Object.keys(CELLS) as CellId[]).map((id) => {
        const c = CELLS[id];
        const s = spring({ frame: f - L(CELL_AT[id]), fps: FPS, config: { damping: 16, stiffness: 150 } });
        return (
          <div
            key={id}
            style={{
              position: "absolute",
              left: c.x,
              top: c.y,
              borderRadius: c.r,
              transform: `translateY(${(1 - s) * 60}px) scale(${interpolate(s, [0, 1], [0.94, 1])})`,
              opacity: Math.min(1, s * 2),
              boxShadow: shadow(CELL_ROLE[id], 1.2),
            }}
          >
            <CellFace id={id} f={f} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
