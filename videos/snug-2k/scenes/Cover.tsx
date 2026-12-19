import { AbsoluteFill, Img, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { alpha, AppIcon, Field, headStyle, Icon, metaStyle, numeralBox } from "../components/kit";
import { NUMERALS } from "../data/numerals";
import { INK, RAMP } from "../theme";

// 封面（横、竖各一张）。主题数字只讲一个：「2,000」，字形里填满点过 Star 的人的头像，和片子开场推进「0」之前那一幕同一个图形；
// 下面写明是 GitHub Star。上方是 Snug 的图标，名字在图标正下方。最下一行是 README 上的定位加「免费开源」（封面卖点取自 README 原话）。
// 底是全片同一种流光加星尘，定在一帧上。竖版把要紧的都放在中间 3:4 里：小红书、视频号的信息流按 3:4 裁。

type Layout = {
  w: number;
  h: number;
  /** 图标中心的纵坐标与图标大小 */
  logo: { y: number; size: number };
  /** 数字的字号与基线 */
  num: { size: number; base: number };
  /** 「GitHub Star」那一行的顶边与字号（在逗号的下伸之下：逗号伸到基线下 0.173 个字号） */
  star: { top: number; size: number };
  /** 定位那一行：顶边、字号、是否拆成两行 */
  tag: { top: number; size: number; split: boolean };
};

const LANDSCAPE: Layout = {
  w: 1920,
  h: 1080,
  logo: { y: 120, size: 120 },
  num: { size: 520, base: 664 },
  star: { top: 790, size: 68 },
  tag: { top: 916, size: 44, split: false },
};
const PORTRAIT: Layout = {
  w: 1080,
  h: 1920,
  logo: { y: 540, size: 176 },
  num: { size: 370, base: 1044 },
  star: { top: 1140, size: 80 },
  tag: { top: 1294, size: 54, split: true },
};

const TEXT = "2,000";

const Cover: React.FC<{ L: Layout }> = ({ L }) => {
  const box = numeralBox(TEXT, L.num.size);
  const k = L.num.size / NUMERALS.upm;
  const x0 = (L.w - box.width) / 2;
  const advs = [...TEXT].map((ch) => NUMERALS.glyphs[ch as keyof typeof NUMERALS.glyphs].adv * k);
  const xs = advs.map((_, i) => x0 + advs.slice(0, i).reduce((a, b) => a + b, 0));
  const top = L.num.base - box.baseline + box.capTop;
  const portrait = L.h > L.w;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* 底：横版直接铺；竖版把横版的底转 90° 铺满（星尘本来就各自转着角度） */}
      {portrait ? (
        <div style={{ position: "absolute", left: (L.w - 1920) / 2, top: (L.h - 1080) / 2, width: 1920, height: 1080, transform: "rotate(90deg)" }}>
          <Field role="star" frame={420} seed={11} tilt={-6} />
        </div>
      ) : (
        <Field role="star" frame={420} seed={11} tilt={-6} />
      )}

      {/* 图标，名字在正下方，加粗 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: L.logo.y - L.logo.size / 2, display: "flex", flexDirection: "column", alignItems: "center", gap: L.logo.size * 0.1 }}>
        <AppIcon name="snugIcon" size={L.logo.size} />
        <div style={{ ...metaStyle(L.logo.size * 0.44, INK, 700), lineHeight: 1 }}>Snug</div>
      </div>

      {/* 2,000：字形当遮罩，透出点过 Star 的人 */}
      <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 ${L.num.size * 0.04}px ${L.num.size * 0.05}px ${alpha(RAMP.yellow[8], 0.35)})` }}>
        <defs>
          <mask id={`cover-mask-${L.w}`} maskUnits="userSpaceOnUse" x={0} y={0} width={L.w} height={L.h}>
            <rect width={L.w} height={L.h} fill="#000" />
            {[...TEXT].map((ch, i) => (
              <path key={i} d={NUMERALS.glyphs[ch as keyof typeof NUMERALS.glyphs].d} fill="#FFF" transform={`translate(${xs[i]} ${L.num.base}) scale(${k} ${-k})`} />
            ))}
          </mask>
        </defs>
        <g mask={`url(#cover-mask-${L.w})`}>
          <rect x={x0} y={top} width={box.width} height={L.num.base - top} fill={INK} />
          <image href={staticFile(assets.mosaic)} x={x0 - 20} y={top - 20} width={box.width + 40} height={L.num.base - top + 40} preserveAspectRatio="xMidYMid slice" />
        </g>
        {/* 字形外沿一圈深色描边：缩成缩略图时，填满头像的笔画仍和底分得开 */}
        {[...TEXT].map((ch, i) => (
          <path
            key={i}
            d={NUMERALS.glyphs[ch as keyof typeof NUMERALS.glyphs].d}
            fill="none"
            stroke={INK}
            strokeWidth={(L.num.size * 0.012) / k}
            strokeLinejoin="round"
            transform={`translate(${xs[i]} ${L.num.base}) scale(${k} ${-k})`}
          />
        ))}
      </svg>
      {/* SVG 里的图 Remotion 不会等；放一个看不见的 Img 让渲染等它加载完 */}
      <Img src={staticFile(assets.mosaic)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />

      {/* 写明这是什么数 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: L.star.top, display: "flex", justifyContent: "center", alignItems: "center", gap: L.star.size * 0.3 }}>
        <Icon name="star-fill" size={L.star.size * 1.05} color={RAMP.yellow[3]} style={{ filter: `drop-shadow(0 4px 8px ${alpha(RAMP.yellow[7], 0.35)})` }} />
        <div style={{ ...headStyle(L.star.size, INK), whiteSpace: "nowrap" }}>GitHub Star</div>
      </div>

      {/* 定位（README 原话的短说法）与免费开源 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: L.tag.top,
          display: "flex",
          flexDirection: L.tag.split ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: L.tag.split ? L.tag.size * 0.5 : L.tag.size * 0.6,
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ ...headStyle(L.tag.size, RAMP.yellow[9]) }}>远程 Mac，任意设备原生级体验</div>
        {L.tag.split ? null : <div style={{ width: 8, height: 8, borderRadius: 4, background: RAMP.yellow[6] }} />}
        <div style={{ ...headStyle(L.tag.size, RAMP.yellow[9]) }}>免费开源</div>
      </div>
    </AbsoluteFill>
  );
};

export const CoverLandscape: React.FC = () => <Cover L={LANDSCAPE} />;
export const CoverPortrait: React.FC = () => <Cover L={PORTRAIT} />;
