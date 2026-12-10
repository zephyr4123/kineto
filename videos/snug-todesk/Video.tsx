import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Brand, BRAND_FROM, BRAND_LEN } from "./scenes/Brand";
import { Hands, HANDS_FROM, HANDS_LEN } from "./scenes/Hands";
import { Keys, KEYS_FROM, KEYS_LEN } from "./scenes/Keys";
import { Open, OPEN_FROM, OPEN_LEN } from "./scenes/Open";
import { Outro, OUTRO_FROM, OUTRO_LEN } from "./scenes/Outro";
import { Platform, PLATFORM_FROM, PLATFORM_LEN } from "./scenes/Platform";
import { Quad, QUAD_FROM, QUAD_LEN } from "./scenes/Quad";
import { brandShift, Stats, STATS_FROM, STATS_LEN } from "./scenes/Stats";
import { Snug, SNUG_FROM, SNUG_LEN } from "./scenes/Snug";
import { Unlock, UNLOCK_FROM, UNLOCK_LEN } from "./scenes/Unlock";

// 成片时间线：只排场景。每个场景自己知道从成片第几帧起（*_FROM），相邻场景有重叠，转场由后一个场景盖住前一个来完成；
// 「顶出去」这种要动前一个场景的转场，由后一个场景给出位移函数，这里套在前一个场景外面。
// 叠放顺序就是 JSX 顺序（后写的在上），年末限免排在四格下面：四格飞散时露出它。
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
      <Sequence name="全平台 → 扩展屏" from={PLATFORM_FROM} durationInFrames={PLATFORM_LEN}>
        <Platform />
      </Sequence>
      <Sequence name="年末限免" from={UNLOCK_FROM} durationInFrames={UNLOCK_LEN}>
        <Unlock />
      </Sequence>
      <Sequence name="四项免费" from={QUAD_FROM} durationInFrames={QUAD_LEN}>
        <Quad />
      </Sequence>
      <Sequence name="外设键鼠" from={KEYS_FROM} durationInFrames={KEYS_LEN}>
        <Keys />
      </Sequence>
      <Sequence name="转折 → 加上 Snug" from={SNUG_FROM} durationInFrames={SNUG_LEN}>
        <Snug />
      </Sequence>
      <Sequence name="上手" from={HANDS_FROM} durationInFrames={HANDS_LEN}>
        <Hands />
      </Sequence>
      <Sequence name="落版" from={OUTRO_FROM} durationInFrames={OUTRO_LEN}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
