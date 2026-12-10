import { Video } from "@remotion/media";
import { staticFile } from "remotion";
import { FloorShadow, MON_RATIO, Monitor, type Pose, poseTransform } from "../monitor";
import { BODY_H, BODY_W, Phone, SW, UUToolbar } from "../phone";
import { type Display, type Ladder, type Screen, UU_DISPLAY, useDesk } from "./rig";

// 三台设备：外接显示器（照 Studio Display：铝框、细黑边、细脚架）、MacBook（黑边、刘海、铝制机身）、iPhone（engine/snug/phone）。
// 位置都用「屏幕中心 + 屏幕宽」描述（手机用机身中心 + 机身宽），镜头和版式只管这几个数。显示器和姿态的定义在 engine/snug/monitor。
// 放什么录像、按哪张剪辑表放、手机上远程画面占哪一条，都从 rig 读（见 rig.tsx）。

export { FloorShadow, MON_RATIO, Monitor, type Pose };

export const MAC_RATIO = 1964 / 3024;
const RIM = (BODY_W - SW) / 2;

/** 画面上显示 shown 像素宽时用哪一档：不小于这个宽度的最小一档，都不够宽就用最大的 */
export const pickSource = (ladder: Ladder, shown: number) => (ladder.find(([w]) => w >= shown) ?? ladder[ladder.length - 1])[1];

/**
 * 一块屏的录像：按剪辑表每段放一个 <Video>，三块屏用同一张表，所以三块屏永远对齐。
 * offset 是这个场景在成片里的起点（帧），只放和场景重叠的段；shown 是这块屏此刻在画面上的宽度（像素）。
 */
export const Footage: React.FC<{ screen: Screen; offset: number; length: number; shown: number }> = ({ screen, offset, length, shown }) => {
  const { edl, fps, sources } = useDesk();
  const src = pickSource(sources[screen], shown);
  return (
    <>
      {edl.segments
        .filter((s) => s.to > offset && s.from < offset + length)
        .map((s) => (
          <Video
            key={`${s.from}-${src}`}
            src={staticFile(src)}
            from={s.from - offset}
            trimBefore={Math.round(s.src[0] * fps)}
            durationInFrames={Math.round((s.src[1] - s.src[0]) * fps)}
            playbackRate={s.rate}
            muted
            premountFor={30}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            objectFit="fill"
          />
        ))}
    </>
  );
};

/** 落版里的定格：从素材第 t 秒起以极慢的速度放，看上去是静止的最后一帧 */
export const Freeze: React.FC<{ screen: Screen; t: number; shown: number }> = ({ screen, t, shown }) => {
  const { fps, sources } = useDesk();
  return (
    <Video
      src={staticFile(pickSource(sources[screen], shown))}
      trimBefore={Math.round(t * fps)}
      playbackRate={0.04}
      muted
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      objectFit="fill"
    />
  );
};

/** MacBook：黑边、刘海（压在录像的菜单栏中间，那里本来就空着）、铝制机身 */
export const MacBook: React.FC<{ pose: Pose; children: React.ReactNode; overlay?: React.ReactNode }> = ({ pose, children, overlay }) => {
  const { x, y, w } = pose;
  const h = w * MAC_RATIO;
  const side = w * 0.022;
  const top = w * 0.026;
  const bottom = w * 0.04;
  const baseW = w * 1.16;
  return (
    <>
      <FloorShadow x={x} y={y + h / 2 + bottom + w * 0.03} w={baseW * 1.05} op={pose.op ?? 1} />
      <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: poseTransform(pose), opacity: pose.op ?? 1 }}>
        <div
          style={{
            position: "absolute",
            left: (w - baseW) / 2,
            top: h + bottom - 1,
            width: baseW,
            height: w * 0.032,
            borderRadius: `${w * 0.004}px ${w * 0.004}px ${w * 0.02}px ${w * 0.02}px`,
            background: "linear-gradient(180deg, #e9ecf1 0%, #cfd4dc 55%, #a9afba 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: (w - w * 0.16) / 2,
            top: h + bottom - 1,
            width: w * 0.16,
            height: w * 0.01,
            borderRadius: `0 0 ${w * 0.01}px ${w * 0.01}px`,
            background: "linear-gradient(180deg, #a7adb8, #c4c9d1)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -side - 2,
            top: -top - 2,
            right: -side - 2,
            bottom: -bottom,
            borderRadius: `${w * 0.026}px ${w * 0.026}px ${w * 0.006}px ${w * 0.006}px`,
            background: "linear-gradient(160deg, #d9dde3, #aeb4be)",
            boxShadow: "0 24px 50px rgba(25,35,70,0.16)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -side,
            top: -top,
            right: -side,
            bottom: -bottom + 2,
            borderRadius: `${w * 0.024}px ${w * 0.024}px ${w * 0.004}px ${w * 0.004}px`,
            background: "#07080b",
          }}
        />
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: `${w * 0.012}px ${w * 0.012}px 0 0`, background: "#000" }}>
          {children}
          {overlay}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              width: w * 0.1,
              height: w * 0.022,
              transform: "translateX(-50%)",
              background: "#07080b",
              borderRadius: `0 0 ${w * 0.012}px ${w * 0.012}px`,
            }}
          />
        </div>
      </div>
    </>
  );
};

/**
 * iPhone：机身中心 (x, y)、机身宽 w。children 是远程画面，overlay 用同一套点坐标叠在远程画面上（会被屏幕边缘裁掉），
 * hand 也用同一套点坐标，但画在屏幕外面一层、不裁切（手指要能伸出屏幕边）。
 * 远程画面占屏幕的哪一条（UU远程 是 440×774 点）、它以外画什么界面，由 rig 的 display 和 chrome 决定。
 */
export const IPhone: React.FC<{ pose: Pose; children: React.ReactNode; overlay?: React.ReactNode; hand?: React.ReactNode }> = ({
  pose,
  children,
  overlay,
  hand,
}) => {
  const { display = UU_DISPLAY, chrome, statusBar } = useDesk();
  const s = pose.w / BODY_W;
  return (
    <>
      <FloorShadow x={pose.x} y={pose.y + (BODY_H / 2) * s + 40 * s} w={pose.w * 0.95} op={pose.op ?? 1} />
      <div style={{ position: "absolute", left: 0, top: 0, opacity: pose.op ?? 1 }}>
        <Phone x={pose.x} y={pose.y} scale={s} rotate={pose.rot ?? 0} tiltX={pose.rx ?? 0} tiltY={pose.ry ?? 0} bar={statusBar !== "none"} ink={statusBar === "none" ? undefined : statusBar}>
          <div style={{ position: "absolute", left: 0, top: display.top, width: SW, height: display.h, overflow: "hidden", background: "#f4f5f8" }}>
            <div style={{ position: "absolute", left: footageLeft(display), top: 0, width: footageW(display), height: display.h }}>
              {children}
              {overlay}
            </div>
          </div>
          {chrome === undefined ? <UUToolbar /> : chrome}
        </Phone>
        {hand ? (
          <div
            style={{
              position: "absolute",
              left: pose.x - BODY_W / 2,
              top: pose.y - BODY_H / 2,
              width: BODY_W,
              height: BODY_H,
              transform: `perspective(2400px) rotateX(${pose.rx ?? 0}deg) rotateY(${pose.ry ?? 0}deg) rotate(${pose.rot ?? 0}deg) scale(${s})`,
              transformOrigin: "50% 50%",
              pointerEvents: "none",
            }}
          >
            <div style={{ position: "absolute", left: RIM + footageLeft(display), top: RIM + display.top, width: footageW(display), height: display.h }}>{hand}</div>
          </div>
        ) : null}
      </div>
    </>
  );
};

/** 手机录像铺开的宽度（点）和它左边离屏幕左边多远（录像比屏宽时是负数，两边裁掉） */
const footageW = (display: Display) => display.w ?? SW;
const footageLeft = (display: Display) => (SW - footageW(display)) / 2;

/** 手机屏录像的像素（1080×1900）→ 远程画面里的点（以录像左上为原点） */
export const phonePt = (px: number, py: number, display: Display = UU_DISPLAY) => ({ x: (px * footageW(display)) / 1080, y: (py * display.h) / 1900 });

/** 设备屏幕上归一化坐标 (u, v) 在世界里的位置（不计立体旋转）；手机的 (u, v) 指远程画面 */
export const screenPoint = (kind: "mon" | "mac" | "phone", p: Pose, u: number, v: number, display: Display = UU_DISPLAY) => {
  if (kind === "phone") {
    const s = p.w / BODY_W;
    const px = RIM + footageLeft(display) + u * footageW(display);
    const py = RIM + display.top + v * display.h;
    return { x: p.x + (px - BODY_W / 2) * s, y: p.y + (py - BODY_H / 2) * s };
  }
  const h = p.w * (kind === "mon" ? MON_RATIO : MAC_RATIO);
  return { x: p.x + (u - 0.5) * p.w, y: p.y + (v - 0.5) * h };
};

/** 设备的屏幕此刻在画面上有多宽（像素）：挑清晰度档位用 */
export const shownWidth = (kind: "mon" | "mac" | "phone", p: Pose, zoom: number) =>
  (kind === "phone" ? (p.w / BODY_W) * SW : p.w) * zoom;
