import { assets } from "./assets.gen";
import { beat, FPS, KICKS } from "./theme";

// 音效只跟着看得见的动作走，压在配乐下面；配乐已经很满的段落里更轻。
// at 是动作最重的那一拍，peak 是音效里最响处距开头的秒数。

/** 配乐母带峰值 −1.2 dB，收一点给音效留余量 */
export const SCORE_GAIN = 0.79;

type Cue = { src: string; at: number; peak: number; gain: number };
const cue = (src: string, peak: number, normal: number, trim = 1) => (at: number, gain = normal): Cue => ({ src, at, peak, gain: gain * trim });
/** 笔刷与短掠是沙沙的噪声，配乐高频稀薄处很刺耳：素材已削去高频，这里再整体压低 */
const HUSH = 0.42;
/** 蝴蝶落下、掠过、长掠、颜料由短到宽的一笔、水滴、重物落地 */
const dab = cue(assets.dab, 0.01, 0.3), whoosh = cue(assets.whoosh, 0.216, 0.28, 0.65), swish = cue(assets.whooshShort, 0.204, 0.18, 0.6), sweep = cue(assets.whooshLong, 0.946, 0.46, 0.7);
const flick = cue(assets.brushShort, 0, 0.17, HUSH), stroke = cue(assets.brushMid, 0, 0.22, HUSH), long = cue(assets.brushLong, 0, 0.26, HUSH), broad = cue(assets.brushWide, 0, 0.32, HUSH), drop = cue(assets.drop, 0.016, 0.2), thump = cue(assets.thump, 0.19, 0.3);
const K = KICKS;

const CUES: Cue[] = [
  // 睁眼：缝上两道水波，蝴蝶起飞，眼睛全睁，五次换冰与火，飞进去
  flick(1, 0.06), flick(2, 0.08), broad(4.55, 0.34), swish(2.8, 0.05),
  ...[7, 8, 10, 12, 14].map((t) => dab(t, 0.2)), sweep(15.85, 0.6),
  // 天马与五个数字
  whoosh(16.6, 0.3), ...[20, 23, 25, 27, 29].map((t) => dab(t, 0.34)), thump(28, 0.34), broad(31.45, 0.3),
  // Kineto：碰手，拉出胶片，一格格飞过，开炮
  stroke(32.2, 0.24), dab(33, 0.38), long(33.2, 0.14), dab(36, 0.3), whoosh(36.7, 0.34), ...[38, 39, 40, 41, 42, 43, 44].map((t) => flick(t - 0.35, 0.26)), dab(45.3, 0.34), thump(46.1, 0.42), sweep(47.5, 0.46),
  // Snug：按亮屏幕，立柱落成，拨两下，换四幅天地，抽走红布
  dab(50, 0.38), broad(50.3, 0.26), thump(51.5, 0.26), ...[52.6, 53.6].map((t) => flick(t, 0.2)), ...[55, 57, 59, 61].flatMap((t) => [dab(t, 0.32), swish(t + 0.1, 0.24)]), sweep(63.55, 0.5),
  // Speakmore：一声一片碎布，弹走，缝上，流进电脑，三条长幅，翻身
  ...[K[0], K[0] + 0.38, K[1], K[2], K[3], K[4], K[5]].map((t) => flick(t, 0.34)), dab(70.95, 0.22), dab(71.21, 0.22), swish(71.4, 0.2), dab(71.5, 0.24), dab(71.62, 0.24), dab(K[7], 0.36), stroke(K[7] + 0.1, 0.24), long(K[10] + 0.1, 0.24), ...[K[12], K[13], K[14]].map((t) => stroke(t, 0.24)), sweep(80, 0.36),
  // Vidoc：翻出水面，指尖四次碰水，剥成一墙，抽出一张，排成一条，走进网站
  whoosh(81.9, 0.16), ...[K[21], K[23], K[25], K[27]].map((t) => drop(t, 0.3)), dab(K[29], 0.36), broad(K[29] + 0.05, 0.3), dab(K[31], 0.34), swish(K[31] + 0.2, 0.2), dab(K[33], 0.34), whoosh(K[33] + 0.45, 0.2), sweep(95.4, 0.46),
  // 网站：上推两下，七次飞进屏里
  flick(96.65, 0.34), ...[98, 100, 102, 104, 106, 108].flatMap((t) => [dab(t, 0.3), whoosh(t + 0.6, 0.3)]), dab(110.5, 0.3), whoosh(111.25, 0.26),
  // 影片环：一拍落一幅，升到圈外，扎进天空
  ...Array.from({ length: 12 }, (_, i) => dab(112 + i, 0.26)), ...Array.from({ length: 4 }, (_, i) => dab(124 + i * 0.5, 0.26)), whoosh(126.5, 0.32), sweep(127.95, 0.46),
  // 点着字母往前飞，聚拢
  ...Array.from({ length: 12 }, (_, i) => dab(129 + i, 0.3)), whoosh(140.75, 0.32), swish(141.6, 0.2),
  // 缩进瞳孔，合眼；抹出地址条，弹出按钮，按下，眼皮睁开
  thump(144, 0.3), sweep(144.75, 0.5), broad(146.75, 0.22), stroke(147.15, 0.2), dab(148.1, 0.2), dab(149.5, 0.32), whoosh(149.95, 0.3),
  // 网站往下滚，点开影片；退成笔记本，举起手机，拨一下，地址条回来；落在按钮上，网站回到首页
  swish(150.95, 0.16), dab(152.25, 0.26), sweep(154.1, 0.32), swish(154.6, 0.16), stroke(155.05, 0.12), dab(155.6, 0.18), flick(155.7, 0.14), dab(157.5, 0.2), drop(157.52, 0.18), swish(158.95, 0.08), drop(160.25, 0.1),
];

export const SOUNDS = CUES.map((c) => ({ src: c.src, gain: c.gain, from: Math.max(0, beat(c.at) - Math.round(c.peak * FPS)) }));
