---
name: app-icon-no-frame
description: 片子里的 App 图标只留图标本身：不垫白卡、不加外圈阴影或描边；macOS 图标模板四周有透明边，要按底板裁，别给整张图加圆角阴影
metadata:
  type: feedback
---

App 图标（Snug、ToDesk、Claude、Safari 等）上画面时只留图标本身，下面不垫任何东西：不放白底卡片、不加描边圈、不给整张图加圆角加阴影。

**Why:** snug-todesk 第二版后主人指出（2026-12-10）：「你没发现现在的 logo 下面都垫着一层圈吗？有的垫透明的，有的垫白底的，相当于是框框套框框」「你就留个 logo 就行了」「全面整改一下」。根因：图标素材是 macOS 图标模板，1024 的画布里底板只占中间 824（80.5%），四周是透明边和很淡的自带投影；我直接给整张图加 borderRadius + boxShadow，阴影描的是画布方框，底板外面就多出一圈「透明框」；中枢那里又在图标下面垫了一张白卡。

**How to apply:** 用 videos/snug-todesk/components/appicon.tsx 的 `AppIcon`（size 是底板边长，图片按 1/0.805 放大居中，外层不加修饰）；第二支片子要用时按规矩提到 engine/。新素材先量一下底板占画布多少再定裁切比例。高仿真实界面（App Store 评分卡、落版卡片）里图标照常放，但图标本身也不另加圈。相关：[[video-ui-fidelity]]、[[partner-icon-always-normal]]
