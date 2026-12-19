---
name: app-icon-no-frame
description: 画面中的 App 图标只保留图标本身，不垫白卡、不加外圈；macOS 图标素材四周有透明边，须按底板裁切
metadata:
  type: feedback
---

App 图标在画面中只呈现图标本身：不放置白底卡片、不加描边圈、不对整张素材加圆角与阴影。

**Why:** 2026-12-10 snug-todesk 第二版中，图标外出现多余的透明框。根因：macOS 图标模板的 1024 画布中底板仅占 824（80.5%），四周为透明边与自带投影；对整张图片施加 borderRadius 与 boxShadow 时，阴影沿画布边缘生成，而非沿底板边缘。

**How to apply:**
- 使用 `videos/snug-todesk/components/appicon.tsx` 的 `AppIcon`（size 为底板边长，图片按 1/0.805 放大居中）；第二支片子需要时提升至 `engine/`
- 使用新素材前先测量底板占画布的比例，再确定裁切
- 高仿真实界面（App Store 评分卡、落版卡片）中图标照常放置，图标本身同样不加外圈
- **按图标自身的圆角轮廓取透明边，不按方框裁切**：方框裁切会带出素材自带的投影，在彩色底上显出一圈色环（2026-12-18 snug-2k 首版被指出「一层套一层」）。做法是预处理素材，只保留底板本身、去掉烘焙投影，再登记为新素材

相关：[[video-ui-fidelity]]、[[partner-icon-always-normal]]
