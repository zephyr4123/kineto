---
name: cleanup-after-delivery
description: 片子定稿合并后，同一轮完成清理：运行 storage clean，清空会话临时目录，out/<id>/ 只保留交付件；草稿一律放 .kineto/tmp
metadata:
  type: feedback
---

片子定稿并合并后，在同一轮内清理制作过程中的产物，无需等待用户提出；制作途中也不在仓库各处留存草稿。

**Why:** 过程产物不会复用。2026-12-01 snug-asklink 定稿时累计约 30 GB。2026-12-12 项目瘦身已在代码中消除最大来源（每次渲染遗留约 80 MB 打包缓存），`./kineto new` 也会自动清理上一条片子的素材副本；其余步骤仍需手动完成。

**How to apply:**
- 运行 `./kineto storage clean`，一次清理素材缓存、Studio 暂存与打包缓存、`.kineto/tmp` 全部内容
- 抽帧、联系表、对照图、虚拟环境、转码中间文件存放于 `.kineto/tmp/<名字>/` 或会话临时目录，不放在 `.kineto/` 根目录或 `out/`
- `out/<id>/` 只保留成片、横竖封面与投稿页（[[deliverables-in-out]]）；场景片段与配色对比图（[[video-backgrounds]]）定稿后删除，并同步修正方案文档中的引用路径
- 清空会话临时目录与 `.playwright-mcp/`（其中的参照截图可能含账号信息）
- 来源不明的文件不删除，在汇报中列出；汇报写明清理量与保留项
