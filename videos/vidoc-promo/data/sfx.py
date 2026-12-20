"""本片的音效，全部由代码合成。只有五个：两段气流、一声散开、一次按键、一声点亮。

配乐落在降 E 大调，点亮声取 Eb6、Bb6、G6，和它同调；气流与散开只用滤过的噪声，没有敲击、打字和滴答。
用法：python sfx.py <输出目录>
"""
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
SR = 48000
rng = np.random.default_rng(7)
t = lambda d: np.arange(int(d * SR)) / SR


def sweep(x, f0, f1, width, d):
    """中心频率从 f0 滑到 f1 的带通，分块滤波，块间连续。"""
    out, zi, n = np.zeros_like(x), None, 256
    for i in range(0, len(x), n):
        p = i / len(x)
        f = f0 * (f1 / f0) ** p
        sos = butter(2, [f / width, min(f * width, SR * .45)], "band", fs=SR, output="sos")
        zi = np.zeros((sos.shape[0], 2)) if zi is None else zi
        out[i:i + n], zi = sosfilt(sos, x[i:i + n], zi=zi)
    return out


def save(name, L, R, peak):
    y = np.stack([L, R], 1); y = y / np.abs(y).max() * peak
    k = int(.004 * SR); y[:k] *= np.linspace(0, 1, k)[:, None]; y[-k:] *= np.linspace(1, 0, k)[:, None]
    wavfile.write(OUT / f"{name}.wav", SR, (y * 32767).astype(np.int16)); print(name, round(len(y) / SR, 2))


def air(name, d, f0, f1, at, peak):
    """一阵气流：响度在 at 秒到顶，左右各用一份噪声，声场是宽的。"""
    x = t(d); env = np.where(x < at, (x / at) ** 2.4, np.exp(-(x - at) / (d - at) * 4.2))
    save(name, *(sweep(rng.standard_normal(len(x)), f0, f1, 1.7, d) * env for _ in "LR"), peak)


air("sfxDive", 1.5, 260, 1500, .62, .7)
air("sfxSwing", 1.8, 900, 240, .55, .7)

# 散开：几百片纸一样的短促颗粒，越来越稀，落到静
d = 2.4; x = t(d); L, R_ = np.zeros(len(x)), np.zeros(len(x))
for at in np.sort(rng.exponential(.42, 260)):
    n = int(rng.uniform(.012, .05) * SR); i = int(at * SR)
    if i + n >= len(x): continue
    f = rng.uniform(900, 4200); g = sosfilt(butter(2, [f, min(f * 1.9, 9000)], "band", fs=SR, output="sos"), rng.standard_normal(n)) * np.hanning(n)
    a = rng.uniform(.2, 1) * np.exp(-at / .8); p = rng.uniform(0, 1)
    L[i:i + n] += g * a * np.cos(p * np.pi / 2); R_[i:i + n] += g * a * np.sin(p * np.pi / 2)
low = sweep(rng.standard_normal(len(x)), 220, 90, 1.8, d) * np.exp(-x / .28)
save("sfxScatter", L + low * .9, R_ + low * .9, .75)

# 按键：触控板那种闷而短的一下，按下与松开各一次
x = t(.2); y = np.zeros(len(x))
for at, a, f in ((0, 1, 190), (.085, .55, 240)):
    i = int(at * SR); n = len(x) - i; u = np.arange(n) / SR
    y[i:] += a * (np.sin(2 * np.pi * f * u) * np.exp(-u / .009) + .35 * sosfilt(butter(2, [1200, 3800], "band", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-u / .003))
save("sfxClick", y, y, .7)

# 点亮：Eb6、G6、Bb6 的玻璃音，错开 45 毫秒依次进来
x = t(2.2); L, R_ = np.zeros(len(x)), np.zeros(len(x))
for k, (f, p) in enumerate(((1244.5, .35), (1568.0, .65), (1864.7, .5))):
    i = int(k * .045 * SR); u = np.arange(len(x) - i) / SR
    g = sum(a * np.sin(2 * np.pi * f * m * u) * np.exp(-u / dd) for m, a, dd in ((1, 1, .55), (2.01, .22, .22), (3.02, .08, .1)))
    L[i:] += g * (1 - p); R_[i:] += g * p
save("sfxStar", L, R_, .6)
