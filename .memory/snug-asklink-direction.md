---
name: snug-asklink-direction
description: Snug × 连连控（AskLink）推广片（2026-11-30 起）：复用 snug-demo 的三屏实录，只补连连控的 5%（Mac 端界面截图、手机上切到 Snug 屏的实录、对方要讲的卖点）；官方邀请和送会员只是背景不进片
metadata:
  type: project
---

Snug 2.11.0（2026-11-30）接入连连控（AskLink，上海控控科技，官网 asklink.com；只做 Mac 被控端）。主人要照例做一支推广片，分支 `feat/snug-asklink`。

**主人 2026-11-30 定的做法：**
- **复用 snug-demo 的三屏实录**：核心功能一样，「95% 的东西都是一样的」，不在连连控上完整重录一遍
- **只补 5% 不一样的**：① 连连控在 Mac 上的界面截图；② 主人在手机上、连连控里点击切换到 Snug 屏的一段实录；③ 连连控市场负责人对接时要求讲的卖点
- **手势扬长避短**，差异不上画面（见 [[promo-play-to-strengths]]）
- **背景不进片**：连连控官方邀请主人适配、送了一年会员，主人说这只是通气，不往视频里加

**连连控那边要讲的卖点（对接人原话要点）：** 免费版不限使用次数、支持 4K 画质和 MCP；在 Mac App Store 商务免费榜的远控软件里排第一，可以直接在应用商店下载。

**我核对过的（2026-11-30）：**
- Apple 榜单接口（中国区 Mac 免费总榜里按「商务」筛）：连连控商务免费第 5，前四是腾讯会议、飞书、企业微信、钉钉，都不是远控；第 6 是向日葵。所以「远控里第一」成立，但紧挨着压的正是刚合作过的向日葵
- 官网首页写着「True 4K, Even on the Free Plan」；MCP 本机接着（`AskLink --mcp`）
- 没核对的：免费版配 Snug 能不能切到 Snug 的屏（主人的号是会员；snug 仓库记着主人定过不讨论档位差异）

**素材现状：** snug-demo 的手机屏实录是在 Mac 上录的 Snug 虚拟屏，画面里没有 UU远程 的界面；带 UU 痕迹的只有代码画的部分（开场 slogan「Make UU Remote Native on iPhone」、标注「通过 UU远程 连接」、手机壳底部的 UU 工具栏 `UUToolbar`、落版致谢）。连连控图标本机只有 256 像素（`/Applications/AskLink.app` 的 AppIcon.icns）。snug 仓库 `.snug/lab/shots/` 有安卓模拟器上的连连控截图，是英文界面，只能当参考。

**How to apply:** 新片里的 Snug 口号用现行的「Make Your Remote Mac Native on Any Device」；写连连控时和其他几家一样只陈述事实。和 snug-demo 共用的部件按规矩提到 `engine/`。文案守 [[video-caption-copy]]，转场守 [[video-transitions-motion]]。
