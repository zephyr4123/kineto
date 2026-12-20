"""把《Lake Arrowhead (Radio Mix)》接成本片的长度：全曲只有一处接缝。

第 45 小节头之前出，第 91 小节头接入。两处是同一段和弦循环里的同一位置；接点提前 12 毫秒，避开底鼓的起音，20 毫秒等功率交叉淡化。
用法：python score.py <原曲 mp3> <输出 wav>
"""
import subprocess, sys
import numpy as np, soundfile as sf

SR, BAR = 44100, 240 / 122
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
pre = .012
a, b0 = int((45 * BAR - pre) * SR), int((91 * BAR - pre) * SR)

# 在 ±10 毫秒里找两段最吻合的偏移，免得相位对不上
m = x.mean(1)
n = int(.8 * SR)
corr, d = max((float(np.corrcoef(m[a - n:a], m[b0 + k - n:b0 + k])[0, 1]), k) for k in range(-441, 442))
b = b0 + d
print(f"吻合偏移 {d / SR * 1000:.2f} 毫秒，相关 {corr:.4f}")

f = int(.020 * SR)
w = np.linspace(0, 1, f)[:, None]
mid = x[a - f // 2:a - f // 2 + f] * np.sqrt(1 - w) + x[b - f // 2:b - f // 2 + f] * np.sqrt(w)
y = np.concatenate([x[:a - f // 2], mid, x[b - f // 2 + f:]])[:int(64.6 * BAR * SR)]
fade = int(.6 * SR)
y[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(sys.argv[2], y * .97 / max(1, np.abs(y).max()), SR, subtype="PCM_16")
print(f"总长 {len(y) / SR:.2f} 秒")
