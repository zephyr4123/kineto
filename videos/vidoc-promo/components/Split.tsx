import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { clamp01, H, KAI, W } from "../theme";

// 对照：整屏一幅画面，一条分割线，线这边是原片、线那边是复刻。线可以斜、可以转，是全片反复出现的那条线。

/** 线过 (x, y)，angle 是它的方向（度），90 是竖线。show 控制线与把手的显隐 */
export type Line = { x: number; y: number; angle: number; show?: number };

const geo = (l: Line) => {
  const a = (l.angle * Math.PI) / 180;
  return { dx: Math.cos(a), dy: Math.sin(a), nx: Math.sin(a), ny: -Math.cos(a) };
};
/** 线的法线一侧（竖线时为右侧）的半平面 */
export const halfPlane = (l: Line) => {
  const { dx, dy, nx, ny } = geo(l), L = 4200;
  const p = (u: number, v: number) => `${l.x + dx * u + nx * v}px ${l.y + dy * u + ny * v}px`;
  return `polygon(${p(-L, 0)}, ${p(L, 0)}, ${p(L, L)}, ${p(-L, L)})`;
};

export const SplitLine: React.FC<{ line: Line; press?: number }> = ({ line, press = 0 }) => {
  const show = line.show ?? 1;
  if (show <= 0) return null;
  return (
    <div style={{ position: "absolute", left: line.x, top: line.y, opacity: show, transform: `rotate(${line.angle}deg)` }}>
      <div style={{ position: "absolute", left: -2600, top: -2, width: 5200, height: 4, background: "#fff", boxShadow: "0 0 22px rgba(0,0,0,.45)" }} />
      <svg width={76} height={76} viewBox="0 0 76 76" style={{ position: "absolute", left: -38, top: -38, transform: `scale(${1 + press * 0.14})`, filter: "drop-shadow(0 6px 16px rgba(0,0,0,.45))" }}>
        <circle cx={38} cy={38} r={35} fill="#fff" />
        <path d="M27 29 L38 18 L49 29 M27 47 L38 58 L49 47" fill="none" stroke="#141416" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const SHADOW = "0 2px 5px rgba(0,0,0,.6), 0 4px 34px rgba(0,0,0,.75)";
export const onFilm: React.CSSProperties = { color: "#fff", textShadow: SHADOW };

/** 线两侧的名字，跟着线走；shift 是沿线方向离把手多远 */
const Label: React.FC<{ line: Line; side: 1 | -1; text: string; size: number; shift: number; level?: number; opacity: number }> = ({ line, side, text, size, shift, level, opacity }) => {
  const { dx, dy, nx, ny } = geo(line);
  const w = [...text].reduce((s, c) => s + (c.charCodeAt(0) > 255 ? 1 : 0.5), 0) * size, h = size * 1.2;
  const off = 58 + (Math.abs(nx) * w) / 2 + (Math.abs(ny) * h) / 2;
  // 给了 level，两侧的名字就并排放在这一行高度上；否则沿法线分列把手两边
  const x = level === undefined ? line.x + dx * shift + nx * off * side : line.x + ((level - line.y) * dx) / dy + side * Math.sign(nx) * (48 + w / 2);
  const y = level === undefined ? line.y + dy * shift + ny * off * side : level;
  const cx = Math.max(w / 2 + 84, Math.min(W - w / 2 - 84, x)), cy = Math.max(h / 2 + 40, Math.min(H - h / 2 - 40, y));
  // 线已经越过名字，这一侧就看不见了
  const room = side * ((cx - line.x) * nx + (cy - line.y) * ny) - (Math.abs(nx) * w) / 2;
  return <div style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%,-50%)", fontFamily: KAI, fontSize: size, lineHeight: 1.2, whiteSpace: "nowrap", opacity: opacity * clamp01((room + 10) / 40), ...onFilm }}>{text}</div>;
};

export const Split: React.FC<{ a: string; b: string; line: Line; names?: readonly [string, string]; size?: number; shift?: number; level?: number; nameOpacity?: number; zoom?: number; press?: number }> = ({ a, b, line, names = ["原片", "Agent 复刻"], size = 64, shift = 0, level, nameOpacity = 1, zoom = 1, press }) => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}><Video src={staticFile(a)} muted style={{ width: W, height: H }} /></AbsoluteFill>
    <AbsoluteFill style={{ clipPath: halfPlane(line) }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}><Video src={staticFile(b)} muted style={{ width: W, height: H }} /></AbsoluteFill>
    </AbsoluteFill>
    <SplitLine line={line} press={press} />
    <Label line={line} side={-1} text={names[0]} size={size} shift={shift} level={level} opacity={nameOpacity} />
    <Label line={line} side={1} text={names[1]} size={size} shift={shift} level={level} opacity={nameOpacity} />
  </AbsoluteFill>
);
