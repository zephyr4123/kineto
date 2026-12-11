// 第 8 镜 年末限免（第 64–68 拍）：七个限免功能排成一列锁着的条，锁一个接一个弹开（锁梁抬起、绕右脚转开），
// 条随之填成品牌蓝、轻轻一弹——不看字也知道「解锁了」。节拍借 wall-reveal-moves 的逐格错峰（亮场改写），
// 「词槽轮换」一拍要 0.7 秒、七项放不下，所以不用（见 storyboard「定下的取舍」）。
// 退场由下一场（移动端外接键鼠）的斜切边带走，见 Keys.tsx。
// 功能名照 ToDesk《年末送福利：部分会员功能限时免费体验！》原话（brief C4），发片当天要重查；
// 「60 帧试用」是定稿后 ToDesk 对接人要求加的。
import { AbsoluteFill } from "remotion";
import { Ambient } from "../components/ambient";
import { useG } from "../components/planes";
import { EASE, mix, ramp, softShadow } from "../components/shotcraft";
import { B, beat, C, SANS } from "../theme";
import type { Cue } from "../components/sfx";

export const UNLOCK_FROM = beat(B.unlock) - 4;
export const UNLOCK_LEN = beat(B.keys) + 40 - UNLOCK_FROM;

const ITEMS = ["多屏控多屏", "虚拟屏", "隐私屏", "关闭被控显示器", "真彩模式", "HDR 模式", "60 帧试用"];
const U0 = beat(B.unlock) + 14;
const STEP = 9;

const Lock: React.FC<{ open: number; color: string }> = ({ open, color }) => (
  <svg width={64} height={76} viewBox="0 0 32 38" style={{ overflow: "visible" }}>
    <g transform={`translate(0 ${(-5 * open).toFixed(2)}) rotate(${(-38 * open).toFixed(2)} 24 15)`}>
      <path d="M8 16V10.5a8 8 0 0 1 16 0V16" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
    </g>
    <rect x={3} y={15} width={26} height={21} rx={5} fill={color} />
  </svg>
);

export const Unlock: React.FC = () => {
  const g = useG(UNLOCK_FROM);
  return (
    <AbsoluteFill style={{ background: C.cyan }}>
      <Ambient g={g} t0={UNLOCK_FROM} tone="cyan" angle={-38} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 136, color: C.ink, letterSpacing: "0.06em", paddingLeft: "0.06em" }}>年末限免</div>
      {ITEMS.map((name, k) => {
        const at = U0 + k * STEP;
        const open = ramp(g, at, 14, EASE.outBack);
        const fill = ramp(g, at + 4, 10, EASE.out);
        const pop = g >= at + 4 && g < at + 22 ? 1 + 0.05 * Math.sin(((g - at - 4) / 18) * Math.PI) : 1;
        const enter = ramp(g, UNLOCK_FROM + k * 3, 24, EASE.out);
        return (
          <div
            key={name}
            style={{
              position: "absolute",
              left: 130,
              width: 820,
              top: 500 + k * 158,
              height: 128,
              borderRadius: 30,
              background: fill > 0.5 ? C.blue : "#FFFFFF",
              boxShadow: softShadow(10 + 8 * fill, { color: "#003a40", strength: 0.9 }),
              display: "flex",
              alignItems: "center",
              gap: 34,
              paddingLeft: 48,
              boxSizing: "border-box",
              transform: `translateX(${mix(60, 0, enter).toFixed(1)}px) scale(${pop.toFixed(4)})`,
              opacity: enter,
            }}
          >
            <Lock open={open} color={fill > 0.5 ? "#FFFFFF" : C.ink} />
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, color: fill > 0.5 ? "#FFFFFF" : C.ink }}>{name}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 七把锁逐个弹开，一把一声 */
export const UNLOCK_SFX: readonly Cue[] = ITEMS.map((_, k): Cue => ({ at: U0 + k * STEP + 2, src: "sfxUnlock", vol: 0.55 }));
