# 从素材目录（.kineto/tmp/snug-2k-materials，收集方法见项目记忆 github-materials-collection）生成本片的人物数据与头像图集：
#   videos/snug-2k/data/people.ts          全体参与者（按第一次参与的时刻排序）与重点人物的图集位置
#   <out>/avatars-all.jpg                  全体 2137 人的头像，80 像素一格，50 列
#   <out>/avatars-key.jpg                  重点人物的大头像（GitHub 与 X），192 像素一格，8 列
#   <out>/mosaic-2000.jpg                  前 2000 位点 Star 的人按先后铺满一屏（1920×1088，32 像素一格）
# 图集生成后用 ./kineto asset add 登记（别名 avatarsAll、avatarsKey）。
# 用法：python -I videos/snug-2k/data/build.py <素材目录> <输出目录>
import json, sys
from datetime import datetime
from pathlib import Path
from PIL import Image

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
data = json.loads((src / "people.json").read_text())
T0 = datetime(2026, 11, 13)  # 北京时间 11-13 0 点；分钟数都从这里算


def minutes(s):
    return int((datetime.strptime(s, "%Y-%m-%d %H:%M") - T0).total_seconds() // 60)


ROLE_BITS = {"star": 1, "fork": 2, "issue": 4, "pr": 8, "comment": 16, "discussion": 32, "discussionComment": 32, "code": 64}


def times(r):
    """一个人所有参与的时刻（分钟）"""
    ts = []
    for k, v in r.items():
        if isinstance(v, str):
            ts.append(minutes(v))
        elif isinstance(v, list):
            ts += [minutes(x["at"]) for x in v if isinstance(x, dict) and "at" in x]
    return ts


people = []
for p in data["people"]:
    r = p["roles"]
    ts = times(r)
    star = minutes(r["star"]) if "star" in r else -1
    bits = 0
    for k in r:
        bits |= ROLE_BITS.get(k, 0)
    people.append({"login": p["login"], "name": (p.get("name") or "").strip(), "star": star, "first": min(ts) if ts else 10**7, "bits": bits})
people.sort(key=lambda x: (x["first"], x["login"].lower()))


def avatar_file(login):
    for ext in ("jpg", "png"):
        f = src / "avatars" / f"{login}.{ext}"
        if f.exists():
            return f
    f = next((src / "media" / "owners").glob(f"{login}.*"), None)
    if f:
        return f
    raise FileNotFoundError(login)


def tile(path, size):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
    return im.resize((size, size), Image.LANCZOS)


# 全体头像图集
COLS, T = 50, 80
rows = (len(people) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * T, rows * T), (246, 248, 250))
for i, p in enumerate(people):
    sheet.paste(tile(avatar_file(p["login"]), T), ((i % COLS) * T, (i // COLS) * T))
sheet.save(out / "avatars-all.jpg", quality=84, optimize=True, progressive=True)

# 重点人物：里程碑、作者、第一条反馈、被采纳的贡献者、反馈变成功能的提出人、下游与参考的作者；X 上的推荐者用 X 头像
KEY_GH = [
    "zephyr4123", "qinmenghua", "detailyang", "vfffz", "linghua-ai", "cage1016", "akmha0", "gaofeng21cn",
    "nexmoe", "wenghaoping", "BruceY-rgb", "eltociear", "11ze", "lixiaoshuang79", "end080101", "YaoS-Code", "Jiangxy02",
    "mentalfl0w", "mingtian886", "Qin-1202", "willimxp", "hiouttime",
    "kunkundi", "onekb", "nwverse", "tacshi", "Weiney", "nicocart", "mirakyux", "rizetngan", "TangSY", "cccignore", "boycott96", "YuukiAS", "skyvense",
]
KEY_X = ["nexmoe", "lxfater", "jaywcjlove", "Ryrenz", "weiwei2018831", "a89eef9371", "JustLikeBit"]
keys = [("gh:" + k, avatar_file(k)) for k in KEY_GH] + [("x:" + k, src / "media" / "x" / f"{k}.avatar.jpg") for k in KEY_X]
KC, KT = 8, 192
ksheet = Image.new("RGB", (KC * KT, ((len(keys) + KC - 1) // KC) * KT), (246, 248, 250))
for i, (_, f) in enumerate(keys):
    ksheet.paste(tile(f, KT), ((i % KC) * KT, (i // KC) * KT))
ksheet.save(out / "avatars-key.jpg", quality=88, optimize=True)

# 满屏合影底：按点 Star 的先后排前 2000 位（含作者本人的第 1 颗），32 像素一格、60 列，正好铺满 1920 宽
starred = sorted((p for p in people if p["star"] >= 0), key=lambda p: p["star"])
MC, MT = 60, 32
mosaic = Image.new("RGB", (MC * MT, 34 * MT), (234, 238, 242))
for k, p in enumerate(starred[:2000]):
    mosaic.paste(tile(avatar_file(p["login"]), MT), ((k % MC) * MT, (k // MC) * MT))
mosaic.save(out / "mosaic-2000.jpg", quality=86, optimize=True)

esc = lambda s: json.dumps(s, ensure_ascii=False)
lines = [
    "// 由 data/build.py 生成，勿手改：重跑脚本即可刷新。数据取于 " + data["takenAt"] + "（北京时间），来源 GitHub 接口。",
    "// 每人一行：[用户名, 昵称, 点 Star 的时刻, 第一次参与的时刻, 参与方式]；时刻是北京时间 11-13 0 点起的分钟数，没点 Star 记 -1。",
    "// 参与方式按位：1 Star、2 复刻、4 反馈、8 贡献、16 留言、32 讨论区、64 代码进入仓库。下标就是在全体头像图集里的位置。",
    "export type Person = readonly [login: string, name: string, star: number, first: number, roles: number];",
    f"export const ATLAS_ALL = {{ cols: {COLS}, tile: {T}, rows: {rows} }} as const;",
    f"export const ATLAS_KEY = {{ cols: {KC}, tile: {KT}, rows: {(len(keys) + KC - 1) // KC} }} as const;",
    "/** 重点人物在大头像图集里的位置：gh:用户名 是 GitHub 头像，x:账号 是 X 头像 */",
    "export const KEY: Record<string, number> = {" + ", ".join(f"{esc(k)}: {i}" for i, (k, _) in enumerate(keys)) + "};",
    "export const PEOPLE: readonly Person[] = [",
]
lines += [f"  [{esc(p['login'])}, {esc(p['name'])}, {p['star']}, {p['first']}, {p['bits']}]," for p in people]
lines.append("];")
Path(__file__).with_name("people.ts").write_text("\n".join(lines) + "\n")
print(f"{len(people)} 人；全体图集 {COLS}×{rows} 格；重点 {len(keys)} 人")
