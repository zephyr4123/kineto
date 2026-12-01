---
name: cleanup-after-delivery
description: 片子定稿合并后，同一轮里把过程产物清干净：预览抽帧、临时目录、打包和渲染缓存；out/<id>/ 只留成片、封面（和投稿页）
metadata:
  type: feedback
---

片子定稿、合并之后，同一轮里把做片过程中产生的东西清掉，不等主人提。

**Why:** 2026-12-01 snug-asklink 定稿时主人说（原话）：「你得清理一下中间产生的一些过程产物。把产生的缓存、渲染视频产生的缓存啥的都给清理干净，这东西是不会复用的，不要整得电脑里一堆垃圾。」那次盘出来约 30 GB，最大的一块是 `node_modules/.cache/webpack`（约 20 GB，每次预览、渲染打包都往里加，从没清过）。

**How to apply（那次清的清单；先 `du -sh` 看一眼再删）：**
- `node_modules/.cache/webpack`：Remotion 打包缓存，删了下次打包自己重建
- `$TMPDIR` 下的 `remotion-webpack-bundle-*`、`remotion-v*-assets*`、`react-motion-render*`：渲染留下的临时目录（先 `pgrep -fl remotion` 确认没有在跑的渲染）
- `.kineto/tmp/preview-*`：我的预览抽帧脚本建的打包目录和素材副本
- `./kineto storage clean`（先 `--dry-run`）：本机缓存的素材和成片副本、Studio 的暂存；存储后端里都有，用到时自己取回。清完再跑 `kineto check --deep` 会把素材重新下回来，所以 verify 和出片都放在清理之前
- 会话的临时目录（scratchpad）：抽帧、联系表、参照截图、venv、转码中间文件，整个清空；带主人账号名的参照截图也在里面
- `.playwright-mcp/`：浏览器截图和日志
- `out/<id>/`：只留交付的成片、横竖封面、投稿页（[[deliverables-in-out]]）；配色对比图（[[video-backgrounds]]）、转码的配乐、给主人看的对照图都是过程产物，定稿后清掉，方案文档里指向它们的路径同步改掉
- 不是这次产生的、来历不明的（那次有 `.kineto/promo4-work/`、仓库根目录的一个 mp4）不动，在汇报里列出来问
- 汇报时写清各清了多少、哪些没动
