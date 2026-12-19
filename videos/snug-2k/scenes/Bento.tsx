import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, AppIcon, Avatar, Field, headStyle, KeyAvatar, Logo, numStyle, outExpo, prog, shadow } from "../components/kit";
import { PEOPLE } from "../data/people";
import { PRESS } from "../data/press";
import { ROLE_BIT } from "../data/stats";
import { B, beat, FPS, INK, ROLE, type Role } from "../theme";

// 镜12 总起：11-20 到 12-10 分四章。Snug 居中，四组真实的东西各占一角，每组一个大号数字，一组一组从 Snug 连出去。
// 第三版是四张圆角卡片拼成的 Bento，像网页的卡片、像目录页（记忆 see-without-reading：总不画成目录页）；
// 这一版不要格子，靠位置、大小和连线分组。后面每一章从自己那一角推进去：那一组往画面中间放大、淡出，新的一章从那一角圆形展开。

export const BENTO_FROM = beat(B.bento);
export const BENTO_LEN = beat(B.remotes + 1) - BENTO_FROM;
const L = (b: number) => beat(B.bento + b) - BENTO_FROM;

const HUB = { x: 960, y: 520 };

type GroupId = "remotes" | "community" | "derived" | "press";
const ROLE_OF: Record<GroupId, Role> = { remotes: "outreach", community: "community", derived: "derived", press: "outreach" };
/** 每组的落点（推进下一章时以它为中心放大）与连线的终点 */
const ANCHOR: Record<GroupId, { x: number; y: number }> = {
  remotes: { x: 420, y: 270 },
  community: { x: 1500, y: 280 },
  derived: { x: 430, y: 800 },
  press: { x: 1480, y: 780 },
};
/** 连线：从 Snug 边上放射出去的一小段，停在这一组朝向中心的角上 */
const SPOKE: Record<GroupId, { x: number; y: number }> = {
  remotes: { x: 770, y: 380 },
  community: { x: 1150, y: 380 },
  derived: { x: 790, y: 690 },
  press: { x: 1140, y: 680 },
};
const AT: Record<GroupId, number> = { remotes: 0.35, community: 0.95, derived: 1.55, press: 2.15 };

const ISSUE_PR_PEOPLE = PEOPLE.map((p, i) => [p, i] as const)
  .filter(([p]) => p[4] & (ROLE_BIT.issue | ROLE_BIT.pr))
  .map(([, i]) => i);
const OWNERS = ["kunkundi", "onekb", "nicocart", "nwverse", "hiouttime", "mirakyux", "rizetngan", "TangSY", "cccignore", "Weiney", "tacshi", "boycott96", "YuukiAS"];
const PRESS_THUMBS = ["pressSmzdm1201", "pressSina", "pressSmzdm1129"] as const;
const ICONS = ["sunloginIcon", "asklinkIcon", "todeskIcon", "iconUu", "iconCrossdesk", "iconRustdesk"] as const;
const NAMES = ["向日葵", "连连控", "ToDesk", "UU远程", "CrossDesk", "RustDesk"];

const pop = (f: number, at: number, k = 0, step = 3) => spring({ frame: f - L(at) - k * step, fps: FPS, config: { damping: 14, stiffness: 170 } });

/** 大号数字 + 名称：数字是这一组的主色，名称用正文色 */
const Figure: React.FC<{ n: string; label: string; role: Role; size: number; x: number; y: number; s: number; prefix?: string; below?: boolean }> = ({ n, label, role, size, x, y, s, prefix, below }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      display: "flex",
      flexDirection: below ? "column" : "row",
      alignItems: below ? "flex-start" : "baseline",
      gap: below ? size * 0.02 : size * 0.08,
      opacity: Math.min(1, s * 1.6),
      transform: `translateY(${(1 - s) * 40}px)`,
    }}
  >
    {prefix ? <span style={{ ...headStyle(size * 0.2, INK), marginRight: size * 0.02 }}>{prefix}</span> : null}
    <span style={{ ...numStyle(size, ROLE[role][5], 400), textShadow: `0 ${size * 0.05}px ${size * 0.12}px ${alpha(ROLE[role][7], 0.18)}` }}>{n}</span>
    <span style={{ ...headStyle(below ? size * 0.2 : size * 0.19, INK), whiteSpace: "nowrap", marginLeft: below ? size * 0.04 : 0 }}>{label}</span>
  </div>
);

/** 一组的全部内容（画面坐标）。f 是 Bento 的帧；下一章推进时用 BENTO_LEN 画它落定的样子 */
const Group: React.FC<{ id: GroupId; f: number }> = ({ id, f }) => {
  const at = AT[id];
  const s = pop(f, at);
  if (id === "remotes") {
    return (
      <>
        <Figure n="6" label="家远控" role="outreach" size={300} x={100} y={86} s={s} below />
        {ICONS.map((n, i) => {
          const p = pop(f, at + 0.15, i, 3);
          const col = i % 3;
          const row = Math.floor(i / 3);
          return (
            <div key={n} style={{ position: "absolute", left: 330 + col * 140 + row * 24, top: 96 + row * 180, width: 120, display: "flex", justifyContent: "center", transform: `scale(${p})`, transformOrigin: "50% 40%" }}>
              <Logo name={n} size={92} label={NAMES[i]} shade="outreach" />
            </div>
          );
        })}
      </>
    );
  }
  if (id === "community") {
    // 提 Issue 和 PR 的人沿一道弧排开，压在数字上方
    const people = ISSUE_PR_PEOPLE.slice(0, 11);
    return (
      <>
        <Figure n="60" label="Issue" role="community" size={250} x={1190} y={170} s={s} />
        <Figure n="26" label="PR" role="community" size={150} x={1200} y={420} s={pop(f, at + 0.2)} />
        {people.map((pi, k) => {
          const p = pop(f, at + 0.1, k, 2);
          const u = k / (people.length - 1);
          const x = 1196 + u * 590;
          const y = 64 - Math.sin(u * Math.PI) * 22 + u * 18;
          return <Avatar key={pi} i={pi} size={66} ring={4} style={{ position: "absolute", left: x, top: y, transform: `scale(${p})`, boxShadow: shadow("community", 0.5) }} />;
        })}
      </>
    );
  }
  if (id === "derived") {
    // 14 个项目的作者沿一道弧排开，弧在数字上方、贴着 Snug 那一侧
    return (
      <>
        <Figure n="14" label="个项目" role="derived" size={260} x={100} y={770} s={s} />
        {OWNERS.map((o, k) => {
          const p = pop(f, at + 0.1, k, 2);
          const u = k / (OWNERS.length - 1);
          const x = 100 + u * 610;
          const y = 668 - Math.sin(u * Math.PI) * 26;
          return <KeyAvatar key={o} k={`gh:${o}`} size={58} square ring={3} style={{ position: "absolute", left: x, top: y, transform: `scale(${p}) rotate(${(u - 0.5) * 10}deg)`, boxShadow: shadow("derived", 0.5) }} />;
        })}
      </>
    );
  }
  // press：三张文章截图扇形摊开，压在数字左上
  return (
    <>
      {PRESS_THUMBS.map((a, k) => {
        const p = pop(f, at + 0.1, k, 4);
        const pr = PRESS[a];
        const w = 500;
        return (
          <div
            key={a}
            style={{
              position: "absolute",
              left: 1200 + k * 60,
              top: 590 + k * 44,
              width: w,
              padding: 12,
              borderRadius: 14,
              background: "#FFFFFF",
              boxShadow: shadow("outreach", 0.8),
              transform: `translateY(${(1 - p) * 50}px) rotate(${(k - 1) * 3}deg)`,
              opacity: Math.min(1, p * 2),
            }}
          >
            <Img src={staticFile(assets[a])} style={{ width: w - 24, height: ((w - 24) * pr.h) / pr.w, display: "block" }} />
          </div>
        );
      })}
      <Figure n="10" label="篇文章" role="outreach" size={230} x={1250} y={800} s={pop(f, at + 0.35)} prefix="约" />
    </>
  );
};

/** Snug 到每一组的连线：从 Snug 边上放射出去的一段弧，按进场先后画出来，末端落一个圆点 */
const Link: React.FC<{ id: GroupId; f: number }> = ({ id, f }) => {
  const e = SPOKE[id];
  const r = ROLE[ROLE_OF[id]];
  const draw = prog(f, L(AT[id] - 0.25), L(AT[id] + 0.1), Easing.bezier(0.4, 0, 0.2, 1));
  const ang = Math.atan2(e.y - HUB.y, e.x - HUB.x);
  const x0 = HUB.x + Math.cos(ang) * 125;
  const y0 = HUB.y + Math.sin(ang) * 110;
  const d = `M ${x0} ${y0} Q ${(x0 + e.x) / 2} ${e.y}, ${e.x} ${e.y}`;
  const len = Math.hypot(e.x - x0, e.y - y0) * 1.2;
  const dot = prog(f, L(AT[id] + 0.05), L(AT[id] + 0.3), outExpo);
  return (
    <g>
      <path d={d} fill="none" stroke={r[4]} strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" strokeDasharray={`${len}`} strokeDashoffset={len * (1 - draw)} />
      <circle cx={e.x} cy={e.y} r={9 * dot} fill={r[4]} />
      <circle cx={e.x} cy={e.y} r={9 + 14 * dot} fill="none" stroke={r[3]} strokeWidth={2} opacity={(1 - dot) * 0.8} />
    </g>
  );
};

/** 新的一章从自己那一角圆形展开（第三版是从卡片的圆角矩形展开） */
export const groupIris = (p: number, id: GroupId) => {
  const a = ANCHOR[id];
  return `circle(${interpolate(p, [0, 1], [0, 2100])}px at ${a.x}px ${a.y}px)`;
};

/** 下一章进场时，那一组从它的角往画面中间推近、放大、淡出，让观众看见「推进了这一组」 */
export const GroupCarry: React.FC<{ id: GroupId; p: number }> = ({ id, p }) => {
  if (p >= 1) return null;
  const a = ANCHOR[id];
  const k = interpolate(p, [0, 1], [1, 2.4]);
  return (
    <AbsoluteFill style={{ transformOrigin: `${a.x}px ${a.y}px`, transform: `translate(${(960 - a.x) * p}px, ${(540 - a.y) * p}px) scale(${k})`, opacity: 1 - prog(p, 0.4, 1), filter: `blur(${prog(p, 0.3, 1) * 6}px)` }}>
      <Group id={id} f={BENTO_LEN} />
    </AbsoluteFill>
  );
};

export const Bento: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, L(0.5), outExpo);
  const hub = spring({ frame: f - L(0.05), fps: FPS, config: { damping: 13, stiffness: 150 } });
  // 镜头慢慢推近一点，四组各自往外漂一点：有景深、不呆
  const drift = prog(f, 0, BENTO_LEN, Easing.inOut(Easing.quad));
  const ids: GroupId[] = ["remotes", "community", "derived", "press"];

  return (
    <AbsoluteFill style={{ clipPath: `circle(${enter * 1400}px at ${HUB.x}px ${HUB.y}px)` }}>
      <Field role="neutral" frame={f} seed={37} tilt={0} />
      <AbsoluteFill style={{ transform: `scale(${1 + drift * 0.035})`, transformOrigin: `${HUB.x}px ${HUB.y}px` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {ids.map((id) => (
            <Link key={id} id={id} f={f} />
          ))}
        </svg>
        {ids.map((id) => {
          const a = ANCHOR[id];
          const out = drift * 0.02;
          return (
            <AbsoluteFill key={id} style={{ transform: `translate(${(a.x - HUB.x) * out}px, ${(a.y - HUB.y) * out}px)` }}>
              <Group id={id} f={f} />
            </AbsoluteFill>
          );
        })}
        {/* 中心：Snug 和这一段的日期 */}
        <div style={{ position: "absolute", left: HUB.x - 150, top: HUB.y - 100, width: 300, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${hub})` }}>
          <AppIcon name="snugIcon" size={136} shade="neutral" />
          <div style={{ ...headStyle(46, INK), marginTop: 14, lineHeight: 1 }}>Snug</div>
          <div style={{ ...numStyle(32, ROLE.outreach[8]), marginTop: 14, whiteSpace: "nowrap", opacity: prog(f, L(0.2), L(0.6)) }}>11-20 → 12-10</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
