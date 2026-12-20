import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { Cursor } from "../components/Cursor";
import { Silk, PAPER, type SilkLook } from "../components/silk";
import { Cmd, Rise } from "../components/type";
import { useBeat } from "../components/useBeat";
import { at, B, C, clamp01, ease, hit, mix, UI } from "../theme";

// 第 223–235.5 拍：真实的仓库页。镜头推到右上角的 Star，拍 232 按下。
// 页面是截图；只有 Star 按钮按 GitHub 的样式重画，好让它真的能按、能变。画面上不放计数。

/** 截图对应的页面尺寸（CSS 像素）与按钮的位置 */
const PAGE = { w: 1440, h: 680 }, BTN = { x: 1242, y: 118, w: 86, h: 28 };
const CLICK = 232;
const STAR = "M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z";
const STAR_O = STAR + "m0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z";

const look = (b: number): SilkLook => ({ blend: at(b, 228, 8, ease.soft), ink: 0.95, y: 0.5, half: 0.6, tilt: -0.1 + (b - 223) * 0.01, flow: b * 0.3, paper: PAPER });

/** 按下之后星从按钮里散出来：旗蓝五个透明度，和标志同一套 */
const SPARKS = Array.from({ length: 26 }, (_, i) => ({ a: (i / 26) * Math.PI * 2 + random(`sa${i}`) * 0.3, d: 0.5 + random(`sd${i}`) * 0.9, s: 0.5 + random(`ss${i}`), o: [0.22, 0.38, 0.56, 0.8, 1][i % 5] }));

export const Star: React.FC = () => {
  const b = useBeat(B.star);
  const inn = at(b, 223, 2.4, ease.out), push = at(b, 227.3, 2.9, ease.inOut), done = b >= CLICK;
  const s0 = 1.16, s1 = 4.1;
  const s = Math.exp(mix(Math.log(s0), Math.log(s1), push)) * (1 + 0.02 * hit(b, CLICK, 0.35));
  // 推近时让按钮走到画面正中偏上
  const bx = BTN.x + BTN.w / 2, by = BTN.y + BTN.h / 2;
  const k = (s - s0) / (s1 - s0);
  const fx = mix(PAGE.w / 2, bx - 20, k), fy = mix(PAGE.h / 2 + 22, by, k);
  const ty = mix(470, 440, push);
  const press = b > CLICK - 0.1 && b < CLICK + 0.22 ? 1 : 0;
  const cx = mix(1560, 990, at(b, 229.4, 2.1, ease.inOut)), cy = mix(1180, ty + 12, at(b, 229.4, 2.1, ease.inOut));
  const pop = done ? mix(0.2, 1, at(b, CLICK, 0.7, ease.back)) : 1;
  const sx = 960 + (BTN.x + 17 - fx) * s, sy = ty + (by - fy) * s;
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <Silk a="zj" b="br" look={look} from={B.star} />
      <AbsoluteFill style={{ perspective: 2400 }}>
        <div style={{ position: "absolute", left: 960 - fx, top: ty - fy, width: PAGE.w, height: PAGE.h, transformOrigin: `${fx}px ${fy}px`, transform: `translateY(${(1 - inn) * 900}px) rotateX(${(1 - inn) * 38 + 7 * (1 - push)}deg) rotateY(${-9 * (1 - push) * inn}deg) scale(${s})`, background: "#fff", borderRadius: 12 * (1 - push), overflow: "hidden", boxShadow: "0 40px 100px rgba(30,16,8,.45)" }}>
          <Img src={staticFile(assets.repo)} style={{ position: "absolute", width: PAGE.w, height: PAGE.h }} />
          <div style={{ position: "absolute", left: BTN.x - 4, top: BTN.y - 2, width: BTN.w + 8, height: BTN.h + 5, background: "#fff" }} />
          <div style={{ position: "absolute", right: PAGE.w - BTN.x - BTN.w, top: BTN.y, height: BTN.h, boxSizing: "border-box", width: done ? 86 : 72, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, border: "1px solid #d1d9e0", borderRadius: 6, background: press ? "#e6eaef" : b > 231.2 ? "#eff2f5" : "#f6f8fa", transform: `scale(${1 - press * 0.05})`, fontFamily: UI, fontSize: 12, fontWeight: 600, color: "#25292e" }}>
            <svg width={16} height={16} viewBox="0 0 16 16" fill={done ? "#eac54f" : "#59636e"} style={{ transform: `scale(${pop}) rotate(${done ? (1 - at(b, CLICK, 0.9)) * -72 : 0}deg)` }}><path d={done ? STAR : STAR_O} /></svg>
            {done ? "Starred" : "Star"}
          </div>
        </div>
      </AbsoluteFill>
      {done ? SPARKS.map((p, i) => {
        const t = at(b, CLICK, 2.6, ease.out), r = 60 + 520 * p.d * t;
        return <svg key={i} width={64 * p.s} height={64 * p.s} viewBox="0 0 16 16" fill={C.blue} style={{ position: "absolute", left: sx + Math.cos(p.a) * r - 32 * p.s, top: sy + Math.sin(p.a) * r * 0.8 + 90 * t * t - 32 * p.s, opacity: p.o * clamp01(t * 6) * (1 - at(b, CLICK + 1, 1.8, ease.line)), transform: `rotate(${p.a * 60 + t * 140}deg)` }}><path d={STAR} /></svg>;
      }) : null}
      <Cursor x={cx} y={cy} size={2.6} press={press} ring={b > CLICK && b < CLICK + 1 ? b - CLICK : 0} opacity={at(b, 229.4, 0.5, ease.line) * (1 - at(b, 234, 0.7, ease.line))} />
      <Rise text="MIT 开源免费" b={b} on={224.2} off={227.1} size={112} style={{ position: "absolute", left: 84, bottom: 42 }} />
      <Cmd b={b} lines={[{ on: 224.7, off: 227.1, text: "github.com/zephyr4123/vidoc" }]} plain size={40} style={{ right: 84, bottom: 62, minWidth: 900 }} />
    </AbsoluteFill>
  );
};
