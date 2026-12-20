import { Video } from "@remotion/media";
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { assets } from "../assets.gen";
import { Silk, PAPER, type SilkLook } from "../components/silk";
import { Cmd, Rise } from "../components/type";
import { useBeat } from "../components/useBeat";
import { COLS, GLYPHS, LEFT, READS } from "../data/prompt";
import { at, B, C, clamp01, ease, H, KAI, mix, MONO, W } from "../theme";

// 第 112–144 拍：画面读成词，词再变回画面。
// 同一张字格用两次：一格 40×40 的色块正好对应两个字符。先是画面碎成色块、色块收成字；抽空处字又长成色块、色块细化成新画面。

const CELL = 40, CW = W / COLS, ROW_N = H / CELL, COL_N = W / CELL;
/** 字墙占前 22 行，底下留给题 */
const WALL = 22;

/** 把一张图缩成 48×27 个颜色 */
const useBlocks = (src: string) => {
  const [handle] = useState(() => delayRender(`取色 ${src}`));
  const [img, setImg] = useState<{ img: HTMLImageElement; rgb: Uint8ClampedArray } | null>(null);
  useLayoutEffect(() => {
    let live = true;
    const el = new Image();
    el.src = staticFile(src);
    el.decode().then(() => {
      const c = document.createElement("canvas");
      c.width = COL_N; c.height = ROW_N;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (!g) throw new Error("取不到 2D 画布");
      g.imageSmoothingQuality = "high";
      g.drawImage(el, 0, 0, COL_N, ROW_N);
      if (live) setImg({ img: el, rgb: g.getImageData(0, 0, COL_N, ROW_N).data });
      continueRender(handle);
    }).catch((e) => { throw new Error(`载入 ${src} 失败：${e}`); });
    return () => { live = false; };
  }, [src, handle]);
  return img;
};

const jitter = Array.from({ length: COL_N * ROW_N }, (_, i) => random(`cell-${i}`));
const INK = [20, 20, 22], BLUE = [0, 47, 167];

/** 字墙往上走到时间线那一段，停在整行上 */
const scrollAt = (b: number) => 19 * at(b, 127.4, 5.6, ease.inOut);

// ───────── 读片标注 ─────────
/** 每件事在画面里的落点（随镜头走，坐标按 1920×1080），和它什么时候被读到 */
const POINTS: readonly (readonly (readonly [number, number, number])[])[] = [
  [[112, 330, 300], [118, 300, 330], [124, 200, 360]],
  [[112, 620, 300], [124, 620, 300]],
  [[112, 1700, 330], [113.85, 1672, 330], [115.7, 1548, 320], [117.55, 1425, 300], [119.4, 1304, 290], [121.25, 1090, 290], [124, 900, 290]],
  [[112, 1540, 660], [124, 1540, 660]],
  [[112, 1770, 440], [124, 1770, 440]],
];
const X0 = [64, 432, 850, 1250, 1600], ON = [113, 115, 117, 119, 121];
const pos = (i: number, b: number) => {
  const k = POINTS[i], n = k.findIndex((p) => b < p[0]);
  if (n <= 0) return n === 0 ? [k[0][1], k[0][2]] : [k[k.length - 1][1], k[k.length - 1][2]];
  const t = (b - k[n - 1][0]) / (k[n][0] - k[n - 1][0]);
  return [mix(k[n - 1][1], k[n][1], t), mix(k[n - 1][2], k[n][2], t)];
};

const Notes: React.FC<{ b: number }> = ({ b }) => {
  const gone = at(b, 122.9, 0.8, ease.line);
  return (
    <AbsoluteFill>
      {READS.map((r, i) => {
        const p = at(b, ON[i], 0.8, ease.inOut), t = at(b, ON[i] + 0.35, 0.9);
        if (p <= 0) return null;
        const [x, y] = pos(i, b), x0 = X0[i] + 24, bend = 168;
        const len = Math.hypot(x - x0, y - bend) + (bend - 122);
        return (
          <React.Fragment key={r.key}>
            <svg width={W} height={H} style={{ position: "absolute", overflow: "visible", opacity: 1 - gone, filter: "drop-shadow(0 1px 3px rgba(0,0,0,.8))" }}>
              <path d={`M${x0} 122 L${x0} ${bend} L${x} ${y}`} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
              <circle cx={x} cy={y} r={9 * t} fill="#fff" />
              <circle cx={x} cy={y} r={9 + 26 * ((b * 0.5) % 1)} fill="none" stroke="#fff" strokeWidth={2.5} opacity={t * (1 - ((b * 0.5) % 1))} />
              {i === 3 ? <path d={`M${x} ${y} h${230 * at(b, ON[i] + 0.4, 2)} m-26 -18 l26 18 l-26 18`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={t} /> : null}
            </svg>
            <div style={{ position: "absolute", left: X0[i], top: 14, opacity: t, transform: `translateY(${(1 - t) * -24}px)`, whiteSpace: "nowrap" }}>
              <div style={{ fontFamily: KAI, fontSize: 44, lineHeight: 1.12, color: C.white }}>{r.key}</div>
              <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 31, lineHeight: 1.3, color: "#A9C1FF", opacity: 1 - gone }}>{r.short}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── 字墙 ─────────
const Wall: React.FC<{ b: number }> = ({ b }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const from = useBlocks(assets.readEnd), to = useBlocks(assets.turn);
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g || !from || !to) return;
    g.clearRect(0, 0, W, H);
    const back = b > 130, scroll = scrollAt(b);
    const src = back ? to : from;
    // 色块：先从左上往右下一片片盖住画面，再各自缩回去，留下字；后半段从中心往外长出来
    for (let r = 0; r < ROW_N; r++) for (let c = 0; c < COL_N; c++) {
      const i = r * COL_N + c, j = jitter[i];
      let k: number;
      if (!back) {
        const d = (c / COL_N + r / ROW_N) / 2;
        k = b < 122.6 + d * 0.9 + j * 0.35 ? 0 : 1 - at(b, 124 + d * 1.5 + j * 0.5, 0.8, ease.inOut);
      } else {
        const d = Math.hypot((c + 0.5) / COL_N - 0.5, ((r + 0.5) / ROW_N - 0.5) * 0.7) * 1.5;
        k = at(b, B.turn + d * 1.9 + j * 0.5, 0.7, ease.inOut);
      }
      if (k <= 0) continue;
      const s = CELL * k + (k >= 1 ? 0.6 : 0), o = (CELL - s) / 2;
      g.fillStyle = `rgb(${src.rgb[i * 4]},${src.rgb[i * 4 + 1]},${src.rgb[i * 4 + 2]})`;
      g.fillRect(c * CELL + o, r * CELL + o, s, s);
    }
    if (b > 123.6 && b < 139.6) {
      g.textAlign = "center"; g.textBaseline = "middle";
      for (const q of GLYPHS) {
        const y = (q.row + 1 - scroll) * CELL + CELL / 2, x = q.col * CW + CW / 2;
        const rowN = y / CELL;
        if (rowN < 0.2 || rowN > WALL) continue;
        const ci = Math.min(ROW_N - 1, Math.max(0, Math.floor(rowN))) * COL_N + Math.floor(q.col / 2);
        const d = (x / W + y / H) / 2;
        // 字先带着画面的颜色，再沉成墨色；抽空处反过来
        const inn = at(b, 124 + d * 1.5 + jitter[ci] * 0.5, 0.6, ease.line), cool = at(b, 125.2 + d * 1.4, 1.2, ease.soft);
        const dc = Math.hypot(x / W - 0.5, (y / H - 0.5) * 0.7) * 1.5, warm = at(b, B.turn + dc * 1.9 - 0.5, 0.8, ease.line);
        const key = q.read >= 0 ? at(b, 126 + q.read * 0.5, 0.8, ease.line) : 0;
        const ink = key > 0 ? BLUE.map((v, n) => mix(INK[n], v, key)) : INK;
        const mixT = back ? 1 - warm : cool;
        const col = [0, 1, 2].map((n) => mix(src.rgb[ci * 4 + n], ink[n], mixT));
        const edge = clamp01((rowN - 0.2) / 1.2) * clamp01((WALL - rowN) / 1.6);
        g.globalAlpha = inn * mix(1, q.read >= 0 ? 1 : 0.62, mixT) * edge;
        g.font = `${q.read >= 0 ? 760 : 460} 32px "Mona Sans Mono"`;
        g.fillStyle = `rgb(${col.map(Math.round).join(",")})`;
        g.fillText(q.ch, x, y);
      }
      g.globalAlpha = 1;
    }
    // 色块一级一级变细，最后一级就是新画面
    if (b >= 140) {
      const step = b < 141 ? 20 : b < 142 ? 10 : b < 143 ? 4 : 1;
      const a = clamp01((b - Math.floor(b)) * 3.2);
      const tiny = document.createElement("canvas");
      tiny.width = W / step; tiny.height = H / step;
      const tg = tiny.getContext("2d");
      if (!tg) throw new Error("取不到 2D 画布");
      tg.imageSmoothingQuality = "high";
      if (b >= 141) {
        const prev = document.createElement("canvas"), ps = b < 142 ? 20 : b < 143 ? 10 : 4;
        prev.width = W / ps; prev.height = H / ps;
        const pg = prev.getContext("2d");
        if (!pg) throw new Error("取不到 2D 画布");
        pg.imageSmoothingQuality = "high";
        pg.drawImage(to.img, 0, 0, prev.width, prev.height);
        g.imageSmoothingEnabled = false;
        g.drawImage(prev, 0, 0, W, H);
      }
      tg.drawImage(to.img, 0, 0, tiny.width, tiny.height);
      g.imageSmoothingEnabled = step === 1;
      g.globalAlpha = a;
      g.drawImage(tiny, 0, 0, W, H);
      g.globalAlpha = 1;
    }
  }, [b, from, to]);
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", width: W, height: H }} />;
};

/** 词组旁的小标签：从画面顶上飞到原文里对应的位置 */
const Tags: React.FC<{ b: number }> = ({ b }) => {
  const heads = useMemo(() => READS.map((_, i) => GLYPHS.find((g) => g.read === i)!), []);
  const scroll = scrollAt(b), out = at(b, B.turn - 0.7, 0.7, ease.in);
  return (
    <AbsoluteFill>
      {READS.map((r, i) => {
        const p = at(b, 124 + i * 0.3, 2, ease.inOut);
        const x1 = LEFT * CW - 136, y1 = (heads[i].row + 1 - scroll) * CELL - 7;
        const x = mix(X0[i], x1, p), y = mix(14, y1, p) - Math.sin(p * Math.PI) * -90;
        const row = y1 / CELL;
        const vis = b < 123.7 ? 0 : clamp01((b - 123.7) * 8) * (p < 1 ? 1 : clamp01(row / 0.8)) * clamp01((WALL - 1 - row) / 0.8 + (1 - p) * 9);
        return (
          <div key={r.key} style={{ position: "absolute", left: x, top: y, opacity: vis * (1 - out), fontFamily: KAI, fontSize: mix(44, 38, p), lineHeight: 1.12, color: C.white, background: C.blue, padding: `${3 * p}px ${14 * p}px ${5 * p}px`, whiteSpace: "nowrap", boxShadow: `0 10px 26px rgba(0,30,110,${0.3 * p})` }}>{r.key}</div>
        );
      })}
    </AbsoluteFill>
  );
};

const look = (b: number): SilkLook => ({ blend: 0, ink: 0.5, y: 0.12, half: 0.34, tilt: 0.14, flow: b * 0.2, paper: PAPER });

export const Read: React.FC = () => {
  const b = useBeat(B.read);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {b > 122 && b < 142 ? <Silk a="bf" look={look} from={B.read} /> : null}
      {b < 124.2 ? <AbsoluteFill style={{ opacity: b < 123.95 ? 1 : 0 }}><Video src={staticFile(assets.readA)} muted style={{ width: W, height: H }} /></AbsoluteFill> : null}
      {b > 122.5 ? <Wall b={b} /> : null}
      {b < 123.8 ? <Notes b={b} /> : null}
      {b > 123.6 && b < B.turn + 0.2 ? <Tags b={b} /> : null}
      <Rise text="提示词逆向" b={b} on={126.4} off={135.4} size={112} style={{ position: "absolute", left: 84, bottom: 42 }} />
      <Cmd b={b} lines={[{ on: 127, off: 135.4, text: "prompt/B1.txt" }]} plain size={36} style={{ right: 84, bottom: 64, minWidth: 800 }} />
      <Rise text="可灵 4.5 Preview 生成 · 代码精剪" b={b} on={139.2} off={142.9} size={72} color={C.white} gap={0.045} style={{ position: "absolute", left: 84, bottom: 18 }} />
    </AbsoluteFill>
  );
};
