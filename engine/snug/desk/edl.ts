import { RECORD_START, ROUGH } from "./footage";

// 剪辑表：把这份素材（footage.ts）排进一条片子。素材时间是粗剪里的秒数，三块屏同一条时间线，
// 三个文件按同一张表放，天然对齐。每条片子只写自己的段落（Act）：放哪几段素材、各占几秒；
// createEdl 把它换算成帧，再给出素材时间和片子帧之间来回换算的函数。场景里「卡在素材第几秒」的标注、
// 手指、角标都靠这几个函数对时，剪辑表一改它们跟着走，不用逐个改帧号。

/** 一段素材：[素材起, 素材止, 在片子里占几秒]。占的秒数比素材短就是加速；写 null 表示填满这个段落剩下的时间 */
export type Part = readonly [srcFrom: number, srcTo: number, seconds: number | null];

/**
 * 一个段落：在片子里从第几秒到第几秒，里面依次放哪几段素材。最后一段写 null 自动填满到段落的终点，
 * 所以只要段落的起止落在小节头上，段落之间的切换就都踩在拍子上。Mac 屏有变化的段（窗口飞走、飞回）应当原速。
 */
export type Act = { from: number; to: number; parts: readonly Part[] };

export type Segment = {
  /** 素材起止（粗剪里的秒） */
  src: readonly [number, number];
  /** 在片子里的起止（帧） */
  from: number;
  to: number;
  /** 相对粗剪的倍速 */
  rate: number;
};

export type Edl = {
  segments: readonly Segment[];
  /** 片子第 frame 帧放的是素材第几秒（素材开放之前算第一段的开头） */
  srcAt: (frame: number) => number;
  /** 素材第 t 秒在片子的第几帧（t 落在剪掉的地方时取下一段的开头） */
  at: (t: number) => number;
  /** 素材第 t 秒有没有放进片子（落在剪掉的地方就是 false） */
  inCut: (t: number) => boolean;
  /** 片子第 frame 帧相对真实时间快几倍（粗剪本身的倍速也乘进去） */
  speedAt: (frame: number) => number;
  /** 片子第 frame 帧对应录制时的墙上时间（秒，当天 0 点起），角标里的时钟用它 */
  clockAt: (frame: number) => number;
};

const build = (plan: readonly Act[], fps: number): Segment[] => {
  const out: Segment[] = [];
  for (const act of plan) {
    const fixed = act.parts.reduce((s, [, , d]) => s + (d ?? 0), 0);
    const fill = act.to - act.from - fixed;
    let t = act.from;
    for (const [a, b, d] of act.parts) {
      const dur = d ?? fill;
      const from = Math.round(t * fps);
      t += dur;
      const to = Math.round(t * fps);
      // 写死的秒数加起来超过了段落长度，null 那段就没有时间可填：倍速会算成无穷大或负数，画面只会莫名其妙地不动，在这里说清楚
      if (to <= from) {
        throw new Error(`createEdl：素材 ${a}–${b} 秒在片子里没有时长（段落 ${act.from}–${act.to} 秒，写死的各段共 ${fixed} 秒）`);
      }
      out.push({ src: [a, b], from, to, rate: ((b - a) * fps) / (to - from) });
    }
  }
  return out;
};

/** 粗剪第 t 秒落在粗剪表的哪一行 */
const roughAt = (t: number) => {
  let seg = ROUGH[0];
  for (const r of ROUGH) if (t >= r[3]) seg = r;
  return seg;
};

/** plan 里的 from / to 是秒，fps 是片子的帧率 */
export const createEdl = (plan: readonly Act[], fps: number): Edl => {
  const segments = build(plan, fps);
  if (segments.length === 0) throw new Error("createEdl：剪辑表是空的，至少要有一段素材");

  const srcAt = (frame: number) => {
    if (frame < segments[0].from) return segments[0].src[0];
    const s = segments.find((g) => frame >= g.from && frame < g.to) ?? segments[segments.length - 1];
    return s.src[0] + ((frame - s.from) * s.rate) / fps;
  };

  const at = (t: number) => {
    for (const s of segments) {
      if (t < s.src[0]) return s.from;
      if (t <= s.src[1]) return Math.round(s.from + ((t - s.src[0]) * fps) / s.rate);
    }
    return segments[segments.length - 1].to;
  };

  const inCut = (t: number) => segments.some((s) => t >= s.src[0] && t <= s.src[1]);

  const speedAt = (frame: number) => {
    const s = segments.find((g) => frame >= g.from && frame < g.to);
    if (!s) return 1;
    return s.rate * roughAt(srcAt(frame))[2];
  };

  const clockAt = (frame: number) => {
    const t = srcAt(frame);
    const [rawFrom, , speed, roughFrom] = roughAt(t);
    return RECORD_START + rawFrom + (t - roughFrom) * speed;
  };

  return { segments, srcAt, at, inCut, speedAt, clockAt };
};
