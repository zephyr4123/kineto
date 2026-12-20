import React, { useId } from "react";
import { C4, FONT, FRAUNCES_SOFT, clamp01, EASE } from "../theme";

// ───────────────────────── vidoc 官方五圆标志 ─────────────────────────
// 源自 vidoc/docs/assets/logo.svg（viewBox 0 0 240 156），五枚斜排圆以阶梯透明度呈现“多帧叠印”的隐喻。

const CIRCLES = [
  { cx: 44, cy: 112, op: 0.14 },
  { cx: 82, cy: 95, op: 0.26 },
  { cx: 120, cy: 78, op: 0.42 },
  { cx: 158, cy: 61, op: 0.62 },
  { cx: 196, cy: 44, op: 1.0 },
] as const;

export const VidocMark: React.FC<{
  width?: number;
  color?: string;
  /** 0–1：五圆按阶梯错峰浮现（1 = 完整呈现） */
  reveal?: number;
  style?: React.CSSProperties;
}> = ({ width = 120, color = C4.blue, reveal = 1, style }) => {
  const height = (width * 156) / 240;
  return (
    <svg width={width} height={height} viewBox="0 0 240 156" fill={color} style={{ display: "block", ...style }}>
      {CIRCLES.map((c, i) => {
        const start = i * 0.12;
        const p = EASE.out(clamp01((reveal - start) / 0.48));
        const r = 40 * (0.65 + 0.35 * p);
        const dy = (1 - p) * 14;
        return <circle key={i} cx={c.cx} cy={c.cy + dy} r={r} fillOpacity={c.op * p} />;
      })}
    </svg>
  );
};

export const VidocLockup: React.FC<{
  size?: number;
  tone?: "light" | "dark";
  reveal?: number;
  gap?: number;
}> = ({ size = 64, tone = "light", reveal = 1, gap = 22 }) => {
  const markColor = tone === "light" ? C4.blue : C4.blueDark;
  const ink = tone === "light" ? C4.ink : C4.cinemaInk;
  const markW = Math.round(size * 1.48);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap }}>
      <VidocMark width={markW} color={markColor} reveal={reveal} />
      <span
        style={{
          ...FRAUNCES_SOFT,
          fontSize: size,
          fontWeight: 650,
          letterSpacing: "-0.03em",
          lineHeight: 1,
          color: ink,
        }}
      >
        vidoc
      </span>
    </div>
  );
};

// ───────────────────────── 四家 Agent 官方图标 ─────────────────────────
// 源自 vidoc/docs/assets/agents.svg：Claude (Simple Icons CC0)、Codex & Antigravity (SVG Logos CC0)、Pi (pi.dev)。
// 遵守规范：始终用品牌原色，名称以粗体放图标下方，不套方框或卡片外圈。

export type AgentId = "claude" | "codex" | "antigravity" | "pi";

export const AGENT_LABEL: Record<AgentId, string> = {
  claude: "Claude Code",
  codex: "Codex",
  antigravity: "Antigravity",
  pi: "Pi",
};

export const AgentGlyph: React.FC<{ id: AgentId; size?: number; onDark?: boolean }> = ({
  id,
  size = 56,
  onDark = false,
}) => {
  const uid = useId().replace(/:/g, "");

  if (id === "claude") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block" }}>
        <path
          fill="#D97757"
          d="m4.714 15.956l4.718-2.648l.079-.23l-.08-.128h-.23l-.79-.048l-2.695-.073l-2.337-.097l-2.265-.122l-.57-.121l-.535-.704l.055-.353l.48-.321l.685.06l1.518.104l2.277.157l1.651.098l2.447.255h.389l.054-.158l-.133-.097l-.103-.098l-2.356-1.596l-2.55-1.688l-1.336-.972l-.722-.491L2 6.223l-.158-1.008l.656-.722l.88.06l.224.061l.893.686l1.906 1.476l2.49 1.833l.364.304l.146-.104l.018-.072l-.164-.274l-1.354-2.446l-1.445-2.49l-.644-1.032l-.17-.619a3 3 0 0 1-.103-.729L6.287.133L6.7 0l.995.134l.42.364l.619 1.415L9.735 4.14l1.555 3.03l.455.898l.243.832l.09.255h.159V9.01l.127-1.706l.237-2.095l.23-2.695l.08-.76l.376-.91l.747-.492l.583.28l.48.685l-.067.444l-.286 1.851l-.558 2.903l-.365 1.942h.213l.243-.242l.983-1.306l1.652-2.064l.728-.82l.85-.904l.547-.431h1.032l.759 1.129l-.34 1.166l-1.063 1.347l-.88 1.142l-1.263 1.7l-.79 1.36l.074.11l.188-.02l2.853-.606l1.542-.28l1.84-.315l.832.388l.09.395l-.327.807l-1.967.486l-2.307.462l-3.436.813l-.043.03l.049.061l1.548.146l.662.036h1.62l3.018.225l.79.522l.473.638l-.08.485l-1.213.62l-1.64-.389l-3.825-.91l-1.31-.329h-.183v.11l1.093 1.068l2.003 1.81l2.508 2.33l.127.578l-.321.455l-.34-.049l-2.204-1.657l-.85-.747l-1.925-1.62h-.127v.17l.443.649l2.343 3.521l.122 1.08l-.17.353l-.607.213l-.668-.122l-1.372-1.924l-1.415-2.168l-1.141-1.943l-.14.08l-.674 7.254l-.316.37l-.728.28l-.607-.461l-.322-.747l.322-1.476l.388-1.924l.316-1.53l.285-1.9l.17-.632l-.012-.042l-.14.018l-1.432 1.967l-2.18 2.945l-1.724 1.845l-.413.164l-.716-.37l.066-.662l.401-.589l2.386-3.036l1.439-1.882l.929-1.086l-.006-.158h-.055L4.138 18.56l-1.13.146l-.485-.456l.06-.746l.231-.243l1.907-1.312Z"
        />
      </svg>
    );
  }

  if (id === "codex") {
    return (
      <svg width={size} height={size} viewBox="0 0 256 256" style={{ display: "block" }}>
        <path
          fill={onDark ? "#F5F4F0" : "#111111"}
          d="M86.247 4.886A65.1 65.1 0 0 1 118.737.46c14.219 1.632 26.89 7.68 38.016 18.132c.304.288.733.405 1.141.31c15.019-3.69 29.461-2.39 43.317 3.903l.672.32l1.643.81c14.474 7.5 24.853 18.88 31.125 34.11c2.965 7.243 4.458 14.805 4.49 22.677a60.3 60.3 0 0 1-1.92 17.396c-.148.588.013 1.21.427 1.653a63.8 63.8 0 0 1 16.832 30.835c4.106 20.276-.107 38.558-12.619 54.823l-1.941 2.347a64.67 64.67 0 0 1-31.296 19.743a1.73 1.73 0 0 0-1.152 1.088c-2.72 7.85-5.45 14.548-10.528 21.246c-12.789 16.874-31.594 26.26-52.778 26.145c-16.885-.088-31.85-6.263-44.906-18.519a1.54 1.54 0 0 0-1.493-.34c-5.525 1.78-11.093 2.036-17.11 1.972a63.2 63.2 0 0 1-27.679-6.634a64.6 64.6 0 0 1-22.89-18.996c-2.166-2.87-4.31-5.568-5.878-8.757a82.6 82.6 0 0 1-5.28-13.684a65.2 65.2 0 0 1-.181-32.68a1.8 1.8 0 0 0 .085-.79a1.23 1.23 0 0 0-.394-.683a63.55 63.55 0 0 1-14.72-23.486a55.4 55.4 0 0 1-3.552-16.948a73.8 73.8 0 0 1 2.005-22.74c4.8-15.829 13.963-28.244 27.488-37.257c3.008-2.005 5.867-3.562 8.554-4.671a86 86 0 0 1 9.184-3.243c.447-.132.796-.481.928-.928A64.2 64.2 0 0 1 60.103 24.65c7.253-9.023 15.968-15.614 26.144-19.764M77.67 88.614a9.05 9.05 0 0 0-15.712 8.981l18.07 31.625l-18.006 30.376a9.056 9.056 0 0 0 15.573 9.215l20.693-34.898a9.06 9.06 0 0 0 .075-9.109zm58.09 66.556a9.056 9.056 0 0 0 0 18.079h51.711a9.056 9.056 0 0 0 0-18.09h-51.71z"
        />
      </svg>
    );
  }

  if (id === "pi") {
    return (
      <svg width={size} height={size} viewBox="165.29 165.29 469.43 469.43" style={{ display: "block" }}>
        <path fill="#F09082" d="M165.29 165.29H517.36V400H400V282.65H165.29Z" />
        <path fill="#4D9ABF" d="M165.29 282.65H282.65V400H400V517.36H282.65V634.72H165.29Z" />
        <path fill="#F1BE58" d="M517.36 400H634.72V634.72H517.36Z" />
      </svg>
    );
  }

  // Antigravity 官方多色流体造型（唯一 ID 防冲突）
  const maskId = `ag-m-${uid}`;
  const g1 = `ag-g1-${uid}`;
  const g2 = `ag-g2-${uid}`;
  const g3 = `ag-g3-${uid}`;
  return (
    <svg width={size} height={Math.round((size * 236) / 256)} viewBox="0 0 256 236" style={{ display: "block" }}>
      <defs>
        <linearGradient id={g1} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00B95C" />
          <stop offset="35%" stopColor="#FFE432" />
          <stop offset="68%" stopColor="#FC413D" />
          <stop offset="100%" stopColor="#3186FF" />
        </linearGradient>
        <radialGradient id={g2} cx="22%" cy="76%" r="58%">
          <stop offset="0%" stopColor="#00B95C" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#3186FF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#3186FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={g3} cx="80%" cy="68%" r="55%">
          <stop offset="0%" stopColor="#3186FF" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#FC413D" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FBBC04" stopOpacity="0" />
        </radialGradient>
        <mask id={maskId} width="24" height="23" x="0" y="1" maskUnits="userSpaceOnUse">
          <path
            fill="#fff"
            d="M21.751 22.607c1.34 1.005 3.350.335 1.508-1.508C17.730 15.740 18.904 1 12.037 1S6.342 15.740.815 21.100c-2.010 2.009.167 2.511 1.507 1.506c5.192-3.517 4.857-9.714 9.715-9.714s4.522 6.197 9.714 9.715"
          />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} transform="translate(0 -10.662) scale(10.66537)">
        <rect x="-2" y="-2" width="28" height="28" fill={`url(#${g1})`} />
        <rect x="-2" y="-2" width="28" height="28" fill={`url(#${g2})`} />
        <rect x="-2" y="-2" width="28" height="28" fill={`url(#${g3})`} />
      </g>
    </svg>
  );
};

/** 图标 + 粗体名称组合（无外框，严格遵守图标规范） */
export const AgentBadge: React.FC<{
  id: AgentId;
  iconSize?: number;
  fontSize?: number;
  tone?: "light" | "dark";
  layout?: "column" | "row";
}> = ({ id, iconSize = 54, fontSize = 26, tone = "light", layout = "column" }) => {
  const onDark = tone === "dark";
  const color = onDark ? C4.cinemaInk : C4.ink;
  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: layout,
        alignItems: "center",
        gap: layout === "column" ? 12 : 12,
      }}
    >
      <AgentGlyph id={id} size={iconSize} onDark={onDark} />
      <span
        style={{
          fontFamily: FONT.ui,
          fontSize,
          fontWeight: 700,
          letterSpacing: "-0.015em",
          color,
          whiteSpace: "nowrap",
        }}
      >
        {AGENT_LABEL[id]}
      </span>
    </div>
  );
};
