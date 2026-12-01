import { Video } from "@remotion/media";
import { Freeze, staticFile } from "remotion";
import { SH, SW } from "../../../../engine/snug/phone";

// 手机录屏里的某一帧，铺成整块手机屏（440×956 点）。录屏在片子里不是按原速连着放的：
// 停在一帧上等手指、点下去才往后走，所以这里按「第几帧」取画面，哪一刻放哪一帧由场景算。
// top 是整幅画面往上挪多少（只露出其中一条时用）；h 不给就是整块屏高。
export const ClipFrame: React.FC<{ src: string; frame: number; top?: number; h?: number }> = ({ src, frame, top = 0, h = SH }) => (
  <Freeze frame={Math.max(0, Math.round(frame))}>
    <Video src={staticFile(src)} muted style={{ position: "absolute", left: 0, top, width: SW, height: h }} objectFit="fill" />
  </Freeze>
);

/** 只有一帧的画面（封面）里取录屏的第 frame 帧：Freeze 取不到画面时长以外的帧，所以让片段从那一帧起放，画面自己停在第 0 帧 */
export const ClipStill: React.FC<{ src: string; frame: number; top?: number; h?: number }> = ({ src, frame, top = 0, h = SH }) => (
  <Video src={staticFile(src)} trimBefore={Math.round(frame)} muted style={{ position: "absolute", left: 0, top, width: SW, height: h }} objectFit="fill" />
);
