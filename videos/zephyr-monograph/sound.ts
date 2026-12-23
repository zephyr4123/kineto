import { assets } from "./assets.gen";
import { beat, FPS } from "./theme";

// 音效只跟着看得见的动作走，压在配乐下面；配乐已经很满的段落里更轻。
// at 是动作最重的那一拍，peak 是音效里最响处距开头的秒数。

/** 配乐母带峰值 −1.2 dB，收一点给音效留余量 */
export const SCORE_GAIN = 0.82;

type Cue = { src: string; at: number; peak: number; gain: number };
const dab = (at: number, gain = 0.3): Cue => ({ src: assets.dab, at, peak: 0.01, gain });
const whoosh = (at: number, gain = 0.2): Cue => ({ src: assets.whoosh, at, peak: 0.216, gain });
const swish = (at: number, gain = 0.2): Cue => ({ src: assets.whooshShort, at, peak: 0.204, gain });
const every = (n: number, f: (i: number) => Cue) => Array.from({ length: n }, (_, i) => f(i));

const CUES: Cue[] = [
  // 颜料：触点落下，一笔一笔
  dab(0.75, 0.36),
  { src: assets.brushLong, at: 1, peak: 0, gain: 0.28 },
  ...[4, 6].map((at) => ({ src: assets.brushMid, at, peak: 0, gain: 0.21 })),
  ...[8, 9, 10, 11].map((at) => ({ src: assets.brushShort, at, peak: 0, gain: 0.17 })),
  ...[12, 12.5, 13, 13.5, 14, 14.5].map((at) => ({ src: assets.brushShort, at, peak: 0, gain: 0.15 })),
  { src: assets.brushWide, at: 15.05, peak: 0, gain: 0.32 },
  // 天马：三次按下，钻进字母
  ...[24, 26, 28].map((at) => dab(at, 0.34)),
  whoosh(31.4, 0.34),
  // 翻面墙
  dab(33, 0.34),
  { src: assets.brushMid, at: 34.2, peak: 0, gain: 0.26 },
  { src: assets.brushMid, at: 37.9, peak: 0, gain: 0.26 },
  whoosh(47.6, 0.34),
  // 神殿：树长出来，叶子卷走
  dab(60, 0.36),
  { src: assets.whooshLong, at: 63.4, peak: 0.946, gain: 0.5 },
  // 飘带：捏住，一拉
  dab(67.2, 0.4),
  whoosh(69.1, 0.34),
  // 水面
  { src: assets.drop, at: 82, peak: 0.016, gain: 0.17 },
  { src: assets.drop, at: 83.5, peak: 0.016, gain: 0.14 },
  { src: assets.whooshLong, at: 89.7, peak: 0.946, gain: 0.5 },
  { src: assets.drop, at: 95.67, peak: 0.016, gain: 0.4 },
  // 网站：五次翻页，六部手机
  ...every(5, (i) => swish(97.1 + i * 1.86 + 1.98, 0.16)),
  ...every(6, (i) => dab(97.45 + i * 1.86, 0.26)),
  whoosh(107.15, 0.26),
  ...every(6, (i) => dab(109 + i * 0.5, 0.24)),
  // 影片作羽：点中一片，飞到眼前
  whoosh(111.85, 0.3),
  ...[117, 119, 121, 123].flatMap((at) => [dab(at, 0.28), swish(at + 0.4, 0.2)]),
  whoosh(127.7, 0.32),
  // 字母：每张一碰
  ...every(6, (i) => dab(129 + i * 2, 0.32)),
  ...every(5, (i) => swish(129.8 + i * 2, 0.18)),
  whoosh(140, 0.28),
  whoosh(143.8, 0.36),
  // 落版：挨个碰过去，最后落成网址里的点
  { src: assets.thump, at: 144, peak: 0.19, gain: 0.3 },
  ...every(6, (i) => dab(148.6 + i * 0.62, 0.17)),
  { src: assets.drop, at: 153.6, peak: 0.016, gain: 0.14 },
];

export const SOUNDS = CUES.map((c) => ({ src: c.src, gain: c.gain, from: Math.max(0, beat(c.at) - Math.round(c.peak * FPS)) }));
