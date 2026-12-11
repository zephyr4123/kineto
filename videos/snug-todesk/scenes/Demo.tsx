// 第 11b 镜 实机演示字卡（第 121.5–128 拍，字落在第 122 拍），照镜头卡 text-as-mask：墨色底从下面斜着推满，压出四个超粗的「实机演示」，
// 字是一扇窗：停着时是干净的白字，吸气时白色褪掉，冲入时窗里透出下一镜亮着的三屏舞台；字下面一排三个要演的 App 图标。
// 停两秒左右，字吸一口气（缩到 0.965），然后指数冲入（对数空间 t^1.8，26 帧放大到 46 倍），原点钉在「实」字一笔的实心处，
// 窗里的舞台撑满全屏，正好是上手一镜的开场。字卡一共两秒多，承上（原生屏适配）启下（Claude Code、Safari、ChatGPT），
// 亮（原生屏适配）→ 暗（字卡）→ 亮（上手）。
// 参照 video-shotcraft demos/opening/text-as-mask（Apache-2.0）：原版用 data URL 的 SVG 当 mask-image，那样用不了片子注册的字体，
// 这里改成页面内的 SVG clipPath，字形和别处一样是思源黑体。
import { AbsoluteFill } from "remotion";
import { assets } from "../assets.gen";
import { Ambient } from "../components/ambient";
import { AppIcon } from "../components/appicon";
import { useG } from "../components/planes";
import { EASE, mix, ramp } from "../components/shotcraft";
import { B, beat, C, H, SANS } from "../theme";
import { T } from "../edl";
import type { Cue } from "../components/sfx";

/** 字落定在第 122 拍（军鼓） */
const WORD = beat(B.demo);
const WORD_IN = WORD - 14;
export const DEMO_FROM = WORD - 30;
export const DEMO_LEN = T.claude + 4 - DEMO_FROM;
/** 冲入在上手一镜第一拍前 4 帧收完 */
const RUSH1 = T.claude - 4;
const RUSH0 = RUSH1 - 26;
const BREATH = RUSH0 - 12;
const MAX_S = 46;

const TEXT = "实机演示";
const FS = 236;
const BASE_Y = 1010;
/** 放大原点：「机」字左边那一竖的实心处，离画面中线近、冲进去不歪（渲一帧做距离变换量出来的，换字或字号要重量） */
export const ORIGIN = { x: 351, y: 873 };
const ICONS = [assets.iconClaude, assets.iconSafari, assets.iconChatgpt] as const;

/** 字形窗的缩放：入场 1.08 → 1，吸气到 0.965，再指数冲到 46 倍 */
const wordScale = (g: number) => {
  const land = mix(1.08, 1, ramp(g, WORD_IN, 16, EASE.snappy));
  const breath = mix(1, 0.965, ramp(g, BREATH, 12, EASE.smooth));
  const rush = ramp(g, RUSH0, RUSH1 - RUSH0, EASE.linear);
  return land * breath * Math.exp(Math.log(MAX_S / 0.965) * rush ** 1.8);
};

/** 字卡的底：墨色从下往上斜着推满（上一镜是亮的，这里压暗，下一镜又亮），再加图标一排 */
export const DemoCard: React.FC = () => {
  const g = useG(DEMO_FROM);
  const icons = (k: number) => ramp(g, WORD + 6 + k * 5, 22, EASE.overshoot) * (1 - ramp(g, BREATH, 12, EASE.exit));
  const rise = ramp(g, DEMO_FROM, 22, EASE.snappy);
  const edge = mix(H + 160, -160, rise);
  return (
    <AbsoluteFill style={{ background: C.ink, clipPath: rise < 1 ? `polygon(0 ${(edge + 140).toFixed(1)}px, 100% ${(edge - 140).toFixed(1)}px, 100% 100%, 0 100%)` : undefined }}>
      <Ambient g={g} t0={DEMO_FROM} tone="ink" angle={24} on={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: BASE_Y + 110, display: "flex", justifyContent: "center", gap: 64 }}>
        {ICONS.map((src, k) => (
          <AppIcon key={src} src={src} size={120} style={{ opacity: Math.min(1, icons(k) * 2), transform: `translateY(${mix(40, 0, icons(k)).toFixed(1)}px) scale(${mix(0.6, 1, icons(k)).toFixed(3)})` }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/**
 * 包在上手一镜外面：冲入结束前，只在「实机演示」四个字里面看得到它，染成深蓝；冲入最后几帧整幅不裁切的画面淡进来补齐字缝。
 * from 是被包的场景从成片第几帧起（它自己的 Sequence 起点）
 */
export const DemoMask: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const g = useG(from);
  const s = wordScale(g);
  const masked = g < RUSH1;
  const appear = ramp(g, WORD_IN, 10, EASE.out);
  const solid = 1 - ramp(g, BREATH + 2, RUSH0 + 10 - BREATH - 2, EASE.smooth);
  // 冲入最后几帧：从原点长出一个圆并进裁切区，补齐字缝
  const fillR = ramp(g, RUSH1 - 10, 10, EASE.inCubic) * 2300;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <clipPath id="demo-word" clipPathUnits="userSpaceOnUse">
            <text
              x={540}
              y={BASE_Y}
              textAnchor="middle"
              fontFamily={SANS}
              fontWeight={900}
              fontSize={FS}
              letterSpacing="0.04em"
              transform={`translate(${ORIGIN.x} ${ORIGIN.y}) scale(${s.toFixed(5)}) translate(${-ORIGIN.x} ${-ORIGIN.y})`}
            >
              {TEXT}
            </text>
            {fillR > 0 ? <circle cx={ORIGIN.x} cy={ORIGIN.y} r={fillR} /> : null}
          </clipPath>
        </defs>
      </svg>
      <AbsoluteFill style={{ clipPath: masked ? "url(#demo-word)" : undefined, opacity: masked ? appear : 1 }}>
        {/* 舞台自己不画底（底在成片最下层），透过字形窗时要自带一层瓷白 */}
        <AbsoluteFill style={{ background: C.paper }} />
        {children}
        {/* 字停着的时候是干净的白字：舞台上手机的边框、黑屏透在字里像穿帮（主人看第四版：「咋溢出来了」）。
            吸气那一下白色褪掉，冲进去时字里才透出舞台 */}
        {solid > 0 ? <AbsoluteFill style={{ background: "linear-gradient(180deg, #FFFFFF 40%, #E4FAFB 100%)", opacity: solid }} /> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 字压上来一记闷响、图标三声轻弹、吸气后冲入一声嗖 */
export const DEMO_SFX: readonly Cue[] = [
  { at: WORD, src: "sfxThump", vol: 0.6 },
  ...[0, 1, 2].map((k): Cue => ({ at: WORD + 10 + k * 5, src: "sfxPop", vol: 0.45 })),
  { at: RUSH0 + 6, src: "sfxWhoosh", vol: 0.5 },
];
