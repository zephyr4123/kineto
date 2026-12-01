import { Easing, interpolate } from "remotion";
import { clamp } from "../../../engine/motion";
import { Contact, Finger, Ripple } from "../../../engine/snug/touch";
import { C } from "../theme";

// 代码画的界面上的手指：给一串「第几帧点哪里」，手指从右下伸进来，在各个落点之间滑过去，点完收走。
// 三屏实录里的手指按录像里量出的落点走（engine/snug/desk/hand），不走这里。

/** 一次点按：[成片帧, x, y]（画面坐标）；带第四项就是按住拖动：frames 帧内拖到 (x, y) 再抬起 */
export type TapStop = readonly [frame: number, x: number, y: number, drag?: { frames: number; x: number; y: number }];

const glide = Easing.bezier(0.5, 0, 0.2, 1);
const INDIGO_RGB = "63,85,255";

/** 这次点按（或拖动）在第几帧结束 */
const end = (t: TapStop) => t[0] + (t[3]?.frames ?? 0);

/** 手指在第 g 帧的位置和按下的程度 */
const pose = (g: number, taps: readonly TapStop[]) => {
  const first = taps[0];
  const last = taps[taps.length - 1];
  const enter = { x: first[1] + 230, y: first[2] + 400 };
  const lastAt = last[3] ? { x: last[3].x, y: last[3].y } : { x: last[1], y: last[2] };
  const leave = { x: lastAt.x + 200, y: lastAt.y + 360 };
  // 路径上的站点：进场 → 每个落点（提前 5 帧到位，点完再停 7 帧）→ 退场
  const stops: (readonly [number, number, number])[] = [[first[0] - 30, enter.x, enter.y]];
  for (const [f, x, y, drag] of taps) {
    if (drag) stops.push([f - 5, x, y], [f, x, y], [f + drag.frames, drag.x, drag.y], [f + drag.frames + 7, drag.x, drag.y]);
    else stops.push([f - 5, x, y], [f + 7, x, y]);
  }
  stops.push([end(last) + 30, leave.x, leave.y]);
  // 两次点按挨得太近时，前一次点完的停留会排到后一次到位之后：把停留截短，保证站点的帧号一路递增
  for (let i = stops.length - 2; i >= 0; i--) {
    if (stops[i][0] >= stops[i + 1][0]) stops[i] = [stops[i + 1][0] - 1, stops[i][1], stops[i][2]];
  }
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
  for (const [f, , , drag] of taps) press = Math.max(press, interpolate(g, [f - 4, f, f + (drag?.frames ?? 0) + 5, f + (drag?.frames ?? 0) + 10], [0, 1, 1, 0], clamp));
  const show = interpolate(g, [first[0] - 30, first[0] - 16, end(last) + 16, end(last) + 30], [0, 1, 1, 0], clamp);
  return { x, y, press, show };
};

export const Fingers: React.FC<{ g: number; taps: readonly TapStop[]; scale?: number; color?: string; rgb?: string }> = ({ g, taps, scale = 1.9, color = C.indigo, rgb = INDIGO_RGB }) => {
  if (taps.length === 0 || g < taps[0][0] - 30 || g > end(taps[taps.length - 1]) + 30) return null;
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
