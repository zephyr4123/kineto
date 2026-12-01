import { DeskScene, type DeskSceneProps } from "../../../engine/snug/desk/scene";
import { RIG } from "../rig";
import type { Palette } from "../theme";
import { Backdrop } from "./backdrop";

// 这条片子的场景骨架：三屏实录的舞台（engine/snug/desk）接上自己的素材（rig.ts）和自己的影棚底。
// 场景照旧只给关键帧、各层要叠的东西，再加一份 bg：[片子里的帧, 这一段的底]。

export const Scene: React.FC<Omit<DeskSceneProps, "rig" | "backdrop"> & { bg: readonly (readonly [number, Palette])[] }> = ({ bg, ...scene }) => (
  <DeskScene rig={RIG} backdrop={(g, cam) => <Backdrop frame={g} cam={cam} keys={bg} />} {...scene} />
);
