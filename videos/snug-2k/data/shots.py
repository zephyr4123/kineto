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

# ── 收录墙：13 份榜单与日报，每张裁到写着 Snug 的那一行附近（OCR 定位），并记下那一行在裁图里的位置，片中给它打底色
# awesome-projects 的描述挨着前身的叫法、xuanli199 周刊那一段提到收费，都不用；crackercat 等是 Star 动态，不算收录
WALL = [
    ("ai-daily-11-19", "focus", (770, 1188, 267, 38)),
    ("awesome-daily-11-20", "focus", (770, 907, 1971, 46)),
    ("awesome-daily-11-21", "focus", (770, 907, 1967, 46)),
    ("awesome-daily-11-22", "focus", (770, 782, 1971, 42)),
    ("awesome-daily-11-23", "focus", (770, 907, 1971, 46)),
    ("awesome-swift", "focus", (309, 363, 1615, 42)),
    ("gh-trends-11-22", "focus", (1460, 363, 380, 37)),
    ("gh-trends-11-24", "focus", (1460, 363, 385, 37)),
    ("github-trending-11-20", "focus", (782, 958, 205, 25)),
    ("github1K-11-20", "focus", (882, 361, 302, 45)),
    ("hotrepo", "top", (92, 254, 711, 88)),
    ("gitdiscover", "top", (322, 182, 410, 35)),
]
CW, CH = 1500, 940
wall_ts = []
for name, kind, (lx, ly, lw, lh) in WALL:
    img = Image.open(L / f"{name}.{kind}.png")
    x0 = max(0, min(img.width - CW, lx - 160))
    y0 = max(0, min(img.height - CH, ly - 360))
    save(img.crop((x0, y0, x0 + CW, y0 + CH)), f"wall-{name}")
    hx, hy = lx - x0 - 10, ly - y0 - 8
    alias = "wall" + "".join(w[:1].upper() + w[1:] for w in name.replace("-", " ").split())
    wall_ts.append(f'  {{ name: "{name}", alias: "{alias}", hl: [{hx}, {hy}, {min(lw + 20, CW - hx)}, {lh + 16}] }},')
gen = Path(__file__).parent / "wall.ts"
gen.write_text(
    "// 由 data/shots.py 生成，勿手改：收录墙每张裁图里写着 Snug 的那一行（裁图像素，裁图 1500×940）。\n"
    'import type { assets } from "../assets.gen";\n\n'
    "export const WALL: readonly { name: string; alias: keyof typeof assets; hl: readonly [number, number, number, number] }[] = [\n"
    + "\n".join(wall_ts)
    + "\n];\n"
)
print(gen)

# ── 反馈变成功能：#10、#16 只留标题、状态与「谁在哪天提的」，不要正文（#10 正文提到前身）
I = src / "shots/02-issues"
for n in ("010", "016"):
    save(Image.open(I / f"issue-{n}.top.png").crop((190, 366, 1300, 676)), f"issue-{n}")

# ── Issue、PR 全量发牌：每张截图只留标题与状态那一块，拼成一张图集（一格 840×120），生成 deck.ts
# 位置取自 Vision 识别的文字框（ocr-threads.jsonl，与截图同在 snug-2k-build 下）。
# 标题写着前身或收费的不进片（#33、#35、#47、#81）；识别不出标题区的跳过，打印出来。
import json  # noqa: E402
import re  # noqa: E402

EXCLUDE = {("issue", 33), ("issue", 35), ("issue", 47), ("issue", 81)}
BADGE = re.compile(r"(Closed|Merged|Open|open|Done|Not planned|Draft|Backlog|Backiog)\b")
ocr: dict[str, list[dict]] = {}
for line in (out.parent / "ocr-threads.jsonl").read_text().splitlines():
    r = json.loads(line)
    ocr.setdefault(r["f"], []).append(r)
CELL_W, CELL_H, K = 840, 120, 0.4
cards: list[tuple[str, int, Image.Image, int]] = []
skipped = []
for f in sorted(ocr):
    kind, num = re.match(r"(issue|pr)-(\d+)\.top\.png", f).groups()
    num = int(num)
    if (kind, num) in EXCLUDE:
        continue
    rs = ocr[f]
    badge = sorted((r for r in rs if BADGE.search(r["t"]) and 250 < r["y"] < 900 and r["x"] < 500), key=lambda r: r["y"])
    title = [r for r in rs if badge and badge[0]["y"] - 220 < r["y"] < badge[0]["y"] - 20 and r["x"] < 2400 and "New issue" not in r["t"]]
    if not badge or not title:
        skipped.append(f)
        continue
    top = min(r["y"] for r in title) - 28
    bottom = badge[0]["y"] + badge[0]["h"] + 26
    right = max(r["x"] + r["w"] for r in title + badge) + 36
    img = Image.open(src / f"shots/{'02-issues' if kind == 'issue' else '03-prs'}/{f}").crop((190, top, min(right, 2560), bottom))
    k = min(K, CELL_W / img.width, CELL_H / img.height)  # 放不下就整体缩小，不截断标题
    img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    cards.append((kind, num, img, img.width))
COLS = 8
atlas = Image.new("RGB", (COLS * CELL_W, -(-len(cards) // COLS) * CELL_H), "white")
for i, (_, _, img, _) in enumerate(cards):
    atlas.paste(img, ((i % COLS) * CELL_W, (i // COLS) * CELL_H + (CELL_H - img.height) // 2))
save(atlas, "deck")
(Path(__file__).parent / "deck.ts").write_text(
    "// 由 data/shots.py 生成，勿手改。发牌那一镜的图集 deck.jpg：一格 840×120，按行排，每行 8 格；w 是这张卡内容的宽。\n"
    "export const DECK_CELL = { w: 840, h: 120, cols: 8 } as const;\n"
    'export const DECK: readonly { kind: "issue" | "pr"; n: number; w: number }[] = [\n'
    + "\n".join(f'  {{ kind: "{k}", n: {n}, w: {w} }},' for k, n, _, w in cards)
    + "\n];\n"
)
print("deck", len(cards), "cards; skipped", skipped)

# ── 项目与出处：三个主角各一张写着 Snug 的原文。hl 是要锁住的那句在输出图里的框，生成 proof.ts
D = src / "shots/06-downstream"
PROOF = [
    # 别名, [(截图, 裁切框)…] 上下拼接, 锁住的句子在第几块与块内框
    ("proofCrossdesk", [("crossdesk__proof-readme-zh.focus.png", (700, 24, 2800, 104)), ("crossdesk__proof-readme-zh.focus.png", (700, 300, 2800, 500))], (1, (1500, 60, 575, 62))),
    ("proofOpenuu", [("OpenUU__readme-snug-style.focus.png", (240, 330, 2000, 520)), ("OpenUU__acknowledgments.focus.png", (240, 360, 2000, 580))], (1, (34, 108, 372, 58))),
    ("proofSnugWin", [("snug-win__proof.focus.png", (240, 0, 2000, 420))], (0, (646, 350, 836, 52))),
]
proof_ts = []
for alias, parts, (pi, (hx, hy, hw, hh)) in PROOF:
    imgs = [Image.open(D / f).crop(box) for f, box in parts]
    gap = 36
    img = stack(imgs, gap) if len(imgs) > 1 else imgs[0]
    oy = sum(im.height + gap for im in imgs[:pi])
    save(img, alias)
    proof_ts.append(f'  {alias}: {{ w: {img.width}, h: {img.height}, hl: [{hx}, {hy + oy}, {hw}, {hh}] }},')
(Path(__file__).parent / "proof.ts").write_text(
    "// 由 data/shots.py 生成，勿手改。每张证据图的尺寸（2 倍图像素），hl 是写着 Snug 的那句的框。\n"
    "export const PROOF = {\n" + "\n".join(proof_ts) + "\n} as const;\n"
)
for name in ("kunkundi_crossdesk", "onekb_OpenUU", "nicocart_snug-win"):
    save(Image.open(src / f"media/repo-cards/{name}.png"), f"card-{name}")

# ── 文章与帖子：站名一条 + 写着 Snug 的那一两行，上下拼成一张。标题写着收费的几篇只取写 Snug 的句子。
# k 是截图倍率（2 倍图为 2，整页长图为 1），片中放大不超过原图像素约 1.3 倍。
A = src / "shots/10-articles"
PRESS = [
    ("pressSmzdm1201", 2, [("smzdm-12-01.focus.png", (130, 36, 400, 120)), ("smzdm-12-01.focus.png", (590, 350, 1960, 480))]),
    ("pressSina", 1, [("sina-11-30.full.jpg", (205, 160, 520, 225)), ("sina-11-30.full.jpg", (205, 1630, 880, 1720))]),
    ("pressSmzdm1129", 2, [("smzdm-11-29.focus.png", (130, 40, 400, 115)), ("smzdm-11-29.focus.png", (580, 355, 1960, 480))]),
    ("pressSmzdm1210", 2, [("smzdm-12-10.top.png", (130, 36, 400, 120)), ("smzdm-12-10.top.png", (590, 290, 1450, 385))]),
    ("pressJamecling", 1, [("jamecling.full.jpg", (150, 30, 420, 88)), ("jamecling.full.jpg", (75, 985, 910, 1100))]),
    ("pressLocdd", 2, [("locdd-dev-leo.top.png", (240, 10, 480, 90)), ("locdd-dev-leo.top.png", (600, 100, 1850, 270))]),
]
press_ts = []
for alias, k, parts in PRESS:
    imgs = [Image.open(A / f).convert("RGB").crop(box) for f, box in parts]
    save(stack(imgs, 12 * k), alias)
    img = Image.open(out / f"{alias}.jpg")
    press_ts.append(f"  {alias}: {{ w: {img.width}, h: {img.height}, k: {k} }},")
(Path(__file__).parent / "press.ts").write_text(
    "// 由 data/shots.py 生成，勿手改。文章截图的尺寸；k 是截图倍率（2 倍图为 2）。\n"
    "export const PRESS = {\n" + "\n".join(press_ts) + "\n} as const;\n"
)

# ── Homebrew 收录：homebrew-cask 的软件列表（snug.rb 一行，在 snowhush 与 soapui 之间）与 Homebrew 官网的 Snug 页
L9 = src / "shots/09-listings"
save(Image.open(L9 / "homebrew-cask.top.png").crop((0, 630, 640, 1790)), "brewList")  # 每行约 63 px；snug.rb 行在 716–780
save(Image.open(L9 / "homebrew-formulae.top.png").crop((740, 40, 2140, 1080)), "brewFormulae")

# ── 头四天的「第一次」：v2.0 发布、作者在 X 的首帖、首个 Issue、首个 PR。只裁标题与署名，生成 firsts.ts
FIRSTS = []
rel = Image.open(src / "shots/05-releases/release-v2.0.0.top.png")
# 标题与署名（到「771 commits」之前截止），再接第一句说明（下一句写的是移除旧功能，不要）
FIRSTS.append(("firstRelease", stack([rel.crop((230, 525, 760, 710)), rel.crop((230, 790, 1270, 860))], gap=10)))
xc = Image.open(X / "x-zephyrxiang12.card.png")
# 抬头、第一句（到「开源插件。」为止，后半句提到收费）、底部时间
FIRSTS.append(("firstX", stack([xc.crop((10, 10, xc.width - 10, 128)), xc.crop((10, 142, 935, 192)), xc.crop((10, 1398, xc.width - 10, 1460))], gap=16)))
iss = Image.open(src / "shots/02-issues/issue-001.top.png")
FIRSTS.append(("firstIssue", stack([iss.crop((200, 385, 1800, 548)), iss.crop((284, 618, 760, 662))], gap=18)))
pr = Image.open(src / "shots/03-prs/pr-002.top.png")
FIRSTS.append(("firstPr", stack([pr.crop((220, 375, 1670, 475)), pr.crop((230, 495, 400, 547))], gap=14)))
firsts_ts = []
for alias, img in FIRSTS:
    save(img, alias)
    firsts_ts.append(f"  {alias}: {{ w: {img.width}, h: {img.height} }},")
(Path(__file__).parent / "firsts.ts").write_text(
    "// 由 data/shots.py 生成，勿手改。头四天各个「第一次」的截图尺寸（2 倍图）。\n"
    "export const FIRST_SHOTS = {\n" + "\n".join(firsts_ts) + "\n} as const;\n"
)
