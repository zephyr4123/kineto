"""从 Fraunces 取出里程碑大数字的字形，写成 numerals.ts。

为什么不用文字直接排：1000、2000 的最后一个「0」里要嵌头像，头像的裁切必须和「0」的内腔严丝合缝；
用文字排时只能估基线和字宽，第二版就因此对不齐。这里按片中用的那组轴值（wght 400、opsz 144、SOFT 100、WONK 1）
把 0–9 和逗号实例化，导出字宽与轮廓（字体单位，y 轴向上），「0」的内轮廓单独导出作遮罩路径（坐标换到内腔外框里，y 轴向下）。

用法（在仓库根目录，用 .kineto/tmp 下的虚拟环境，需要 fonttools）：
  python -I videos/snug-2k/data/numerals.py <Fraunces 可变字体 .ttf>
"""

import json
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

AXES = {"wght": 400, "opsz": 144, "SOFT": 100, "WONK": 1}
CHARS = "0123456789,"
OUT = Path(__file__).with_name("numerals.ts")


def contours(glyph_set, name):
    """把一个字形的轮廓按闭合路径拆开"""
    rec = RecordingPen()
    glyph_set[name].draw(rec)
    out, cur = [], []
    for op, args in rec.value:
        cur.append((op, args))
        if op in ("closePath", "endPath"):
            out.append(cur)
            cur = []
    return out


def replay(ops, pen):
    for op, args in ops:
        getattr(pen, op)(*args)


def main(font_path: str) -> None:
    font = instancer.instantiateVariableFont(TTFont(font_path), AXES)
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    hmtx = font["hmtx"]
    glyphs = {}
    for ch in CHARS:
        name = cmap[ord(ch)]
        pen = SVGPathPen(gs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
        gs[name].draw(pen)
        glyphs[ch] = {"adv": hmtx[name][0], "d": pen.getCommands()}

    zero = contours(gs, cmap[ord("0")])
    if len(zero) != 2:
        raise SystemExit(f"「0」应有内外两条轮廓，实际 {len(zero)} 条")

    def box(ops):
        b = BoundsPen(gs)
        replay(ops, b)
        return [round(v, 1) for v in b.bounds]

    # 内腔是外框更小的那条
    inner = min(zero, key=lambda c: (box(c)[2] - box(c)[0]) * (box(c)[3] - box(c)[1]))
    outer = max(zero, key=lambda c: (box(c)[2] - box(c)[0]) * (box(c)[3] - box(c)[1]))
    x0, y0, x1, y1 = box(inner)
    # 内腔路径换到它自己外框的坐标里（左上为原点、y 轴向下），当遮罩时按框拉伸即可，和字号无关
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
    replay(inner, TransformPen(pen, (1, 0, 0, -1, -x0, y1)))

    data = {
        "upm": font["head"].unitsPerEm,
        "capHeight": font["OS/2"].sCapHeight,
        "axes": AXES,
        "glyphs": glyphs,
        "zeroInner": {"d": pen.getCommands(), "box": [x0, y0, x1, y1]},
        "zeroOuter": {"box": box(outer)},
    }
    OUT.write_text(
        "// 由 numerals.py 从 Fraunces（OFL-1.1）生成，不要手改。字体单位，y 轴向上。\n"
        f"export const NUMERALS = {json.dumps(data, ensure_ascii=False)} as const;\n",
        encoding="utf-8",
    )
    print(f"写入 {OUT}，{len(glyphs)} 个字形")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
