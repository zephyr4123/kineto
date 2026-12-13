// 从作者原仓取样片源码到 work/，产出镜头清单 work/shots.json 和 Remotion 入口 work/src/*.entry.tsx
import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const REF = join(import.meta.dirname, '../../upstream');
const WORK = join(import.meta.dirname, 'work');
// 打包时依赖要从 build/node_modules 解析，所以源码复制过来，不直接引用原仓
for (const [from, to] of [
  ['demos', 'src/demos'], ['assets/lib', 'src/assets/lib'], ['template/src', 'src/template'],
  ['demos/_textures', 'public-demos/textures/live'], ['template/public', 'public-template'],
]) {
  rmSync(join(WORK, to), { recursive: true, force: true });
  cpSync(join(REF, from), join(WORK, to), { recursive: true, filter: (p) => !p.includes('/demos/_legacy') });
}
writeFileSync(join(WORK, 'src/template.entry.tsx'), `// 模板成片：9 套配色共用同一条时间线，用 inputProps 传 theme
import { registerRoot } from 'remotion';
import { Root } from './template/Root';
registerRoot(Root);
`);
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const lib = JSON.parse(readFileSync(join(REF, 'gallery/api/library.json'), 'utf8'));
const win = {};
new Function('window', readFileSync(join(REF, 'gallery/translations.js'), 'utf8'))(win);
const i18n = win.GALLERY_I18N;

const files = readdirSync(join(WORK, 'src/demos'), { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.tsx'))
  .map((e) => relative(join(WORK, 'src/demos'), join(e.parentPath, e.name)))
  .filter((f) => !f.startsWith('_'));
const byStem = new Map(files.map((f) => [f.split('/').pop().replace('.tsx', ''), f]));
const byNorm = new Map([...byStem.keys()].map((s) => [norm(s), s]));

// 画廊条目名与组件名对不上的，逐条核对镜头卡「参考实现」后写死
const EXPLICIT = {
  'panel-to-canvas': ['PanelToCanvasMaterialize'],
  'cast-ensemble': ['CursorCastEnsemble'],
  'crash-zoom-punch': ['CrashZoomReal', 'CrashImpactReal'],
  'spotlight-sweep': ['SpotlightSweepReveal'],
  'sheen-sweep': ['SheenSweepRetry'],
  'neon-frame-orbit-drop': ['NeonFrameForerunOrbit'],
  'misregistration-hit': ['RisoMisregistrationHit'],
  'whip-pan': ['WhipBrakeReal'],
  'mask-wipe': ['PortalWipeV2'],
  'drift-assembly': ['LetterformDriftAssembly'],
  'error-retype': ['TypewriterErrorRetype'],
  'icon-flip-bloom': ['IconFlipBloomLogo'],
  'input-morph-assemble': ['InputMorphsIntoLogo'],
  'flash-cut': [], // 没有独立样片，从模板成片里截取
};
const stemsOf = (key) => {
  if (key in EXPLICIT) return EXPLICIT[key];
  for (const suffix of ['', 'real', 'v2', 'build', 'punchin']) {
    const hit = byNorm.get(norm(key) + suffix);
    if (hit) return [hit];
  }
  throw new Error(`找不到 ${key} 对应的组件`);
};

const durationOf = (stem, card) => {
  const src = readFileSync(join(WORK, 'src/demos', byStem.get(stem)), 'utf8');
  const exported = /export const (\w+_DURATION|\w+_DUR)\s*=/.exec(src)?.[1];
  if (exported) return { expr: exported, source: 'export' };
  const md = readFileSync(join(REF, card.source), 'utf8');
  const inCard = /(\d{2,4})\s*f\b/.exec(/^时长:\s*(.*)$/m.exec(md)?.[1] ?? '')?.[1];
  const inline = /^const ([A-Z][A-Z0-9_]*(?:DUR|TOTAL|_END|FRAMES)[A-Z0-9_]*)\s*=\s*(\d+)\s*;/m.exec(src)?.[2];
  const n = Number(inCard ?? inline);
  if (!n) throw new Error(`${stem} 没有时长`);
  return { expr: String(n), source: inCard ? 'card' : 'inline' };
};

const clips = [];
const shots = lib.cards.flatMap((card) =>
  card.styles.map((style) => {
    const stems = stemsOf(style.key);
    const own = stems.map((stem, i) => {
      const id = i === 0 ? style.key : `${style.key}-${i + 1}`;
      clips.push({ id, stem, file: byStem.get(stem), ...durationOf(stem, card) });
      return { id, code: `demos/${byStem.get(stem)}` };
    });
    if (style.key === 'flash-cut') own.push({ id: 'flash-cut', code: 'template/src/aifl/FlashCut.tsx' });
    return {
      key: style.key,
      zh: i18n.stylesZh?.[style.key] ?? i18n.cardsZh?.[card.name] ?? style.key,
      desc: style.description,
      card: card.name,
      cardZh: i18n.cardsZh?.[card.name] ?? card.name,
      use: card.use, energy: card.energy, duration: card.duration, intention: card.intention,
      category: card.category, source: card.source, clips: own,
    };
  }),
);

const used = new Set(clips.map((c) => c.stem));
console.log('未用到的组件：', [...byStem.keys()].filter((s) => !used.has(s)));
console.log('时长不是组件自己导出的：', clips.filter((c) => c.source !== 'export').map((c) => `${c.stem}=${c.expr}(${c.source})`));
const order = Object.keys(lib.categories);
shots.sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));

writeFileSync(join(WORK, 'shots.json'), JSON.stringify({ categories: lib.categories, shots }, null, 1));
writeFileSync(
  join(WORK, 'src/demos.entry.tsx'),
  `// 由 shots.mjs 生成
import React from 'react';
import { Composition, registerRoot } from 'remotion';
${clips.map((c) => `import { ${c.stem}${c.source === 'export' ? `, ${c.expr}` : ''} } from './demos/${c.file.replace('.tsx', '')}';`).join('\n')}
import { ClipCardLooping, CLIPCARD_LOOPING_DURATION } from './demos/ui-entrance/clipcard-looping/ClipCardLooping';

const size = { fps: 30, width: 1920, height: 1080 } as const;
registerRoot(() => (
  <>
${clips.map((c) => `    <Composition id="${c.id}" component={${c.stem}} durationInFrames={${c.expr}} {...size} />`).join('\n')}
    <Composition id="component-clip-card" component={ClipCardLooping} durationInFrames={CLIPCARD_LOOPING_DURATION} {...size} />
  </>
));
`,
);
console.log(`${shots.length} 个镜头，${clips.length} 段样片 + flash-cut`);
