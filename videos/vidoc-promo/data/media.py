"""生成本片的画面素材：逐帧图集、慢扫底图、按配乐拍点重新对时的案例片段、逐帧声音包络。

用法：python media.py <输出目录> [atlas|shots|slit|clips|stills|sound ...]；stills 取自 clips 的产物，要在它之后跑
来源都是本机 vidoc 的真实产物（~/.vidoc/videos）和案例的原片、成片（~/vidoc-playground/remake）。
产物用 ./kineto asset add 入库，本脚本只留作出处说明与重做依据。
"""
import io, json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
STEPS = set(sys.argv[2:]) or {"atlas", "shots", "slit", "clips", "stills", "sound"}
R = Path.home() / "vidoc-playground/remake"
V = Path.home() / ".vidoc/videos/7556458359013018931-eea5479c"
SRC = {
    "bf": R / "zhandi1-zuihou-gongshi/source/7556458359013018931.mp4",
    "bfNew": R / "zhandi1-zuihou-gongshi/cut/04-1080p-final.mp4",
    "zj": R / "kling45-anime/source/7719430738085334649.mp4",
    "zjNew": R / "kling45-anime/cut/remake-1080p-final.mp4",
    "dy": R / "dayuanzheng-mask/source/7715859739917558961.mp4",
    "dyNew": R / "dayuanzheng-mask/cut/02-1080p-retimed.mp4",
    "br": R / "yizhen-yuzhou/source/7641961008700919066.mp4",
    "brNew": R / "bing-yu-rong/cuts/bing-yu-rong-1080p.mp4",
}
BEAT = 60 / 122  # 配乐一拍的秒数
FPS = 60


def frames(src, w, h, vf="", pick=None):
    """逐帧解码成 RGB 数组；pick 给出帧号集合时只留这些帧。"""
    f = f"{vf + ',' if vf else ''}scale={w}:{h}:flags=area"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(src), "-vf", f, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    n, i, out = w * h * 3, 0, {}
    while len(b := p.stdout.read(n)) == n:
        if pick is None or i in pick:
            out[i] = np.frombuffer(b, np.uint8).reshape(h, w, 3)
        i += 1
    if p.wait():
        raise RuntimeError(f"解码失败：{src}")
    return out


def sheet(tiles, cols, path, q=90):
    h, w = tiles[0].shape[:2]
    rows = -(-len(tiles) // cols)
    S = np.zeros((rows * h, cols * w, 3), np.uint8)
    for k, t in enumerate(tiles):
        y, x = k // cols * h, k % cols * w
        S[y:y + h, x:x + w] = t
    Image.fromarray(S).save(path, quality=q, subsampling=0)
    print(path.name, S.shape[1], S.shape[0], len(tiles))


def atlas():
    """逐秒主线 56 格、剧变补帧 539 格、连续 30 帧、紫禁城与两支案例的散帧。"""
    d = json.loads((V / ".state/frames.json").read_text())["seconds"]
    main = [s["frame"] for s in d]
    extra = [(s["second"], b["frame"]) for s in d for b in s["breaks"]]
    f = frames(SRC["bf"], 640, 360, pick=set(main))
    sheet([f[i] for i in main], 8, OUT / "atlas-main.jpg")
    f = frames(SRC["bf"], 256, 144, pick={i for _, i in extra})
    sheet([f[i] for _, i in extra], 24, OUT / "atlas-extra.jpg", 88)
    run = list(range(1650, 1650 + 60, 2))  # 0:27.5 起 1 秒，斜劈张开的全过程，取 30 帧
    f = frames(SRC["bf"], 960, 540, pick=set(run))
    sheet([f[i] for i in run], 6, OUT / "atlas-run.jpg")
    mix = []
    for key, total, n in (("zj", 1083, 40), ("dyNew", 323, 12), ("brNew", 631, 12)):
        idx = [int((k + .5) * total / n) for k in range(n)]
        f = frames(SRC[key], 480, 270, pick=set(idx)); mix += [f[i] for i in idx]
    sheet(mix, 8, OUT / "atlas-mix.jpg")
    (OUT / "frames.json").write_text(json.dumps({"extra": [len(s["breaks"]) for s in d]}))


def shots():
    """0:05–0:24 每个镜头取一格大图（飞行段用），镜头边界由 160×90 灰度帧差量出。"""
    f = frames(SRC["bf"], 160, 90, pick=set(range(300, 1440)))
    g = {i: a.astype(np.int16).mean(2) for i, a in f.items()}
    d = {i: np.abs(g[i] - g[i - 1]).mean() for i in range(301, 1440)}
    cut = [i for i in d if d[i] > 9 and d[i] == max(d.get(j, 0) for j in range(i - 8, i + 9))]
    print("硬切", [round(c / 60, 3) for c in cut])
    bounds = [300] + [c for c in cut if c < 1023] + [1023]
    pick = [(a, (a + b) // 2) for a, b in zip(bounds, bounds[1:])] + [(t, t + 20) for t in range(1040, 1440, 30)]
    big = frames(SRC["bf"], 960, 540, pick={m for _, m in pick})
    sheet([big[m] for _, m in pick], 6, OUT / "atlas-shots.jpg")
    (OUT / "shots.json").write_text(json.dumps([round(a / 60, 3) for a, _ in pick]))


def slit():
    """慢扫：每一帧只取画面正中一窄条，按时间从左排到右，整支片子成为一张图。"""
    for key, keep in (("zj", 1.0), ("bf", .72), ("dyNew", 1.0), ("brNew", 1.0)):
        c = f"crop=iw/40:ih*{keep}:iw/2:ih*{(1 - keep) / 2}"
        f = frames(SRC[key], 1, 512, vf=c)
        S = np.concatenate([f[i] for i in sorted(f)], axis=1)
        Image.fromarray(S).resize((2048, 512), Image.BICUBIC).save(OUT / f"slit-{key}.jpg", quality=92, subsampling=0)
        print("slit", key, S.shape)


# 片段：[(原片起点秒, 原片终点秒, 拍数)]，一段对应配乐里的整数拍；左右两支同一张表，所以始终同步
def br_cuts():
    beats = [8, 9, 11, 12, 14, 15, 16, 17, 20, 24, 25, 26, 28, 30, 32, 33]
    t = lambda k: round((0.031 + .61816 * k) * 30 - 1) / 30
    return [(t(k) + .02, t(k) + .02 + BEAT, 1) for k in beats]


CLIPS = {
    # 序：符箓冲天（4 拍半）→ 入云 → 巨掌攥拳，攥紧正好落在第 16 拍；后面多留 1 拍给碎裂
    "hook": (("zj", "zjNew"), [(34.10, 37.083, 6), (37.10, 42.27, 10), (42.27, 42.72, 1)]),
    "case1": (("bf", "bfNew"), [(21.70, 23.67, 4), (27.55, 29.52, 4), (34.75, 36.72, 4), (44.25, 44.65, 1), (44.70, 45.12, 1), (45.20, 45.62, 1), (48.00, 48.42, 1)]),
    "case2": (("zj", "zjNew"), [(0.0, 1.967, 4), (9.875, 11.842, 4), (12.95, 14.92, 4), (30.06, 31.50, 3), (31.52, 32.0, 1)]),
    "case3": (("dy", "dyNew"), [(0.083, 10.75, 16)]),
    "case4": (("br", "brNew"), br_cuts()),
    # 读片：无畏舰入画到靠近，放慢一半，给标注留出看清的时间（只用原片）
    "read": (("bf",), [(18.30, 21.55, 14)]),
}


def clips(only=None):
    for name, (pair, segs) in CLIPS.items():
        if only and name not in only:
            continue
        for side, key in zip("AB", pair):
            parts, k = [], 0
            for i, (a, b, n) in enumerate(segs):
                f0, f1 = round(k * BEAT * FPS), round((k + n) * BEAT * FPS)
                k += n
                dur = (f1 - f0) / FPS
                parts.append(f"[0:v]trim={a:.4f}:{b + .05:.4f},setpts=(PTS-STARTPTS)*{dur / (b - a):.6f},fps={FPS}:round=near,trim=end_frame={f1 - f0},setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p[v{i}]")
            g = ";".join(parts) + ";" + "".join(f"[v{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1[v]"
            o = OUT / f"{name}{side}.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(SRC[key]), "-filter_complex", g, "-map", "[v]", "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-g", "30", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", str(o)], check=True)
            n = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", str(o)], capture_output=True, text=True).stdout.strip()
            print(o.name, n, "帧，应为", round(k * BEAT * FPS))


def stills():
    """转场与静止格用的单帧：开头攥紧的一拍（左原片右复刻）、读片末尾、新画面第一帧、冰与熔每拍一格。"""
    def still(src, at, size=None):
        vf = ["-vf", f"scale={size[0]}:{size[1]}"] if size else []
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{at:.3f}", "-i", str(OUT / src), "-frames:v", "1", *vf, "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True, check=True).stdout
        return Image.open(io.BytesIO(raw)).convert("RGB")
    a, b = still("hookA.mp4", 472 / FPS), still("hookB.mp4", 472 / FPS)
    a.paste(b.crop((960, 0, 1920, 1080)), (960, 0))
    a.save(OUT / "fist.jpg", quality=94)
    still("readA.mp4", 5.65).save(OUT / "readEnd.jpg", quality=94)
    still("case1B.mp4", 0).save(OUT / "turn.jpg", quality=94)
    for side in "AB":
        im = Image.new("RGB", (4 * 640, 4 * 360))
        for k in range(16):
            im.paste(still(f"case4{side}.mp4", (k + .5) * BEAT, (640, 360)), (k % 4 * 640, k // 4 * 360))
        im.save(OUT / f"strip4{side}.jpg", quality=88)
    print("stills")


def sound():
    """三段频带的包络，每秒 30 点，0–1；分频点与 vidoc 的声音图表一致（150、2000 Hz）。"""
    from scipy.io import wavfile
    from scipy.signal import butter, sosfiltfilt
    sr, x = wavfile.read(V / "audio/track.wav")
    x = x.astype(np.float64); x = x / np.abs(x).max()
    bands = [butter(4, 150, "low", fs=sr, output="sos"), butter(4, [150, 2000], "band", fs=sr, output="sos"), butter(4, 2000, "high", fs=sr, output="sos")]
    n, out = int(len(x) / sr * 30), []
    for b in bands:
        y = sosfiltfilt(b, x)
        e = np.array([np.sqrt(np.mean(y[int(i * sr / 30):int((i + 1) * sr / 30)] ** 2)) for i in range(n)])
        e = np.clip(e / np.percentile(e, 98), 0, 1.15) ** .8
        out.append([round(float(v), 2) for v in e])
    (OUT / "sound.json").write_text(json.dumps(dict(zip(("low", "mid", "high"), out))))
    print("sound", n)


for s in ("atlas", "shots", "slit", "clips", "stills", "sound"):
    if s in STEPS:
        globals()[s]()
