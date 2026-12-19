import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { clamp, Field, headStyle, Icon, inQuart, Logo, outExpo, prog, Under } from "../components/kit";
import { B, beat, FPS, INK, MAIN, SANS } from "../theme";

// 镜1 亮题（序，第 0–12 拍，只有低音铺底）。范式：text-as-mask。
// 先停稳：居中的 Snug 标志和名字、一个计数器式滚出来的「2000」和「Star」，数字是实心墨色（上一支的教训：停着时字里只放纯色）。
// 只讲 2000，不附「开源 N 天」（记忆 one-theme-number）。底下垫着同一批人的头像墙，虚化成质感。
// 第 8 拍起镜头往「2000」的第三个 0 的笔画里推，字里渐渐透出前 2000 位点 Star 的人；笔画铺满一屏时，满屏都是人。

export const OPEN_FROM = beat(B.open);
export const OPEN_LEN = beat(B.day1 + 2) - OPEN_FROM;
const L = (b: number) => beat(b) - OPEN_FROM;

// 大数字的排法：Mona Sans 125% 宽、900 重，字号 380；数字宽度量自字体（「2」0.659 em，「0」0.817 em），字高 0.729 em
const F = 380;
const ADV = { "2": 0.659, "0": 0.817 } as const;
const DIGITS = ["2", "0", "0", "0"] as const;
const STAR_W = 300; // 「Star」一列的宽，量自 116 号宽体字
const X0 = Math.round((1920 - (3.11 * F + 44 + STAR_W)) / 2);
const BASE = 830;
const xs = DIGITS.map((_, i) => X0 + DIGITS.slice(0, i).reduce((a, d) => a + ADV[d] * F, 0));
const NUM_W = DIGITS.reduce((a, d) => a + ADV[d] * F, 0);
const NUM_FONT: React.CSSProperties = {
  fontFamily: SANS,
  fontSize: F,
  fontWeight: 900,
  fontStretch: "125%",
  fontVariationSettings: '"wdth" 125, "wght" 900, "opsz" 72',
};

// 推镜的落点：第三个 0 左边那一笔的正中
const PX = xs[2] + 0.12 * F;
const PY = BASE - 0.365 * F;

export const Open: React.FC = () => {
  const f = useCurrentFrame();

  // 推镜：第 8 拍起，越推越快，第 10.75 拍笔画铺满
  const push = interpolate(f, [L(8), L(10.75)], [0, 1], { ...clamp, easing: inQuart });
  const s = interpolate(push, [0, 1], [1, 34]);
  const cam = `translate(${PX}px, ${PY}px) scale(${s}) translate(${-PX}px, ${-PY}px)`;
  const camSvg = `translate(${PX} ${PY}) scale(${s}) translate(${-PX} ${-PY})`;
  // 字里透出人：推到一半时数字由墨色换成头像
  const reveal = prog(f, L(8.4), L(9.6));

  // 停稳前的几样东西
  const icon = spring({ frame: f - L(0.25), fps: FPS, config: { damping: 18, stiffness: 120 } });
  const star = spring({ frame: f - L(6.5), fps: FPS, config: { damping: 14, stiffness: 140 } });
  const starWord = prog(f, L(6.8), L(7.6));

  // 满屏的人之后，往左上角（第一批点 Star 的人）慢慢推，交给镜2
  const after = prog(f, L(10.75), L(13), outExpo);

  return (
    <AbsoluteFill style={{ background: "#FFFFFF" }}>
      <Field role="star" frame={f} seed={2}>
        <Under>
          <Img src={staticFile(assets.mosaic)} style={{ width: 1920, height: 1088, transform: `scale(1.35) translateY(${-f * 0.06}px)` }} />
        </Under>
      </Field>

      <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0" }}>
        {/* Snug 标志与名字，居中 */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 168, display: "flex", justifyContent: "center" }}>
          <div style={{ opacity: Math.min(1, icon * 1.4), transform: `translateY(${(1 - icon) * 30}px) scale(${interpolate(icon, [0, 1], [0.86, 1])})` }}>
            <Logo name="snugIcon" size={150} label="Snug" shade="star" gap={22} />
          </div>
        </div>
        {/* Star 与图标，接在数字后面 */}
        <div style={{ position: "absolute", left: X0 + NUM_W + 44, top: BASE - 0.729 * F, height: 0.729 * F, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ transform: `scale(${star}) rotate(${(1 - star) * -40}deg)`, transformOrigin: "50% 50%" }}>
            <Icon name="star-fill" size={128} color={MAIN.star} />
          </div>
          <div style={{ ...headStyle(116, INK, 900), fontStretch: "125%", lineHeight: 0.78, opacity: starWord, transform: `translateY(${(1 - starWord) * 24}px)` }}>Star</div>
        </div>
      </AbsoluteFill>

      {/* 大数字：滚轮式滚出，停稳后是墨色实心；推镜时同一组字当遮罩，透出满屏的人 */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          {DIGITS.map((_, i) => (
            <clipPath id={`open-win-${i}`} key={i} clipPathUnits="userSpaceOnUse">
              <rect x={xs[i] - 20} y={BASE - 0.729 * F - 30} width={ADV[DIGITS[i]] * F + 40} height={0.729 * F + 60} />
            </clipPath>
          ))}
          <mask id="open-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <rect width={1920} height={1080} fill="#000" />
            {/* 推到底后整屏都放开，保证满屏是人 */}
            <rect width={1920} height={1080} fill="#FFF" opacity={prog(f, L(10.4), L(10.9))} />
            <g transform={camSvg}>
              {DIGITS.map((d, i) => (
                <text key={i} x={xs[i]} y={BASE} style={NUM_FONT} fill="#FFF">
                  {d}
                </text>
              ))}
            </g>
          </mask>
        </defs>
        <g transform={camSvg} opacity={1 - reveal}>
          {DIGITS.map((d, i) => {
            // 第 3.2 拍起一位一位滚：先转一整圈，再停到自己的数（「2」多转两格）
            const turns = d === "2" ? 12 : 10;
            const v = interpolate(f, [L(3.2 + i * 0.35), L(5.4 + i * 0.35)], [0, turns], { ...clamp, easing: outExpo });
            return (
              <g key={i} clipPath={`url(#open-win-${i})`}>
                {[-1, 0, 1].map((k) => {
                  const n = Math.floor(v) + k;
                  const y = BASE + (n - v) * F * 1.05;
                  return (
                    <text key={k} x={xs[i]} y={y} style={NUM_FONT} fill={INK} opacity={interpolate(f, [L(3 + i * 0.35), L(3.4 + i * 0.35)], [0, 1], clamp)}>
                      {((n % 10) + 10) % 10}
                    </text>
                  );
                })}
              </g>
            );
          })}
        </g>
      </svg>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: reveal }}>
        <g mask="url(#open-mask)">
          <image
            href={staticFile(assets.mosaic)}
            width={1920}
            height={1088}
            preserveAspectRatio="none"
            transform={`scale(${1 + after * 0.6})`}
            style={{ filter: `saturate(${0.85 + push * 0.15})` }}
          />
        </g>
      </svg>
      {/* SVG 里的图 Remotion 不会等；放一个看不见的 Img 让渲染等它加载完 */}
      <Img src={staticFile(assets.mosaic)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
    </AbsoluteFill>
  );
};
