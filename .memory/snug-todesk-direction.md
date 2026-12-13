---
name: snug-todesk-direction
description: Snug × ToDesk 联合推广片（2026-12-10）：竖版，「国民级远控」，主线为连接线一路推近至手机；以 video-shotcraft 为参考库；Snug 简介只讲 Star、两种模式与原生屏适配
metadata:
  node_type: memory
  type: project
  originSessionId: 195807af-e184-46fd-a084-8c4591a5fed3
  modified: 2026-12-10T15:07:59.570Z
---

Snug 2.16.0（2026-12-09）起支持 ToDesk，据此制作联合推广片。方案文档为 `videos/snug-todesk/brief.md`，以其为准。

**制作方式**
- 以开源 Remotion 镜头卡库 video-shotcraft（Apache-2.0）为参考库，内容大纲与主题色由用户确定后，第一版自主连续完成，不逐阶段确认（[[brief-defines-content-only]]）
- kineto 的仓库规则（`./kineto asset add`、`./kineto render`、Remotion 版本统一）优先于参考库的工程做法
- 参考库的数据图卡效果不足，Star 增长一镜改为自行设计；其余镜头仍以其为参考。各版所用镜头与结论见 `shot-library/usage/snug-todesk/`
- 不派终检 agent（[[no-subagents-for-build]]）

**内容与结构**
- 主线：镜头沿一根 ToDesk 色连接线连续推近 —— 网络（成就）→ 中枢（全平台）→ 桌面（免费）→ 手机（Snug）；ToDesk 部分按「成就 · 全平台 · 免费」总分
- 合作方重点：免费的「移动端外接键鼠」与「扩展屏」，年末限免（含 60 帧试用）仅简要提及，发片当天重查官网清单
- 片中写「Snug × ToDesk　适配上线」，ToDesk 段标题为「国民级远控」；数据定稿为「上线六年」「用户支持数 3 亿+」（[[partner-claims-verbatim]]）
- 免费版仅支持 1080P 30 帧，画质与帧率不归入「免费」
- ToDesk 转入 Snug 时以图标注入式过渡衔接，并插入 Snug 简介，仅讲三项：Star 增长、触摸 / 桌面两种模式、原生屏适配（手机与 iPad 分开呈现）。不提已支持多家远控，避免喧宾夺主
- 上手演示前以一至两秒「实机演示」总起

**素材与视觉**
- 主题色为「叠印」：纯白底上青、蓝两块大色板交叠，叠出的深蓝铺满即为暗场；颜色取自双方产品（[[video-backgrounds]]）
- 配乐为 ATOM《confused future》（素材别名 `music`）
- 仅新录「连接并切换至 Snug 屏」一段，其余复用 snug-demo 三屏实录；比例的细小差异直接适配，不要求重录
- ToDesk 下单指滑不发送至 Mac、长按不是右键、拖选文字不可用（snug 仓库 `docs/guide/limitations.md`），均不上画面（[[promo-play-to-strengths]]）

**Why:** 前两稿缺少主线（[[promo-needs-axis]]），第四稿的目录式展开形同演示文稿（[[see-without-reading]]），第五稿在方案中写定画面，均据此调整。

**How to apply:** 修改前先对照 brief；图标配名称（[[logo-needs-name]]），点按须有可见结果（[[tap-needs-feedback]]）。
