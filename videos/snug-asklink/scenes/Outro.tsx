import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Glyph } from "../../../engine/Glyph";
import { backOut, outExpo, prog, punch, typed } from "../../../engine/motion";
import { type Repo, RepoCard } from "../../../engine/snug/repo";
import { assets } from "../assets.gen";
import { StoreButton } from "../components/chart/store";
import { APPLE } from "../components/mcp/icons";
import { Fingers } from "../components/pointer";
import { REPO_AT } from "../seams";
import { C, MONO, REPO_URL, SANS, T, beat } from "../theme";

// 落版（J8）：顶上的等式落到正中（components/brand 画），下面两张卡片各管一家：
// Snug 的 GitHub 仓库卡片接住上一步收拢过来的屏幕，手指点亮 Star；连连控的 App Store 卡片升上来，手指点「获取」。
// 最后一行是仓库地址和许可。底和开场是同一种。

export const OUTRO_FROM = T.outro - 26;
export const OUTRO_LEN = T.end - OUTRO_FROM;

const AT = {
  /** 上一步的远程桌面窗口收成这张卡片的大小，卡片在同一处接上 */
  card: T.outro - 22,
  /** 第 24 小节第 3 拍点 Star，第 25 小节头点「获取」，半小节后装好 */
  star: beat(98),
  url: beat(98.4),
  store: beat(98.9),
  get: beat(100),
  got: beat(101.6),
  license: beat(102),
} as const;

const SNUG: Repo = { owner: "zephyr4123", name: "snug", desc: "让远程 Mac 在任意设备上获得原生级体验", lang: "Swift · MIT", dot: "#f05138" };
const CARD = { x: REPO_AT.x - 450, y: REPO_AT.y - 125 } as const;
/** 连连控的 App Store 卡片 */
const STORE = { x: 90, y: CARD.y + 250 + 44, w: 900, h: 188 } as const;
const GET = { x: STORE.x + STORE.w - 36 - 92, y: STORE.y + STORE.h / 2, w: 184, h: 78 } as const;
/** Star 按钮在仓库卡片里的中心（照卡片的版式量的） */
const STAR = { x: CARD.x + 36 + 72, y: CARD.y + 30 + 48 + 14 + 34 + 26 + 29 } as const;

export const Outro: React.FC = () => {
  const g = useCurrentFrame() + OUTRO_FROM;
  const card = prog(g, AT.card, 26, backOut);
  const store = prog(g, AT.store, 30, outExpo);
  const license = prog(g, AT.license, 24, outExpo);
  const url = typed(REPO_URL, g, AT.url, 40);
  // 收尾的几秒整体极慢地推近一点，画面不死
  const drift = 1 + 0.02 * prog(g, AT.license, T.end - AT.license, (t) => t);
  return (
    <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "540px 900px" }}>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, opacity: Math.min(1, card * 1.6), transform: `scale(${(0.86 + 0.14 * card) * punch(g, AT.star, 0.03, 18)})`, transformOrigin: "450px 125px" }}>
        <RepoCard starred={g >= AT.star} burst={prog(g, AT.star, 22, outExpo)} repo={SNUG} />
      </div>
      <div
        style={{
          position: "absolute",
          left: STORE.x,
          top: STORE.y,
          width: STORE.w,
          height: STORE.h,
          borderRadius: 24,
          background: "#fff",
          boxShadow: "0 30px 80px rgba(20,40,90,0.16), 0 0 0 1px rgba(20,40,90,0.08)",
          opacity: store,
          transform: `translateY(${(1 - store) * 110}px)`,
          display: "flex",
          alignItems: "center",
          gap: 28,
          padding: "0 36px",
        }}
      >
        <Img src={staticFile(assets.asklinkIcon)} style={{ width: 116, height: 116, borderRadius: 26, boxShadow: "0 0 0 1px rgba(20,40,90,0.08)" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 46, color: C.ink, letterSpacing: "0.02em" }}>连连控</span>
          <span style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontWeight: 500, fontSize: 28, color: C.ink2, whiteSpace: "nowrap" }}>
            <Glyph icon={APPLE} size={26} style={{ color: C.ink2, marginTop: -4 }} />
            App Store
          </span>
        </div>
      </div>
      <div style={{ opacity: store, transform: `translateY(${(1 - store) * 110}px)` }}>
        <StoreButton g={g} x={GET.x} y={GET.y} w={GET.w} h={GET.h} show={store} tapAt={AT.get} doneAt={AT.got} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: STORE.y + STORE.h + 96, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 48, color: C.ink, whiteSpace: "nowrap" }}>
        {url}
        {g >= AT.url && g < AT.url + 54 ? <span style={{ display: "inline-block", width: 22, height: 50, marginLeft: 4, verticalAlign: "-9px", background: Math.floor(g / 14) % 2 ? "transparent" : C.indigo }} /> : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: STORE.y + STORE.h + 186, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 38, letterSpacing: "0.06em", color: C.ink2, opacity: license, transform: `translateY(${(1 - license) * 14}px)` }}>
        MIT 开源
      </div>
      <Fingers
        g={g}
        scale={1.7}
        taps={[
          [AT.star, STAR.x, STAR.y],
          [AT.get, GET.x, GET.y],
        ]}
      />
    </AbsoluteFill>
  );
};
