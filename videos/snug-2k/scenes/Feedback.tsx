import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { Avatar, cellWipe, Field, headStyle, Icon, metaStyle, numStyle, prog, rnd, shadow, Under } from "../components/kit";
import { PEOPLE } from "../data/people";
import { ROLE_BIT } from "../data/stats";
import type { OcticonName } from "../components/octicons";
import { B, beat, FPS, INK, RAMP } from "../theme";
import { CELLS } from "./Bento";

// 镜15 Issue → 功能（范式 card-flip-reveal）。从总起墙「社区」那一格放大进来。
// 两张卡的正面是真实的 Issue 截图，一张接一张翻过来，背面是做出来的功能、版本和间隔天数；
// 下面再滑进四个配角。底下垫着全部提过 Issue、PR 的人，虚化成一层。

export const FEEDBACK_FROM = beat(B.feedback);
export const FEEDBACK_LEN = beat(B.cast + 0.8) - FEEDBACK_FROM;
const L = (b: number) => beat(B.feedback + b) - FEEDBACK_FROM;

const CW = 780;
const CH = 330;
const PAIRS = [
  { alias: "issue10", x: 150, flip: 1.6, title: "电脑专属屏幕", days: 2, when: "11-16 → 11-18", ver: "v2.6" },
  { alias: "issue16", x: 990, flip: 2.3, title: "手机横屏", days: 1, when: "11-17 → 11-18", ver: "v2.6" },
] as const;

const MORE: readonly { icon: OcticonName; from: string; to: string }[] = [
  { icon: "comment-discussion", from: "#51", to: "CrossDesk 接入 · 1 天" },
  { icon: "issue-opened", from: "#42", to: "触摸 / 桌面双模式" },
  { icon: "issue-opened", from: "#69", to: "远控比例适配" },
  { icon: "git-pull-request", from: "#71 → #80", to: "RustDesk 接入 · 同一人" },
];

const CROWD = PEOPLE.map((p, i) => [p, i] as const)
  .filter(([p]) => p[4] & (ROLE_BIT.issue | ROLE_BIT.pr))
  .map(([, i]) => i);

export const Feedback: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = prog(f, 0, L(0.9), Easing.bezier(0.7, 0, 0.15, 1));
  const head = prog(f, L(0.6), L(1.2));
  // 出场：整页往上推走，下一镜从下面推进来（与 Cast 的进场同一条曲线）
  const push = prog(f, L(B.cast - B.feedback), L(B.cast - B.feedback + 0.7), Easing.bezier(0.7, 0, 0.15, 1));

  return (
    <AbsoluteFill style={{ clipPath: cellWipe(wipe, CELLS.community), transform: `translateY(${-push * 1080}px)` }}>
      <Field role="community" frame={f} seed={43} tilt={9}>
        <Under blur={26} opacity={0.22}>
          {CROWD.map((pi, k) => {
            const size = 90 + rnd(`fb-s${k}`) * 150;
            return (
              <div key={pi} style={{ position: "absolute", left: rnd(`fb-x${k}`) * 2000 - 80, top: rnd(`fb-y${k}`) * 1200 - 80 - f * (0.3 + size / 600) }}>
                <Avatar i={pi} size={size} />
              </div>
            );
          })}
        </Under>
      </Field>
      <div style={{ position: "absolute", left: 150, top: 110, display: "flex", alignItems: "center", gap: 22, opacity: head, transform: `translateY(${(1 - head) * 16}px)` }}>
        <Icon name="issue-opened" size={60} color={INK} />
        <div style={{ ...headStyle(66, INK, 700) }}>Issue</div>
        <Icon name="arrow-right" size={52} color={RAMP.green[8]} />
        <div style={{ ...headStyle(66, INK, 700) }}>功能</div>
      </div>

      {PAIRS.map((p, i) => {
        const enter = spring({ frame: f - L(0.7 + i * 0.25), fps: FPS, config: { damping: 16, stiffness: 140 } });
        const flip = interpolate(f, [L(p.flip), L(p.flip + 0.55)], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.6, 0, 0.2, 1) });
        const lift = Math.sin((flip / 180) * Math.PI);
        const showBack = flip > 90;
        const face: React.CSSProperties = {
          position: "absolute",
          inset: 0,
          backfaceVisibility: "hidden",
          borderRadius: 30,
          background: "#FFFFFF",
          boxShadow: shadow("community", 1 + lift * 1.2),
          overflow: "hidden",
        };
        return (
          <div key={p.alias} style={{ position: "absolute", left: p.x, top: 300, width: CW, height: CH, perspective: 2200, opacity: enter, transform: `translateY(${(1 - enter) * 80}px)` }}>
            <div style={{ position: "absolute", inset: 0, transform: `rotateY(${flip}deg) scale(${1 + lift * 0.06})`, transformStyle: "preserve-3d" }}>
              {/* 正面：真实的 Issue */}
              <div style={{ ...face, display: showBack ? "none" : "flex", alignItems: "center", justifyContent: "center" }}>
                <Img src={staticFile(assets[p.alias])} style={{ width: CW - 60, display: "block" }} />
              </div>
              {/* 背面：做出来的功能 */}
              <div
                style={{
                  ...face,
                  transform: "rotateY(180deg)",
                  background: `radial-gradient(120% 140% at 0% 0%, ${RAMP.green[1]}, #FFFFFF 60%)`,
                  display: showBack ? "flex" : "none",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: "40px 50px 38px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <Icon name="check-circle-fill" size={40} color={RAMP.green[7]} />
                  <div style={{ ...metaStyle(30, RAMP.green[8], 700) }}>{p.ver}</div>
                </div>
                <div style={{ ...headStyle(80, INK, 700), lineHeight: 1 }}>{p.title}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                  <div style={{ ...numStyle(76, RAMP.green[8]) }}>{p.days}</div>
                  <div style={{ ...headStyle(40, RAMP.green[8], 700) }}>天</div>
                  <div style={{ ...metaStyle(28, INK, 600), marginLeft: 14 }}>{p.when}</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* 配角：四个同样先提后做的 */}
      <div style={{ position: "absolute", left: 150, right: 150, top: 790, display: "flex", gap: 24 }}>
        {MORE.map((m, k) => {
          const s = spring({ frame: f - L(3.1) - k * 6, fps: FPS, config: { damping: 15, stiffness: 160 } });
          return (
            <div
              key={m.from}
              style={{
                flex: 1,
                padding: "24px 28px",
                borderRadius: 26,
                background: "#FFFFFF",
                boxShadow: shadow("community", 0.9),
                opacity: s,
                transform: `translateY(${(1 - s) * 40}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon name={m.icon} size={28} color={RAMP.green[7]} />
                <div style={{ ...metaStyle(26, RAMP.green[8], 700) }}>{m.from}</div>
              </div>
              <div style={{ ...headStyle(32, INK, 700), marginTop: 12, whiteSpace: "nowrap" }}>{m.to}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
