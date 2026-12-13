---
name: snug-demo-direction
description: Snug 三屏实录演示（snug-demo）：实录不演绎、打码后上传；居中字标点题、标明三块屏、不分章；手指可视化并抹除鼠标指针；配乐不剪辑
metadata:
  node_type: memory
  type: project
  originSessionId: ada5fca0-4236-45b3-ae1f-c34f0cc84b7e
  modified: 2026-11-16T10:30:21.728Z
---

Snug 第二支片子 snug-demo（2026-11-16）为**实录演示**：素材是同一时间线录制的三块屏（内建屏、外接 4K 屏、Snug 手机屏），只允许剪辑、加速、推近、加字幕与标注，不改变画面中发生的事。

**已定事项：**
- 竖版，先发小红书；配乐为 ADTurnUp《purple sky》，自第 8 小节起整段使用，不剪辑拼接；只加短字幕，不配旁白；手机外壳用 `engine/snug/phone.tsx`
- 每个场景使用明亮浅色底，深色仅用于场景切换；背景有层次但不喧宾夺主
- 开场以图标与大号「Snug」并排居中为字标，slogan「Make UU Remote Native on iPhone」作副标题，中文 tagline 再小一级；不采用左对齐、大小错落的编排
- 设备落位后逐块标明「外接 4K 屏」「MacBook 内建屏」「iPhone」，并借此说明「屏幕数量不限」（依据 Snug README）
- 按使用过程推进，不采用总分结构；收尾为点亮 GitHub Star 的交互
- 文案直接说明功能（「iPhone 原生手势」、窗口自动吸附与还原），不使用比喻式短句；无信息的副标题、日志原文与像素数值不上画面

**素材处理：**
- **隐私**：录像中的用户名与机器名须先打码再上传（存储后端公开可读）。流程：逐帧以 macOS Vision 识别并打码，再逐帧复查至零残留后 `asset add`
- **指针**：手机画面须有手指可视化；录像中的鼠标指针全部抹除，包括箭头、I 形光标、链接手形与缩小后的箭头（模板匹配追踪 → 仅在指针形状内 inpaint → 逐种复查至零）
- **清晰度**：推远时按显示宽度选用预先缩放的清晰度档位

**Why:** 片子的说服力来自真实记录；深色底、口语字幕与静态轮播此前均被否决（[[video-ui-fidelity]]）。

**How to apply:** 标注与手指的时刻、位置须能从录像或 Snug 日志中找到依据；新增画面文字先对照 [[video-caption-copy]]。
