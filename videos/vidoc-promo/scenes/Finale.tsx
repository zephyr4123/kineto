import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { MARK } from "../components/Brand";
import { onFilm } from "../components/Split";
import { Silk, PAPER, type SilkLook } from "../components/silk";
import { Rise } from "../components/type";
import { useBeat } from "../components/useBeat";
import { SOUND } from "../data/film";
import { at, B, C, clamp01, ease, H, hit, KAI, mix, MONO, SERIF, SOFT, W } from "../theme";

// 第 234.5–253 拍：标志的五个圆，各自先是一扇窗，装着前面讲过的五件事；全曲最响的一拍（240）合成标志，停稳。

const NAMES = ["逐秒浏览", "原画面取帧", "声音图表", "语音转写", "提示词逆向"];
const ON = [235, 235.5, 236, 236.5, 237];
const D = 340;

const look = (b: number): SilkLook => ({ blend: 0.5 + 0.5 * Math.sin((b - 236) * 0.35), ink: b < 241.6 ? mix(0.95, 0.1, at(b, 239.6, 0.5, ease.in)) : mix(0.1, 0.95, at(b, 242.2, 3, ease.soft)), y: mix(0.5, -0.02, at(b, 240.6, 3.2, ease.inOut)), half: mix(0.62, 0.36, at(b, 240.6, 3.2, ease.inOut)), tilt: -0.16 + (b - 236) * 0.008, flow: b * 0.36, paper: PAPER });

const Window: React.FC<{ i: number; b: number }> = ({ i, b }) => {
  const t = b - ON[0];
  if (i === 0) return <Img src={staticFile(assets.atlasMain)} style={{ position: "absolute", width: 1280, height: 630, maxWidth: "none", left: -330 - t * 34, top: -150 }} />;
  if (i === 1) return <Img src={staticFile(assets.bf1Dreadnought)} style={{ position: "absolute", height: 560, width: 996, maxWidth: "none", left: -330 - t * 8, top: -120, transform: `scale(${1 + t * 0.02})` }} />;
  if (i === 2) {
    const s0 = 250 + Math.floor(t * 8);
    return (
      <div style={{ position: "absolute", inset: 0, background: C.paper }}>
        {Array.from({ length: 22 }, (_, k) => {
          const q = s0 + k, x = 6 + k * 15.4 - ((t * 8) % 1) * 15.4;
          return [[SOUND.low[q] * 310, "#5C86E8", 0.35], [SOUND.mid[q] * 220, "#1F52C4", 0.6], [SOUND.high[q] * 150, C.blue, 1]].map(([h, c, o], n) => <div key={`${k}-${n}`} style={{ position: "absolute", left: x, top: D / 2 - Number(h) / 2, width: 9, height: Number(h), background: String(c), opacity: Number(o) }} />);
        })}
      </div>
    );
  }
  if (i === 3) return (
    <div style={{ position: "absolute", inset: 0, background: C.red, color: C.white, textAlign: "center" }}>
      <div style={{ ...SOFT, fontSize: 82, fontWeight: 680, letterSpacing: "-0.03em", marginTop: 92, transform: `scale(${1 + 0.05 * hit(b, 237, 0.4)})` }}>forward!</div>
      <div style={{ fontFamily: KAI, fontSize: 52, marginTop: -4 }}>前进！</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, background: C.ink }}>
      <Video src={staticFile(assets.case1B)} muted style={{ position: "absolute", width: 830, height: 467, left: -170, top: -64, maxWidth: "none" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,20,80,.92) 34%, rgba(0,20,80,0) 70%)" }} />
      {["Iron Duke class", "a low sun", "35 mm film"].map((l, k) => <div key={l} style={{ position: "absolute", top: 186 + k * 38, width: D, textAlign: "center", fontFamily: MONO, fontWeight: 640, fontSize: 25, color: C.white }}>{l}</div>)}
    </div>
  );
};

/** 标志里五个圆的位置，w 是标志宽度，中心在 (cx, cy) */
const dot = (i: number, w: number, cx: number, cy: number) => {
  const k = w / MARK.w, [x, y, o] = MARK.dots[i];
  return { x: cx - w / 2 + x * k, y: cy - (MARK.h * k) / 2 + y * k, d: MARK.r * 2 * k, o };
};

export const Finale: React.FC = () => {
  const b = useBeat(B.finale);
  const open = at(b, B.finale, 1.1, ease.inOut);
  return (
    <AbsoluteFill style={{ clipPath: open < 1 ? `circle(${open * 1250}px at 900px 440px)` : undefined, background: C.paper, overflow: "hidden" }}>
      <Silk a="zj" b="br" look={look} from={B.finale} />
      {NAMES.map((name, i) => {
        const p = at(b, ON[i], 0.9, ease.back), g = at(b, 239.35, 0.75, ease.in), tint = at(b, 239.75, 0.5, ease.soft), fin = at(b, 241.2, 1.6, ease.inOut);
        const big = dot(i, 1180, W / 2, 500), end = dot(i, 430, W / 2, 232);
        const x0 = W / 2 + (i - 2) * 366, y0 = 470 - (i - 2) * 62 + Math.sin(b * 0.6 + i) * 5;
        const x = mix(mix(x0, big.x, g), end.x, fin), y = mix(mix(y0, big.y, g), end.y, fin), d = mix(mix(D, big.d, g), end.d, fin);
        if (p <= 0) return null;
        return (
          <React.Fragment key={name}>
            <div style={{ position: "absolute", left: x - D / 2, top: y - D / 2, width: D, height: D, borderRadius: D / 2, overflow: "hidden", opacity: mix(1, MARK.dots[i][2], tint), transform: `scale(${(d / D) * p * (1 + 0.05 * hit(b, 240, 0.5))})`, boxShadow: `0 26px 60px rgba(30,14,8,${0.4 * (1 - tint)})` }}>
              {tint < 1 ? <Window i={i} b={b} /> : null}
              <AbsoluteFill style={{ background: C.blue, opacity: tint }} />
            </div>
            <div style={{ position: "absolute", left: x0, top: y0 + D / 2 + 20, transform: "translateX(-50%)" }}><Rise text={name} b={b} on={ON[i] + 0.25} off={239.1} size={56} color={C.white} gap={0.04} style={onFilm} /></div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", top: 384, width: W, display: "flex", justifyContent: "center", overflow: "hidden", height: 260 }}>
        {[..."vidoc"].map((ch, i) => <span key={i} style={{ ...SOFT, fontSize: 236, lineHeight: "240px", fontWeight: 640, letterSpacing: "-0.035em", color: C.ink, transform: `translateY(${(1 - at(b, 242 + i * 0.09, 1.2)) * 118}%)` }}>{ch}</span>)}
      </div>
      <div style={{ position: "absolute", top: 668, width: W, textAlign: "center", fontFamily: SERIF, fontVariationSettings: '"SOFT" 100', fontSize: 70, fontWeight: 560, letterSpacing: "-0.015em", color: C.ink, whiteSpace: "pre" }}>
        {"Make Video the Agents' Domain, Once Again.".split(" ").map((w, i) => {
          const p = at(b, 243.6 + i * 0.16, 1);
          return <span key={i} style={{ display: "inline-block", opacity: clamp01(p * 1.4), transform: `translateY(${(1 - p) * 34}px)` }}>{w.replace("'", "’")}{i < 6 ? " " : ""}</span>;
        })}
      </div>
      <div style={{ position: "absolute", top: 800, width: W, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 44, color: C.ink, opacity: at(b, 245.4, 1.2), height: H - 800 }}>
        <span style={{ fontFamily: KAI, fontSize: 56 }}>Agent 视频精读</span>
        <span style={{ fontFamily: MONO, fontWeight: 640, fontSize: 42, color: C.blue }}>github.com/zephyr4123/vidoc</span>
      </div>
    </AbsoluteFill>
  );
};
