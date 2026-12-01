import { interpolate } from "remotion";
import { clamp, inOutQuint, outQuint } from "../../motion";
import { Contact, Finger, Ripple } from "../touch";
import { phonePt } from "./devices";
import type { Edl } from "./edl";
import { TOUCH_DRAGS, TOUCH_SWIPES, TOUCH_TAPS } from "./footage";
import { type Display, UU_DISPLAY, useDesk } from "./rig";

// 手机上的手指：录像里远控的鼠标箭头已经抹掉，这里按 footage.ts 里量出来的每一次操作，画一根半透明的手指 ——
// 点按：悬停靠近 → 按下（指腹下一圈接触印 + 一道涟漪）→ 抬起离开；
// 上滑：从底部指示条往上推；拖动：在量出来的落指点按下、跟着内容走，甩动时先抬手、内容自己滑完。
// 坐标是远程画面里的点，画在 IPhone 的 hand 层里，跟着手机一起倾斜、缩放。手指本身的画法在 engine/snug/touch。

type State = { x: number; y: number; on: number; lift: number; press: number; ripple?: number; trail?: { x: number; y: number }[] } | null;

// 甩动时手指只跟内容走一小段就抬起，量出来的抬手帧有时只有 1–4 帧，画出来手指几乎不动：
// 保底让手指至少跟 4 帧、走出 160 像素（不超过内容实际滚动的距离），最多走 560 像素
const MIN_LIFT = 4;
const MIN_TRAVEL = 160;
const MAX_TRAVEL = 560;

/**
 * 第 g 帧（成片）手指的状态；同一时刻只会有一个手势。落在剪掉的素材里的手势不画。
 * hold：拖动前手指先按住停几帧（见 rig 的 dragHold），0 就是落指即拖
 */
const stateAt = (g: number, { at, inCut, srcAt }: Edl, display: Display, hold: number): State => {
  for (const tap of TOUCH_TAPS) {
    if (!inCut(tap.t)) continue;
    const f = at(tap.t);
    if (g < f - 18 || g > f + 24) continue;
    const p = phonePt(tap.x, tap.y, display);
    const lift = interpolate(g, [f - 18, f - 2, f + 6, f + 16], [1, 0, 0, 0.8], { ...clamp, easing: inOutQuint });
    const on = interpolate(g, [f - 18, f - 10, f + 14, f + 24], [0, 1, 1, 0], clamp);
    const press = interpolate(g, [f - 3, f, f + 6, f + 9], [0, 1, 1, 0], clamp);
    return { x: p.x, y: p.y, on, lift, press, ripple: g - f };
  }
  for (const sw of TOUCH_SWIPES) {
    if (!inCut(sw.from)) continue;
    const f0 = at(sw.from);
    const f1 = at(sw.to);
    if (g < f0 - 16 || g > f1 + 16) continue;
    const k = interpolate(g, [f0, f1], [0, 1], { ...clamp, easing: inOutQuint });
    const a = phonePt(sw.x, 1856, display);
    const b = phonePt(sw.x, 1540, display);
    const y = a.y + (b.y - a.y) * k;
    const lift = interpolate(g, [f0 - 16, f0 - 2, f1, f1 + 12], [1, 0, 0, 0.9], { ...clamp, easing: inOutQuint });
    const on = interpolate(g, [f0 - 16, f0 - 8, f1 + 6, f1 + 16], [0, 1, 1, 0], clamp);
    const press = interpolate(g, [f0 - 3, f0, f1, f1 + 4], [0, 1, 1, 0], clamp);
    const trail = Array.from({ length: 8 }, (_, i) => {
      const kk = interpolate(g - i * 2, [f0, f1], [0, 1], { ...clamp, easing: inOutQuint });
      return { x: a.x, y: a.y + (b.y - a.y) * kk };
    });
    return { x: a.x, y, on, lift, press, trail };
  }
  for (const d of TOUCH_DRAGS) {
    if (!inCut(d.f / 30)) continue;
    const liftAt = Math.min(Math.max(d.lift, MIN_LIFT), d.cum.length - 1);
    const v0 = at(d.f / 30);
    const vLift = at((d.f + liftAt) / 30);
    // 手指落下的那一帧：内容是从 v0 开始动的，要先按住就得提前这么多帧落指，按住的这几帧手指停在落指点不动
    const down = v0 - hold;
    if (g < down - 14 || g > vLift + 16) continue;
    const total = d.cum[d.cum.length - 1] ?? 0;
    const atLift = d.cum[liftAt] ?? 0;
    const want = Math.sign(total) * Math.min(MAX_TRAVEL, Math.max(Math.abs(atLift), Math.min(Math.abs(total), MIN_TRAVEL)));
    const gain = atLift !== 0 ? want / atLift : 0;
    const pos = (gg: number) => {
      const r = Math.max(0, Math.min(liftAt, srcAt(gg) * 30 - d.f));
      const i = Math.floor(r);
      const c0 = d.cum[i] ?? 0;
      const c = c0 + ((d.cum[i + 1] ?? c0) - c0) * (r - i);
      return phonePt(d.x, Math.max(40, Math.min(1860, d.y + c * gain)), display);
    };
    const p = pos(Math.min(g, vLift));
    const lift = interpolate(g, [down - 14, down - 2, vLift, vLift + 12], [1, 0, 0, 0.9], { ...clamp, easing: inOutQuint });
    const on = interpolate(g, [down - 14, down - 6, vLift + 6, vLift + 16], [0, 1, 1, 0], clamp);
    const press = interpolate(g, [down - 3, down, vLift, vLift + 4], [0, 1, 1, 0], clamp);
    const trail = g <= vLift ? Array.from({ length: 8 }, (_, i) => pos(Math.max(v0, g - i * 2))) : undefined;
    return { x: p.x, y: p.y, on, lift, press, trail };
  }
  return null;
};

/** 手指层：放进 IPhone 的 hand 里。g 是成片里的帧 */
export const Hand: React.FC<{ g: number }> = ({ g }) => {
  const { edl, display = UU_DISPLAY, dragHold = 0 } = useDesk();
  const s = stateAt(g, edl, display, dragHold);
  if (!s || s.on <= 0.001) return null;
  const rip = s.ripple ?? -1;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", opacity: s.on }}>
      {s.trail ? (
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
          <polyline points={s.trail.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="rgba(47,107,255,0.35)" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={s.press} />
        </svg>
      ) : null}
      <Ripple x={s.x} y={s.y} t={rip} />
      <Contact x={s.x} y={s.y} press={s.press} />
      <div style={{ position: "absolute", left: s.x, top: s.y, opacity: interpolate(s.on, [0, 1], [0, 1], { ...clamp, easing: outQuint }) }}>
        <Finger lift={s.lift} press={s.press} />
      </div>
    </div>
  );
};
