// 渲染全部样片与模板成片到 dist/media。已存在的跳过，删掉对应文件即可重渲。
// 用法：node render.mjs [id ...]
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, readFileSync, renameSync, rmSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { bundle } from '@remotion/bundler';
import { getCompositions, renderMedia } from '@remotion/renderer';

const WORK = join(import.meta.dirname, 'work');
const MEDIA = join(import.meta.dirname, '../dist/media');
const only = new Set(process.argv.slice(2));
const wanted = (id) => only.size === 0 || only.has(id);
const shared = { codec: 'h264', chromiumOptions: { gl: 'angle' }, concurrency: 12, logLevel: 'error', overwrite: true };
const failed = [];

const render = async (id, out, options) => {
  if (!wanted(id) || (existsSync(out) && !only.has(id))) return;
  const tmp = out.replace('.mp4', '.part.mp4');
  const t0 = Date.now();
  try {
    await renderMedia({
      ...shared, ...options, outputLocation: tmp,
      onBrowserLog: (l) => l.type === 'error' && appendFileSync(join(WORK, 'browser-errors.log'), `${id}: ${l.text}\n`),
    });
    renameSync(tmp, out);
    console.log(`✓ ${id} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  } catch (err) {
    rmSync(tmp, { force: true });
    failed.push(id);
    console.log(`✗ ${id}: ${String(err.message).split('\n')[0]}`);
  }
};

mkdirSync(join(MEDIA, 'shots'), { recursive: true });
mkdirSync(join(MEDIA, 'template'), { recursive: true });

const demos = await bundle({ entryPoint: join(WORK, 'src/demos.entry.tsx'), publicDir: join(WORK, 'public-demos') });
for (const composition of await getCompositions(demos, { chromiumOptions: shared.chromiumOptions })) {
  if (composition.id === 'component-clip-card') {
    // ClipCard 要自备视频素材：取「卡片翻飞收束」前两秒居中裁方，放进打包产物的 public（它排在最后，那时素材已渲好）
    mkdirSync(join(demos, 'public/clips'), { recursive: true });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-t', '2', '-i', join(MEDIA, 'shots/card-flock-tumble.mp4'), '-vf', 'crop=ih:ih,scale=720:720', '-an', join(demos, 'public/clips/clipcard-demo.mp4')]);
  }
  await render(composition.id, join(MEDIA, 'shots', `${composition.id}.mp4`), { serveUrl: demos, composition, muted: true });
}
rmSync(demos, { recursive: true, force: true });

const template = await bundle({ entryPoint: join(WORK, 'src/template.entry.tsx'), publicDir: join(WORK, 'public-template') });
const themes = ['ink-press', ...Object.keys(JSON.parse(readFileSync(join(WORK, 'src/template/themes/palettes.json'), 'utf8')))];
for (const theme of themes) {
  const inputProps = { theme };
  const [composition] = await getCompositions(template, { inputProps, chromiumOptions: shared.chromiumOptions });
  await render(theme, join(MEDIA, 'template', `${theme}.mp4`), { serveUrl: template, composition, inputProps });
  // A 式 flash-cut 没有独立样片：与作者画廊一样，取模板成片「列表 → 详情」那一刀的 452–494 帧
  if (theme === 'ink-press') await render('flash-cut', join(MEDIA, 'shots/flash-cut.mp4'), { serveUrl: template, composition, inputProps, frameRange: [452, 494], muted: true });
}
rmSync(template, { recursive: true, force: true });

if (failed.length) { console.log(`失败 ${failed.length} 个：${failed.join(' ')}`); process.exitCode = 1; }
else console.log('全部完成');
