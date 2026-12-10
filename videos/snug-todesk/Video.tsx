import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Brand, BRAND_FROM, BRAND_LEN } from "./scenes/Brand";
import { Open, OPEN_FROM, OPEN_LEN } from "./scenes/Open";
import { brandShift, Stats, STATS_FROM, STATS_LEN } from "./scenes/Stats";

// 成片时间线：只排场景。每个场景自己知道从成片第几帧起（*_FROM），相邻场景有重叠，转场由后一个场景盖住前一个来完成；
// 「顶出去」这种要动前一个场景的转场，由后一个场景给出位移函数，这里套在前一个场景外面。
export const Video: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#FAFBFD" }}>
      <Sequence name="开场" from={OPEN_FROM} durationInFrames={OPEN_LEN}>
        <Open />
      </Sequence>
      <Sequence name="国民级远控" from={BRAND_FROM} durationInFrames={BRAND_LEN}>
        <AbsoluteFill style={{ transform: `translateY(${-brandShift(g).toFixed(2)}px)` }}>
          <Brand />
        </AbsoluteFill>
      </Sequence>
      <Sequence name="三个数" from={STATS_FROM} durationInFrames={STATS_LEN}>
        <Stats />
      </Sequence>
    </AbsoluteFill>
  );
};
