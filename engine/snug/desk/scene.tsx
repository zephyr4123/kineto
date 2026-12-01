import { AbsoluteFill } from "remotion";
import { Hand } from "./hand";
import { type DeskRig, DeskProvider, type Screen } from "./rig";
import { type Cam, centerCam, Devices, type Shot, type ShotKey, shotAt, toScreen, useGlobalFrame, World } from "./stage";

// 每个场景的骨架：片子自己的底 → 世界（三台设备 + 手机上的手指 + 贴着设备的标注，跟着镜头走）→ 画面层的字。
// 场景只需要给关键帧和各层要叠的东西；这些东西拿到的是「成片帧」和当前镜头，方便按剪辑表的时刻对齐。
// 底不在这里画：每条片子的配色和背景动效不一样，由片子传 backdrop 进来（它拿到镜头，可以跟着做视差）。

export type Ctx = {
  /** 成片里的帧 */
  g: number;
  shot: Required<Shot>;
  /** 世界坐标 → 画面坐标（画面层的字要指着设备时用） */
  screen: (p: { x: number; y: number }) => { x: number; y: number };
};

export type DeskSceneProps = {
  /** 这条片子的素材和剪辑表（见 rig.tsx） */
  rig: DeskRig;
  /** 这一帧的底：g 是成片里的帧，cam 是当前镜头 */
  backdrop: (g: number, cam: Cam) => React.ReactNode;
  /** 这个场景在成片里的起点和长度（帧） */
  offset: number;
  length: number;
  keys: readonly ShotKey[];
  mon?: (c: Ctx) => React.ReactNode;
  mac?: (c: Ctx) => React.ReactNode;
  phone?: (c: Ctx) => React.ReactNode;
  world?: (c: Ctx) => React.ReactNode;
  over?: (c: Ctx) => React.ReactNode;
  /** 改写某一帧的版式（开场三台设备错开入场时用） */
  adjust?: (shot: Required<Shot>, g: number) => Required<Shot>;
  still?: (screen: Screen, shown: number) => React.ReactNode;
  /** 手机上画不画手指（落版定格时不画） */
  hand?: boolean;
};

export const DeskScene: React.FC<DeskSceneProps> = ({ rig, backdrop, offset, length, keys, mon, mac, phone, world, over, adjust, still, hand = true }) => {
  const g = useGlobalFrame(offset);
  const base = shotAt(keys, g, centerCam(rig.size));
  const shot = adjust ? adjust(base, g) : base;
  const c: Ctx = { g, shot, screen: (p) => toScreen(shot.cam, p, rig.size) };
  return (
    <DeskProvider rig={rig}>
      <AbsoluteFill>
        {backdrop(g, shot.cam)}
        <World cam={shot.cam}>
          <Devices
            shot={shot}
            offset={offset}
            length={length}
            monOverlay={mon?.(c)}
            macOverlay={mac?.(c)}
            phoneOverlay={phone?.(c)}
            phoneHand={hand ? <Hand g={g} /> : undefined}
            still={still}
          />
          {world?.(c)}
        </World>
        {over?.(c)}
      </AbsoluteFill>
    </DeskProvider>
  );
};
