import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, clamp, Field, Icon, inQuart, metaStyle, numeralBox, Numeral, outExpo, prog, shadow } from "../components/kit";
import { NUMERALS } from "../data/numerals";
import { B, beat, FPS, INK, MAIN, RAMP, UI } from "../theme";

// 镜1 亮题（序，第 0–13 拍，只有低音铺底）。
// 先交代「2000 是什么」：真实的 zephyr4123/snug 仓库页（截图）浮上来，镜头推到右上角的 Star 按钮；
// 点一下，按钮变成 Starred，计数从 0 滚到 2k；2,000 从计数里飞出来落成满屏的大数字，页面退到后面虚成景深，下面写明「GitHub Star」。
// 只讲 2000，不附「开源 N 天」（记忆 one-theme-number）。第 8 拍起镜头往中间那个 0 的笔画里推，字里透出前 2000 位点 Star 的人；
// 笔画铺满一屏时满屏都是人，交给镜2。

export const OPEN_FROM = beat(B.open);
export const OPEN_LEN = beat(B.day1 + 2) - OPEN_FROM;
const L = (b: number) => beat(b) - OPEN_FROM;

// ── 仓库页：截图是 1440 CSS 像素宽的 2 倍图，裁到 630 高；下面的坐标都是 CSS 像素（页面坐标）。
// 顶上 70 像素是 GitHub 未登录时的黑色导航条，推近后太抢、虚掉后成一条灰带，裁掉不用
const PAGE_W = 1440;
const CUT = 70;
const PAGE_H = 630 - CUT;
const PS = 1.15; // 页面在画面里放大 1.15 倍；推近 2.25 倍时约为原图像素的 1.3 倍（记忆 screenshot-focus 的上限）
const PX0 = (1920 - PAGE_W * PS) / 2;
const PY0 = 220;
/** 页面坐标 → 画面坐标（镜头推近之前） */
const onScreen = (x: number, y: number) => ({ x: PX0 + x * PS, y: PY0 + (y - CUT) * PS });

// 标题行右边的四个按钮（量自截图）：右沿 1328，上沿 188，高 28，间距 8；Star 按钮中心 (1281, 202)
const BTN_RIGHT = 1328;
const BTN_TOP = 188;
const BTN_H = 28;
const STAR_C = onScreen(1281, 202);
const ZOOM = 2.25;
// 推近后 Star 按钮落在画面的这个位置
const FOCUS = { x: 1180, y: 520 };

// ── 大数字：Fraunces 400，字号 400，基线 740，水平居中
const TEXT = "2,000";
const S = 400;
const NB = numeralBox(TEXT, S);
const NX = (1920 - NB.width) / 2;
const BASE = 740;
const NY = BASE - NB.baseline;
const NCY = NY + NB.capTop + (NB.baseline - NB.capTop) / 2;
const K = S / NUMERALS.upm;
const ADV = [...TEXT].map((ch) => NUMERALS.glyphs[ch as keyof typeof NUMERALS.glyphs].adv * K);
const XS = ADV.map((_, i) => NX + ADV.slice(0, i).reduce((a, b) => a + b, 0));
// 推镜落点：中间那个 0（第 4 个字）的内圈正中。镜头从内圈穿过去，带着头像的笔画从四周掠过，
// 画面落到同一片金色的底上，下一镜再浮出来（第二版推进笔画里，满屏碎头像后一个圆口弹开，像硬切）
const ZI = NUMERALS.zeroInner.box;
const PUSH_X = XS[3] + ((ZI[0] + ZI[2]) / 2) * K;
const PUSH_Y = BASE - ((ZI[1] + ZI[3]) / 2) * K;

/** GitHub 计数的写法：999 以内照写，以上写成 1k、1.2k */
const ghCount = (v: number) => (v < 1000 ? String(Math.floor(v)) : `${(Math.floor(v / 100) / 10).toString()}k`);

export const Open: React.FC = () => {
  const f = useCurrentFrame();

  // 页面浮上来
  const enter = spring({ frame: f - L(0.2), fps: FPS, config: { damping: 20, stiffness: 90 } });
  // 推近到 Star 按钮：第 0.9 拍到第 1.9 拍
  const zin = prog(f, L(0.9), L(1.9), Easing.bezier(0.6, 0, 0.15, 1));
  // 点 Star：第 2 拍落下
  const TAP = L(2);
  const press = interpolate(f, [TAP - 6, TAP, TAP + 10], [0, 1, 0], clamp);
  const starred = f >= TAP;
  const burst = prog(f, TAP, TAP + 40, outExpo);
  const count = interpolate(f, [TAP + 4, L(4.4)], [0, 2000], { ...clamp, easing: Easing.bezier(0.35, 0, 0.1, 1) });
  // 飞出：第 4.4 拍到第 5.8 拍；页面同时拉远、退到后面虚掉
  const fly = prog(f, L(4.4), L(5.8), Easing.bezier(0.7, 0, 0.2, 1));
  const back = prog(f, L(4.4), L(6), Easing.bezier(0.5, 0, 0.2, 1));
  const label = prog(f, L(5.9), L(6.8));

  // 镜头（只作用于页面）：从整页推近到按钮，再拉远、后退
  const z = interpolate(zin, [0, 1], [1, ZOOM]) * interpolate(back, [0, 1], [1, 1 / ZOOM]) * interpolate(back, [0, 1], [1, 0.9]);
  const fx = interpolate(zin, [0, 1], [960, STAR_C.x]);
  const fy = interpolate(zin, [0, 1], [PY0 + (PAGE_H * PS) / 2, STAR_C.y]);
  const tx = interpolate(zin, [0, 1], [960, FOCUS.x]);
  const ty = interpolate(zin, [0, 1], [PY0 + (PAGE_H * PS) / 2, FOCUS.y]);
  const camX = interpolate(back, [0, 1], [tx, 960]);
  const camY = interpolate(back, [0, 1], [ty, 600]);
  const camFx = interpolate(back, [0, 1], [fx, 960]);
  const camFy = interpolate(back, [0, 1], [fy, PY0 + (PAGE_H * PS) / 2]);
  const pageCam = `translate(${camX}px, ${camY}px) scale(${z}) translate(${-camFx}px, ${-camFy}px)`;

  // 计数胶囊在画面上的位置（飞出的起点）：推近状态下 Star 按钮的计数在按钮右侧
  const countFrom = { x: FOCUS.x + (1310 - 1281) * PS * ZOOM, y: FOCUS.y };
  const numS = interpolate(fly, [0, 1], [(12 * PS * ZOOM) / (NB.baseline - NB.capTop) / 1.0, 1]);
  const numX = interpolate(fly, [0, 1], [countFrom.x, 960]);
  const numY = interpolate(fly, [0, 1], [countFrom.y, NCY]);

  // 推镜穿过 0：第 8.2 拍起越推越快，第 11.1 拍内圈已盖满画面，正好接上下一镜淡入（放大 22 倍时内圈的椭圆包住整个画面）
  const push = interpolate(f, [L(8.2), L(11.1)], [0, 1], { ...clamp, easing: inQuart });
  const s = interpolate(push, [0, 1], [1, 22]);
  const cam = `translate(${PUSH_X}px, ${PUSH_Y}px) scale(${s}) translate(${-PUSH_X}px, ${-PUSH_Y}px)`;
  const camSvg = `translate(${PUSH_X} ${PUSH_Y}) scale(${s}) translate(${-PUSH_X} ${-PUSH_Y})`;
  const reveal = prog(f, L(8.4), L(9.6));

  return (
    <AbsoluteFill style={{ background: "#FFFFFF" }}>
      <Field role="star" frame={f} seed={2} />

      <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0" }}>
        {/* 仓库页 */}
        <AbsoluteFill style={{ transform: pageCam, transformOrigin: "0 0", filter: back > 0.01 ? `blur(${back * 7}px)` : undefined, opacity: interpolate(back, [0, 1], [1, 0.42]) * (1 - prog(push, 0, 0.45)) }}>
          <div
            style={{
              position: "absolute",
              left: PX0,
              top: PY0,
              width: PAGE_W * PS,
              height: PAGE_H * PS,
              borderRadius: 26,
              overflow: "hidden",
              background: "#FFFFFF",
              boxShadow: shadow("star", 1.4),
              opacity: Math.min(1, enter * 1.3),
              transform: `translateY(${(1 - enter) * 60}px) scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
            }}
          >
            <div style={{ position: "absolute", left: 0, top: -CUT * PS, width: PAGE_W, height: PAGE_H + CUT, transform: `scale(${PS})`, transformOrigin: "0 0" }}>
              <Img src={staticFile(assets.repoHome)} style={{ position: "absolute", left: 0, top: 0, width: PAGE_W, height: 630, maxWidth: "none" }} />
              {/* 标题行右边的按钮重画一遍：Star 变宽时其余按钮往左让，和 GitHub 上一样 */}
              <div style={{ position: "absolute", left: 896, top: BTN_TOP - 5, width: 440, height: BTN_H + 10, background: "#FFFFFF" }} />
              <div style={{ position: "absolute", right: PAGE_W - BTN_RIGHT, top: BTN_TOP, height: BTN_H, display: "flex", gap: 8 }}>
                <GhButton icon="heart-16" iconColor="#BF3989" label="Sponsor" />
                <GhButton icon="bell-16" label="Notifications" />
                <GhButton icon="repo-forked-16" label="Fork" count="147" />
                <GhButton
                  icon={starred ? "star-fill-16" : "star-16"}
                  iconColor={starred ? "#E3B341" : undefined}
                  label={starred ? "Starred" : "Star"}
                  count={ghCount(count)}
                  countW={40}
                  press={press}
                  burst={starred ? burst : 0}
                  tap={f >= TAP - 8 && f < TAP + 30 ? prog(f, TAP, TAP + 30) : null}
                  tapIn={interpolate(f, [TAP - 8, TAP], [1.4, 1], clamp)}
                />
              </div>
            </div>
          </div>
        </AbsoluteFill>

        {/* 大数字下面写明是什么 */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: label, transform: `translateY(${(1 - label) * 26}px)` }}>
          <Icon name="mark-github" size={56} color={INK} />
          <span style={{ ...metaStyle(66, INK) }}>GitHub</span>
          <Icon name="star-fill" size={54} color={MAIN.star} style={{ marginLeft: 6 }} />
          <span style={{ ...metaStyle(66, RAMP.yellow[7]) }}>Star</span>
        </div>
      </AbsoluteFill>

      {/* 大数字：从计数里飞出来 */}
      {fly > 0 ? (
        <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0", opacity: 1 - reveal }}>
          <div
            style={{
              position: "absolute",
              left: NX,
              top: NY,
              transformOrigin: `${NB.width / 2}px ${NCY - NY}px`,
              transform: `translate(${numX - 960}px, ${numY - NCY}px) scale(${numS})`,
              opacity: Math.min(1, fly * 4),
            }}
          >
            <Numeral
              text={TEXT}
              size={S}
              glyph={(i) => {
                const land = prog(f, L(5.5) + i * 3, L(6.1) + i * 3);
                return { transform: `translateY(${Math.sin(land * Math.PI) * 10}px)` };
              }}
            />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* 推进 0 里：同一组字当遮罩，透出满屏的人 */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: reveal }}>
        <defs>
          <mask id="open-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <rect width={1920} height={1080} fill="#000" />
            <g transform={camSvg}>
              {[...TEXT].map((ch, i) => (
                <path key={i} d={NUMERALS.glyphs[ch as keyof typeof NUMERALS.glyphs].d} fill="#FFF" transform={`translate(${XS[i]} ${BASE}) scale(${K} ${-K})`} />
              ))}
            </g>
          </mask>
        </defs>
        <g mask="url(#open-mask)">
          <image href={staticFile(assets.mosaic)} width={1920} height={1088} preserveAspectRatio="none" />
        </g>
      </svg>
      {/* SVG 里的图 Remotion 不会等；放一个看不见的 Img 让渲染等它加载完 */}
      <Img src={staticFile(assets.mosaic)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
    </AbsoluteFill>
  );
};

/** 仿 GitHub 的小按钮（页面坐标，1 倍 CSS 像素）：12 号字、28 高、6 圆角、浅灰底细边；可带计数胶囊 */
const GhButton: React.FC<{
  icon: "heart-16" | "bell-16" | "repo-forked-16" | "star-16" | "star-fill-16";
  iconColor?: string;
  label: string;
  count?: string;
  /** 计数胶囊的固定宽度：计数在滚时按最宽的「1.5k」定宽，按钮不跟着变宽，整行不抖 */
  countW?: number;
  press?: number;
  burst?: number;
  /** 落点：0–1 扩散进度，null 不画 */
  tap?: number | null;
  tapIn?: number;
}> = ({ icon, iconColor = "#59636E", label, count, countW, press = 0, burst = 0, tap = null, tapIn = 1 }) => (
  <div
    style={{
      position: "relative",
      height: BTN_H,
      display: "flex",
      alignItems: "center",
      gap: 6,
      padding: "0 8px",
      borderRadius: 6,
      background: press > 0 ? "#EFF2F5" : "#F6F8FA",
      boxShadow: "inset 0 0 0 1px #D1D9E0",
      fontFamily: UI,
      fontSize: 12,
      fontWeight: 500,
      color: "#25292E",
      whiteSpace: "nowrap",
      transform: `scale(${1 - press * 0.06})`,
    }}
  >
    <div style={{ position: "relative", width: 16, height: 16 }}>
      <Icon name={icon} size={16} color={iconColor} style={{ transform: `scale(${1 + burst * (1 - burst) * 1.6})` }} />
      {burst > 0
        ? Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2 + 0.4;
            const d = 6 + burst * 22;
            return (
              <div key={i} style={{ position: "absolute", left: 8 + Math.cos(a) * d - 3, top: 8 + Math.sin(a) * d - 3, opacity: 1 - burst }}>
                <Icon name="star-fill-16" size={6} color={i % 2 ? "#D4A72C" : "#E3B341"} />
              </div>
            );
          })
        : null}
    </div>
    <span>{label}</span>
    {count !== undefined ? (
      <span
        style={{
          minWidth: 20,
          width: countW,
          boxSizing: "border-box",
          height: 18,
          padding: "0 6px",
          borderRadius: 18,
          background: alpha("#818B98", 0.12),
          fontSize: 12,
          fontWeight: 600,
          fontVariantNumeric: "tabular-nums",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {count}
      </span>
    ) : null}
    {/* 落点：按下的圆点，松开后扩散 */}
    {tap !== null ? (
      <div
        style={{
          position: "absolute",
          left: 16 - 14,
          top: 14 - 14,
          width: 28,
          height: 28,
          borderRadius: "50%",
          background: alpha("#BF8700", 0.3 * (1 - tap)),
          boxShadow: `0 0 0 ${1 + tap * 12}px ${alpha("#BF8700", 0.2 * (1 - tap))}`,
          transform: `scale(${tapIn})`,
        }}
      />
    ) : null}
  </div>
);
