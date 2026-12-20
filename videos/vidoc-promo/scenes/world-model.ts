import { random } from "remotion";
import * as THREE from "three";
import { EXTRA, SHOTS, SOUND } from "../data/film";
import { at, B, clamp01, ease, hit, H, mix, W } from "../theme";

// 中段（第 16–112 拍）是同一个空间里的一个长镜头，这里只算「第 b 拍时，谁在哪、镜头在哪」，画在 World.tsx。
// 单位：一格画面宽 1.6、高 0.9。时间轴沿 x 排开，连续帧与飞行段沿 −z 往远处去。

export const FOV = 35;
const TAN = Math.tan((FOV / 2) * (Math.PI / 180));
/** 一格高 0.9 的画面正好铺满屏幕时，镜头离它多远 */
export const FILL = 0.45 / TAN;

export type Tile = {
  atlas: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  cell: number;
  x: number; y: number; z: number;
  rx: number; ry: number; rz: number;
  w: number;
  alpha: number;
  shadow: number;
  /** 圆角，占高度的比例 */
  round: number;
  /** 描亮：往白里提一点 */
  lift: number;
  /** 上下各裁掉多少（占高度的比例）：连续帧去掉影片自带的黑边 */
  crop?: number;
  /** 打成色块的程度：0 原样，1 最粗 */
  coarse?: number;
};
export type Bar = { x: number; y: number; z: number; half: number; angle: number; thick: number; tone: number; alpha: number };
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; roll: number };

const r = (k: string) => random(`vidoc-${k}`);
const rr = (k: string, a: number, b: number) => mix(a, b, r(k));

// ───────── 时间轴（第 48–72 拍）─────────
const PITCH = 1.7;
export const colX = (i: number) => (i - 8) * PITCH;
export const ROW_Y = -0.6;
const STEP = 0.94;
/** 取原画面的那一格：0:22，三格无畏舰 */
export const PICK = 22;
/** 展开连续帧的那一格：0:27，斜劈坦克 */
export const RUN = 27;

type Seed = { atlas: Tile["atlas"]; cell: number; col: number; row: number; w: number; T: [number, number, number]; R: [number, number, number]; spin: number; lag: number; stray: boolean };
const seeds: Seed[] = [];
const place = (k: string, near: boolean): Seed["T"] => {
  // 散开后的位置：镜头在 z = 12，中间给字留出一条通道，越近的越要往边上让
  for (let n = 0; ; n++) {
    const z = near ? rr(`${k}z${n}`, -2, 8.6) : rr(`${k}z${n}`, -30, -2);
    const d = 12 - z;
    const x = rr(`${k}x${n}`, -0.72, 0.72) * d;
    const y = rr(`${k}y${n}`, -0.46, 0.46) * d;
    // 通道要让出整张画面的大小，不只是它的中心
    if (Math.hypot(x / d / (0.27 + 0.8 / d), y / d / (0.145 + 0.6 / d)) > 1 || n > 60) return [x, y, z];
  }
};
const DARK = [17, 25, 26]; // 这几秒几乎全黑，不拿来漂
const seed = (atlas: Seed["atlas"], cell: number, col: number, row: number, w: number, near: boolean) => {
  const k = `${atlas}-${cell}`;
  seeds.push({ atlas, cell, col, row, w, T: place(k, near), R: [rr(k + "a", -0.7, 0.7), rr(k + "b", -0.9, 0.9), rr(k + "c", -0.6, 0.6)], spin: rr(k + "s", -0.05, 0.05), lag: r(k + "l"), stray: col < 0 || (col < 49 && !DARK.includes(col) && (row === 0 || r(k + "t") < 0.2)) });
};
EXTRA.forEach((_, i) => seed(0, i, i, 0, 1.6, r(`m${i}`) < 0.4));
{
  let c = 0;
  EXTRA.forEach((n, i) => { for (let k = 0; k < n; k++) seed(1, c++, i, k + 1, 1.6, r(`e${c}`) < 0.16); });
}
for (let i = 0; i < 64; i++) seed(4, i, -1, 0, 1.6, r(`x${i}`) < 0.75);

// ───────── 飞行（第 80–112 拍）─────────
/** 原片的剪点落在它自己的 130 拍/分上；按我们的 122 拍/分走，原片一拍对我们一拍，所以每一刀都踩在鼓点上 */
const SRC_BEAT = 60 / 130;
const S0 = 5.5;
export const FREEZE = 18.583;
/** 第 b 拍时，播放头在原片的第几秒 */
export const srcAt = (b: number) => {
  const s = S0 + (Math.min(b, B.side) - B.fly) * SRC_BEAT;
  if (b <= B.side) return s;
  // 转到侧面后带着原来的速度慢慢停到无畏舰入画的地方
  const D = 6.2, t = clamp01((b - B.side) / D), d = FREEZE - s;
  const v = (SRC_BEAT * D) / d;
  return s + d * (v * t + (3 - 2 * v) * t * t + (v - 2) * t * t * t);
};
export const U = 9; // 一秒对应的长度
export const FLY: [number, number, number] = [colX(RUN), 1.3, 14];
const FLOOR = FLY[1] - 1.55;
export const sideAt = (b: number) => at(b, B.side - 0.2, 3.6, ease.inOut);

const GATE_SIDE = (i: number) => (i % 2 ? 1 : -1);

export type Phrase = { t: number; en: string; zh: string; big?: boolean };
export const PHRASES: Phrase[] = [
  { t: 7.35, en: "use that passion", zh: "用这份激情" },
  { t: 9.2, en: "for this our final assault", zh: "投入最后的进攻" },
  { t: 11.98, en: "do not fear death", zh: "不要恐惧死亡" },
  { t: 13.45, en: "fear only defeat", zh: "失败比死亡更可怕" },
  { t: 14.75, en: "forward!", zh: "前进！", big: true },
  { t: 18.02, en: "we are being reinforced with a dreadnought", zh: "我们正得到一艘无畏舰的增援" },
];

// ───────── 镜头 ─────────
/** 单调三次插值：过每个关键点，速度连续，不会冲过头 */
const track = (keys: readonly (readonly [number, number])[]) => {
  const n = keys.length;
  const d = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0]));
  const m = keys.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (b: number) => {
    if (b <= keys[0][0]) return keys[0][1];
    if (b >= keys[n - 1][0]) return keys[n - 1][1];
    const i = keys.findIndex((k) => b < k[0]) - 1;
    const h = keys[i + 1][0] - keys[i][0], t = (b - keys[i][0]) / h;
    const a = 1 - t;
    return a * a * (1 + 2 * t) * keys[i][1] + t * a * a * h * m[i] + t * t * (3 - 2 * t) * keys[i + 1][1] - t * t * a * h * m[i + 1];
  };
};
const CX = colX(27.5);
const wideX = track([[16, 0], [48, 0], [50, 1.6], [53.5, 9], [60, CX], [64, CX]]);
/** 时间轴的底线落在屏幕多高处：底下始终给题和刻度留出位置 */
const baseAt = track([[48, 700], [50, 735], [53.5, 815], [64, 832]]);
const wideZ = track([[16, Math.log(12)], [47.4, Math.log(10.6)], [50, Math.log(6.4)], [53.5, Math.log(13)], [60, Math.log(92)], [64, Math.log(89)]]);
const wideY = (b: number) => mix(0, ROW_Y - 0.5 + ((baseAt(b) - H / 2) * TAN * 2 * Math.exp(wideZ(b))) / H, at(b, B.browse, 2, ease.soft));

const PX = colX(PICK), RX = colX(RUN);
const STACK = new THREE.Vector3(RX, 1.0, 0.6);
/** 播到第几帧：匀速往前流，只在起止处缓一下 */
const steady = (t: number) => mix(t, t * t * (3 - 2 * t), 0.6);
export const runCursor = (b: number) => 29 * at(b, B.run + 2.4, 5.2, steady);

/** 时间轴上的格子放大多少倍正好把格缝盖住 */
const SHUT = 0.07;
const gridShut = (b: number) => 1 + SHUT * at(b, B.run, 0.35, ease.soft) * (1 - at(b, B.run + 1.1, 0.9, ease.soft));

export const camAt = (b: number): Cam => {
  if (b < B.frame) {
    const x = wideX(b);
    return { pos: new THREE.Vector3(x, wideY(b), Math.exp(wideZ(b))), look: new THREE.Vector3(x + 0.9 * at(b, 48, 2, ease.soft) * (1 - at(b, 52, 6, ease.soft)), wideY(b), 0), roll: 0.02 * Math.sin(b * 0.11) * (1 - at(b, 46, 3)) };
  }
  if (b < B.run) {
    // 扎进 0:22：离得越远，偏得越多，所以目标一直往画面中心收
    const p = at(b, B.frame, 1.9, Easing3);
    const z0 = Math.exp(wideZ(64)), z = Math.exp(mix(Math.log(z0), Math.log(FILL), p));
    const k = (z - FILL) / (z0 - FILL);
    const x = mix(PX, wideX(64), k), y = mix(ROW_Y, wideY(64), k);
    return { pos: new THREE.Vector3(x, y, z), look: new THREE.Vector3(x, y, 0), roll: 0 };
  }
  // 退出来，顺着时间轴甩到 0:27，再绕到一旁看连续帧
  const out = at(b, B.run, 1.1, ease.inOut), go = at(b, B.run + 0.25, 1.5, ease.inOut);
  const orbit = at(b, B.run + 1.2, 2, ease.inOut);
  const yaw = mix(0, -0.2, orbit) + 0.3 * at(b, B.run + 2.6, 6, ease.line);
  const R = mix(13.2, 11.6, at(b, B.run + 2.6, 5.4, ease.soft));
  const a = new THREE.Vector3(mix(PX, RX, go), mix(ROW_Y, 0.1, out), mix(FILL, 5.2, out));
  const aLook = new THREE.Vector3(a.x, mix(ROW_Y, 0.0, out), 0);
  const o = new THREE.Vector3(STACK.x + Math.sin(yaw) * R, STACK.y + 0.1, STACK.z + Math.cos(yaw) * R);
  const pos = a.clone().lerp(o, orbit), look = aLook.clone().lerp(new THREE.Vector3(STACK.x, STACK.y - 0.5, STACK.z), orbit);
  // 掉头钻进去，从此沿时间往前飞
  const dive = at(b, B.fly - 1.5, 2, ease.inOut);
  if (dive > 0) {
    const f = new THREE.Vector3(...FLY);
    pos.lerp(f, dive);
    look.lerp(new THREE.Vector3(FLY[0], FLY[1] - 0.12, FLY[2] - 12), dive);
  }
  const roll = dive * (1 - sideAt(b)) * 0.035 * Math.sin((b - 80) * 0.39);
  if (b > B.side - 0.3) {
    const q = sideAt(b);
    const ang = (q * Math.PI) / 2;
    // 最后两拍贴到无畏舰那一格上，正好铺满，交给读片
    const push = at(b, B.read - 2.1, 2.1, ease.inOut);
    const d = Math.exp(mix(Math.log(mix(0.01, 27, q)), Math.log((FILL * GATE_W) / 1.6 + FOCUS_OUT), push));
    const cy = mix(mix(FLY[1], FLY[1] + 0.6, q), GATE_Y, push);
    pos.set(FLY[0] + Math.sin(ang) * d, cy, FLY[2] + Math.cos(ang) * d * (1 - q));
    look.set(pos.x - Math.sin(ang) * 10, cy - 0.12 * (1 - q), pos.z - Math.cos(ang) * 10);
  }
  return { pos, look, roll };
};
/** 扎进去的曲线：先慢后快，到底时收住 */
const Easing3 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** 交给读片的那一格比别的格靠前一点，不被邻格压住 */
const FOCUS_OUT = 0.05;
export const GATE_W = 3.94;
export const GATE_Y = FLY[1] + 4.7;
const SHOT_FOCUS = SHOTS.findIndex((t) => Math.abs(t - 18.333) < 0.01);

export const cameraFor = (c: Cam) => {
  const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 400);
  cam.position.copy(c.pos);
  cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0);
  cam.lookAt(c.look);
  cam.updateMatrixWorld();
  return cam;
};
/** 空间里的一点落在画面的哪里；size 是该处 1 个单位对应的像素 */
export const project = (cam: THREE.PerspectiveCamera, x: number, y: number, z: number) => {
  const v = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse);
  const d = -v.z;
  const size = H / 2 / TAN / Math.max(d, 0.01);
  return { x: W / 2 + v.x * size, y: H / 2 - v.y * size, size, d };
};

// ───────── 每一拍谁在哪 ─────────
export const tilesAt = (b: number): Tile[] => {
  const out: Tile[] = [];
  const burst = at(b, B.scatter, 5, ease.out);
  const part = at(b, B.logo - 3.5, 4, ease.inOut); // 给标志让出中间
  if (b < B.run + 3) {
    // 主角那一张：攥紧的拳头，从满屏退成几百张里的一张
    if (b < B.browse + 1) {
      const p = at(b, B.scatter, 3.2, ease.out);
      const d = mix(FILL, 9.5, p) + (b - 16) * 0.05;
      out.push({ atlas: 6, cell: 0, x: mix(0, -2.6, p) * (1 + part), y: mix(0, 1.55, p) * (1 + part), z: 12 - d - part * 6, rx: 0.12 * p, ry: 0.5 * p, rz: -0.12 * p - (b - 16) * 0.004, w: 1.6, alpha: (1 - 0.6 * part) * (1 - at(b, B.browse, 0.8)), shadow: p, round: 0.04 * p, lift: 0 });
    }
    const gone = at(b, B.run + 0.8, 2.1, ease.inOut);
    // 甩过去的一拍里格子并拢，免得格缝里的亮底一条条从眼前扫过，停稳了再分开
    const shut = gridShut(b);
    const coarse = at(b, 23.8, 1, ease.soft) * (1 - at(b, 27.6, 0.8, ease.soft));
    for (const s of seeds) {
      const t = b - B.scatter;
      // 散开：从拳头背后涌出来，之后一直慢慢漂、慢慢转
      const e = clamp01(burst * (1.15 - 0.3 * s.lag));
      const away = 1 + part * 0.75;
      let x = s.T[0] * e * away + Math.sin(t * 0.07 + s.lag * 9) * 0.25;
      let y = s.T[1] * e * away + Math.sin(t * 0.06 + s.lag * 17) * 0.2 - t * 0.012;
      let z = mix(9.2, s.T[2], e) + t * 0.035 - part * 3;
      let rx = s.R[0] * e + t * s.spin, ry = s.R[1] * e + t * s.spin * 1.3, rz = s.R[2] * e + t * s.spin * 0.6;
      const dist = 12 - z;
      let alpha = s.stray ? clamp01(t * 5) * clamp01(1.2 - dist / 44) * (1 - 0.62 * part) * clamp01((dist - 1.2) / 1.5) : 0;
      let shadow = 1, round = 0.04, lift = 0;
      if (b >= B.browse) {
        if (s.col < 0) {
          const g = at(b, B.browse, 1.4, ease.out);
          x *= 1 + g * 1.5; y *= 1 + g * 1.5; alpha *= 1 - g;
        } else {
          // 底鼓一响全部归位：主线那一排先到，补充帧从左往右一列列落下来
          const main = s.row === 0;
          const start = main ? B.browse + Math.abs(s.col - 8) * 0.018 : B.browse + 1.6 + s.col * 0.145 + s.row * 0.022;
          const p = at(b, start, main ? 1.15 : 1.5, ease.out);
          const tx = colX(s.col), ty = ROW_Y + s.row * STEP;
          if (!s.stray) { x = tx + s.R[0] * 3; y = ty + 13 + s.lag * 6; z = s.R[1] * 4; }
          const turn = at(b, start, main ? 0.8 : 1.1, ease.out);
          x = mix(x, tx, p); y = mix(y, ty, p); z = mix(z, 0, p);
          rx = mix(rx, 0, turn); ry = mix(ry, 0, turn); rz = mix(rz, 0, turn);
          alpha = mix(alpha, 1, p);
          shadow = main ? 1 : 1 - p; round = mix(0.04, 0.025, p);
          lift = 0.35 * hit(b, start + 0.35, 0.5) * p;
          if (b > B.run) alpha *= 1 - gone;
        }
      }
      if (alpha > 0.004) out.push({ atlas: s.atlas, cell: s.cell, x, y, z, rx, ry, rz, w: s.w * shut, alpha, shadow, round, lift, coarse });
    }
    // 原画面：镜头够近之后换成 4K 原图
    const hi = at(b, B.frame + 1.1, 0.6, ease.line) * (1 - at(b, B.run + 0.5, 0.5, ease.line));
    if (hi > 0) out.push({ atlas: 5, cell: 0, x: PX, y: ROW_Y, z: 0.001, rx: 0, ry: 0, rz: 0, w: 1.6 * gridShut(b), alpha: hi, shadow: 0, round: 0, lift: 0 });
  }
  if (b > B.run + 0.8 && b < B.fly + 2.5) {
    // 一秒里的 30 帧：正中永远压着一张完整的画面，只在原位换帧；前后各帧从它背后匀速流向两侧。
    // 正中不能有空当，否则换帧时亮底会一闪一闪地露出来
    const open = at(b, B.run + 1.1, 2.1, ease.inOut), dive = at(b, B.fly - 1.2, 2.2, ease.in);
    const cursor = runCursor(b), now = Math.round(cursor);
    for (let k = 0; k < 30; k++) {
      const u = k - cursor, r = clamp01((Math.abs(u) - 0.5) / 1.5), side = r * r * (3 - 2 * r), s = Math.sign(u) * side;
      const spread = 1 + dive * 2.2;
      out.push({
        atlas: 2, cell: k, crop: 0.124,
        x: mix(RX, STACK.x + (s * 4.6 + u * 0.5 * side) * spread, open), y: mix(ROW_Y, STACK.y, open),
        z: mix(0.002 * (30 - Math.abs(u)), STACK.z + 2.2 * (1 - side) - (k === now ? 0 : 0.05 + Math.abs(u) * 0.06), open) + dive * 9 * mix(1, 0.6, side),
        rx: 0, ry: -s * 1.08 * open * (1 - dive * 0.3), rz: 0, w: mix(1.6, 7.4, open),
        alpha: at(b, B.run + 0.8, 0.5) * (1 - at(b, B.fly + 0.1, 1.1, ease.line)) * clamp01((17 - Math.abs(u)) / 6), shadow: open * 0.7 * (k === now ? 1 : side), round: 0.018, lift: 0,
      });
    }
  }
  if (b > B.fly - 1.2) {
    const s = srcAt(b), q = sideAt(b), enter = at(b, B.fly - 1.2, 2.6, ease.soft);
    SHOTS.forEach((t, i) => {
      if (i === 0) return;
      const mid = t + (i < 20 ? SRC_BEAT / 2 : 0.25);
      const dz = (mid - s) * U, flyZ = (t - s) * U;
      if (flyZ > 62 || (q < 0.02 && flyZ < -3) || Math.abs(dz) > 70) return;
      const d = flyZ;
      const a = enter * clamp01((58 - d) / 22) * mix(clamp01((d - 1.1) / 1.6), 1, q);
      const pass = hit(b, B.fly + (t - S0) / SRC_BEAT, 0.6) * (1 - q);
      const focus = i === SHOT_FOCUS;
      out.push({
        atlas: 3, cell: i,
        x: mix(FLY[0] + GATE_SIDE(i) * (2.9 + 0.5 * r(`g${i}`)), FLY[0] + (focus ? FOCUS_OUT : 0), q), y: mix(FLY[1] + 1.0 + (r(`h${i}`) - 0.5) * 0.7, GATE_Y, q), z: FLY[2] - mix(flyZ, dz, q),
        rx: 0, ry: (q * Math.PI) / 2 + (1 - q) * GATE_SIDE(i) * -0.16, rz: 0, w: mix(4.7, GATE_W, q), alpha: a, shadow: 1, round: 0.025, lift: pass * 0.1,
      });
    });
  }
  return out;
};

/** 声音铺成的路：每 1/30 秒一条横杠，宽度就是那一刻的响度；转到侧面时整片立起来，就是波形图 */
export const barsAt = (b: number): Bar[] => {
  if (b < B.fly - 1) return [];
  const out: Bar[] = [];
  const s = srcAt(b), q = sideAt(b), grow = at(b, B.fly - 0.6, 3, ease.out), angle = (q * Math.PI) / 2;
  const y = mix(FLOOR, FLY[1] + 0.35, q);
  const hush = 1 - 0.86 * at(b, 90.4, 1.6, ease.soft) * (1 - at(b, 104.1, 1.6, ease.soft));
  const lo = Math.floor((s - mix(0.4, 3.4, q)) * 30), hi = Math.ceil((s + mix(5.6, 3.4, q)) * 30);
  for (let i = Math.max(0, lo); i <= Math.min(SOUND.low.length - 1, hi); i++) {
    const t = i / 30, d = (t - s) * U;
    const a = grow * mix(clamp01((46 - d) / 26) * clamp01((d + 2.5) / 2), 1, q) * hush;
    if (a <= 0) continue;
    const k = mix(1.25, 2.5, q) * grow;
    const z = FLY[2] - d;
    out.push({ x: FLY[0], y, z, half: SOUND.low[i] * k * 1.5, angle, thick: 0.2, tone: 0, alpha: a * 0.2 });
    out.push({ x: FLY[0], y: y + 0.002, z, half: SOUND.mid[i] * k, angle, thick: 0.2, tone: 1, alpha: a * 0.5 });
    out.push({ x: FLY[0], y: y + 0.004, z, half: SOUND.high[i] * k * 0.62, angle, thick: 0.2, tone: 2, alpha: a });
  }
  return out;
};

/** 节拍线：原片自己的拍点，朱红 */
export const beatsAt = (b: number) => {
  if (b < B.fly - 0.5) return [];
  const s = srcAt(b), q = sideAt(b);
  const res: { z: number; alpha: number; n: number }[] = [];
  for (let n = 0; n < 34; n++) {
    const t = S0 + n * SRC_BEAT, d = (t - s) * U;
    const a = at(b, B.fly, 3) * mix(clamp01((40 - d) / 26) * clamp01((d + 2) / 2), Math.abs(d) < 30 ? 1 : 0, q);
    if (a > 0) res.push({ z: FLY[2] - d, alpha: a, n });
  }
  return res;
};
export const floorY = (b: number) => mix(FLOOR, FLY[1] + 0.35, sideAt(b));
export { SRC_BEAT, S0 };
