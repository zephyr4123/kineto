import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { assets } from "../assets.gen";
import type { AppIconName } from "../components/kit";
import { alpha, AppIcon, clamp, Grain, headStyle, KeyAvatar, monoStyle, prog } from "../components/kit";
import { KEY } from "../data/people";
import { B, beat, FPS, INK, RAMP } from "../theme";

// 镜23 合影（范式 outro-group-photo-launch）。镜头往后拉，片中出现过的人从四面飞回来围成一圈，
// 6 家远控围在里圈；中间先是「2,000 Star」，人到齐的那一拍（第 140 拍，乐句开头）Snug 的图标和名字砸进来，
// 「2,000 Star」退成副标题。底下铺着 2000 位点星人的头像墙。

export const OUTRO_FROM = beat(B.outro);
export const OUTRO_LEN = beat(B.end) - OUTRO_FROM;
const L = (b: number) => beat(B.outro + b) - OUTRO_FROM;
const LAND = 4; // 第 140 拍

// 外圈：片中出现过的人（作者本人在中间，不进圈；nexmoe 的 X 头像与 GitHub 头像是同一个人，只留一个）
const PEOPLE_KEYS = Object.keys(KEY).filter((k) => k !== "gh:zephyr4123" && k !== "x:nexmoe");
const REMOTES: readonly (readonly [AppIconName, string])[] = [
  ["sunloginIcon", "向日葵"],
  ["asklinkIcon", "连连控"],
  ["todeskIcon", "ToDesk"],
  ["iconUu", "UU远程"],
  ["iconCrossdesk", "CrossDesk"],
  ["iconRustdesk", "RustDesk"],
];
const C = { x: 960, y: 520 };

export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  // 进场：从推近的位置往后拉
  const enter = prog(f, 0, L(0.7), Easing.bezier(0.3, 0, 0.1, 1));
  const cam = interpolate(enter, [0, 1], [1.6, 1]) * interpolate(f, [L(LAND), OUTRO_LEN], [1, 1.03], clamp);
  const land = spring({ frame: f - L(LAND), fps: FPS, config: { damping: 9, stiffness: 220 } });
  const landed = f >= L(LAND);
  const pulse = landed ? Math.sin(Math.min(1, (f - L(LAND)) / 18) * Math.PI) : 0;
  const orbit = f * 0.0012;
  const starIn = prog(f, L(0.1), L(0.55));

  const ring = (i: number, n: number, rx: number, ry: number, phase: number) => {
    const a = phase + (i / n) * Math.PI * 2 + orbit;
    return { x: C.x + Math.cos(a) * rx, y: C.y + Math.sin(a) * ry, a };
  };

  return (
    <AbsoluteFill style={{ opacity: interpolate(enter, [0, 0.6], [0, 1], clamp) }}>
      <AbsoluteFill style={{ background: `radial-gradient(75% 90% at 50% 45%, ${RAMP.yellow[0]}, ${RAMP.yellow[1]} 55%, ${RAMP.yellow[2]})` }} />
      {/* 2000 位点星人的头像墙，压淡作底 */}
      <AbsoluteFill style={{ opacity: 0.11, mixBlendMode: "multiply", transform: `scale(${1.08 + f * 0.0003}) translateY(${-f * 0.06}px)` }}>
        <Img src={staticFile(assets.mosaic)} style={{ width: 1920, height: 1088 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(48% 52% at 50% 48%, ${alpha(RAMP.yellow[0], 0.96)}, ${alpha(RAMP.yellow[0], 0)} 100%)` }} />
      <Grain frame={f} opacity={0.07} />

      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `${C.x}px ${C.y}px` }}>
        {/* 外圈：人 */}
        {PEOPLE_KEYS.map((k, i) => {
          const p = ring(i, PEOPLE_KEYS.length, 830, 440, -Math.PI / 2);
          const at = L(0.4 + (i % 10) * 0.12 + Math.floor(i / 10) * 0.65);
          const t = prog(f, at, at + 26, Easing.bezier(0.2, 0.8, 0.2, 1));
          if (t <= 0) return null;
          const far = (1 - t) * 1100;
          const push = pulse * 26;
          const size = 86;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: p.x + Math.cos(p.a) * (far + push) - size / 2,
                top: p.y + Math.sin(p.a) * (far + push) - size / 2,
                transform: `scale(${interpolate(t, [0, 1], [0.6, 1])})`,
              }}
            >
              <KeyAvatar k={k} size={size} ring={4} ringColor="#FFFFFF" style={{ boxShadow: `0 14px 26px -12px ${alpha(RAMP.yellow[9], 0.55)}` }} />
            </div>
          );
        })}
        {/* 里圈：6 家远控 */}
        {REMOTES.map(([n, name], i) => {
          const p = ring(i, REMOTES.length, 620, 335, -Math.PI / 2 + Math.PI / 6);
          const at = L(2.6 + i * 0.13);
          const t = prog(f, at, at + 22, Easing.bezier(0.2, 0.8, 0.2, 1));
          if (t <= 0) return null;
          const far = (1 - t) * 1300 + pulse * 18;
          return (
            <div key={n} style={{ position: "absolute", left: p.x + Math.cos(p.a) * far - 80, top: p.y + Math.sin(p.a) * far - 50, width: 160, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <AppIcon name={n} size={100} style={{ boxShadow: `0 18px 30px -14px ${alpha(RAMP.yellow[9], 0.5)}` }} />
              <div style={{ ...headStyle(24, INK, 800), whiteSpace: "nowrap" }}>{name}</div>
            </div>
          );
        })}

        {/* 中间：先是 2,000 Star，落定后让位给 Snug */}
        <div style={{ position: "absolute", left: 0, right: 0, top: C.y - 70, display: "flex", justifyContent: "center", opacity: starIn * (landed ? Math.max(0, 1 - (f - L(LAND)) / 5) : 1), transform: `scale(${landed ? 0.85 : 1})` }}>
          <div style={{ ...headStyle(150, INK, 900), letterSpacing: "-0.02em" }}>2,000 Star</div>
        </div>
        {landed ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: C.y - 190, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${interpolate(land, [0, 1], [1.5, 1])})`, opacity: Math.min(1, land * 3) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
              <AppIcon name="snugIcon" size={176} style={{ boxShadow: `0 30px 60px -24px ${alpha(RAMP.yellow[9], 0.6)}` }} />
              <div style={{ ...headStyle(170, INK, 900), letterSpacing: "-0.02em" }}>Snug</div>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 26, marginTop: 26 }}>
              <div style={{ ...headStyle(52, INK, 900) }}>2,000 Star</div>
              <div style={{ ...headStyle(40, RAMP.yellow[8], 800) }}>开源 33 天</div>
            </div>
            <div style={{ ...monoStyle(34, RAMP.yellow[8], 700), marginTop: 16 }}>github.com/zephyr4123/snug</div>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
