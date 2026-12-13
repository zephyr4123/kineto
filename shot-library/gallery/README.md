# 镜头看板

把 [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)（固定在 904cc60）的内容摆到网页上：150 个镜头的样片、模板成片、调色板、审美准则、音效、配乐、社区成片。只在本机看，不发布：社区成片版权归各自作者。

## 打开

- 看全部：双击 `dist/index.html`，不需要联网。
- 只看挑出来的几个，可以分组：

  ```bash
  node shot-library/gallery/pick.mjs 开场=brand-ink-open,text-as-mask 转场=whip-pan,mask-wipe
  ```

## 目录

| 目录 | 内容 | 进 git |
|---|---|---|
| `page/` | 网页本身，改界面改这里 | 是 |
| `build/` | 生成脚本；`build/work/` 是中间文件，可随时删 | 脚本是，`work/` 否 |
| `dist/` | 成品，约 790 MB | 否 |

## 重新生成

换电脑时最省事的是把 `dist/` 整个拷过去。要从头生成，需要 Node、ffmpeg、Python 3 和 Freesound 的密钥：

```bash
git clone https://github.com/Vincentwei1021/video-shotcraft shot-library/upstream
git -C shot-library/upstream checkout 904cc60

cd shot-library/gallery/build
npm ci
node shots.mjs      # 从原仓取样片源码，整理镜头清单
node render.mjs     # 渲染样片，已有的跳过；后面加镜头名只渲那几个
node posters.mjs    # 补封面
node build.mjs      # 汇总成 dist/
```

只改了 `page/`：跑 `node build.mjs`，或者直接把 `page/` 里的文件复制进 `dist/`。

`dist/media/` 里有两样不是上面这几步产生的，只能拷贝或重新取：

- **音效** `sfx/`：清单是 `sfx-picks.json`，由 `sfx-search.py` 从 Freesound 搜出候选后选定，均为 CC0。
- **社区成片** `showcase/`：取自原项目的画廊。
