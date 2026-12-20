import type React from "react";
import { TIMELINE } from "../theme";
import { Agents } from "./Agents";
import { AudioTimeline } from "./AudioTimeline";
import { Browse } from "./Browse";
import { Case1, Case2, Case3, Case4 } from "./Cases";
import { Flip } from "./Flip";
import { Frame } from "./Frame";
import { Loop } from "./Loop";
import { Open } from "./Open";
import { Outro } from "./Outro";
import { Pain } from "./Pain";

export type SceneEntry = {
  id: keyof typeof TIMELINE;
  name: string;
  from: number;
  len: number;
  C: React.FC;
};

export const SCENES: readonly SceneEntry[] = [
  { id: "open", name: "01 序 · 钩子亮题", ...TIMELINE.open, C: Open },
  { id: "pain", name: "02 痛点汇流", ...TIMELINE.pain, C: Pain },
  { id: "browse", name: "03 vidoc browse", ...TIMELINE.browse, C: Browse },
  { id: "frame", name: "04 vidoc frame", ...TIMELINE.frame, C: Frame },
  { id: "audio", name: "05 vidoc audio + speech", ...TIMELINE.audio, C: AudioTimeline },
  { id: "loop", name: "06 闭环复刻", ...TIMELINE.loop, C: Loop },
  { id: "flip", name: "07 亮转暗影院翻转", ...TIMELINE.flip, C: Flip },
  { id: "case1", name: "08 案例 01 紫禁城", ...TIMELINE.case1, C: Case1 },
  { id: "case2", name: "09 案例 02 战地 1", ...TIMELINE.case2, C: Case2 },
  { id: "case3", name: "10 案例 03 大远征", ...TIMELINE.case3, C: Case3 },
  { id: "case4", name: "11 案例 04 冰与熔", ...TIMELINE.case4, C: Case4 },
  { id: "agents", name: "12 尾段 Agent 生态中枢", ...TIMELINE.agents, C: Agents },
  { id: "outro", name: "13 尾段 点 Star 与落版", ...TIMELINE.outro, C: Outro },
];
