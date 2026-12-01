import { Composition, Sequence } from "remotion";
import { CHART_FROM, CHART_LEN } from "./scenes/Chart";
import { MCP_FROM, MCP_LEN } from "./scenes/Mcp";
import { OPEN_FROM, OPEN_LEN } from "./scenes/Open";
import { FPS, H, W } from "./theme";
import { Video, VIDEO_FRAMES } from "./Video";

// 这条视频的全部 composition 都登记在这里：成片 + 每一步（可在 Studio 里单独预览）。
// id 写成字符串字面量，等于视频 id 或以 "<视频 id>-" 开头——`kineto check` 会校验。
// 各步之间是连着走位的，没有切点，所以「单独一步」就是成片时间线上的一个窗口：底、等式、前后搭进来的画面都和成片里一样。

/** 成片从第 from 帧起的一段 */
const windowOf = (from: number): React.FC => {
  const Window: React.FC = () => (
    <Sequence from={-from}>
      <Video />
    </Sequence>
  );
  return Window;
};

const OpenStep = windowOf(OPEN_FROM);
const ChartStep = windowOf(CHART_FROM);
const McpStep = windowOf(MCP_FROM);

export const Compositions: React.FC = () => {
  return (
    <>
      <Composition id="snug-asklink" component={Video} durationInFrames={VIDEO_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="snug-asklink-open" component={OpenStep} durationInFrames={OPEN_LEN} fps={FPS} width={W} height={H} />
      <Composition id="snug-asklink-chart" component={ChartStep} durationInFrames={CHART_LEN} fps={FPS} width={W} height={H} />
      <Composition id="snug-asklink-mcp" component={McpStep} durationInFrames={MCP_LEN} fps={FPS} width={W} height={H} />
    </>
  );
};
