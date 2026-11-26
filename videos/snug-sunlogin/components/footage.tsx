import { Video } from "@remotion/media";
import { staticFile } from "remotion";

// 素材片段：向日葵提供的实录裁出屏幕、逐帧高清化后编码成 30 帧/秒（片段里一帧 = 源素材 24 帧/秒的一帧，
// 所以原速播就是实录的 1.25 倍）。成片 60 帧：倍率 1 时片段每帧正好占两帧，倍率 2 时一帧对一帧，滚动不会忽快忽慢。

/** [场景里的起始帧, 时长, 片段里的起始帧, 倍率] */
export type Seg = readonly [at: number, len: number, clipFrame: number, rate: number];

/**
 * 时间映射：按 [成片帧, 片段帧] 的关键帧把片段切成几段，段内匀速。两个关键帧的片段帧相同 = 定格。
 * offset 是场景在成片里的起点，返回的段落起点是场景内的帧。
 */
export const retime = (keys: readonly (readonly [number, number])[], offset: number): Seg[] =>
  keys.slice(0, -1).flatMap(([f0, c0], i) => {
    const [f1, c1] = keys[i + 1];
    // 同一帧上的两个关键帧是跳接，不占时长
    if (f1 <= f0) return [];
    // 定格时也给一个极小的倍率（Video 不接受 0）；几百帧里走不到片段的一帧
    return [[f0 - offset, f1 - f0, c0, Math.max(0.002, ((c1 - c0) * 2) / (f1 - f0))] as const];
  });

/** 铺满父容器的一段素材 */
export const Footage: React.FC<{ src: string; segs: readonly Seg[] }> = ({ src, segs }) => (
  <>
    {segs.map(([from, len, clipFrame, rate]) => (
      <Video
        key={`${src}-${from}`}
        src={staticFile(src)}
        from={from}
        durationInFrames={len}
        // 落在片段帧的正中间取画面，不踩在两帧的交界上
        trimBefore={clipFrame * 2 + 0.5}
        playbackRate={rate}
        muted
        premountFor={30}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        objectFit="fill"
      />
    ))}
  </>
);
