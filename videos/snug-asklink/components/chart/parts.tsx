import { Easing, interpolate } from "remotion";
import { backOut, clamp, mix, outExpo, prog, punch } from "../../../../engine/motion";
import { C, DISPLAY, SANS } from "../../theme";
import { CARD, COL, PILL_W, PILLS, ROW, lerp } from "./layout";

// 榜单卡片上的零件。都按画面坐标摆（卡片里面有一层和画面一样大的画布），
// 所以卡片的外框怎么长、怎么变形，里面的东西都不跟着跑。

const PILL_BG = "rgba(63,85,255,0.11)";
const HAIR = "rgba(21,18,46,0.07)";

/** 前四行的图标：不画别家的标志，只放一块中性的圆角色块（各行色调略有不同，免得像一排占位符） */
const TINTS = [
  ["#ECEEF7", "#D6DAEC"],
  ["#EFECF8", "#DCD6EE"],
  ["#E8F1F2", "#D2E1E4"],
  ["#F3ECF2", "#E3D7E2"],
] as const;

/** 「获取」胶囊（列表里前四行用的，不会动） */
const GetPill: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div
    style={{
      position: "absolute",
      left: x - COL.getW / 2,
      top: y - COL.getH / 2,
      width: COL.getW,
      height: COL.getH,
      borderRadius: COL.getH,
      background: PILL_BG,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: SANS,
      fontWeight: 700,
      fontSize: 30,
      color: C.indigo,
    }}
  >
    获取
  </div>
);

/**
 * 列表里的一行（前四行）。top 是这一行的顶，enter 是落位的进度（带回弹，可以略超过 1），
 * fold 是筛选之后收起的进度：整行像一页纸绕着上边往后折过去，折完不占地方
 */
export const Row: React.FC<{ i: number; name: string; top: number; enter: number; fold: number }> = ({ i, name, top, enter, fold }) => {
  if (enter <= 0 || fold >= 1) return null;
  const mid = ROW / 2;
  const [a, b] = TINTS[i];
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height: ROW, opacity: Math.min(1, enter * 1.6), transform: `translateY(${(1 - enter) * 44}px) scale(${0.94 + 0.06 * enter})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `perspective(1500px) rotateX(${-90 * fold}deg)`, opacity: 1 - fold ** 2.4, filter: `brightness(${1 - 0.22 * fold})` }}>
        <div style={{ position: "absolute", left: COL.rank - 40, top: mid - 30, width: 80, height: 60, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, color: C.mute }}>
          {i + 1}
        </div>
        <div
          style={{
            position: "absolute",
            left: COL.icon - COL.iconS / 2,
            top: mid - COL.iconS / 2,
            width: COL.iconS,
            height: COL.iconS,
            borderRadius: COL.iconS * 0.225,
            background: `linear-gradient(145deg, ${a}, ${b})`,
            boxShadow: "inset 0 1.5px 0 rgba(255,255,255,0.8), 0 4px 10px rgba(21,18,46,0.06)",
          }}
        />
        <div style={{ position: "absolute", left: COL.text, top: mid - 46, height: 52, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.ink, whiteSpace: "nowrap" }}>{name}</div>
        <div style={{ position: "absolute", left: COL.text, top: mid + 22, width: [196, 148, 184, 164][i], height: 14, borderRadius: 7, background: "#E8E7F2" }} />
        <GetPill x={COL.get} y={mid} />
        <div style={{ position: "absolute", left: COL.text, top: ROW - 1, width: CARD.x + CARD.w - 48 - COL.text, height: 1.5, background: HAIR }} />
      </div>
    </div>
  );
};

/** 表头：窗口左上角三个圆点、「排行榜」、分类，右边是筛选条。y 是卡片的顶，show 是出场进度，picked 是选中从「全部」滑到「远控」的进度 */
export const Header: React.FC<{ y: number; show: number; picked: number }> = ({ y, show, picked }) => {
  const k = (d: number) => Math.min(1, Math.max(0, show * 1.5 - d));
  const pillX = PILLS.x + PILLS.pad + PILL_W * picked;
  // 滑过去的时候圆钮被拉长一点，到位再收回来
  const stretch = 1 + 0.22 * Math.sin(Math.min(1, picked) * Math.PI);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: CARD.x + 34 + i * 30, top: y + 28, width: 17, height: 17, borderRadius: "50%", background: "#E2E0EE", opacity: k(0) }} />
      ))}
      <div style={{ position: "absolute", left: CARD.x + 48, top: y + 66, fontFamily: SANS, fontWeight: 800, fontSize: 54, lineHeight: 1.1, color: C.ink, whiteSpace: "nowrap", opacity: k(0.1), transform: `translateY(${(1 - k(0.1)) * 16}px)` }}>排行榜</div>
      <div style={{ position: "absolute", left: CARD.x + 50, top: y + 136, fontFamily: SANS, fontWeight: 500, fontSize: 29, lineHeight: 1.1, color: C.ink2, whiteSpace: "nowrap", opacity: k(0.25), transform: `translateY(${(1 - k(0.25)) * 16}px)` }}>
        商务 · 免费 App
      </div>
      <div style={{ position: "absolute", left: PILLS.x, top: y + PILLS.y, width: PILLS.w, height: PILLS.h, borderRadius: PILLS.h, background: "#EEEDF7", boxShadow: "inset 0 1.5px 4px rgba(21,18,46,0.07)", opacity: k(0.4), transform: `scale(${0.9 + 0.1 * k(0.4)})` }}>
        <div
          style={{
            position: "absolute",
            left: pillX - PILLS.x,
            top: PILLS.pad,
            width: PILL_W,
            height: PILLS.h - PILLS.pad * 2,
            borderRadius: PILLS.h,
            background: mix(C.indigo, "#ffffff", picked),
            boxShadow: `0 3px 10px rgba(${picked > 0.5 ? "63,85,255" : "21,18,46"},${0.14 + 0.2 * picked})`,
            transform: `scaleX(${stretch})`,
          }}
        />
        {(["全部", "远控"] as const).map((label, i) => (
          <div
            key={label}
            style={{
              position: "absolute",
              left: PILLS.pad + PILL_W * i,
              top: PILLS.pad,
              width: PILL_W,
              height: PILLS.h - PILLS.pad * 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 29,
              color: i === 0 ? mix(C.ink2, C.ink, picked) : mix("#ffffff", C.ink2, picked),
            }}
          >
            {label}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: CARD.x + 48, top: y + 195, width: CARD.w - 96, height: 1.5, background: HAIR, opacity: k(0.4) }} />
    </>
  );
};

/** 第 5 行亮起时垫在下面的那块底：描边、淡淡的靛蓝。y 是这一行的中心，on 是亮起的进度 */
export const Glow: React.FC<{ y: number; on: number; scale: number }> = ({ y, on, scale }) =>
  on <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: CARD.x + 18,
        top: y - 72,
        width: CARD.w - 36,
        height: 144,
        borderRadius: 32,
        background: "rgba(63,85,255,0.07)",
        border: `3px solid ${C.indigo}`,
        boxShadow: "0 14px 40px rgba(63,85,255,0.22)",
        opacity: on,
        transform: `scale(${(0.95 + 0.05 * on) * scale})`,
      }}
    />
  );

const pour = Easing.bezier(0.35, 0, 0.3, 1);

/**
 * 连连控那一行的按钮，一路变过去：「获取」胶囊 → 点下去缩成一个圆、进度环走满 → 展开成实心的「打开」。
 * x、y 是中心，w、h 是胶囊的大小；tapAt 是点下去的那一帧，doneAt 是下载完的那一帧
 */
export const GetButton: React.FC<{ g: number; x: number; y: number; w: number; h: number; show: number; tapAt: number; doneAt: number }> = ({ g, x, y, w, h, show, tapAt, doneAt }) => {
  if (show <= 0) return null;
  const press = interpolate(g, [tapAt - 3, tapAt, tapAt + 5, tapAt + 10], [0, 1, 1, 0], clamp);
  const toRing = prog(g, tapAt + 3, 12, outExpo);
  const open = prog(g, doneAt, 16, backOut);
  const ring = toRing * (1 - prog(g, doneAt, 8, outExpo));
  const width = lerp(lerp(w, h, toRing), w, open);
  const p = interpolate(g, [tapAt + 12, doneAt], [0, 1], { ...clamp, easing: pour });
  const r = h / 2 - h * 0.07;
  const len = 2 * Math.PI * r;
  const filled = prog(g, doneAt, 10, outExpo);
  return (
    <div
      style={{
        position: "absolute",
        left: x - width / 2,
        top: y - h / 2,
        width,
        height: h,
        opacity: Math.min(1, show),
        transform: `scale(${(1 - 0.07 * press) * punch(g, doneAt + 2, 0.1, 20)})`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, borderRadius: h, background: PILL_BG, opacity: (1 - toRing) * (1 - filled) }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: h, background: C.indigo, opacity: filled, boxShadow: `0 ${h * 0.14}px ${h * 0.36}px rgba(63,85,255,${0.34 * filled})` }} />
      <svg width={h} height={h} viewBox={`0 0 ${h} ${h}`} style={{ position: "absolute", left: (width - h) / 2, top: 0, opacity: ring, transform: "rotate(-90deg)" }}>
        <circle cx={h / 2} cy={h / 2} r={r} fill="none" stroke="rgba(63,85,255,0.18)" strokeWidth={h * 0.085} />
        <circle cx={h / 2} cy={h / 2} r={r} fill="none" stroke={C.indigo} strokeWidth={h * 0.085} strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} />
      </svg>
      <div style={{ position: "absolute", left: width / 2 - h * 0.13, top: h * 0.37, width: h * 0.26, height: h * 0.26, borderRadius: h * 0.06, background: C.indigo, opacity: ring }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: h * 0.47, letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
        <span style={{ position: "absolute", color: C.indigo, opacity: 1 - prog(g, tapAt + 1, 6, outExpo) }}>获取</span>
        <span style={{ position: "absolute", color: "#fff", opacity: prog(g, doneAt + 4, 10, outExpo) }}>打开</span>
      </div>
    </div>
  );
};

const DIGITS = [5, 4, 3, 2, 1] as const;

/**
 * 连连控的名次：列表里是一个灰色的 5；筛选之后数字一格格滚到 1，身后长出一枚靛蓝的圆章，贴到图标的左上角。
 * x、y 是中心，size 是数字的字号，roll 是滚动的进度（0 是 5，1 是 1），badge 是圆章长出来的进度（带回弹）
 */
export const Rank: React.FC<{ x: number; y: number; size: number; roll: number; badge: number; opacity: number; scale: number }> = ({ x, y, size, roll, badge, opacity, scale }) => {
  if (opacity <= 0) return null;
  const line = size * 1.2;
  const disc = size * 1.62;
  const on = Math.min(1, Math.max(0, badge));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity, transform: `scale(${scale})` }}>
      <div
        style={{
          position: "absolute",
          left: -disc / 2,
          top: -disc / 2,
          width: disc,
          height: disc,
          borderRadius: "50%",
          background: `linear-gradient(150deg, ${C.indigo}, ${C.violet})`,
          border: `${size * 0.09}px solid #fff`,
          boxShadow: `0 ${size * 0.14}px ${size * 0.4}px rgba(63,85,255,0.42)`,
          opacity: Math.min(1, on * 1.6),
          transform: `scale(${badge})`,
        }}
      />
      <div style={{ position: "absolute", left: -size, top: -line / 2, width: size * 2, height: line, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${-roll * (DIGITS.length - 1) * line}px)` }}>
          {DIGITS.map((d) => (
            <div key={d} style={{ height: line, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1, color: mix("#ffffff", C.mute, on) }}>
              {d}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
