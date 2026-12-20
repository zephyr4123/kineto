import React from "react";
import { at, KAI, UI } from "../theme";
import { AGENT_NAMES, AgentGlyph, type AgentId } from "./Brand";
import { onFilm } from "./Split";

/** 案例的两行署名：原片作者、复刻所用的 Agent */
export const Credit: React.FC<{ b: number; on: number; author: string; agent: AgentId; origin?: string; dark?: boolean; size?: number; style?: React.CSSProperties }> = ({ b, on, author, agent, origin = "原片", dark = true, size = 36, style }) => {
  const p = at(b, on, 1.2);
  const tone: React.CSSProperties = dark ? onFilm : { color: "#141416" };
  return (
    <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 12, opacity: p, transform: `translateY(${(1 - p) * 24}px)`, fontFamily: KAI, fontSize: size, lineHeight: 1.2, whiteSpace: "nowrap", ...tone, ...style }}>
      <div>{origin} · 抖音 {author}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <AgentGlyph id={agent} size={size * 1.15} onDark={dark} />
        <span style={{ fontFamily: UI, fontWeight: 650, fontSize: size * 0.95 }}>{AGENT_NAMES[agent]}</span>
      </div>
    </div>
  );
};
