"""把收集来的截图裁成片子要用的样子，输出到一个目录，再逐个用 ./kineto asset add 登记。

用法：python -I shots.py <素材目录 snug-2k-materials> <输出目录>
裁切只去掉无关的部分（按钮、回复入口、挨着前身名字的句子），不改原文。坐标是截图像素（2 倍图）。
"""

import sys
from pathlib import Path

from PIL import Image

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)


def save(img: Image.Image, name: str, width: int | None = None) -> None:
    if width and img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img.convert("RGB").save(out / f"{name}.jpg", quality=90, optimize=True)
    print(f"{name}.jpg {img.width}x{img.height}")


def stack(parts: list[Image.Image], gap: int = 0) -> Image.Image:
    w = max(p.width for p in parts)
    h = sum(p.height for p in parts) + gap * (len(parts) - 1)
    canvas = Image.new("RGB", (w, h), "white")
    y = 0
    for p in parts:
        canvas.paste(p, (0, y))
        y += p.height + gap
    return canvas


# ── X 上的推荐：卡片裁到点赞那一行为止（去掉「查看回复」按钮）
X = src / "shots/08-recommendations"
# 底部时间行的 y（OCR 量得），点赞行在它下面约 80 px
X_TIME_Y = {"nexmoe": 1270, "jaywcjlove": 1819, "Ryrenz": 1380, "weiwei2018831": 1488, "a89eef9371": 1480, "JustLikeBit": 1704}
for user, ty in X_TIME_Y.items():
    card = Image.open(X / f"x-{user}.card.png")
    save(card.crop((0, 0, card.width, ty + 128)), f"x-{user}")

# 铁锤人：首句提到前身，只留抬头、从「Snug项目」起的正文和底部时间、点赞
card = Image.open(X / "x-lxfater.card.png")
save(stack([card.crop((0, 0, card.width, 128)), card.crop((0, 188, card.width, 640)), card.crop((0, 2150, card.width, 2292))], gap=12), "x-lxfater")

# nexmoe 附的视频：卡片上那块是视频第一帧（白），换成第 1 秒的那帧（Snug 字标）
frame = Image.open(src / "media/x/nexmoe.video-snug.png")
save(frame, "x-nexmoe-video", width=1200)

# ── 榜单
L = src / "shots/09-listings"
# Snug 首页 README 里的三枚 Trendshift 徽章（Trendshift 本站拦截无头浏览器）
home = Image.open(L / "snug-home__trendshift-badges.focus.png")
for k, (x0, x1) in enumerate([(367, 873), (875, 1381), (1383, 1889)]):  # 紫色边框扫描所得
    save(home.crop((x0, 279, x1, 391)), f"badge-{k + 1}")
# GitHub Trending 每日存档（encoreshao/github-trending，11-19）：表格 21 行，Snug 在第 14 行；只留序号、仓库名、Star 数三列，放大后读得清
trend = Image.open(L / "github-trending-11-19.focus.png")
save(trend.crop((690, 236, 1500, 1700)), "trending-11-19")
