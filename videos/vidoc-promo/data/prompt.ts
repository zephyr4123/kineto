// 《战地 1 · 最后攻势》无畏舰一段逆向出的提示词原文（prompt/B1.txt 的主体、写实、时间线三部分），一字未改。

const TEXT = `A 9-second, 16:9 live-action sequence from a World War I film. One continuous shot. A British Royal Navy dreadnought battleship of the Iron Duke class: a grey hull, a tripod foremast, two funnels pouring thick black coal smoke, twin 13.5-inch gun turrets fore and aft, casemate secondary guns along the side, a wooden deck.

REALISM ABOVE ALL: this must look like real footage from a big-budget live-action World War I film set in 1914-1918, shot on 35 mm film through anamorphic lenses: fine natural film grain, gentle halation around bright highlights, oval out-of-focus highlights, slight distortion toward the frame edges, natural motion blur. One real light source with a clear direction (a low sun, an overcast sky or firelight); deep shadows stay dark and keep their grain. The air is dirty: drifting battle smoke, coal smoke, dust, mist and snow haze; distant things fade into blue-grey atmosphere. Real materials only: weathered steel plates, rivets, weld seams, rust streaks, chipped paint, mud splashed over tracks and hulls, wet wood, soot-blackened funnels, canvas, rope and wire mesh. Huge machines move slowly and heavily, with real weight and inertia. Camera moves carry the small imperfections of a real camera operator or a real aircraft, never a mathematically perfect glide. Muted, low-saturation colour; fire is the only strongly saturated thing.

TIMELINE (seconds from the start of this video):
[ 0.00 s] Open sea, the camera skims low over the water straight toward a low sun; glittering golden reflections, light haze
[ 1.10 s] The dreadnought's bow emerges from the haze at the right edge of the frame, bow pointing left, pushing a white bow wave; the camera turns toward it and closes in
[ 2.20 s] The camera is alongside the ship: the long hull fills the right half, black smoke streams back from the funnels, the superstructure is backlit almost into silhouette
[ 3.70 s] Close alongside the midsection, the camera tracks steadily toward the stern: forward turrets, bridge, tripod mast, funnels; keep the superstructure in the central third of the frame from here on
[ 9.00 s] End.

SOUND: the deep throbbing rumble of the ship's engines and the roar of its funnels, sea wash against the hull, the hiss of the bow wave. No music, no score, no voices, no speech, no singing.`;

/** 全屏 96 个字宽；左边 14 格是页边，放小标签 */
export const COLS = 96;
export const LEFT = 14;
const WIDTH = COLS - LEFT - 4;

/** 画面里读到的五件事，各自对应原文里的一个词组 */
export const READS = [
  { key: "光线", short: "low sun", find: "a low sun" },
  { key: "镜头", short: "35 mm anamorphic", find: "35 mm film through anamorphic lenses" },
  { key: "主体", short: "Iron Duke class", find: "dreadnought battleship of the Iron Duke class" },
  { key: "运镜", short: "toward the stern", find: "tracks steadily toward the stern" },
  { key: "色彩", short: "low-saturation", find: "Muted, low-saturation colour" },
] as const;

export type Glyph = { ch: string; col: number; row: number; read: number };

/** 按词折行，落进字格；read 是它属于第几件事，-1 表示都不属于 */
const layout = () => {
  const out: Glyph[] = [];
  const tag = new Int8Array(TEXT.length).fill(-1);
  READS.forEach((r, i) => { const k = TEXT.indexOf(r.find); if (k < 0) throw new Error(`提示词里找不到 ${r.find}`); tag.fill(i, k, k + r.find.length); });
  let row = 0, col = 0, i = 0;
  while (i < TEXT.length) {
    if (TEXT[i] === "\n") { row++; col = 0; i++; continue; }
    let j = i;
    while (j < TEXT.length && TEXT[j] !== " " && TEXT[j] !== "\n") j++;
    if (col + (j - i) > WIDTH) { row++; col = 0; }
    for (let k = i; k < j; k++) out.push({ ch: TEXT[k], col: LEFT + col++, row, read: tag[k] });
    if (TEXT[j] === " ") { if (col < WIDTH) out.push({ ch: " ", col: LEFT + col, row, read: tag[j] }); col++; j++; }
    i = j;
  }
  return out;
};
export const GLYPHS = layout().filter((g) => g.ch !== " ");
export const ROWS = Math.max(...GLYPHS.map((g) => g.row)) + 1;
