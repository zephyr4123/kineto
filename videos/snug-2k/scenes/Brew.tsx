import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, clamp, Field, headStyle, monoStyle, prog } from "../components/kit";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";

// 镜21 Homebrew 官方收录（范式 row-embed）。整页像一张纸从下面推上来盖住日期轴。
// 左边是 homebrew-cask 里按字母排的软件列表：snowhush 和 soapui 之间先让出一行，snug.rb 从上方落下、放平、嵌进去，
// 底边亮一道细缝；右边随后滑进 Homebrew 官网上 Snug 的页面，安装命令那一行被框住。

export const BREW_FROM = beat(B.brew);
export const BREW_LEN = beat(B.k2000 + 0.8) - BREW_FROM;
const L = (b: number) => beat(B.brew + b) - BREW_FROM;

// 列表截图 640×1160（2 倍图），snug.rb 那一行在 708–778
const LIST_W = 640;
const LIST_H = 1160;
const ROW_TOP = 708;
const ROW_H = 70;
const K = 1.1; // 显示倍率（不超过 1.3）
const WIN = { x: 130, y: 190, w: LIST_W * K, h: 760 };
const VIEW_TOP = ROW_TOP + ROW_H / 2 - WIN.h / K / 2; // 窗口里看到的列表从这一行开始

// 官网页截图 1400×1040，安装命令那一行
const FORM = { w: 1400, h: 1040, cmd: [16, 700, 840, 80] as const };
const FK = 0.68;
const FWIN = { x: 900, y: 196 };

const Slice: React.FC<{ y0: number; y1: number; dy: number }> = ({ y0, y1, dy }) => (
  <div style={{ position: "absolute", left: 0, top: (y0 - VIEW_TOP) * K + dy, width: LIST_W * K, height: (y1 - y0) * K, overflow: "hidden" }}>
    <Img src={staticFile(assets.brewList)} style={{ position: "absolute", left: 0, top: -y0 * K, width: LIST_W * K, height: LIST_H * K, maxWidth: "none" }} />
  </div>
);

export const Brew: React.FC = () => {
  const f = useCurrentFrame();
  // 进场：一张纸从下往上推，圆角收平
  const sheet = prog(f, 0, L(0.75), Easing.bezier(0.6, 0, 0.12, 1));
  const head = prog(f, L(0.5), L(1));
  // 让出一行 → 落下 → 嵌入
  const gap = prog(f, L(0.55), L(0.85), Easing.inOut(Easing.cubic));
  const fall = prog(f, L(0.7), L(1.12), Easing.in(Easing.quad));
  const land = L(1.12);
  const settle = spring({ frame: f - land, fps: FPS, config: { damping: 11, stiffness: 260 } });
  const seam = prog(f, land, land + 16, Easing.out(Easing.cubic));
  const seamFade = 1 - prog(f, land + 14, land + 34);
  const rowY = (ROW_TOP - VIEW_TOP) * K;
  const fallY = interpolate(fall, [0, 1], [-560, 0]);
  const press = f >= land ? interpolate(settle, [0, 1], [0.97, 1]) : 1;
  const tilt = interpolate(fall, [0, 1], [-7, 0]);
  const lift = 1 - fall;
  // 官网页
  const form = prog(f, L(1.35), L(1.9), Easing.bezier(0.2, 0, 0, 1));
  const lock = prog(f, L(1.85), L(2.15), Easing.out(Easing.back(2)));

  return (
    <AbsoluteFill
      style={{
        transform: `translateY(${(1 - sheet) * 1080}px) scale(${interpolate(sheet, [0, 1], [0.92, 1])})`,
        borderRadius: (1 - sheet) * 56,
        overflow: "hidden",
        boxShadow: `0 -40px 80px ${alpha(RAMP.blue[9], 0.3 * (1 - sheet))}`,
      }}
    >
      <Field role="outreach" frame={f} motif="package" seed={67} tilt={-4} />
      <div style={{ position: "absolute", left: 150, top: 78, display: "flex", alignItems: "baseline", gap: 24, opacity: head }}>
        <div style={{ ...headStyle(56, INK, 900) }}>Homebrew 官方收录</div>
        <div style={{ ...monoStyle(30, RAMP.blue[7], 700) }}>12-13</div>
      </div>

      {/* 左：软件列表 */}
      <div style={{ position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 24, background: "#FFFFFF", border: `1px solid ${RAMP.neutral[6]}`, boxShadow: `0 30px 60px -30px ${alpha(RAMP.blue[9], 0.45)}`, overflow: "hidden" }}>
        <Slice y0={VIEW_TOP - 10} y1={ROW_TOP} dy={0} />
        <Slice y0={ROW_TOP + ROW_H} y1={LIST_H} dy={(gap - 1) * ROW_H * K} />
        {/* 底边的细缝 */}
        {seam > 0 ? (
          <div style={{ position: "absolute", left: 0, top: rowY + ROW_H * K - 2, width: WIN.w * seam, height: 3, background: MAIN.outreach, opacity: seamFade }} />
        ) : null}
        {/* 上下渐隐，看出是一长列 */}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #FFFFFF 0%, transparent 16%, transparent 84%, #FFFFFF 100%)` }} />
      </div>
      {/* 落下的那一行：画在窗口外层，落下时可以越出窗口 */}
      {fall > 0 ? (
        <div
          style={{
            position: "absolute",
            left: WIN.x,
            top: WIN.y + rowY + fallY,
            width: WIN.w,
            height: ROW_H * K,
            transform: `rotate(${tilt}deg) scale(${(1 + lift * 0.08) * press})`,
            transformOrigin: "50% 50%",
            borderRadius: 14,
            overflow: "hidden",
            boxShadow: `0 ${10 + lift * 40}px ${20 + lift * 50}px -12px ${alpha(RAMP.blue[9], 0.25 + lift * 0.3)}`,
          }}
        >
          <Img src={staticFile(assets.brewList)} style={{ position: "absolute", left: 0, top: -ROW_TOP * K, width: LIST_W * K, height: LIST_H * K, maxWidth: "none" }} />
        </div>
      ) : null}

      {/* 右：官网上 Snug 的页面 */}
      <div
        style={{
          position: "absolute",
          left: FWIN.x,
          top: FWIN.y,
          width: FORM.w * FK,
          height: FORM.h * FK,
          borderRadius: 24,
          overflow: "hidden",
          boxShadow: `0 40px 80px -30px ${alpha(INK, 0.55)}`,
          transform: `translateX(${(1 - form) * 900}px) rotate(${(1 - form) * 6}deg)`,
          opacity: interpolate(form, [0, 0.3], [0, 1], clamp),
        }}
      >
        <Img src={staticFile(assets.brewFormulae)} style={{ width: FORM.w * FK, height: FORM.h * FK, display: "block" }} />
        <div
          style={{
            position: "absolute",
            left: FORM.cmd[0] * FK - 8,
            top: FORM.cmd[1] * FK - 6,
            width: FORM.cmd[2] * FK + 16,
            height: FORM.cmd[3] * FK + 12,
            borderRadius: 12,
            border: `4px solid ${RAMP.yellow[2]}`,
            opacity: lock,
            transform: `scale(${interpolate(lock, [0, 1], [1.08, 1])})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
