import { Easing, interpolate } from "remotion";
import { clamp } from "../../../engine/motion";
import { Contact, Finger, Ripple } from "../../../engine/snug/touch";
import { C } from "../theme";

// 代码画的界面上的手指：给一串「第几帧点哪里」，手指从右下伸进来，在各个落点之间滑过去，点完收走。
// 三屏实录里的手指按录像里量出的落点走（engine/snug/desk/hand），不走这里。

/** 一次点按：[成片帧, x, y]（画面坐标） */
export type TapStop = readonly [frame: number, x: number, y: number];

const glide = Easing.bezier(0.5, 0, 0.2, 1);
const INDIGO_RGB = "63,85,255";

/** 手指在第 g 帧的位置和按下的程度 */
const pose = (g: number, taps: readonly TapStop[]) => {
  const first = taps[0];
  const last = taps[taps.length - 1];
  const enter = { x: first[1] + 230, y: first[2] + 400 };
  const leave = { x: last[1] + 200, y: last[2] + 360 };
  // 路径上的站点：进场 → 每个落点（提前 5 帧到位，点完再停 7 帧）→ 退场
  const stops: (readonly [number, number, number])[] = [[first[0] - 30, enter.x, enter.y]];
  for (const [f, x, y] of taps) stops.push([f - 5, x, y], [f + 7, x, y]);
  stops.push([last[0] + 30, leave.x, leave.y]);
  let x = stops[0][1];
  let y = stops[0][2];
  for (let i = 1; i < stops.length; i++) {
    const [f0, x0, y0] = stops[i - 1];
    const [f1, x1, y1] = stops[i];
    if (g >= f0) {
      x = interpolate(g, [f0, f1], [x0, x1], { ...clamp, easing: glide });
      y = interpolate(g, [f0, f1], [y0, y1], { ...clamp, easing: glide });
    }
  }
  let press = 0;
  for (const [f] of taps) press = Math.max(press, interpolate(g, [f - 4, f, f + 5, f + 10], [0, 1, 1, 0], clamp));
  const show = interpolate(g, [first[0] - 30, first[0] - 16, last[0] + 16, last[0] + 30], [0, 1, 1, 0], clamp);
  return { x, y, press, show };
};

export const Fingers: React.FC<{ g: number; taps: readonly TapStop[]; scale?: number; color?: string; rgb?: string }> = ({ g, taps, scale = 1.9, color = C.indigo, rgb = INDIGO_RGB }) => {
  if (taps.length === 0 || g < taps[0][0] - 30 || g > taps[taps.length - 1][0] + 30) return null;
  const p = pose(g, taps);
  return (
    <>
      {taps.map(([f, x, y]) => (
        <Ripple key={f} x={x} y={y} t={g - f} size={scale * 1.25} color={color} />
      ))}
      <Contact x={p.x} y={p.y} press={p.press} size={scale} rgb={rgb} />
      <div style={{ position: "absolute", left: p.x, top: p.y, opacity: p.show, transform: `scale(${scale})` }}>
        <Finger lift={1 - p.press} press={p.press} />
      </div>
    </>
  );
};
