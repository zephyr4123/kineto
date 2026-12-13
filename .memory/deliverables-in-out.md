---
name: deliverables-in-out
description: 交付的成片、封面与投稿页均位于 out/<视频 id>/，汇报时给出该路径；render 直接写入，无需复制
metadata:
  type: feedback
---

交付件统一存放于 `out/<视频 id>/`（已被 .gitignore 排除，仅在本机）：`./kineto render` 直接写入成片 `<id>.mp4` 与封面 `<id>-cover.png`，同名覆盖；投稿文案 `publish.html` 手动放入，没有其他副本，清理时不得删除。

**Why:** 缓存目录中的路径不便查找，也不应作为交付位置（2026-11-16 snug-demo 第四版后确定）。2026-12-12 起 render 直接写入 `out/`，不再需要手动复制。

**How to apply:** 汇报时先给出 `out/<id>/` 中的路径，再附 renders.jsonl 记录与公开 URL。场景片段也会写入同一目录，定稿后只保留交付件（[[cleanup-after-delivery]]）。相关：[[publish-copy-titles]]
