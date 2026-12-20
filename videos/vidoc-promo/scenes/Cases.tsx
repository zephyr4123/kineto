import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { Cell } from "../components/Cell";
import { Credit } from "../components/Credit";
import { Silk, PAPER, type SilkLook } from "../components/silk";
import { onFilm, Split, type Line } from "../components/Split";
import { Rise } from "../components/type";
import { useBeat } from "../components/useBeat";
import { at, B, C, clamp01, ease, H, hit, KAI, mix, W } from "../theme";

// 第 144–208 拍：四支对照，各 16 拍，剪点全部踩在配乐的拍子上。同一条分割线，四种比法。

/** 一串「第几拍、用几拍、走到哪」依次混过去 */
const path = (b: number, v0: number, keys: readonly (readonly [number, number, number])[]) => keys.reduce((v, [on, d, to]) => mix(v, to, at(b, on, d, ease.inOut)), v0);

// ───────── 战地 1：斜线横扫 ─────────
export const Case1: React.FC = () => {
  const b = useBeat(B.case1);
  const line: Line = {
    x: path(b, -420, [[144.3, 1.8, 960], [147.2, 1.6, 1130], [151.2, 1.6, 800], [155.2, 1.2, 960]]),
    y: 540,
    angle: path(b, 104, [[151.2, 1.6, 76], [155.2, 1.2, 104]]),
  };
  return (
    <AbsoluteFill>
      <Split a={assets.case1A} b={assets.case1B} line={line} size={60} level={62} press={hit(b, 146, 0.3) + hit(b, 148.8, 0.3) + hit(b, 152.8, 0.3)} />
      <Rise text="战地 1" b={b} on={145} off={159.1} size={48} color={C.white} style={{ position: "absolute", left: 64, bottom: 58 }} />
      <Rise text="最后攻势" b={b} on={145.4} off={159.1} size={48} color={C.white} style={{ position: "absolute", left: 64, bottom: 4 }} />
      <Credit b={b} on={146} author="@超级无敌权限大王" agent="claude" size={28} style={{ left: 64, top: 18, gap: 6, alignItems: "flex-start" }} />
    </AbsoluteFill>
  );
};

// ───────── 紫禁城：分割线每小节转一个角度 ─────────
export const Case2: React.FC = () => {
  const b = useBeat(B.case2);
  const line: Line = {
    x: path(b, W / 2, [[163.2, 1.4, 1420], [167.2, 1.6, 1010], [171.2, 1.4, W / 2]]),
    y: path(b, 770, [[163.2, 1.4, 520], [167.2, 1.6, 640], [171.2, 1.4, 800]]),
    angle: path(b, 90, [[160.2, 1.8, 66], [163.2, 1.4, 0], [167.2, 1.6, 48], [171.2, 1.4, 90]]),
    show: 1 - at(b, 174.8, 0.3, ease.line),
  };
  const names = 1 - at(b, 174.8, 0.3, ease.line);
  return (
    <AbsoluteFill>
      <Split a={assets.case2A} b={assets.case2B} line={line} size={64} shift={0} nameOpacity={names} press={[162, 164.6, 168.8, 172.6].reduce((s, k) => s + hit(b, k, 0.3), 0)} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(8,6,10,.72), rgba(8,6,10,0) 30%)", opacity: names }} />
      <Rise text="紫禁城" b={b} on={160.8} off={174.5} size={112} color={C.white} style={{ position: "absolute", left: 84, bottom: 36 }} />
      <Credit b={b} on={161.6} author="@一方禁行X" agent="antigravity" style={{ right: 84, bottom: 48, opacity: names }} />
    </AbsoluteFill>
  );
};

// ───────── 大远征：两页翻开 ─────────
const dyLook = (b: number): SilkLook => ({ blend: 0, ink: 0.95, y: 0.52 + 0.05 * Math.sin(b * 0.3), half: 0.52, tilt: -0.22 + (b - 176) * 0.012, flow: b * 0.34, paper: PAPER });
const Page: React.FC<{ src: string; side: -1 | 1; turn: number; lift: number; name: string; b: number }> = ({ src, side, turn, lift, name, b }) => (
  <div style={{ position: "absolute", left: side < 0 ? W / 2 - 884 : W / 2 + 4, top: 150, width: 880, height: 495, transformOrigin: side < 0 ? "100% 50%" : "0% 50%", transform: `rotateY(${-side * turn}deg) translateZ(${lift}px)` }}>
    <div style={{ width: 880, height: 495, overflow: "hidden", borderRadius: 6, background: "#111", boxShadow: `${side * -14}px 40px 90px rgba(30,16,8,.5)` }}>
      <Video src={staticFile(src)} muted style={{ width: 880, height: 495 }} />
    </div>
    <div style={{ position: "absolute", top: 520, [side < 0 ? "left" : "right"]: 8 }}><Rise text={name} b={b} on={177.6} off={190.8} size={60} color={C.ink} /></div>
  </div>
);
export const Case3: React.FC = () => {
  const b = useBeat(B.case3);
  // 合着的书在第一拍打开，每小节换一个看它的角度
  const open = mix(88, 13, at(b, 176, 2.6, ease.out)) - 5 * at(b, 190.6, 1.4, ease.in);
  const yaw = path(b, -14, [[176, 3, 8], [179.3, 1.5, -8], [183.3, 1.5, 9], [187.3, 1.5, 0]]);
  const pitch = path(b, 10, [[176, 3, 4], [183.3, 1.5, -3], [187.3, 1.5, 3]]);
  const leave = at(b, 191, 1, ease.in);
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <Silk a="dy" look={dyLook} from={B.case3} />
      <AbsoluteFill style={{ perspective: 2100, perspectiveOrigin: "50% 42%" }}>
        <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `translateZ(${-60 + 40 * at(b, 176, 16, ease.line) + leave * 900}px) rotateX(${pitch}deg) rotateY(${yaw}deg)` }}>
          <Page src={assets.case3A} side={-1} turn={open} lift={0} name="原片" b={b} />
          <Page src={assets.case3B} side={1} turn={open} lift={0} name="Agent 复刻" b={b} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Rise text="大远征 · 蒙版卡点" b={b} on={177} off={190.8} size={112} style={{ position: "absolute", left: 84, bottom: 42 }} />
      <Credit b={b} on={178.4} author="@大贤者贝利萨留考尔" agent="claude" dark={false} style={{ right: 84, bottom: 52 }} />
    </AbsoluteFill>
  );
};

// ───────── 冰与熔：两条胶片，一拍一格 ─────────
const CW = 736, CH = CW * 9 / 16, GAP = 18, ROW = [36, 36 + CH + 24];
const brLook = (b: number): SilkLook => ({ blend: 0, ink: 0.95, y: 0.74, half: 0.42, tilt: 0.1, flow: b * 0.4, paper: PAPER });
export const Case4: React.FC = () => {
  const b = useBeat(B.case4);
  const n = Math.min(15, Math.max(0, Math.floor(b - B.case4 + 0.001)));
  // 每一拍走一格，落在拍点上
  const slide = Math.max(0, n - 1 + at(b, B.case4 + n, 0.42, ease.out));
  const full = at(b, 203.2, 1, ease.inOut);
  const enter = at(b, 192, 0.9);
  const strip = (which: "A" | "B") => {
    const dir = which === "A" ? 1 : -1, top = ROW[which === "A" ? 0 : 1];
    return Array.from({ length: 16 }, (_, i) => {
      const off = (i - slide) * dir * (CW + GAP) + (1 - enter) * dir * 1500;
      const live = i === n;
      if (Math.abs(off) > W && !live) return null;
      const grow = which === "B" && live ? full : 0;
      const x = mix(W / 2 - CW / 2 + off, 0, grow), y = mix(top, 0, grow), w = mix(CW, W, grow), h = mix(CH, H, grow);
      return (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: live ? 2 : 1, overflow: "hidden", filter: live ? undefined : "brightness(.62)", boxShadow: "0 18px 50px rgba(20,10,6,.45)" }}>
          <Cell src={which === "A" ? assets.strip4A : assets.strip4B} cols={4} rows={4} cell={i} w={w} h={h} />
        </div>
      );
    });
  };
  const win = (which: "A" | "B"): React.CSSProperties => {
    const grow = which === "B" ? full : 0;
    return { position: "absolute", left: mix(W / 2 - CW / 2, 0, grow), top: mix(ROW[which === "A" ? 0 : 1], 0, grow), width: mix(CW, W, grow), height: mix(CH, H, grow), overflow: "hidden", opacity: n === 0 ? enter : 1 };
  };
  // 播放窗固定在正中，格子从两边滑过来时让出位置
  const settle = at(b, B.case4 + n, 0.3, ease.line);
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden", isolation: "isolate" }}>
      <Silk a="br" look={brLook} from={B.case4} />
      {strip("A")}
      <div style={{ ...win("A"), zIndex: 3, opacity: settle }}><Video src={staticFile(assets.case4A)} muted style={{ width: "100%", height: "100%" }} /></div>
      {strip("B")}
      <div style={{ ...win("B"), zIndex: 4, opacity: Math.max(settle, full), boxShadow: full > 0 ? "0 0 80px rgba(0,0,0,.5)" : undefined }}><Video src={staticFile(assets.case4B)} muted style={{ width: "100%", height: "100%" }} /></div>
      {(["原片", "新作"] as const).map((t, i) => (
        <div key={t} style={{ position: "absolute", zIndex: 5, left: W / 2 - CW / 2 + 22, top: ROW[i] + CH - 78, fontFamily: KAI, fontSize: 50, lineHeight: 1.2, ...onFilm, opacity: at(b, 193.4, 0.8) * (1 - clamp01(full * 3)) }}>{i === 0 ? "参考片" : t}</div>
      ))}
      <AbsoluteFill style={{ zIndex: 5, background: "linear-gradient(to top, rgba(6,6,10,.78), rgba(6,6,10,0) 32%)", opacity: full }} />
      <AbsoluteFill style={{ zIndex: 6 }}>
        <Rise text="冰与熔" b={b} on={193} off={207.2} size={112} color={full > 0.5 ? C.white : C.ink} style={{ position: "absolute", left: 84, bottom: 30 }} />
        <Credit b={b} on={194} author="@一帧宇宙" origin="参考片" agent="claude" dark={full > 0.5} style={{ right: 84, bottom: 40 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
