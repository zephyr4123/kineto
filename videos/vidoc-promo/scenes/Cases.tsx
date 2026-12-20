// 段 3 · 四幕真实左右对照展映（影院暗场 · 各放真实原声）
import React from "react";
import { assets } from "../assets.gen";
import { CasePlayer, type CaseSpec } from "../components/CasePlayer";
import { AUDIO_GAIN, CASE_DUR } from "../theme";

const CASE1_SPEC: CaseSpec = {
  index: "01",
  title: "紫禁城 · 国风 2D 动作动画",
  subtitle: "11 镜逐帧拆解 · 4 处黑白冲击帧 · 局部补拍精修",
  agent: "antigravity",
  leftTag: "原片",
  leftCredit: "抖音 @一方禁行X",
  rightTag: "复刻",
  rightCredit: "vidoc + 可灵 4.5 + FFmpeg",
  durationLabel: "0:28.5–0:45.1 · 16.6s 终局高潮",
  src: assets.case1,
  startSec: 28.54,
  clipFrames: CASE_DUR.case1Clip,
  gain: AUDIO_GAIN.case1,
  angle: -10,
};

const CASE2_SPEC: CaseSpec = {
  index: "02",
  title: "战地 1 · 最后攻势",
  subtitle: "130 BPM 踩拍快切 · 三格无畏舰 · 斜劈巨兽坦克",
  agent: "claude",
  leftTag: "原片",
  leftCredit: "抖音 @超级无敌权限大王",
  rightTag: "复刻",
  rightCredit: "vidoc + 可灵 4.5 + 代码剪辑",
  extraNote: "人声取自原片",
  durationLabel: "0:14.8–0:34.1 · 19.3s 完整高燃段",
  src: assets.case2,
  startSec: 14.75,
  clipFrames: CASE_DUR.case2Clip,
  gain: AUDIO_GAIN.case2,
  angle: -15,
};

const CASE3_SPEC: CaseSpec = {
  index: "03",
  title: "大远征 · 蒙版卡点",
  subtitle: "180 BPM · 15 幅原画 · 4 种蒙版拼法逐拍贴合",
  agent: "claude",
  leftTag: "原片",
  leftCredit: "抖音 @大贤者贝利萨留考尔",
  rightTag: "复刻",
  rightCredit: "vidoc + 可灵 4.5 + 按拍对齐",
  durationLabel: "10.8s 全片完整播放",
  src: assets.case3,
  startSec: 0,
  clipFrames: CASE_DUR.case3Clip,
  gain: AUDIO_GAIN.case3,
  angle: -8,
};

const CASE4_SPEC: CaseSpec = {
  index: "04",
  title: "冰与熔 · 原创科幻新作",
  subtitle: "借鉴高密剪辑手法 · 重构 44 镜原创主题",
  agent: "claude",
  leftTag: "参考手法",
  leftCredit: "抖音 @一帧宇宙",
  rightTag: "原创 44 镜新作",
  rightCredit: "vidoc + 可灵 4.5 + kineto",
  durationLabel: "21.0s 全片完整播放",
  src: assets.case4,
  startSec: 0,
  clipFrames: CASE_DUR.case4Clip,
  gain: AUDIO_GAIN.case4,
  hardEnd: true,
  angle: -13,
};

export const Case1: React.FC = () => <CasePlayer spec={CASE1_SPEC} />;
export const Case2: React.FC = () => <CasePlayer spec={CASE2_SPEC} />;
export const Case3: React.FC = () => <CasePlayer spec={CASE3_SPEC} />;
export const Case4: React.FC = () => <CasePlayer spec={CASE4_SPEC} />;
