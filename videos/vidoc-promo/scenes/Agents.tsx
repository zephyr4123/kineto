import React from "react";
import { AbsoluteFill } from "remotion";
import { AGENT_NAMES, AgentGlyph, type AgentId } from "../components/Brand";
import { halfPlane, SplitLine, type Line } from "../components/Split";
import { Silk, PAPER, type SilkLook } from "../components/silk";
import { Rise } from "../components/type";
import { useBeat } from "../components/useBeat";
import { at, B, C, clamp01, ease, hit, KAI, mix, MONO, UI, W } from "../theme";

// 第 207–223 拍：分割线最后扫一次，揭开纸面。同一条命令，前面的 Agent 一拍一换；四家排开，装好即用。

export const AGENTS_FROM = B.agents - 1.25;
const LIST: readonly AgentId[] = ["claude", "codex", "antigravity", "pi"];
/** 每一家在第几拍换上来 */
const ON = [208, 210, 211, 212];
const ROW = 213.4;
const CX = [300, 740, 1180, 1620];

const look = (b: number): SilkLook => ({ blend: at(b, 214, 8, ease.soft), ink: 0.95, y: mix(0.06, 0.88, at(b, 212.6, 5, ease.inOut)), half: 0.32, tilt: mix(0.12, -0.1, at(b, 212.6, 5, ease.inOut)), flow: b * 0.3, paper: PAPER });

const Step: React.FC<{ b: number; on: number; done: number; cmd: string; name: string; top: number }> = ({ b, on, done, cmd, name, top }) => {
  const p = at(b, on, 1), n = Math.round(at(b, on + 0.2, 1.1, ease.line) * cmd.length), ok = at(b, done, 0.6, ease.back);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 330, width: 1260, top, height: 128, display: "flex", alignItems: "center", opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 40}px)` }}>
      <span style={{ fontFamily: MONO, fontSize: 68, fontWeight: 700, color: C.blue, marginRight: 34 }}>❯</span>
      <span style={{ fontFamily: MONO, fontSize: 68, fontWeight: 640, color: C.ink, whiteSpace: "pre" }}>{cmd.slice(0, n)}</span>
      {n < cmd.length ? <span style={{ width: 32, height: 70, marginLeft: 8, background: C.ink }} /> : null}
      <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 28, opacity: clamp01(ok * 1.5) }}>
        <span style={{ fontFamily: KAI, fontSize: 64, color: C.ink }}>{name}</span>
        <svg width={72} height={72} viewBox="0 0 72 72" style={{ transform: `scale(${ok})` }}><circle cx={36} cy={36} r={34} fill={C.blue} /><path d="M21 37 L32 48 L52 26" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - at(b, done + 0.15, 0.6))} /></svg>
      </span>
    </div>
  );
};

export const Agents: React.FC = () => {
  const b = useBeat(AGENTS_FROM);
  const sweep = at(b, AGENTS_FROM, 1.25, ease.inOut);
  const line: Line = { x: mix(W + 420, -420, sweep), y: 540, angle: 104, show: sweep < 1 ? 1 : 0 };
  const row = at(b, ROW, 1.6, ease.inOut), up = at(b, 216.7, 1.3, ease.inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: sweep < 1 ? halfPlane(line) : undefined, background: C.paper }}>
        <Silk a="dy" b="zj" look={look} from={AGENTS_FROM} />
        {LIST.map((id, i) => {
          const inn = at(b, ON[i] - 0.12, 0.75, ease.out), next = i < 3 ? at(b, ON[i + 1] - 0.12, 0.6, ease.out) : 0;
          // 轮换时只露出当前一家；Pi 换上来之后滑去自己的位置，前三家从上方依次落回来
          const last = i === 3, back = at(b, ROW + 0.75 + i * 0.14, 1.2, ease.out), home = last ? row : b > ROW ? 1 : 0;
          const rowY = mix(470, 250, up);
          const x = mix(560, CX[i], home), y = home === 1 && !last ? mix(-220, rowY, back) : mix(350 + (1 - inn) * 260 - next * 260, rowY, home);
          const s = mix(1, mix(0.8, 0.6, up), home);
          const alpha = b < ON[i] - 0.12 ? 0 : home === 1 ? 1 : clamp01(inn * 3) * (last ? 1 : 1 - clamp01(next * 2.2));
          return (
            <div key={id} style={{ position: "absolute", left: x, top: y, opacity: alpha }}>
              <div style={{ position: "absolute", transform: `translate(-50%,-50%) scale(${s * (1 + 0.06 * hit(b, ON[i], 0.3))})` }}><AgentGlyph id={id} size={260} /></div>
              <div style={{ position: "absolute", left: mix(200, 0, home), top: mix(0, mix(170, 124, up), home), transform: `translate(${mix(0, -50, home)}%, -50%)`, fontFamily: UI, fontWeight: 700, fontSize: mix(150, mix(56, 46, up), home), letterSpacing: "-0.02em", color: C.ink, whiteSpace: "nowrap" }}>{AGENT_NAMES[id]}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 430, top: 620, fontFamily: MONO, fontSize: 68, whiteSpace: "pre", opacity: at(b, 208.2, 0.8) * (1 - clamp01(row * 3)) }}>
          <span style={{ color: C.blue, fontWeight: 700 }}>{"❯ "}</span><span style={{ fontWeight: 700 }}>vidoc</span><span style={{ fontWeight: 480 }}> browse zhandi1.mp4</span>
        </div>
        <Step b={b} on={217.6} done={219} cmd="sh install.sh" name="安装" top={478} />
        <Step b={b} on={219.6} done={221} cmd="vidoc skill" name="接入 Agent" top={640} />
        <Rise text="任意 Agent" b={b} on={208.4} off={215} size={112} style={{ position: "absolute", left: 84, bottom: 42 }} />
        <Rise text="无需视频多模态模型" b={b} on={215.8} off={222.3} size={112} style={{ position: "absolute", left: 84, bottom: 42 }} />
      </AbsoluteFill>
      <SplitLine line={line} />
    </AbsoluteFill>
  );
};
