---
name: snug-asklink-direction
description: Snug × 连连控（AskLink）推广片（2026-12-01 定稿合并）：主题为「已适配连连控」；复用 snug-demo 三屏实录，仅补录差异部分；榜单写「远控第一」与「商务免费榜 Top 5」；合作背景不进片
metadata:
  type: project
---

Snug 2.11.0（2026-11-30）起支持连连控（AskLink，官网 asklink.com，仅 Mac 被控端），据此制作推广片。方案文档为 `videos/snug-asklink/brief.md`，以其为准。

**定位与口径**
- 主题为 Snug 与连连控的联动适配，并介绍连连控；不重复介绍 Snug，不以其口号为主角
- 榜单两项并列，「远控第一」在前、「商务免费榜 Top 5」在后（2026-11-30 查证 Apple 榜单接口：商务免费榜第 5，远控类第一）。名次每日变动，发片当天须重查
- 合作方产品按完整形态介绍，不区分免费版限制；差异不上画面（[[promo-play-to-strengths]]）
- 合作背景不进入片子

**结构**
- 按使用路径推进：下载 → 连接 → 装入手机 → 加入 Snug → 上手 → 交给 AI → 落版
- 连连控卖点分三个模块，各配视觉交互（[[video-feature-structure]]）：商业（榜单、App Store 直接下载）、用户体验（免费不限次、4K 画质）、开发者体验（MCP）
- 上手段演示具体场景：用 Claude Code 工作、浏览网页、与 ChatGPT 对话
- MCP 段以代码绘制，按官方工具清单的四类能力演示：设备、文件传输、远程命令、远程桌面（[[examples-are-not-scope]]）

**素材与视觉**
- 复用 snug-demo 三屏实录，仅补充连连控 Mac 端界面截图与手机上切换至 Snug 屏的实录
- snug-demo 中代码绘制的部分含 UU远程 痕迹（开场 slogan、连接标注、手机底部工具栏、落版致谢），复用时须替换
- 录屏中避开：方案文档、资源库中的无关 App、带 VIP 字样的列表与链接、设备列表中的 IP 与设备码
- 配色为「极光」（瓷白底，流动的蓝、紫、薄荷绿色晕）；配乐为 ADTurnUp《Late Night Drive》，节拍写于 `theme.ts`
- 榜单页面按 Mac App Store 应用内的排行榜高仿（[[video-ui-fidelity]]），连连控图标不置灰（[[partner-icon-always-normal]]），封面加入「免费」「4K」（[[cover-selling-hooks]]）

**遗留事项：** `video.json` 状态仍为 draft，发布后改为 published；未制作投稿页 `publish.html`。

**Why:** 方案第二稿先连续介绍连连控再转入适配，结构割裂，改为使用路径后定案。

**How to apply:** 为其他远控制作适配片时，可沿用「复用实录 + 补录差异」的方式，但结构须按合作方重新设计（[[promo-needs-axis]]）。
