// 汇总全部内容写出 dist/data.js，并把 page/ 复制进 dist/。内容一律读自作者原仓与下载清单，不在这里手抄。
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { Marked } from 'marked';

const REF = join(import.meta.dirname, '../../upstream');
const ROOT = import.meta.dirname;
const DIST = join(ROOT, '../dist');
const MEDIA = join(DIST, 'media');
const ref = (p) => readFileSync(join(REF, p), 'utf8');
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 文档里的原始 HTML 一律转义；仓库内的相对链接在册子里点不开，只留文字；图片只认已复制的工作台截图
const marked = new Marked({
  renderer: {
    html: ({ text }) => escape(text),
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      return /^https:\/\//.test(href) ? `<a href="${escape(href)}" target="_blank" rel="noreferrer">${text}</a>` : text;
    },
    image: ({ href, text }) => (/^docs\/[\w-]+\.png$/.test(href) ? `<img src="media/workbench/${basename(href)}" alt="${escape(text)}" loading="lazy">` : ''),
  },
});
const md = (s) => marked.parse(s);
const inline = (s) => marked.parseInline(s);

const seconds = (file) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]));
const peaks = (file, n) => {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
  const a = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length >> 1);
  const out = Array.from({ length: n }, (_, i) => {
    let m = 0;
    for (let j = Math.floor((i * a.length) / n); j < Math.floor(((i + 1) * a.length) / n); j++) m = Math.max(m, Math.abs(a[j]));
    return m;
  });
  const top = Math.max(...out, 1);
  return out.map((v) => Math.round((v / top) * 100));
};

// —— 镜头 ——
const { categories, shots } = json(join(ROOT, 'work/shots.json'));
const lookOf = (code) => [...new Set([...readFileSync(join(REF, code), 'utf8').matchAll(/LOOKS\.(\w+)/g)].map((m) => m[1]))];
const cards = {};
for (const s of shots) {
  if (!cards[s.card]) {
    const raw = ref(s.source).replace(/^---[\s\S]*?---\s*/, '');
    cards[s.card] = { zh: s.cardZh, html: md(raw), rules: [...new Set([...raw.matchAll(/(?<![A-Za-z0-9])([RQSC]\d{1,2}|P[1-4])(?![A-Za-z0-9])/g)].map((m) => m[1]))] };
  }
  s.looks = s.clips.flatMap((c) => (c.code.startsWith('demos/') ? lookOf(c.code) : []));
  s.seconds = seconds(join(MEDIA, 'shots', `${s.clips[0].id}.mp4`));
  s.desc = inline(s.desc);
  for (const k of ['use', 'energy', 'intention', 'duration']) s[k] = inline(s[k] ?? '');
  delete s.source; delete s.cardZh;
}

// —— 审美准则 ——
const rules = ref('references/aesthetic-rules.md').split(/^## /m).slice(1).filter((g) => /^### /m.test(g)).map((g) => {
  const [head, ...items] = g.split(/^### /m);
  return {
    title: head.split('\n')[0].trim().replace(/（\w）$/, ''),
    items: items.map((it) => {
      const [line, ...rest] = it.replace(/^---\s*$/m, '').split('\n');
      const [, code, title] = /^(\w+)\.\s*(.*)$/.exec(line);
      const body = rest.join('\n');
      const part = (name) => new RegExp(`^${name}：([\\s\\S]*?)(?=^(?:规则|判例|自检)：|(?![\\s\\S]))`, 'm').exec(body)?.[1].trim() ?? '';
      return {
        code, title: inline(title), rule: md(part('规则')), cases: md(part('判例')), check: md(part('自检')),
        shots: shots.filter((s, i) => cards[s.card].rules.includes(code) && shots.findIndex((x) => x.card === s.card) === i).map((s) => s.key),
      };
    }),
  };
});

// —— 调色板 ——
const lookSrc = ref('demos/_fixtures/Look.tsx');
const looks = [...lookSrc.matchAll(/^ {2}\/\/ ([^\n]+)\n {2}(\w+): \{([\s\S]*?)\n {2}\},/gm)].map(([, note, id, body]) => {
  const get = (k) => new RegExp(`\\b${k}: '([^']+)'`).exec(body)[1];
  const [zh, mood] = note.split('：');
  return {
    id, zh, mood, dark: /dark: true/.test(body), bg: [.../bg: \[([^\]]+)\]/.exec(body)[1].matchAll(/#\w+/g)].map((m) => m[0]),
    colors: Object.fromEntries(['light', 'surface', 'surface2', 'ink', 'ink2', 'ink3', 'accent', 'accent2', 'onAccent'].map((k) => [k, get(k)])),
    shots: shots.filter((s) => s.looks.includes(id)).map((s) => s.key),
  };
});

// —— 模板成片 ——
const palettes = JSON.parse(ref('template/src/themes/palettes.json'));
const labels = [...ref('template/src/themes/manifest.tsx').matchAll(/\{id: '([\w-]+)', label: '([^']+)'\}/g)];
const main = ref('template/src/aifl/Main.tsx');
const SEGMENT = { // 段名与对应镜头卡，核对自 Main.tsx 与作者投稿里列出的卡名
  morning: ['品牌开场与主角特写', ['brand-ink-open', 'spotlight-hero-card']], card1: ['字卡', ['paper-title-card']],
  table: ['发牌、搜索、筛选', ['deck-deal-flyin', 'type-and-filter']], macro: ['详情逐行嵌入', ['row-embed']], card2: ['字卡', ['paper-title-card']],
  chart: ['论文堆叠', ['list-stack-press']], cardWbr: ['字卡', ['paper-title-card']], wbr: ['周报协同写作', ['document-typewriter-reveal']],
  card3: ['字卡', ['paper-title-card']], outro: ['合影收尾', ['outro-group-photo-launch']],
};
const template = {
  themes: labels.map(([, id, label]) => ({ id, label: label.split(' · ')[0], en: label.split(' · ')[1], colors: id === 'ink-press' ? ['#f2eee6', '#faf7f2', '#13110f', '#955905'] : ['page', 'surface', 'text', 'accent'].map((k) => palettes[id][k]) })),
  segments: [...main.matchAll(/^ {2}(\w+): \{ from: (\d+), duration: (\d+) \}/gm)].map(([, id, from, d]) => ({ from: from / 30, len: d / 30, zh: SEGMENT[id][0], shots: SEGMENT[id][1] })),
};
for (const t of template.themes) {
  const out = join(MEDIA, 'template', `${t.id}-thumb.jpg`);
  if (!existsSync(out)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', '4.6', '-i', join(MEDIA, 'template', `${t.id}.mp4`), '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '3', out]);
}

// —— 声音 ——
mkdirSync(join(MEDIA, 'bgm'), { recursive: true });
mkdirSync(join(MEDIA, 'template-sfx'), { recursive: true });
const manifest = new Map(json(join(MEDIA, 'sfx/audio-manifest.json')).assets.map((a) => [a.id, a]));
const sfx = Object.entries(json(join(ROOT, 'sfx-picks.json'))).map(([id, g]) => ({
  id, zh: g.zh, use: g.use,
  items: g.items.map(([n, zh]) => {
    const a = manifest.get(`fs:${n}`);
    return { id: a.id, zh, file: `media/sfx/${a.file}`, title: a.title, author: a.author, url: a.page_url, license: a.license, seconds: a.analysis.duration_seconds, peak: a.analysis.sample_peak_dbfs, wave: peaks(join(MEDIA, 'sfx', a.file), 48) };
  }),
}));
const uses = {};
for (const [, from, src] of main.matchAll(/\{ from: (\d+), src: '([\w-]+\.mp3)'/g)) (uses[src] ??= []).push(from / 30);
const own = [...ref('template/public/audio/ATTRIBUTION.md').matchAll(/^\| ([\w-]+\.mp3) \| (.+) \|$/gm)].map(([, file, note]) => {
  copyFileSync(join(REF, 'template/public/audio', file), join(MEDIA, 'template-sfx', file));
  const path = join(MEDIA, 'template-sfx', file);
  return { id: file.replace('.mp3', ''), file: `media/template-sfx/${file}`, note: note.replace(/ · https\S+/, ''), verified: note.startsWith('Mixkit SFX'), uses: uses[file] ?? [], seconds: seconds(path), wave: peaks(path, 48) };
});
const bgm = [...ref('assets/audio/ATTRIBUTION.md').matchAll(/^\| `([\w-]+\.mp3)` \| (.+?) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|$/gm)].map(([, file, title, artist, style, bpm, url]) => {
  copyFileSync(join(REF, 'assets/audio/bgm', file), join(MEDIA, 'bgm', file));
  const path = join(MEDIA, 'bgm', file);
  return { id: file.replace('.mp3', ''), file: `media/bgm/${file}`, title, artist, style, bpm, url, seconds: seconds(path), wave: peaks(path, 220) };
});

// —— 社区成片 ——
const byCard = new Map(shots.map((s) => [s.card, s.key]));
const byKey = new Set(shots.map((s) => s.key));
const films = json(join(MEDIA, 'showcase/showcase.json')).items.map((f) => {
  const file = f.video.split('/').pop().split('?')[0];
  const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', join(MEDIA, 'showcase', file)], { encoding: 'utf8' }).trim().split(',').map(Number);
  const named = [...new Set((f.cards.match(/[a-z0-9]+(?:-[a-z0-9]+)+/g) ?? []).map((n) => (byKey.has(n) ? n : byCard.get(n))).filter(Boolean))];
  const links = Object.entries(f.author).filter(([, v]) => v).map(([site, v]) => ({ site, url: site === 'github' ? `https://github.com/${v}` : site === 'x' && !v.startsWith('http') ? `https://x.com/${v.replace('@', '')}` : v })).filter((l) => /^https:\/\//.test(l.url));
  return { id: String(f.id), title: f.title, desc: f.description, cards: f.cards, shots: named, author: f.author.github || '', links, file: `media/showcase/${file}`, poster: `media/showcase/${f.poster.split('/').pop().split('?')[0]}`, portrait: h > w, seconds: seconds(join(MEDIA, 'showcase', file)), date: f.approvedAt?.slice(0, 10) ?? '' };
});
for (const s of shots) s.films = films.filter((f) => f.shots.includes(s.key)).map((f) => f.id);

// —— 方法与工具 ——
cpSync(join(REF, 'workbench/docs'), join(MEDIA, 'workbench'), { recursive: true });
copyFileSync(join(REF, 'assets/brand/logo-mark.svg'), join(MEDIA, 'logo.svg'));
copyFileSync(join(REF, 'assets/readme/workflow.gif'), join(MEDIA, 'workbench/workflow.gif'));
const docs = [
  ['制作流程', 'SKILL.md', '使用入口', '三种做片模式和全部制作规则的总纲'],
  ['制作流程', 'references/pipeline.md', '八阶段流水线', '从了解产品到交付，每一步做什么、产出什么'],
  ['制作流程', 'references/guided-free-creation.md', '共同创作', '由用户逐项确认简报、视觉方向和分镜的做法'],
  ['制作流程', 'references/sequences/promo-energy-arc.md', '全片能量骨架', '30–60 秒产品片的段落比例和选镜办法'],
  ['制作流程', 'template/TEMPLATE.md', '模板使用说明', '怎么把自己的产品换进模板成片'],
  ['制作流程', 'references/final-review.md', '成片终检清单', '交片前逐项检查什么'],
  ['声音', 'references/music-beat-sync.md', '节拍与卡点', '怎么分析配乐节拍，让切点落在拍上'],
  ['声音', 'references/sound-design.md', '声音设计', '音效怎么选、怎么对帧、怎么混'],
  ['声音', 'references/sfx-sourcing.md', '音效选材', '怎么从 Freesound 找音效并记录许可'],
  ['工具', 'workbench/GUIDE.md', '动效工作台', '浏览器里的多轨编辑器，交片后继续改'],
  ['工具', 'references/workbench.md', '工作台接入规则', '成片工程怎么写才能在工作台里拆开编辑'],
  ['工具', 'references/jianying-export.md', '导出到剪映', '把成片变成可编辑的剪映草稿'],
  ['工具', 'references/publish-upload-post.md', '发布到社交平台', '通过 Upload-Post 一次发多个平台'],
  ['工具', 'demos/README.md', '样片源码用法', '怎么把镜头的代码搬进自己的工程'],
].map(([group, path, zh, note]) => ({ group, path, zh, note, html: md(ref(path).replace(/^---[\s\S]*?---\s*/, '')) }));
docs.push({
  group: '工具', path: 'assets/lib/', zh: '可复用组件', note: '可以直接搬走的七个 Remotion 组件',
  html: `<h1>可复用组件</h1><p>放在 assets/lib/，另有 helpers/ 里的相机、缓动、随机数和震动小函数。</p>
  <table><tr><th>组件</th><th>干什么</th><th>在哪看到效果</th></tr>
  <tr><td><code>PageCam</code></td><td>2.5D 页面相机：让一张网页截图在镜头里推拉、倾斜，放大不糊</td><td>模板成片的大部分镜头</td></tr>
  <tr><td><code>Caption</code></td><td>画面底部的信息条字幕</td><td>模板成片 3 秒起</td></tr>
  <tr><td><code>DigitRoll</code></td><td>数字像里程表一样滚动</td><td>模板成片第二张字卡的「5」</td></tr>
  <tr><td><code>FlashCut</code></td><td>切镜时闪一下暖白光，盖住硬切</td><td><a href="#/shot/flash-cut">推进流白</a></td></tr>
  <tr><td><code>VerticalTicker</code></td><td>3D 透视的多列无限滚动墙</td><td><a href="#/shot/page-waterfall-wall">页面瀑布墙</a></td></tr>
  <tr><td><code>FlatPanel</code></td><td>真 3D 面板，要另装 three 和 @remotion/three</td><td>作者没有给样片</td></tr>
  <tr><td><code>ClipCard</code></td><td>把一段真实视频装进圆角卡片，短素材自动淡化循环</td><td>下面这段</td></tr></table>
  <video src="media/shots/component-clip-card.mp4" poster="media/shots/component-clip-card.jpg" controls muted loop playsinline></video>
  <p>ClipCard 的样片要自备视频素材，这里用的是本册「卡片翻飞收束」的前两秒。三张卡分别是：带声音循环、从第 12 帧开始循环、短素材循环。</p>`,
});

const commit = execFileSync('git', ['-C', REF, 'log', '-1', '--format=%h %cs'], { encoding: 'utf8' }).trim();
const book = { commit, categories: Object.fromEntries(Object.entries(categories).map(([k, v]) => [k, v.zh])), shots, cards, rules, looks, template, sfx, own, bgm, films, docs };
writeFileSync(join(DIST, 'data.js'), `window.BOOK = ${JSON.stringify(book).replace(/</g, '\\u003c')};\n`);
cpSync(join(ROOT, '../page'), DIST, { recursive: true });
console.log({ shots: shots.length, cards: Object.keys(cards).length, rules: rules.map((r) => `${r.title} ${r.items.length}`), looks: looks.map((l) => `${l.zh} ${l.shots.length}`), themes: template.themes.length, segments: template.segments.length, sfx: sfx.flatMap((g) => g.items).length, own: own.length, bgm: bgm.length, films: films.length, docs: docs.length });
console.log('没有样片引用的准则：', rules.flatMap((r) => r.items).filter((i) => !i.shots.length).map((i) => i.code).join(' '));
console.log('规则/判例/自检有空缺：', rules.flatMap((r) => r.items).filter((i) => !i.rule || !i.cases || !i.check).map((i) => i.code).join(' ') || '无');
