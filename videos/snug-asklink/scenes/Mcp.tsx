import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Glyph, type Icon } from "../../../engine/Glyph";
import { backOut, clamp, inOutQuint, outExpo, outQuint, prog, typed } from "../../../engine/motion";
import { assets } from "../assets.gen";
import { APPLE, FILE_ARCHIVE, FILE_TEXT, UBUNTU, WINDOWS } from "../components/mcp/icons";
import { AT, B, CARD, COMMAND, DEVICES, type Os, PACKAGE, PROMPT, type Rect, STRIP, TERM, TERM_IN, TILE, TRUNK_X, WIN, lerpRect, rowY, tileRect } from "../components/mcp/plan";
import { Phrases, Title } from "../components/type";
import { C, MONO, SANS } from "../theme";

// 交给 AI（J7）：全部代码画。上面是 Claude Code 的终端，下面是一面屏幕墙；终端里每调一个连连控的 MCP 工具，墙上就有对应的事发生。
// 一句「把新版本装到所有测试机」串起四类能力，一小节一类：
//   设备（list_devices）六块屏亮起 → 文件传输（upload_file）安装包沿线分发 → 远程命令（command pipe）同一条命令齐跑、日志收回 →
//   远程桌面（connect_remote_channel）其中一块屏放大成连连控的远程桌面窗口。
// 起手的终端和上一步实录里外接屏上的 Claude Code 在同一个位置接上；收尾时屏幕和窗口收拢到落版那张 GitHub 卡片的位置。
// MCP 没有鼠标、键盘、截图工具，所以这里不画 AI 在远程屏幕上点按。

export const MCP_FROM = AT.in;
export const MCP_LEN = AT.clear - MCP_FROM;

const OS_ICON: Record<Os, Icon> = { mac: APPLE, win: WINDOWS, linux: UBUNTU };
const INK = "#1c1b2e";
const DIM = "#7b7896";
const LINE = "rgba(21,18,46,0.10)";

/** 第 i 块屏亮起的帧：每半拍一块 */
const tileAt = (i: number) => AT.devices + B(i * 0.5) - B(0) + 6;
/** 安装包到第 i 台的帧，和它传完的帧（各台快慢不一样） */
const sendAt = (i: number) => AT.upload + 4 + i * 5;
const sentAt = (i: number) => sendAt(i) + 34 + Math.round(random(`mcp-up-${i}`) * 46);

// ── 终端 ──────────────────────────────────────────────────────────────

/** 一行工具调用：圆点、工具名、参数，右边是结果；在跑的时候点在闪，跑完变成绿的 */
const Call: React.FC<{ g: number; at: number; done: number; tool: string; arg?: string; result: string }> = ({ g, at, done, tool, arg, result }) => {
  const k = prog(g, at, 14, outExpo);
  if (k <= 0) return null;
  const ok = g >= done;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, height: 52, opacity: k, transform: `translateX(${(1 - k) * -16}px)`, whiteSpace: "nowrap" }}>
      <span style={{ width: 16, height: 16, borderRadius: 8, background: ok ? C.mint : C.indigo, opacity: ok ? 1 : 0.45 + 0.55 * Math.abs(Math.sin((g - at) / 5)) }} />
      <span style={{ color: INK, fontWeight: 700 }}>{tool}</span>
      {arg ? <span style={{ color: C.indigo }}>{arg}</span> : null}
      <span style={{ marginLeft: "auto", color: ok ? "#0d9c81" : DIM, fontWeight: 600, opacity: prog(g, done, 10, outExpo) }}>{result}</span>
    </div>
  );
};

const Terminal: React.FC<{ g: number }> = ({ g }) => {
  const show = prog(g, AT.in, 20, inOutQuint);
  const gone = prog(g, AT.gather, 30, inOutQuint);
  if (show <= 0 || gone >= 1) return null;
  const r = lerpRect(TERM_IN, TERM, prog(g, AT.glide, 40, inOutQuint));
  const slash = typed("/mcp", g, AT.slash, 14);
  const ask = typed(PROMPT, g, AT.prompt, AT.promptEnter - AT.prompt - 8);
  const listed = prog(g, AT.slashEnter + 6, 16, outExpo);
  const caret = Math.floor(g / 16) % 2 === 0;
  const typing = g < AT.slashEnter ? "slash" : g >= AT.prompt - 10 && g < AT.promptEnter ? "ask" : null;
  const Caret = <span style={{ display: "inline-block", width: 15, height: 35, marginLeft: 3, verticalAlign: "-7px", background: caret ? C.indigo : "transparent" }} />;
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y - gone * 120,
        width: r.w,
        height: r.h,
        borderRadius: 6 + 16 * prog(g, AT.glide, 40, inOutQuint),
        background: "#ffffff",
        boxShadow: `0 30px 70px rgba(63,85,255,${0.16 * show}), 0 0 0 1.5px ${LINE}`,
        opacity: show * (1 - gone),
        overflow: "hidden",
        fontFamily: MONO,
        fontSize: 31,
        color: INK,
        padding: "22px 36px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 44, color: DIM, fontSize: 26, whiteSpace: "nowrap" }}>
        <span style={{ color: "#D97757", fontSize: 32, lineHeight: 1 }}>✻</span>
        <span style={{ fontWeight: 700, color: INK }}>Claude Code</span>
      </div>
      <div style={{ height: 52, display: "flex", alignItems: "center", gap: 16, whiteSpace: "nowrap" }}>
        <span style={{ color: DIM }}>&gt;</span>
        <span>
          {slash}
          {typing === "slash" ? Caret : null}
        </span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12, opacity: listed, transform: `translateX(${(1 - listed) * 20}px)` }}>
          <Img src={staticFile(assets.asklinkIcon)} style={{ width: 40, height: 40 }} />
          <span style={{ fontWeight: 700 }}>asklink</span>
          <span style={{ color: "#0d9c81", fontWeight: 600 }}>✔ connected</span>
          <span style={{ color: DIM }}>· 18 tools</span>
        </span>
      </div>
      {g >= AT.prompt - 10 ? (
        <div style={{ height: 52, display: "flex", alignItems: "center", gap: 16, whiteSpace: "nowrap" }}>
          <span style={{ color: DIM }}>&gt;</span>
          <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 33 }}>
            {ask}
            {typing === "ask" ? Caret : null}
          </span>
        </div>
      ) : null}
      <div style={{ marginTop: 6 }}>
        <Call g={g} at={AT.devices - 6} done={AT.devicesDone - 30} tool="list_devices" result="6 台在线" />
        <Call g={g} at={AT.upload - 6} done={AT.uploadDone - 16} tool="upload_file" arg={PACKAGE} result="6 / 6" />
        <Call g={g} at={AT.command - 6} done={AT.exit0} tool="write_command_pipe" arg={COMMAND} result="exit 0" />
        <Call g={g} at={AT.remote - 6} done={AT.remoteOn} tool="connect_remote_channel" arg={DEVICES[0].name} result="connected" />
      </div>
    </div>
  );
};

// ── 走线 ──────────────────────────────────────────────────────────────

/** 从终端底边沿中缝往下的主干，到每一行分出左右两小段。随着屏幕一块块亮起往下长 */
const Wires: React.FC<{ g: number; fade: number }> = ({ g, fade }) => {
  const top = TERM.y + TERM.h;
  const grow = interpolate(g, [AT.devices, tileAt(5) + 8], [0, 1], clamp);
  const bottom = top + (rowY(2) - top) * grow;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: fade }}>
      <line x1={TRUNK_X} y1={top} x2={TRUNK_X} y2={bottom} stroke={C.indigo} strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />
      {DEVICES.map((d, i) => {
        const k = prog(g, tileAt(i) - 4, 16, outExpo);
        const y = rowY(Math.floor(i / 2));
        const dir = i % 2 === 0 ? -1 : 1;
        return k > 0 ? <line key={d.name} x1={TRUNK_X} y1={y} x2={TRUNK_X + dir * (TILE.gutter / 2) * k} y2={y} stroke={C.indigo} strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" /> : null;
      })}
    </svg>
  );
};

/** 沿线走的一个小包：down 是从终端到第 i 台，否则反过来（日志收回） */
const Packet: React.FC<{ g: number; at: number; i: number; icon: Icon; down: boolean; color: string }> = ({ g, at, i, icon, down, color }) => {
  const dur = 22;
  if (g < at || g > at + dur) return null;
  const raw = interpolate(g, [at, at + dur], [0, 1], clamp);
  const k = down ? raw : 1 - raw;
  const top = TERM.y + TERM.h;
  const y1 = rowY(Math.floor(i / 2));
  const dir = i % 2 === 0 ? -1 : 1;
  const legA = y1 - top;
  const legB = TILE.gutter / 2 + 50;
  const d = k * (legA + legB);
  const x = d < legA ? TRUNK_X : TRUNK_X + dir * (d - legA);
  const y = d < legA ? top + d : y1;
  const o = Math.sin(raw * Math.PI) ** 0.5;
  return (
    <div style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: 13, background: "#fff", boxShadow: `0 6px 16px rgba(63,85,255,0.3), 0 0 0 2px ${color}`, display: "flex", alignItems: "center", justifyContent: "center", color, opacity: o }}>
      <Glyph icon={icon} size={26} />
    </div>
  );
};

// ── 屏幕墙 ────────────────────────────────────────────────────────────

/** 一块屏里的内容：先是空桌面，然后收文件（进度条），然后跑命令（小终端），最后打勾 */
const Screen: React.FC<{ g: number; i: number }> = ({ g, i }) => {
  const d = DEVICES[i];
  const sending = g >= sendAt(i) + 18 && g < AT.command - 4;
  const sent = prog(g, sendAt(i) + 18, sentAt(i) - sendAt(i) - 18, outQuint);
  const shell = g >= AT.command - 4;
  const cmd = typed(COMMAND, g, AT.write, 22);
  const lines = ["unpack  build-2.4.0", "copy    412 files", "restart service"];
  const done = prog(g, AT.exit0 + i * 2, 16, backOut);
  return (
    <div style={{ position: "absolute", left: 0, top: TILE.label, right: 0, bottom: 0, background: "#F5F4FF", fontFamily: MONO, fontSize: 24, color: INK, overflow: "hidden" }}>
      {sending ? (
        <div style={{ position: "absolute", left: 24, right: 24, top: 48 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: INK, whiteSpace: "nowrap" }}>
            <Glyph icon={FILE_ARCHIVE} size={30} style={{ color: C.indigo }} />
            <span style={{ fontWeight: 600 }}>{PACKAGE}</span>
            <span style={{ marginLeft: "auto", color: sent >= 1 ? "#0d9c81" : DIM, fontWeight: 700 }}>{sent >= 1 ? "✔" : `${Math.round(sent * 100)}%`}</span>
          </div>
          <div style={{ marginTop: 22, height: 14, borderRadius: 7, background: "rgba(63,85,255,0.14)", overflow: "hidden" }}>
            <div style={{ width: `${sent * 100}%`, height: "100%", borderRadius: 6, background: sent >= 1 ? C.mint : `linear-gradient(90deg, ${C.indigo}, ${C.violet})` }} />
          </div>
        </div>
      ) : null}
      {shell ? (
        <div style={{ position: "absolute", left: 22, right: 22, top: 18, lineHeight: "40px", whiteSpace: "nowrap" }}>
          <div>
            <span style={{ color: C.violet, fontWeight: 700 }}>{d.prompt}</span> {cmd}
            {g < AT.read && g >= AT.write - 6 ? <span style={{ display: "inline-block", width: 12, height: 27, marginLeft: 2, verticalAlign: "-5px", background: Math.floor(g / 12) % 2 ? "transparent" : C.indigo }} /> : null}
          </div>
          {lines.map((l, n) => {
            const k = prog(g, AT.read + n * 9 + i * 2, 8, outExpo);
            return (
              <div key={l} style={{ color: DIM, opacity: k, transform: `translateY(${(1 - k) * 8}px)` }}>
                {l}
              </div>
            );
          })}
        </div>
      ) : null}
      {done > 0 ? (
        <div style={{ position: "absolute", right: 18, bottom: 18, width: 54, height: 54, borderRadius: 27, background: C.mint, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${done})`, boxShadow: `0 0 0 ${8 * (1 - Math.min(1, done))}px rgba(18,194,161,0.35)` }}>✓</div>
      ) : null}
    </div>
  );
};

/** 第 i 块屏此刻的位置：墙上的格子 → 远程桌面打开后缩成底下一排 → 收拢到落版卡片 */
const tileSpot = (g: number, i: number): Rect & { scale: number } => {
  const home = tileRect(i);
  const toStrip = i === 0 ? 0 : prog(g, AT.remote + 4 + i * 2, 30, inOutQuint);
  const strip: Rect = { x: STRIP.x0 + (i - 1) * STRIP.pitch, y: STRIP.y, w: TILE.w * STRIP.scale, h: TILE.h * STRIP.scale };
  const a = lerpRect(home, strip, toStrip);
  const gather = prog(g, AT.gather + i * 2, 34, inOutQuint);
  const center: Rect = { x: CARD.x + CARD.w / 2 - a.w * 0.2, y: CARD.y + CARD.h / 2 - a.h * 0.2, w: a.w * 0.4, h: a.h * 0.4 };
  const b = lerpRect(a, center, gather);
  return { ...b, scale: b.w / TILE.w };
};

const Tile: React.FC<{ g: number; i: number }> = ({ g, i }) => {
  const d = DEVICES[i];
  const k = prog(g, tileAt(i), 22, backOut);
  if (k <= 0) return null;
  const spot = tileSpot(g, i);
  const online = prog(g, tileAt(i) + 10, 10, outExpo);
  // 第 0 块在远程桌面打开时化进那扇窗口里
  const morph = i === 0 ? prog(g, AT.remote + 2, 14) : 0;
  const gone = prog(g, AT.gather + i * 2 + 14, 20);
  const wake = interpolate(g, [tileAt(i), tileAt(i) + 4, tileAt(i) + 18], [0, 0.8, 0], clamp);
  return (
    <div style={{ position: "absolute", left: spot.x, top: spot.y, width: TILE.w, height: TILE.h, transformOrigin: "0 0", transform: `scale(${spot.scale * (0.6 + 0.4 * k)})`, opacity: Math.min(1, k * 1.5) * (1 - morph) * (1 - gone), borderRadius: 18, background: "#fff", overflow: "hidden", boxShadow: `0 16px 40px rgba(63,85,255,0.16), 0 0 0 1.5px ${LINE}` }}>
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: TILE.label, display: "flex", alignItems: "center", gap: 12, padding: "0 20px", fontFamily: MONO, fontWeight: 600, fontSize: 25, color: INK, whiteSpace: "nowrap" }}>
        <Glyph icon={OS_ICON[d.os]} size={26} style={{ color: INK }} />
        {d.name}
        <span style={{ marginLeft: "auto", width: 14, height: 14, borderRadius: 7, background: online > 0.5 ? C.mint : "#c9c7dd", boxShadow: online > 0.5 ? `0 0 10px ${C.mint}` : "none" }} />
      </div>
      <Screen g={g} i={i} />
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: wake }} />
    </div>
  );
};

/** 连连控里的远程桌面窗口：标签栏写着设备名，里面是那台 Mac 的桌面。从墙上第 0 块屏的位置放大出来 */
const RemoteWindow: React.FC<{ g: number }> = ({ g }) => {
  if (g < AT.remote) return null;
  const open = prog(g, AT.remote, 34, inOutQuint);
  const gather = prog(g, AT.gather, 36, inOutQuint);
  const r0 = lerpRect(tileRect(0), WIN, open);
  const r = lerpRect(r0, { x: CARD.x + CARD.w * 0.1, y: CARD.y, w: CARD.w * 0.8, h: CARD.h }, gather);
  const on = prog(g, AT.remoteOn, 14, outExpo);
  const bar = 60 * (r.w / WIN.w);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 20, overflow: "hidden", background: "#fff", opacity: Math.min(1, open * 3) * (1 - prog(g, AT.gather + 16, 20)), boxShadow: `0 40px 90px rgba(63,85,255,0.24), 0 0 0 1.5px ${LINE}` }}>
      <div style={{ height: bar, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", background: "#F2F1FA", fontFamily: MONO, fontWeight: 600, fontSize: 24 * (r.w / WIN.w), color: INK, whiteSpace: "nowrap" }}>
        <Img src={staticFile(assets.asklinkIcon)} style={{ width: bar * 0.62, height: bar * 0.62 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 12, height: bar * 0.72, padding: `0 ${bar * 0.36}px`, borderRadius: bar * 0.24, background: "#fff", boxShadow: `0 0 0 1.5px ${LINE}` }}>
          <Glyph icon={APPLE} size={bar * 0.36} style={{ color: INK }} />
          {DEVICES[0].name}
          <span style={{ width: 11, height: 11, borderRadius: 6, background: on > 0.5 ? C.mint : "#c9c7dd" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: bar, right: 0, bottom: 0, background: "#0d0f1a", overflow: "hidden" }}>
        <Img src={staticFile(assets.desktop4k)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: on, transform: `scale(${1.06 - 0.06 * on})` }} />
        {on < 1 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 44, height: 44, margin: -22, borderRadius: 22, border: "4px solid rgba(255,255,255,0.25)", borderTopColor: "#fff", transform: `rotate(${g * 14}deg)`, opacity: 1 - on }} /> : null}
      </div>
    </div>
  );
};

export const Mcp: React.FC = () => {
  const g = useCurrentFrame() + MCP_FROM;
  const out = AT.gather + 4;
  const wires = prog(g, AT.devices, 10) * (1 - prog(g, AT.remote, 16));
  return (
    <AbsoluteFill>
      <Title g={g} at={AT.connected} out={out} text="MCP 接入" y={196} size={100} />
      <Phrases
        g={g}
        out={out}
        y={326}
        size={40}
        items={[
          ["设备", AT.devices],
          ["文件传输", AT.upload],
          ["远程命令", AT.command],
          ["远程桌面", AT.remote],
        ]}
      />
      <Wires g={g} fade={wires} />
      {DEVICES.map((d, i) => (
        <Tile key={d.name} g={g} i={i} />
      ))}
      {DEVICES.map((d, i) => (
        <Packet key={`up-${d.name}`} g={g} at={sendAt(i)} i={i} icon={FILE_ARCHIVE} down color={C.indigo} />
      ))}
      {DEVICES.map((d, i) => (
        <Packet key={`log-${d.name}`} g={g} at={AT.logs + i * 4} i={i} icon={FILE_TEXT} down={false} color={C.violet} />
      ))}
      <RemoteWindow g={g} />
      <Terminal g={g} />
    </AbsoluteFill>
  );
};
