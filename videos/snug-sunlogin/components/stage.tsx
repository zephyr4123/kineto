import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { Pose } from "../../../engine/snug/monitor";
import { PAL, T } from "../theme";
import { type BackKey, Backdrop } from "./backdrop";

// 场景都是透明的一层：底色由成片统一铺（换段时底色交叉淡入，亮相那一下从手机身后晕开），
// 这样相邻两个场景可以叠着出入场。单独预览某个场景时用 solo() 给它垫上同一张底。

// 走位：一台手机从升上来一直演到落版，场景之间在一个静止的姿态上交接 ——
// 前一场演到某一帧停在这里，后一场从同一帧、同一个姿态、同一格画面接着演，看不出换了场景。

/** 主角位：一台手机居中 */
export const HERO: Pose = { x: 540, y: 1105, w: 560 };
/** 主角位上慢慢推近之后停的地方 */
export const HERO_NEAR: Pose = { x: 540, y: 1118, w: 584 };
/** 亮相那一下底色从手机身后晕开 */
export const STAGE = { x: HERO.x, y: HERO.y } as const;
/** 双机位：Mac 在左，Windows 在右 */
export const DUO_L: Pose = { x: 281, y: 1058, w: 468 };
export const DUO_R: Pose = { x: 799, y: 1058, w: 468 };

/**
 * 一排手机：d 是这台离正中隔了几台（可带小数，负数在左）。正中的最大、正对镜头，两侧的小一号、朝里转过去、屏幕压暗一点，
 * 再往外就出了画面。整排横着滑的时候每台按自己的 d 走，像转一圈旋转货架。
 */
export const shelf = (d: number): Required<Pose> & { dim: number } => {
  const a = Math.abs(d);
  const side = Math.sign(d);
  const at = (xs: number[], ys: number[]) => interpolate(a, xs, ys, { extrapolateLeft: "clamp", extrapolateRight: "extend" });
  return {
    x: 540 + side * at([0, 1, 2, 3], [0, 340, 800, 1260]),
    y: 1075 + Math.min(a, 1) * 8,
    w: at([0, 1, 2], [500, 372, 340]),
    rot: 0,
    ry: -side * Math.min(a, 1) * 34,
    rx: 0,
    op: 1,
    dim: Math.min(a, 1) * 0.2,
  };
};

/** 推近看终端：先推到能点到回车键，回答出来后再贴上去看字 */
export const NEAR: Pose = { x: 540, y: 1034, w: 600 };
export const MACRO: Pose = { x: 540, y: 1150, w: 720 };

// 桌面位：显示器在上偏左，右边立着一块和手机同比例的「Snug 手机屏」（Snug 在电脑上建的那块屏），手机在右下、压在显示器前面
export const MON: Pose = { x: 420, y: 672, w: 720 };
export const EXTRA = { x: 922, y: 672, w: 186 } as const;
export const DESK_PHONE: Pose = { x: 764, y: 1312, w: 340 };

/** 交接时各段素材停在哪一格（片段帧） */
export const HOLD = { mac: 62, macAll: 64, win: 118, browser: 132, termIdle: 100, termDone: 182, chrome: 16, winDesk: 95 } as const;

export const BACK: readonly BackKey[] = [
  [0, PAL.ivory],
  [T.problem + 4, PAL.stone],
  [T.drop, PAL.sun, "bloom", STAGE],
  [T.platforms, PAL.apricot],
  [T.apps, PAL.rose],
  [T.agent, PAL.sand],
  [T.connect, PAL.sky],
  [T.restore, PAL.peach],
  [T.outro, PAL.ivory],
];

/** 场景里的「成片帧」：Sequence 里的 useCurrentFrame 是场景内的帧，加上场景起点就是成片的帧 */
export const useG = (from: number) => useCurrentFrame() + from;

const SoloBack: React.FC<{ from: number }> = ({ from }) => <Backdrop g={useG(from)} keys={BACK} />;

/** 单独预览用：场景 + 它在成片里那一段的底 */
export const solo = (Scene: React.FC, from: number): React.FC => {
  const Solo: React.FC = () => (
    <AbsoluteFill>
      <SoloBack from={from} />
      <Scene />
    </AbsoluteFill>
  );
  return Solo;
};
