// 每段视频挑一帧当封面：在 35%–92% 之间取 9 帧，选 JPEG 体积最大的一帧（画面信息最多，避开空场和黑场）
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, statSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const MEDIA = join(import.meta.dirname, '../dist/media');
const tmp = mkdtempSync(join(tmpdir(), 'poster-'));
for (const dir of ['shots', 'template']) {
  for (const f of readdirSync(join(MEDIA, dir)).filter((n) => n.endsWith('.mp4'))) {
    const src = join(MEDIA, dir, f), out = src.replace('.mp4', '.jpg');
    if (existsSync(out)) continue;
    const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]));
    const shots = [0.35, 0.45, 0.52, 0.6, 0.67, 0.74, 0.8, 0.86, 0.92].map((p, i) => {
      const o = join(tmp, `${i}.jpg`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(dur * p), '-i', src, '-frames:v', '1', '-vf', 'scale=960:-2', '-q:v', '3', o]);
      return o;
    });
    copyFileSync(shots.reduce((a, b) => (statSync(b).size > statSync(a).size ? b : a)), out);
  }
}
rmSync(tmp, { recursive: true });
