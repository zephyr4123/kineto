---
name: logo-needs-name
description: 画面中单独出现的产品 logo 须在正下方配一行加粗产品名，作为补充信息，不抢占图标主体
metadata:
  type: feedback
---

画面中单独出现产品 logo（尤其居中作主体）时，正下方配一行加粗的产品名：字号小于图标，颜色随场景。

**Why:** 多家远控产品的图标形状与色调相近，仅有图标时观众难以辨认（2026-12-10 [[snug-todesk-direction]] 第三、四版）。

**How to apply:**
- 修改时全片检索图标（`grep -n "Icon}" scenes/*.tsx`）并逐处检查，不只修改被指出的一处；同屏已有大字标的不重复
- 与 [[see-without-reading]] 不冲突：图形表达内容，名称说明对象
- 图标本身遵循 [[app-icon-no-frame]]
