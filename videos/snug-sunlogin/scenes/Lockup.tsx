import { AbsoluteFill, Easing } from "remotion";
import { backOut, easeIn, outExpo, prog, punch } from "../../../engine/motion";
import { AppIcon, Cross, Wordmark } from "../components/brand";
import { useG } from "../components/stage";
import { C, NOTE, T, W } from "../theme";

// 开场：联合发布。Snug 的图标从左、向日葵的图标从右飞进来，各落在间奏的一记底鼓上（落位时身后亮起各自的品牌色，漾开一圈环），
// 中间长出一个乘号，两枚图标往中间靠一下；下面升起字标「Snug · 向日葵版」和一句「向日葵官方适配」。
// 下一记底鼓两枚图标向两边让开，手机从中间升上来（那是下一个场景）。

export const LOCKUP_FROM = 0;
export const LOCKUP_LEN = T.problem + 40;

// 两枚图标和字标的位置：落版回到同一个画面，所以导出给它用
export const Y = 770;
export const HALF_GAP = 218;
export const SIZE = 340;
export const NAME_TOP = 1016;

/** 落位时漾开的一圈环 */
const Ring: React.FC<{ g: number; at: number; x: number; color: string }> = ({ g, at, x, color }) => {
  const t = g - at;
  if (t < 0 || t > 40) return null;
  const k = Easing.out(Easing.cubic)(t / 40);
  const r = 136 + 160 * k;
  return <div style={{ position: "absolute", left: x - r, top: Y - r, width: r * 2, height: r * 2, borderRadius: r * 0.44, border: `${4 * (1 - k) + 0.5}px solid ${color}`, opacity: (1 - k) * 0.7 }} />;
};

/** 图标身后的一团品牌色的光 */
const Pool: React.FC<{ x: number; color: string; op: number }> = ({ x, color, op }) => (
  <div style={{ position: "absolute", left: x - 520, top: Y - 520, width: 1040, height: 1040, borderRadius: "50%", background: `radial-gradient(closest-side, ${color} 0%, transparent 100%)`, opacity: op }} />
);

export const Lockup: React.FC = () => {
  const g = useG(LOCKUP_FROM);
  const a = prog(g, T.snugLand - 20, 38, outExpo);
  const b = prog(g, T.sunLand - 20, 38, outExpo);
  // 乘号出来时两枚图标往中间靠一下再弹回
  const n = g - T.cross;
  const pull = n < 0 ? 0 : 16 * Math.exp(-n / 8);
  // 让开：下一记底鼓上向两边弹开（起步就快，赶在手机升到这个高度之前让出位置）
  const away = prog(g, T.problem - 3, 30, outExpo);
  const leave = prog(g, T.problem - 20, 18, easeIn);
  const ax = -260 + (W / 2 - HALF_GAP + 260) * a + pull - away * 760;
  const bx = W + 260 - (W / 2 - HALF_GAP + 260) * b - pull + away * 760;
  const cross = prog(g, T.cross - 4, 22, backOut) * (1 - prog(g, T.problem - 16, 12, easeIn));
  // 两团光：各自落位时亮起，乘号出来后淡成一片暖色，让开时收掉
  const warm = prog(g, T.cross, 40, outExpo);
  const lights = 1 - prog(g, T.problem - 10, 30, easeIn);
  return (
    <AbsoluteFill>
      <Pool x={W / 2 - HALF_GAP - 60} color="rgba(40,150,255,0.30)" op={a * (1 - 0.55 * warm) * lights} />
      <Pool x={W / 2 + HALF_GAP + 60} color="rgba(255,60,120,0.28)" op={b * (1 - 0.55 * warm) * lights} />
      <Pool x={W / 2} color="rgba(255,176,60,0.34)" op={warm * lights} />
      <Ring g={g} at={T.snugLand} x={W / 2 - HALF_GAP} color={C.blue} />
      <Ring g={g} at={T.sunLand} x={W / 2 + HALF_GAP} color={C.crimson} />
      <AppIcon brand="snug" x={ax} y={Y} size={SIZE} rot={(1 - a) * -26 - away * 14} scale={(0.76 + 0.24 * a) * punch(g, T.snugLand, 0.07, 18)} />
      <AppIcon brand="sunlogin" x={bx} y={Y} size={SIZE} rot={(1 - b) * 26 + away * 14} scale={(0.76 + 0.24 * b) * punch(g, T.sunLand, 0.07, 18)} />
      <Cross x={W / 2} y={Y} size={68} k={cross} op={Math.min(1, cross * 1.5)} />
      <div style={{ position: "absolute", left: 0, width: W, top: NAME_TOP, display: "flex", justifyContent: "center" }}>
        <Wordmark g={g} at={T.name - 8} note={NOTE} leave={leave} />
      </div>
    </AbsoluteFill>
  );
};
