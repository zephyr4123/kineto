'use strict';
const B = window.BOOK;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const main = $('#main'), detail = $('#detail'), toast = $('#toast');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const shotBy = new Map(B.shots.map((s) => [s.key, s]));
const filmBy = new Map(B.films.map((f) => [f.id, f]));
const sec = (n) => `${n < 10 ? n.toFixed(1) : Math.round(n)} 秒`;
const clock = (n) => `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, '0')}`;
const clipSrc = (id) => `media/shots/${id}.mp4`;
const clipImg = (id) => `media/shots/${id}.jpg`;

// —— 提示与复制 ——
let toastTimer;
const say = (text) => {
  toast.textContent = text;
  if (toast.matches(':popover-open')) toast.hidePopover();
  toast.showPopover();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.hidePopover(), 1600);
};
const copy = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    say(`已复制 ${text}`);
  } catch (err) {
    console.error('写剪贴板失败', err);
    say(`浏览器不让复制，请手动选取：${text}`);
  }
};

// —— 镜头缩略图：悬停播放；打开「自动播放」后，画面里的都播 ——
const tile = (key, note = '') => {
  const s = shotBy.get(key);
  return `<button class="shot" data-shot="${s.key}"><span class="frame" data-clip="${s.clips[0].id}"><img src="${clipImg(s.clips[0].id)}" alt="" loading="lazy"><time>${sec(s.seconds)}</time></span><strong>${esc(s.zh)}</strong><code>${s.key}</code>${note}</button>`;
};
const roll = (frame) => {
  if ($('video', frame)) return;
  const v = document.createElement('video');
  Object.assign(v, { muted: true, loop: true, playsInline: true, src: frame.dataset.src ?? clipSrc(frame.dataset.clip) });
  v.style.opacity = 0;
  v.addEventListener('playing', () => (v.style.opacity = 1), { once: true });
  $('img', frame).after(v);
  // 鼠标划走时会中断播放，AbortError 是正常结果
  v.play().catch((err) => err.name !== 'AbortError' && console.error(v.src, err));
};
const stop = (frame) => {
  const v = $('video', frame);
  if (!v) return;
  v.pause(); v.removeAttribute('src'); v.load(); v.remove();
};
let autoplay = false, comparing = false; // comparing：挑选页的候选一直在播，方便并排比
const auto = () => autoplay || comparing;
const seen = new IntersectionObserver((list) => list.forEach((e) => (e.isIntersecting && auto() ? roll : stop)(e.target)), { threshold: 0.4 });
const watch = () => { seen.disconnect(); if (auto()) $$('.frame', main).forEach((f) => seen.observe(f)); };
const hover = (on) => (e) => {
  const t = e.target.closest?.('.shot');
  if (!t || t.contains(e.relatedTarget) || auto()) return;
  (on ? roll : stop)($('.frame', t));
};
for (const el of [main, detail]) {
  el.addEventListener('mouseover', hover(true)); el.addEventListener('mouseout', hover(false));
  el.addEventListener('focusin', hover(true)); el.addEventListener('focusout', hover(false));
}

// —— 声音：同一时间只响一个 ——
const audio = new Audio();
let current = null, queue = [];
const halt = () => { audio.pause(); queue = []; mark(null); };
const mark = (row) => { current?.classList.remove('playing'); current && $$('.wave i', current).forEach((i) => i.classList.remove('past')); current = row; row?.classList.add('playing'); };
const play = (row, at = 0) => {
  $$('video').forEach((v) => v.muted || v.pause());
  mark(row);
  audio.src = row.dataset.file;
  audio.currentTime = 0;
  if (at) audio.addEventListener('loadedmetadata', () => (audio.currentTime = at * audio.duration), { once: true });
  audio.play().catch((err) => err.name !== 'AbortError' && (console.error(row.dataset.file, err), say('这条声音放不出来')));
};
audio.addEventListener('ended', () => { const next = queue.shift(); next ? (next.scrollIntoView({ block: 'nearest' }), play(next)) : mark(null); });
const tick = () => {
  if (current && audio.duration) {
    const bars = $$('.wave i', current), n = (audio.currentTime / audio.duration) * bars.length;
    bars.forEach((b, i) => b.classList.toggle('past', i < n));
  }
  requestAnimationFrame(tick);
};
tick();
const wave = (w) => `<div class="wave" aria-hidden="true">${w.map((v) => `<i style="height:${Math.max(6, v)}%"></i>`).join('')}</div>`;

// —— 各章 ——
const chapters = [
  ['shots', '镜头', B.shots.length, '开场、转场、运镜、文字等十类镜头，从源码逐个渲染'],
  ['template', '模板成片', B.template.themes.length, '一支 36 秒的完整产品片，九套配色随时切换对比'],
  ['looks', '调色板', B.looks.length, '镜头样片用的八套颜色，每套配上用它拍的样片'],
  ['rules', '审美准则', B.rules.flatMap((g) => g.items).length, '作者从多次返工里总结的规矩，附当时的案例和自查问题'],
  ['sfx', '音效', B.sfx.flatMap((g) => g.items).length + B.own.length, '按作者的选材办法从 Freesound 取来，加上模板自带的十一个'],
  ['bgm', '配乐', B.bgm.length, '仓库自带的五首备选，标了每分钟拍数'],
  ['films', '社区成片', B.films.length, '大家用它做出来的片子，附用到的镜头'],
  ['docs', '方法与工具', B.docs.length, '制作流程、卡点办法、工作台和剪映导出的原文'],
];
// 挑选页地址形如 #/pick/开场=key,key;转场=key，由 pick.mjs 生成
let picked = '';
const pickGroups = () => picked.split(';').filter(Boolean).map((g) => {
  const at = g.indexOf('=');
  return { name: at < 0 ? '候选' : g.slice(0, at), keys: g.slice(at + 1).split(',').filter(Boolean) };
});
const pages = {
  ''() {
    main.innerHTML = `
      <section class="cover">
        <div><h1>一百五十个镜头，一眼看全</h1><p class="lede">鼠标划过任意一格就播那个镜头，点一下看细节。</p><div class="now"></div></div>
        <video muted loop playsinline></video>
      </section>
      <section class="wall" aria-label="全部镜头">${B.shots.map((s) => `<button data-shot="${s.key}" aria-label="${esc(s.zh)}"><img src="${clipImg(s.clips[0].id)}" alt="" loading="lazy"></button>`).join('')}</section>
      <section class="chapters" aria-label="章节">${chapters.map(([id, zh, n, note]) => `<a href="#/${id}"><b>${zh}</b><span>${note}</span><span>${n}</span></a>`).join('')}</section>`;
    const v = $('.cover video'), now = $('.now'), wall = $('.wall');
    const show = (b) => {
      const s = shotBy.get(b.dataset.shot);
      $('[aria-current]', wall)?.removeAttribute('aria-current');
      b.setAttribute('aria-current', 'true');
      now.innerHTML = `<h2>${esc(s.zh)}</h2><p>${s.desc}</p><button class="btn" data-shot="${s.key}">看细节</button>`;
      v.poster = clipImg(s.clips[0].id);
      v.src = clipSrc(s.clips[0].id);
      v.play().catch((err) => err.name !== 'AbortError' && console.error(v.src, err));
    };
    const pick = (e) => { const b = e.target.closest('button'); if (b && !b.hasAttribute('aria-current')) show(b); };
    wall.addEventListener('mouseover', pick); wall.addEventListener('focusin', pick);
    show($('button', wall));
  },

  pick(arg = '') {
    picked = arg;
    comparing = true;
    const groups = pickGroups(), lost = groups.flatMap((g) => g.keys).filter((k) => !shotBy.has(k));
    main.innerHTML = `
      <header class="head"><h1>选中的镜头</h1><p class="lede">只看这次挑出来的几个，都在循环播放。点开可以放慢看、看作者写的用法。</p></header>
      ${lost.length ? `<p class="empty">册子里没有：${lost.map((k) => `<code>${esc(k)}</code>`).join('、')}</p>` : ''}
      ${groups.map((g) => ({ ...g, keys: g.keys.filter((k) => shotBy.has(k)) })).filter((g) => g.keys.length).map((g) => `<section class="group"><header><h2>${esc(g.name)}</h2><span>${g.keys.length}</span></header><div class="grid big">${g.keys.map((k) => tile(k, `<span class="note">${shotBy.get(k).desc}</span>`)).join('')}</div></section>`).join('')}`;
    watch();
  },

  shots(cat) {
    const groups = Object.entries(B.categories).filter(([id]) => !cat || id === cat);
    main.innerHTML = `
      <header class="head"><h1>${cat ? esc(B.categories[cat]) : '镜头'}</h1><p class="lede">鼠标停上去播放，点开能放慢看、看作者写的用法，也能复制镜头名交给 agent 去做。样片本身没有声音。</p></header>
      <div class="bar"><input type="search" placeholder="搜中文名、英文名或用途" aria-label="搜索镜头"><label class="switch"><input type="checkbox" ${autoplay ? 'checked' : ''}>画面里的都自动播放</label><span class="count"></span></div>
      <div id="list"></div>`;
    const list = $('#list'), input = $('input[type=search]');
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      const hit = (s) => !q || `${s.zh} ${s.key} ${s.card} ${s.desc} ${s.use}`.toLowerCase().includes(q);
      let n = 0;
      list.innerHTML = groups.map(([id, zh]) => {
        const own = B.shots.filter((s) => s.category === id && hit(s));
        n += own.length;
        return own.length ? `<section class="group"><header><h2>${esc(zh)}</h2><span>${own.length}</span></header><div class="grid">${own.map((s) => tile(s.key)).join('')}</div></section>` : '';
      }).join('') || `<p class="empty">没有叫「${esc(input.value)}」的镜头。换个说法试试，比如「翻牌」「数字」「logo」。</p>`;
      $('.count').textContent = `${n} 个镜头`;
      watch();
    };
    input.addEventListener('input', draw);
    $('.switch input').addEventListener('change', (e) => { autoplay = e.target.checked; if (!autoplay) $$('.frame', main).forEach(stop); watch(); });
    draw();
  },

  template() {
    const { themes, segments } = B.template;
    main.innerHTML = `
      <header class="head"><h1>模板成片 Ink Press</h1><p class="lede">作者做好的一支完整产品片，自带音效、不带配乐。点下面的配色，会停在同一个时刻换色，方便对比；点片段名跳到那一段。</p></header>
      <div class="film-stage"><video controls playsinline></video><video controls playsinline></video></div>
      <div class="strip">${segments.map((s, i) => `<button data-seg="${i}" style="flex:${s.len}" title="${esc(s.zh)}，${clock(s.from)} 起">${esc(s.zh)}</button>`).join('')}</div>
      <div class="seg-links"></div>
      <div class="themes">${themes.map((t) => `<button data-theme="${t.id}" aria-pressed="false"><img src="media/template/${t.id}-thumb.jpg" alt=""><strong>${esc(t.label)}</strong><code>${t.id}</code><span class="dots">${t.colors.map((c) => `<i style="background:${c}"></i>`).join('')}</span></button>`).join('')}</div>`;
    let [a, b] = $$('.film-stage video'), turn = 0, seg = -1;
    const note = () => {
      const i = segments.findLastIndex((s) => a.currentTime >= s.from - 0.02);
      if (i === seg || i < 0) return;
      seg = i;
      $$('.strip button').forEach((el, n) => (n === i ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current')));
      $('.seg-links').innerHTML = `这一段用的镜头<span class="links">${segments[i].shots.map((k) => `<button data-shot="${k}">${esc(shotBy.get(k).zh)}</button>`).join('')}</span>`;
    };
    for (const v of [a, b]) { v.addEventListener('timeupdate', note); v.addEventListener('play', halt); }
    // 两个播放器轮换：新配色在后台定位到同一时刻再换上来，中间不闪黑
    const use = (id) => {
      $$('.themes button').forEach((el) => el.setAttribute('aria-pressed', el.dataset.theme === id));
      const mine = ++turn, at = a.currentTime, running = a.classList.contains('on') && !a.paused;
      b.poster = `media/template/${id}.jpg`;
      b.src = `media/template/${id}.mp4`;
      b.volume = a.volume; b.muted = a.muted;
      b.addEventListener('loadeddata', () => {
        if (mine !== turn) return;
        const swap = () => {
          if (mine !== turn) return;
          if (running) { b.currentTime = a.currentTime; b.play().catch((err) => console.error(err)); }
          a.pause(); a.classList.remove('on'); b.classList.add('on'); [a, b] = [b, a]; note();
        };
        if (!at) return swap();
        b.addEventListener('seeked', swap, { once: true });
        b.currentTime = at;
      }, { once: true });
    };
    $('.themes').addEventListener('click', (e) => { const t = e.target.closest('button'); if (t) use(t.dataset.theme); });
    $('.strip').addEventListener('click', (e) => { const t = e.target.closest('button'); if (t) { a.currentTime = segments[t.dataset.seg].from; a.play().catch((err) => console.error(err)); } });
    use('ink-press');
  },

  looks() {
    const names = { light: '主光', surface: '面板', surface2: '面板内', ink: '主文字', ink2: '次要文字', ink3: '弱文字', accent: '强调色', accent2: '第二强调', onAccent: '强调色上的字' };
    main.innerHTML = `
      <header class="head"><h1>调色板</h1><p class="lede">样片用的八套颜色，五套暗场、三套亮场。面板本身就用这套颜色上色，点色块复制色值。</p></header>
      ${B.looks.map((l) => `<section class="look">
        <div class="look-panel" style="background:linear-gradient(160deg, ${l.bg.join(', ')});color:${l.colors.ink}">
          <div><h2>${esc(l.zh)}</h2><p style="color:${l.colors.ink2};margin-top:6px">${esc(l.mood)}</p><code style="display:inline-block;margin-top:18px;padding:5px 12px;border-radius:6px;background:${l.colors.accent};color:${l.colors.onAccent}">${l.id}</code></div>
          <div class="chips">${[...l.bg.map((c, i) => [`背景 ${i + 1}`, c]), ...Object.entries(l.colors).map(([k, c]) => [names[k], c])].map(([n, c]) => `<button data-copy="${c}"><i style="background:${c}"></i>${n}<br><span class="mono">${c}</span></button>`).join('')}</div>
        </div>
        <div class="grid small">${l.shots.map((k) => tile(k)).join('')}</div>
      </section>`).join('')}`;
  },

  rules() {
    main.innerHTML = `
      <header class="head"><h1>审美准则</h1><p class="lede">每条都来自真实返工。右边是镜头卡里引用了这一条的样片，可以对着看；作者没在任何镜头卡里引用的，就不硬配。</p></header>
      ${B.rules.map((g) => `<section class="group"><header><h2>${esc(g.title)}</h2><span>${g.items.length}</span></header>
        ${g.items.map((r) => `<article class="rule"><div><h3><span class="mono">${r.code}</span><span>${r.title}</span></h3><div class="prose">${r.rule}</div>
          <details open><summary>当时发生了什么</summary><div class="prose">${r.cases}</div></details>
          <details open><summary>怎么自查</summary><div class="prose">${r.check}</div></details></div>
          ${r.shots.length ? `<aside><p>${r.shots.length > 4 ? `${r.shots.length} 个镜头引用了这条，先看四个` : '引用这条的镜头'}</p><div class="grid small">${r.shots.slice(0, 4).map((k) => tile(k)).join('')}</div></aside>` : ''}</article>`).join('')}
      </section>`).join('')}`;
  },

  sfx() {
    const row = (s) => `<div class="sound" data-file="${s.file}"><button class="play" aria-label="播放 ${esc(s.zh)}"></button><div><b>${esc(s.zh)}${s.peak < -12 ? '<em title="录得偏轻，配进片子要加大音量">偏轻</em>' : ''}</b><small title="${esc(s.title)}"><a href="${esc(s.url)}" target="_blank" rel="noreferrer">${esc(s.title)}</a></small></div>${wave(s.wave)}<time>${s.seconds.toFixed(1)}s</time><button class="ghost" data-copy="${s.id}">复制编号</button></div>`;
    main.innerHTML = `
      <header class="head"><h1>音效</h1><p class="lede">作者已经不带共享音效库，要用时去 Freesound 取。这里按他的词汇表备了 ${B.sfx.flatMap((g) => g.items).length} 条，全部是 CC0 许可，可商用、不用署名。按标题、录音描述和评分挑选，没有逐条试听过，中文名和声音对不上时以听到的为准。</p></header>
      ${B.sfx.map((g) => `<section class="group"><header><h2>${esc(g.zh)}</h2><span>${esc(g.use)}</span><button class="btn" data-all style="margin-left:auto">整类连着听</button></header><div class="sounds">${g.items.map(row).join('')}</div></section>`).join('')}
      <section class="group own"><header><h2>模板成片自带</h2><span>十一个，作者注明只用于原样播放模板</span><button class="btn" data-all style="margin-left:auto">整类连着听</button></header><div class="sounds">${B.own.map((s) => `<div class="sound" data-file="${s.file}"><button class="play" aria-label="播放 ${s.id}"></button><div><b>${s.id}</b><small title="${esc(s.note)}">${s.verified ? esc(s.note.split(' · ')[1]) : '来源查不到，商用前要换掉'}</small></div>${wave(s.wave)}<time>${s.seconds.toFixed(1)}s</time></div>`).join('')}</div></section>`;
  },

  bgm() {
    main.innerHTML = `
      <header class="head"><h1>配乐</h1><p class="lede">仓库自带的五首，作者按片子节奏备选用。点波形可以跳着听。</p></header>
      ${B.bgm.map((t) => `<div class="track" data-file="${t.file}"><button class="play" aria-label="播放 ${t.id}"></button><div><h2>${t.artist === '—' ? t.id : esc(t.title)}</h2><p>${t.artist === '—' ? '曲名和作者查不到，商用前要复核' : `${esc(t.artist)}，Mixkit 免费许可，可商用`}</p></div><div style="text-align:right"><b>${esc(t.bpm)} 拍/分</b><p>${esc(t.style)}，${clock(t.seconds)}</p></div>${wave(t.wave)}</div>`).join('')}`;
  },

  films() {
    main.innerHTML = `
      <header class="head"><h1>社区成片</h1><p class="lede">作者审核通过的投稿，加上他自己做的三支。投稿人写明用了哪些镜头的，点开可以直接跳过去看。版权归各自作者。</p></header>
      <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))">${B.films.map((f) => `<button class="shot" data-film="${f.id}"><span class="frame ${f.portrait ? 'portrait' : ''}" data-src="${f.file}"><img src="${f.poster}" alt="" loading="lazy"><time>${clock(f.seconds)}</time></span><strong>${esc(f.title)}</strong><code>${esc(f.author)}</code></button>`).join('')}</div>`;
  },

  docs(index = '0') {
    const i = B.docs[index] ? Number(index) : 0, d = B.docs[i];
    const groups = [...new Set(B.docs.map((x) => x.group))];
    main.innerHTML = `
      <header class="head"><h1>方法与工具</h1><p class="lede">仓库里的原文，只去掉了在这里点不开的站内链接。「可复用组件」一页是另外整理的。</p></header>
      <div class="docs"><nav aria-label="文档">${groups.map((g) => `<h3>${g}</h3>${B.docs.map((x, n) => (x.group === g ? `<a href="#/docs/${n}" ${n === i ? 'aria-current="page"' : ''}>${esc(x.zh)}<small>${esc(x.note)}</small></a>` : '')).join('')}`).join('')}</nav>
      <article><p class="src mono">${d.path}</p>${d.path === 'references/pipeline.md' ? '<img src="media/workbench/workflow.gif" alt="制作流程动图" style="margin-bottom:24px;border-radius:6px">' : ''}<div class="prose">${d.html}</div></article></div>`;
  },
};

// —— 详情弹窗 ——
let siblings = B.shots.map((s) => s.key);
const openShot = (key) => {
  const s = shotBy.get(key), card = B.cards[s.card];
  const at = siblings.indexOf(key), near = (d) => siblings[(at + d + siblings.length) % siblings.length];
  const clipNames = s.clips.length > 1 ? ['弹性落位', '撞停震屏'] : [];
  const kin = B.shots.filter((x) => x.card === s.card && x.key !== key);
  detail.innerHTML = `
    <div class="dbar"><h2>${esc(s.zh)}</h2><code>${s.key}</code><button class="btn main" data-copy="${s.key}">复制镜头名</button><span class="sp"></span>${at < 0 ? '' : `<button class="btn" data-go="#/shot/${near(-1)}" data-step="prev">上一个</button><button class="btn" data-go="#/shot/${near(1)}" data-step="next">下一个</button>`}<button class="btn" data-close>关闭</button></div>
    <div class="dbody"><div class="dgrid">
      <div><video class="player" src="${clipSrc(s.clips[0].id)}" poster="${clipImg(s.clips[0].id)}" controls muted loop autoplay playsinline></video>
        <div class="tools">${clipNames.length ? `<span class="seg">${s.clips.map((c, i) => `<button data-clip="${c.id}" aria-pressed="${i === 0}">${clipNames[i]}</button>`).join('')}</span>` : ''}<span class="seg" aria-label="播放速度">${[1, 0.5, 0.25].map((r) => `<button data-rate="${r}" aria-pressed="${r === 1}">${r === 1 ? '原速' : `${r} 倍`}</button>`).join('')}</span><button class="btn" data-frame="-1">退一帧</button><button class="btn" data-frame="1">进一帧</button></div></div>
      <dl class="facts">
        <div><dt>画面</dt><dd>${s.desc}</dd></div>
        <div><dt>适合用在</dt><dd>${s.use}</dd></div>
        <div><dt>作者的意图</dt><dd>${s.intention}</dd></div>
        <div><dt>能量</dt><dd>${s.energy}</dd></div>
        <div><dt>时长</dt><dd>${s.duration}</dd></div>
        ${s.looks.length ? `<div><dt>调色板</dt><dd>${s.looks.map((l) => esc(B.looks.find((x) => x.id === l).zh)).join('、')}</dd></div>` : ''}
        ${kin.length ? `<div><dt>同一张卡的其他做法</dt><dd class="links">${kin.map((x) => `<button data-go="#/shot/${x.key}">${esc(x.zh)}</button>`).join('')}</dd></div>` : ''}
        ${s.films.length ? `<div><dt>用过它的成片</dt><dd class="links">${s.films.map((f) => `<button data-go="#/film/${f}">${esc(filmBy.get(f).title.split(/[·—|]/)[0].trim())}</button>`).join('')}</dd></div>` : ''}
        <div><dt>源码</dt><dd>${s.clips.map((c) => `<code>${esc(c.code)}</code>`).join('<br>')}</dd></div>
      </dl></div>
      <section class="card-full"><div class="prose"><h2 style="margin-top:0">镜头卡全文：${esc(card.zh)}</h2>${card.html}</div></section></div>`;
};
const openFilm = (id) => {
  const f = filmBy.get(id), site = { github: 'GitHub', x: 'X', youtube: 'YouTube', xiaohongshu: '小红书', douyin: '抖音' };
  detail.innerHTML = `
    <div class="dbar"><h2>${esc(f.title)}</h2><span class="sp"></span><button class="btn" data-close>关闭</button></div>
    <div class="dbody"><div class="dgrid">
      <video class="player" src="${f.file}" poster="${f.poster}" controls autoplay playsinline></video>
      <dl class="facts">
        ${f.desc ? `<div><dt>介绍</dt><dd>${esc(f.desc)}</dd></div>` : ''}
        ${f.shots.length ? `<div><dt>用到的镜头</dt><dd class="links">${f.shots.map((k) => `<button data-go="#/shot/${k}">${esc(shotBy.get(k).zh)}</button>`).join('')}</dd></div>` : ''}
        ${f.cards ? `<div><dt>投稿人的原话</dt><dd>${esc(f.cards)}</dd></div>` : '<div><dt>用到的镜头</dt><dd>投稿人没有写</dd></div>'}
        <div><dt>作者</dt><dd class="links">${f.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noreferrer">${site[l.site] ?? esc(l.site)}</a>`).join('') || esc(f.author)}</dd></div>
      </dl></div></div>`;
};
let base = null;
detail.addEventListener('click', (e) => {
  if (e.target === detail || e.target.closest('[data-close]')) return void detail.close();
  const t = e.target.closest('button'), v = $('.player', detail);
  if (!t) return;
  if (t.dataset.go) location.replace(t.dataset.go);
  if (t.dataset.rate) { v.playbackRate = Number(t.dataset.rate); $$('[data-rate]', detail).forEach((b) => b.setAttribute('aria-pressed', b === t)); }
  if (t.dataset.frame) { v.pause(); v.currentTime = Math.max(0, v.currentTime + Number(t.dataset.frame) / 30); }
  if (t.dataset.clip) { const r = v.playbackRate; v.poster = clipImg(t.dataset.clip); v.src = clipSrc(t.dataset.clip); v.playbackRate = r; v.play().catch((err) => console.error(err)); $$('[data-clip]', detail).forEach((b) => b.setAttribute('aria-pressed', b === t)); }
});
detail.addEventListener('close', () => { detail.innerHTML = ''; if (/^#\/(shot|film)\//.test(location.hash)) history.replaceState(null, '', base); });
addEventListener('keydown', (e) => {
  if (!detail.open || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('video')) return;
  const step = { ArrowLeft: 'prev', ArrowRight: 'next' }[e.key];
  if (step) $(`[data-step=${step}]`, detail)?.click();
});

// —— 点击与路由 ——
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-copy]');
  if (c) return void copy(c.dataset.copy);
  const s = e.target.closest('[data-shot]');
  if (s && !detail.contains(s)) { siblings = [...new Set($$('[data-shot]', s.closest('.grid, .wall, #list') ?? main).map((x) => x.dataset.shot))]; return void (location.hash = `#/shot/${s.dataset.shot}`); }
  const f = e.target.closest('[data-film]');
  if (f) return void (location.hash = `#/film/${f.dataset.film}`);
  const all = e.target.closest('[data-all]');
  if (all) { queue = $$('.sound', all.closest('.group')); return void play(queue.shift()); }
  const row = e.target.closest('.sound, .track');
  if (!row) return;
  const w = e.target.closest('.wave');
  if (w) { queue = []; const r = w.getBoundingClientRect(), at = (e.clientX - r.left) / r.width; return void (row === current && audio.duration ? ((audio.currentTime = at * audio.duration), audio.play()) : play(row, at)); }
  if (e.target.closest('.play')) row === current ? halt() : ((queue = []), play(row));
});
const nav = () => {
  const [id, sub] = (base ?? '#/').slice(2).split('/');
  $('#nav').innerHTML = `<a href="#/" ${id ? '' : 'aria-current="page"'}><span>总览</span></a>` + (picked ? `<a href="#/pick/${encodeURIComponent(picked)}" ${id === 'pick' ? 'aria-current="page"' : ''}><span>选中的镜头</span><span>${pickGroups().flatMap((g) => g.keys).length}</span></a>` : '') + chapters.map(([k, zh, n]) => `<a href="#/${k}" ${k === id && !(k === 'shots' && sub) ? 'aria-current="page"' : ''}><span>${zh}</span><span>${n}</span></a>${k === 'shots' && id === 'shots' ? `<div class="sub">${Object.entries(B.categories).map(([c, name]) => `<a href="#/shots/${c}" ${c === sub ? 'aria-current="page"' : ''}><span>${esc(name)}</span><span>${B.shots.filter((s) => s.category === c).length}</span></a>`).join('')}</div>` : ''}`).join('');
};
const route = () => {
  const hash = location.hash || '#/';
  const [id, arg] = hash.slice(2).split('/').map(decodeURIComponent);
  const open = { shot: shotBy.has(arg) && openShot, film: filmBy.has(arg) && openFilm }[id];
  if (open) {
    if (base === null) { base = id === 'shot' ? '#/shots' : '#/films'; pages[id === 'shot' ? 'shots' : 'films'](); nav(); }
    halt();
    $$('.film-stage video', main).forEach((v) => v.pause());
    open(arg);
    if (!detail.open) detail.showModal();
    $('.dbody', detail).scrollTop = 0;
    return;
  }
  if (detail.open) detail.close();
  if (hash === base) return;
  halt();
  base = pages[id] ? hash : '#/';
  comparing = false;
  pages[pages[id] ? id : ''](arg);
  nav();
  scrollTo(0, 0);
};
addEventListener('hashchange', route);
$('#edition').textContent = `取自 video-shotcraft ${B.commit}，样片用 Remotion 4.0.540 渲染`;
route();
