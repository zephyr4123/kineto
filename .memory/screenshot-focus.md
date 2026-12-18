---
name: screenshot-focus
description: 截图进片前先裁到要看的那一块再放大，放大不得超出原图清晰度；不放整张页面
metadata:
  node_type: memory
  type: feedback
  originSessionId: d84bd5b5-b349-40d3-9d50-0a36d31e8f81
  modified: 2026-12-18T17:14:29.874Z
---

截图进片时，先裁到观众要看的那一块（如表格只留序号、名称、数字几列，帖子只留写着本项目的那几行），再放大到读得清；不直接放整张页面。

- 放大以原图像素为上限：截图按 2 倍图截，显示时相对原图像素最多放大约 1.3 倍，再大就重截更高倍率，而不是拉伸。
- 需要强调某一行时，用推镜推近那一行，推近后的总放大倍数同样受上一条限制。

**Why:** 整张截图信息不聚焦，观众不知道看哪里；硬放大又会糊。

**How to apply:** 每张截图在 `data/shots.py` 里按内容裁切并写明理由，登记前看一眼裁后的图；代码里按原图尺寸算显示宽度，不超过上限。与 [[proof-screenshots]]、[[see-without-reading]] 一起用。
