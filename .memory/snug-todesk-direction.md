---
name: snug-todesk-direction
description: Snug × ToDesk 联合推广片（2026-12-10 起）：大纲和主题色一起定，第一版全面用 video-shotcraft 自主做完；竖版、「国民级远控」；Snug 简介只讲 Star、两种模式、原生屏适配，不提支持多家远控
metadata:
  node_type: memory
  type: project
  originSessionId: 195807af-e184-46fd-a084-8c4591a5fed3
  modified: 2026-12-10T15:07:59.570Z
---

ToDesk 官方找主人做适配，Snug 2.16.0（2026-12-09）已发布 ToDesk 支持。主人要像向日葵、连连控那样做一支联合推广片，分支 `feat/snug-todesk`，方案文档 `videos/snug-todesk/brief.md`。

**主人 2026-12-10 定的做法：**
- 这次要尝试新的视频技巧，用开源的 video-shotcraft（github.com/Vincentwei1021/video-shotcraft，Remotion 镜头卡 skill，Apache-2.0）。主人原话要点：它的库和样板「非常丰富，是一块宝藏」「经过精挑细选打磨出来的高审美视频素材」，「不只是借助一部分，全都可以去尝试一下」，「最大程度释放、尽最大可能去利用」，做到「高审美、非常炫酷」
- 节奏：先把内容大纲讨论清楚；大纲定了之后，第一版交给我借助 shotcraft 全面发挥，「我就不干预你了」，主人说这是「一次比较大的尝试」

**ToDesk 对接人要讲的（主人 2026-12-10 转达）：** 免费的「移动端外设键鼠连接」和「扩展屏」，再「稍微提及」年末限免；限免清单是官网资讯 todesk.com/news/815.html（2026-12-01，没写截止日，发片当天重查）。我在 brief C 节的落法还待主人看。

**第二稿之后主人的意见（2026-12-10）：** ToDesk 是国内远控里国民级的产品，品牌要立住、成就要点出来；结构缺主线、像照抄连连控那支（见 [[promo-needs-axis]]）。第三稿立了圆心和轴：离电脑越来越远、设备越来越少（桌前扩展屏 → 外出外设键鼠 → 随身只有手机，加上 Snug），总分总，限免挪到落版。

**第三稿之后（2026-12-10）：** 配乐定为 ATOM《confused future》（已入库，别名 `music`）；品牌数据主人自己拍板：上线五年、「累计服务 8 亿+ 用户」照原话（[[partner-claims-verbatim]]）。主人指出扩展屏、外设键鼠只是「免费」下的小项，第三稿让它们撑起前半段是权重错了，提议 ToDesk 一段按「成就 · 全平台 · 免费」三项总分；第四稿照此改，另补了一路推近到手机的轴、限免并回「免费」、画质帧率不进「免费」（免费版只有 1080P 30 帧）。

**第四稿之后（2026-12-10）：** 主人说结构「挺不错的」，但 ToDesk 一段的目录式三项展开像 PPT（[[see-without-reading]]）。第五稿改成镜头跟着一根 ToDesk 色的连接线一路推近、全程不切：网（成就）→ 中枢（全平台）→ 一张桌子（免费）→ 一部手机（Snug）。

**第五稿之后（2026-12-10）：** 主人答了四件：竖版；片子里写「Snug × ToDesk　适配上线」，不提合作；手机录屏他来录（我列清单）；ToDesk 段标题「国民级远控」。同时纠正：第五稿把画面和交互写死了，跟「去 shotcraft 里淘」相反，方案只定内容（[[brief-defines-content-only]]）；加一条明暗交替、转场丰富（记在 [[video-transitions-motion]]）；主题色要他来选。第六稿删掉了所有画面描述，出了甲乙丙丁四套配色对比图（`out/snug-todesk/palette/`），等他选。

**主题色（2026-12-10）：** 第一轮被主人说 AI 味重（见 [[video-backgrounds]]），第二轮主人选定丙「叠印」：纯白底上青、蓝两块大色板交叠，叠出的深蓝铺满整屏就是暗场；颜色取自两家产品，色板本身当转场。

**录屏（2026-12-10）：** 主人只录 D2a（连上、切到 Snug 屏）；J5 复用旧三屏实录。旧录像手机屏比例（1080×1900）和 ToDesk 配的 2:1 有差，主人原话「根本不是问题」「这一点东西没必要抠了」：左右裁一下放进去，不为这类小差异让他重录。

**ToDesk 下要避开的（snug 仓库 `docs/guide/limitations.md`）：** 单指滑不发到 Mac（改成按住约半秒再拖）、长按不是右键、拖选文字不可用，照 [[promo-play-to-strengths]] 不上画面。

**终检：** 我原想照 shotcraft 派独立终检子 agent，主人 2026-12-10 说「没必要审,直接渲染看,然后再改」，照 [[no-subagents-for-build]]。配色主人要自己选，照 [[video-backgrounds]] 出对比图。

**第三版之后（2026-12-10）主人补的内容：** ToDesk 转到 Snug 那里太突兀，要补一段 Snug 简介，但不是重新全面介绍：只讲 Star 涨得快（画增长趋势）、两种模式（触摸 / 桌面随意切）、原生屏适配（去黑边，手机和 iPad 都铺满，分开讲）；配图从 Snug README 复用。**不讲「已支持很多家远控」**，这是给 ToDesk 做的片子，只讲 ToDesk，「千万不要喧宾夺主」。「Snug 接入 ToDesk」不能只贴一行字，要做图标注入这类高审美的过渡；上手三件实事前要一两秒的「实机演示」总引。ToDesk 图标下要配名字（[[logo-needs-name]]）。

**How to apply:** 大纲阶段照 [[align-before-build]]，对着 brief 改、主人说开干再做。开干后按 shotcraft 的「自主自由创作」连续做到第一版，不逐阶段问；但 kineto 的仓库规矩（素材走 `./kineto asset add`、出片走 `./kineto render`、Remotion 版本统一）压过 shotcraft 自带的工程做法。结构和素材复用参照 [[snug-asklink-direction]]。

**第四版之后（2026-12-10）：** shotcraft 的数据图卡主人看了说「太简单」「data 这一部分确实不是太行」，Star 那一镜改为按自己的审美手搓，不受 shotcraft 限制；其余镜头照旧以 shotcraft 为老师。两种模式要有看得见的点按结果（[[tap-needs-feedback]]）。
