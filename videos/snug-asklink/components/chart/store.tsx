import { Easing, Img, interpolate, staticFile } from "remotion";
import { Glyph, type Icon } from "../../../../engine/Glyph";
import { backOut, clamp, outExpo, prog, punch } from "../../../../engine/motion";
import { assets } from "../../assets.gen";
import { ARROW_DOWN, BRUSH, CHEVRON_LEFT, GAMEPAD, GRID, HAMMER, PERSON, PLANE, ROCKET, SEARCH, STAR } from "./icons";
import { BACK, BLUE, GRAY, HEAD, INK, PILL, ROW, RULE, SIDEBAR, TOOLBAR, WIN, lerp, rowY } from "./layout";

// Mac App Store 的「排行榜」页面，照真实窗口画：侧栏、工具栏、大标题、栏目名、一行行的 App。
// 里面的内容照 App Store 中国区 Mac 商务免费榜原样写（名称、副标题、有没有「App 内购买」），2026-12-01 取自 Apple 的榜单页面。
// 尺寸、字号、颜色见 layout.ts；这里全部按点画，外面再整体放大。

/** 界面字：系统字体（拉丁字母和数字是 SF，中文落到苹方），和真实窗口一致 */
const SF = `system-ui, "PingFang SC", sans-serif`;

export type App = { name: string; sub: string; icon: string; iap: boolean };
/** 商务免费榜前五，照榜单原样 */
export const TOP: readonly App[] = [
  { name: "腾讯会议-多人实时视频会议软件", sub: "安全高效的移动在线办公平台", icon: assets.chartMeeting, iap: true },
  { name: "飞书：字节跳动旗下 AI 工作平台", sub: "接入豆包工作｜AI智能办公｜一站式协同办公与业务提效", icon: assets.chartFeishu, iap: false },
  { name: "企业微信", sub: "企业通讯与办公工具", icon: assets.chartWecom, iap: false },
  { name: "钉钉 - AI时代的工作方式", sub: "AI时代的工作方式", icon: assets.chartDingtalk, iap: false },
  { name: "连连控-远程控制", sub: "稳定流畅的跨平台远程桌面工具，安全远程连接电脑、手机等设备", icon: assets.asklinkIcon, iap: true },
];

const pour = Easing.bezier(0.35, 0, 0.3, 1);

/**
 * 「获取」按钮，照 App Store 的样子一路变过去：灰底蓝字的胶囊 → 点下去缩成一个圆，蓝色进度环走满 → 展开成「打开」。
 * x、y 是中心，w、h 是胶囊的大小；不给 tapAt 就是一枚不会动的「获取」
 */
export const StoreButton: React.FC<{ g: number; x: number; y: number; w: number; h: number; show?: number; tapAt?: number; doneAt?: number }> = ({ g, x, y, w, h, show = 1, tapAt, doneAt }) => {
  if (show <= 0) return null;
  if (tapAt === undefined || doneAt === undefined) {
    return (
      <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: h, background: PILL, opacity: Math.min(1, show), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SF, fontWeight: 600, fontSize: h * 0.5, color: BLUE, whiteSpace: "nowrap" }}>
        获取
      </div>
    );
  }
  const press = interpolate(g, [tapAt - 3, tapAt, tapAt + 5, tapAt + 10], [0, 1, 1, 0], clamp);
  const toRing = prog(g, tapAt + 3, 12, outExpo);
  const open = prog(g, doneAt, 16, backOut);
  const ring = toRing * (1 - prog(g, doneAt, 8, outExpo));
  const width = lerp(lerp(w, h, toRing), w, open);
  const p = interpolate(g, [tapAt + 12, doneAt], [0, 1], { ...clamp, easing: pour });
  const stroke = h * 0.09;
  const r = h / 2 - stroke / 2 - h * 0.04;
  const len = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y - h / 2, width, height: h, opacity: Math.min(1, show), transform: `scale(${(1 - 0.06 * press) * punch(g, doneAt + 2, 0.08, 20)})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: h, background: PILL, opacity: 1 - ring }} />
      <svg width={h} height={h} viewBox={`0 0 ${h} ${h}`} style={{ position: "absolute", left: (width - h) / 2, top: 0, opacity: ring, transform: "rotate(-90deg)" }}>
        <circle cx={h / 2} cy={h / 2} r={r} fill="none" stroke="#E5E5EA" strokeWidth={stroke} />
        <circle cx={h / 2} cy={h / 2} r={r} fill="none" stroke={BLUE} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} />
      </svg>
      <div style={{ position: "absolute", left: width / 2 - h * 0.13, top: h * 0.37, width: h * 0.26, height: h * 0.26, borderRadius: h * 0.05, background: BLUE, opacity: ring }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SF, fontWeight: 600, fontSize: h * 0.5, color: BLUE, whiteSpace: "nowrap" }}>
        <span style={{ position: "absolute", opacity: 1 - prog(g, tapAt + 1, 6, outExpo) }}>获取</span>
        <span style={{ position: "absolute", opacity: prog(g, doneAt + 4, 10, outExpo) }}>打开</span>
      </div>
    </div>
  );
};

const LIGHTS = ["#FF5F57", "#FEBC2E", "#28C840"] as const;
const MENU: readonly (readonly [Icon, string])[] = [
  [STAR, "探索"],
  [GAMEPAD, "Arcade"],
  [BRUSH, "创作"],
  [PLANE, "工作"],
  [ROCKET, "游戏"],
  [HAMMER, "开发"],
  [GRID, "类别"],
  [ARROW_DOWN, "更新"],
];
/** 排行榜是从「类别」里点进来的 */
const SELECTED = 6;

const Sidebar: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 0, width: SIDEBAR.w, height: WIN.h, background: SIDEBAR.bg }}>
    {LIGHTS.map((c, i) => (
      <div key={c} style={{ position: "absolute", left: 26 + i * 23 - 6.5, top: 26 - 6.5, width: 13, height: 13, borderRadius: 7, background: c, boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.12)" }} />
    ))}
    <div style={{ position: "absolute", left: 10, top: 59.5, width: 200, height: 28.5, borderRadius: 15, background: "#E4E3E4", display: "flex", alignItems: "center", gap: 6, paddingLeft: 9, fontFamily: SF, fontSize: 13, color: "#7A797A" }}>
      <Glyph icon={SEARCH} size={14} />
      搜索
    </div>
    {MENU.map(([icon, label], i) => {
      const on = i === SELECTED;
      const y = 125 + i * 38;
      return (
        <div key={label}>
          {on ? <div style={{ position: "absolute", left: 10, top: y - 18.75, width: 200, height: 37.5, borderRadius: 9, background: "#E8E7E8" }} /> : null}
          <div style={{ position: "absolute", left: 20, top: y - 12, height: 24, display: "flex", alignItems: "center", gap: 9.5, fontFamily: SF, fontSize: 13, fontWeight: on ? 600 : 500, color: on ? "#4B4A4B" : "#737273", whiteSpace: "nowrap" }}>
            <Glyph icon={icon} size={19} />
            {label}
          </div>
        </div>
      );
    })}
    <div style={{ position: "absolute", left: 21, top: WIN.h - 50, height: 30, display: "flex", alignItems: "center", gap: 9, fontFamily: SF, fontSize: 13, fontWeight: 600, color: INK, whiteSpace: "nowrap" }}>
      <Glyph icon={PERSON} size={28} style={{ color: "#A3A2A3" }} />
      登录
    </div>
  </div>
);

/** 一行里除图标以外的东西。lit 0..1 是这一行露出来多少；button 是这一行的按钮（连连控那一行会动，别的不动） */
const RowText: React.FC<{ i: number; app: App; lit: number; iap: number; children: React.ReactNode }> = ({ i, app, lit, iap, children }) => {
  const y = rowY(i);
  const line = (dy: number, size: number): React.CSSProperties => ({ position: "absolute", left: ROW.text.x, top: y + dy - size * 0.7, width: ROW.text.w, height: size * 1.4, lineHeight: `${size * 1.4}px`, fontFamily: SF, fontSize: size, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" });
  return (
    <div style={{ opacity: lit }}>
      <div style={{ position: "absolute", left: ROW.rank.x - 20, top: y - 12, width: 40, height: 24, lineHeight: "24px", textAlign: "center", fontFamily: SF, fontSize: ROW.rank.size, fontWeight: 600, color: INK }}>{i + 1}</div>
      <div style={{ ...line(ROW.text.nameDy, ROW.text.nameSize), fontWeight: 500, color: INK }}>{app.name}</div>
      <div style={{ ...line(ROW.text.subDy, ROW.text.subSize), color: GRAY }}>{app.sub}</div>
      {children}
      {app.iap ? (
        <div style={{ position: "absolute", left: ROW.get.x - 40, top: y + ROW.iap.dy - 5, width: 80, height: 10, lineHeight: "10px", textAlign: "center", fontFamily: SF, fontSize: ROW.iap.size, fontWeight: 500, color: GRAY, whiteSpace: "nowrap", opacity: iap }}>App 内购买</div>
      ) : null}
      <div style={{ position: "absolute", left: ROW.rule.x0, top: y + ROW.rule.dy - 0.5, width: ROW.rule.x1 - ROW.rule.x0, height: 1, background: RULE }} />
    </div>
  );
};

/**
 * 整扇窗口（按点画，宽 692、高 567）。
 * rows[i] 是第 i 行露出来多少（0..1，图标带一点弹）；dim 是前四行让到后面的程度（只淡一半，图标和名字照样认得出）；连连控那一行的图标不在这里画（它是从开场飞进来的那一枚，画在窗口外面一层）。
 */
export const StoreWindow: React.FC<{ g: number; rows: readonly number[]; dim: number; tapAt: number; doneAt: number }> = ({ g, rows, dim, tapAt, doneAt }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: WIN.w, height: WIN.h, background: "#fff" }}>
    <Sidebar />
    <div style={{ position: "absolute", left: SIDEBAR.w, top: TOOLBAR.h - 0.5, width: WIN.w - SIDEBAR.w, height: 1, background: "#E5E5E5" }} />
    <div style={{ position: "absolute", left: BACK.x - BACK.d / 2, top: BACK.y - BACK.d / 2, width: BACK.d, height: BACK.d, borderRadius: "50%", background: "#F0F0F0", boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#8A8A8A" }}>
      <Glyph icon={CHEVRON_LEFT} size={17} style={{ marginLeft: -1.5 }} />
    </div>
    <div style={{ position: "absolute", left: HEAD.x, top: HEAD.titleY - 24, height: 48, lineHeight: "48px", fontFamily: SF, fontSize: HEAD.titleSize, fontWeight: 700, color: INK, whiteSpace: "nowrap" }}>排行榜</div>
    <div style={{ position: "absolute", left: HEAD.ruleX, top: HEAD.ruleY - 0.5, width: WIN.w - HEAD.ruleX, height: 1, background: RULE }} />
    <div style={{ position: "absolute", left: HEAD.x, top: HEAD.sectionY - 16, height: 32, lineHeight: "32px", fontFamily: SF, fontSize: HEAD.sectionSize, fontWeight: 500, color: INK, whiteSpace: "nowrap" }}>免费 App 排行</div>
    {TOP.map((app, i) => {
      const last = i === TOP.length - 1;
      const lit = Math.min(1, rows[i] * 1.4);
      return (
        <div key={app.name} style={{ opacity: last ? 1 : 1 - 0.5 * dim }}>
          {last ? null : (
            <Img src={staticFile(app.icon)} style={{ position: "absolute", left: ROW.icon.x - ROW.icon.s / 2, top: rowY(i) - ROW.icon.s / 2, width: ROW.icon.s, height: ROW.icon.s, opacity: lit, transform: `scale(${0.6 + 0.4 * rows[i]})` }} />
          )}
          <RowText i={i} app={app} lit={lit} iap={last ? 1 - prog(g, tapAt, 8, outExpo) : 1}>
            {last ? <StoreButton g={g} x={ROW.get.x} y={rowY(i)} w={ROW.get.w} h={ROW.get.h} tapAt={tapAt} doneAt={doneAt} /> : <StoreButton g={g} x={ROW.get.x} y={rowY(i)} w={ROW.get.w} h={ROW.get.h} />}
          </RowText>
        </div>
      );
    })}
  </div>
);
