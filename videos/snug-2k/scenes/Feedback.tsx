import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import { alpha, cellWipe, Field, headStyle, Icon, monoStyle, prog } from "../components/kit";
import type { OcticonName } from "../components/octicons";
import { B, beat, FPS, INK, MAIN, RAMP } from "../theme";
import { CELLS } from "./Bento";

// 镜15 反馈变成功能（范式 card-flip-reveal）。从总起墙「社区」那一格放大进来。
// 两张卡的正面是真实的 Issue（谁、哪天、提了什么），一张接一张翻过来，背面是做出来的功能和隔了几天；
// 下面再滑进四个配角：同样是先有人提，再做出来。

export const FEEDBACK_FROM = beat(B.feedback);
export const FEEDBACK_LEN = beat(B.cast + 0.8) - FEEDBACK_FROM;
const L = (b: number) => beat(B.feedback + b) - FEEDBACK_FROM;

const CW = 780;
const CH = (CW * 310) / 1110;
const PAIRS = [
  { alias: "issue10", x: 150, flip: 1.6, title: "电脑专属屏幕", gap: "2 天后", when: "11-16 提 → 11-18 发布" },
  { alias: "issue16", x: 990, flip: 2.3, title: "手机横屏", gap: "1 天后", when: "11-17 提 → 11-18 发布" },
] as const;

const MORE: readonly { icon: OcticonName; from: string; to: string }[] = [
  { icon: "comment-discussion", from: "讨论区 #51", to: "接入 CrossDesk · 1 天后" },
  { icon: "issue-opened", from: "#42", to: "触摸、桌面两种模式" },
  { icon: "issue-opened", from: "#69", to: "按所用远控适配比例" },
  { icon: "git-pull-request", from: "#71 → PR #80", to: "提问的人自己接入 RustDesk" },
];

export const Feedback: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = prog(f, 0, L(0.9), Easing.bezier(0.7, 0, 0.15, 1));
  const head = prog(f, L(0.6), L(1.2));
  // 出场：整页往上推走，下一镜从下面推进来（与 Cast 的进场同一条曲线）
  const push = prog(f, L(B.cast - B.feedback), L(B.cast - B.feedback + 0.7), Easing.bezier(0.7, 0, 0.15, 1));

  return (
    <AbsoluteFill style={{ clipPath: cellWipe(wipe, CELLS.community), transform: `translateY(${-push * 1080}px)` }}>
      <Field role="community" frame={f} motif="issue-opened" seed={43} tilt={9} />
      <div style={{ position: "absolute", left: 150, top: 110, opacity: head, transform: `translateY(${(1 - head) * 16}px)` }}>
        <div style={{ ...headStyle(64, INK, 900) }}>反馈变成功能</div>
      </div>

      {PAIRS.map((p, i) => {
        const enter = spring({ frame: f - L(0.7 + i * 0.25), fps: FPS, config: { damping: 16, stiffness: 140 } });
        const flip = interpolate(f, [L(p.flip), L(p.flip + 0.55)], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.6, 0, 0.2, 1) });
        const lift = Math.sin((flip / 180) * Math.PI);
        const showBack = flip > 90;
        return (
          <div key={p.alias} style={{ position: "absolute", left: p.x, top: 300, width: CW, height: CH + 120, perspective: 2200, opacity: enter, transform: `translateY(${(1 - enter) * 80}px)` }}>
            <div style={{ position: "absolute", inset: 0, transform: `rotateY(${flip}deg) scale(${1 + lift * 0.06})`, transformStyle: "preserve-3d" }}>
              {/* 正面：真实的 Issue */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backfaceVisibility: "hidden",
                  borderRadius: 26,
                  background: "#FFFFFF",
                  border: `1px solid ${RAMP.neutral[6]}`,
                  boxShadow: `0 ${24 + lift * 30}px ${50 + lift * 30}px -24px ${alpha(RAMP.green[9], 0.4)}`,
                  overflow: "hidden",
                  display: showBack ? "none" : "block",
                }}
              >
                <div style={{ position: "absolute", left: 36, top: 30, display: "flex", alignItems: "center", gap: 12 }}>
                  <Icon name="issue-opened" size={32} color={MAIN.community} />
                  <div style={{ ...monoStyle(24, RAMP.green[7], 700) }}>Issue</div>
                </div>
                <Img src={staticFile(assets[p.alias])} style={{ position: "absolute", left: 20, top: 90, width: CW - 40 }} />
              </div>
              {/* 背面：做出来的功能 */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: "rotateY(180deg)",
                  backfaceVisibility: "hidden",
                  borderRadius: 26,
                  background: `linear-gradient(150deg, ${RAMP.green[0]}, #FFFFFF 70%)`,
                  border: `2px solid ${RAMP.green[3]}`,
                  boxShadow: `0 ${24 + lift * 30}px ${50 + lift * 30}px -24px ${alpha(RAMP.green[9], 0.45)}`,
                  display: showBack ? "flex" : "none",
                  flexDirection: "column",
                  justifyContent: "center",
                  padding: "0 56px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <Icon name="check-circle-fill" size={44} color={MAIN.community} />
                  <div style={{ ...headStyle(36, RAMP.green[7], 800) }}>已做出</div>
                </div>
                <div style={{ ...headStyle(84, INK, 900), marginTop: 14 }}>{p.title}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 22, marginTop: 14 }}>
                  <div style={{ ...headStyle(56, MAIN.community, 900) }}>{p.gap}</div>
                  <div style={{ ...monoStyle(26, alpha(INK, 0.66), 700) }}>{p.when}</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* 配角：四个同样先提后做的 */}
      <div style={{ position: "absolute", left: 150, right: 150, top: 820, display: "flex", gap: 20 }}>
        {MORE.map((m, k) => {
          const s = spring({ frame: f - L(3.1) - k * 6, fps: FPS, config: { damping: 15, stiffness: 160 } });
          return (
            <div
              key={m.from}
              style={{
                flex: 1,
                padding: "18px 22px",
                borderRadius: 20,
                background: "#FFFFFF",
                border: `1px solid ${RAMP.neutral[6]}`,
                boxShadow: `0 16px 30px -18px ${alpha(RAMP.green[9], 0.4)}`,
                opacity: s,
                transform: `translateY(${(1 - s) * 40}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon name={m.icon} size={26} color={MAIN.community} />
                <div style={{ ...monoStyle(22, RAMP.green[7], 700) }}>{m.from}</div>
              </div>
              <div style={{ ...headStyle(30, INK, 800), marginTop: 8, whiteSpace: "nowrap" }}>{m.to}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
