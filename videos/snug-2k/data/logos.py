"""把 macOS App 图标处理成只剩底板本身的标志（记忆 app-icon-no-frame）。

图标模板的 1024 画布里，底板四周是透明边和烘焙进去的投影。按方框裁切会带出这圈投影，
压在彩色底上就是一圈色环。这里按底板自身的圆角轮廓取透明边：alpha 过半的区域即底板，
边缘做 1 像素抗锯齿；边缘像素的颜色向内取底板的颜色，避免投影的深色渗进描边。
用法：python -I logos.py <素材目录> <输出目录>
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

NAMES = {
    "snugIcon": "logoSnug",
    "todeskIcon": "logoTodesk",
    "asklinkIcon": "logoAsklink",
    "sunloginIcon": "logoSunlogin",
    "iconUu": "logoUu",
    "iconCrossdesk": "logoCrossdesk",
    "iconRustdesk": "logoRustdesk",
}


def clean(src: Path, dst: Path) -> tuple[int, int]:
    im = np.asarray(Image.open(src).convert("RGBA")).astype(np.float32)
    a = im[..., 3]
    plate = a >= 128
    plate = ndimage.binary_fill_holes(plate)
    # 只留最大的一块（底板），去掉零星的投影噪点
    lab, n = ndimage.label(plate)
    if n > 1:
        sizes = ndimage.sum(plate, lab, range(1, n + 1))
        plate = lab == (1 + int(np.argmax(sizes)))
    soft = ndimage.gaussian_filter(plate.astype(np.float32), 0.7)
    # 底板以内完全不透明的像素才是可信的颜色；边缘像素的颜色向内找最近的可信像素
    solid = a >= 250
    _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    rgb = im[..., :3].copy()
    edge = ~solid
    rgb[edge] = im[iy[edge], ix[edge], :3]
    out = np.dstack([rgb, np.clip(soft * 255, 0, 255)]).astype(np.uint8)
    ys, xs = np.nonzero(soft > 0.004)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    side = max(y1 - y0, x1 - x0)
    cy, cx = (y0 + y1) // 2, (x0 + x1) // 2
    box = (cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)
    Image.fromarray(out).crop(box).save(dst, optimize=True)
    return side, im.shape[0]


if __name__ == "__main__":
    src_dir, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)
    for old, new in NAMES.items():
        side, canvas = clean(src_dir / f"{old}.png", out_dir / f"{new}.png")
        print(f"{new}: 底板 {side}px / 画布 {canvas}px")
