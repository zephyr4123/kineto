import { AbsoluteFill } from "remotion";
import { MORPH } from "../components/brand";
import { T } from "../theme";

// 下载（J2）：占位，画面待做。
export const CHART_FROM = MORPH.from;
export const CHART_LEN = T.connect + 20 - CHART_FROM;

export const Chart: React.FC = () => <AbsoluteFill />;
