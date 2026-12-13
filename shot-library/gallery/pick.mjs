// 在看板里只看挑出来的几个镜头。
// 用法：node pick.mjs 开场=brand-ink-open,text-as-mask 转场=whip-pan,mask-wipe（也可以只写镜头名，不分组）
import { spawnSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = join(import.meta.dirname, 'dist');
const fail = (message) => { console.error(message); process.exit(1); };
const groups = process.argv.slice(2);
if (!groups.length) fail('用法：node pick.mjs 开场=brand-ink-open,text-as-mask 转场=whip-pan,mask-wipe');
if (!existsSync(join(DIST, 'index.html'))) fail('看板还没有生成，见 shot-library/gallery/README.md');
const keys = groups.flatMap((g) => g.slice(g.indexOf('=') + 1).split(','));
const missing = keys.filter((k) => !/^[a-z0-9-]+$/.test(k) || !existsSync(join(DIST, 'media/shots', `${k}.mp4`)));
if (missing.length) fail(`没有这些镜头：${missing.join('、')}。名字以 shot-library/shots/ 里概述的英文名为准。`);

// 系统的「打开文件」会丢掉网址里 # 后面的部分，所以写一个小跳转页，再打开它
const target = `index.html#/pick/${encodeURIComponent(groups.join(';'))}`;
const page = join(DIST, 'pick.html');
writeFileSync(page, `<!doctype html><meta charset="utf-8"><title>选中的镜头</title><script>location.replace(${JSON.stringify(target)})</script>\n`);
const opener = { darwin: 'open', linux: 'xdg-open' }[process.platform];
if (opener && spawnSync(opener, [page]).status === 0) console.log(`已在浏览器打开 ${keys.length} 个镜头`);
else console.log(`用浏览器打开：${page}`);
