---
name: review-proportional
description: 审查力度与改动规模相称：默认不启动审查 agent 或 workflow，以测试与实际运行取证；需要第二意见时由 Antigravity 复核
metadata:
  node_type: memory
  type: feedback
  originSessionId: ada5fca0-4236-45b3-ae1f-c34f0cc84b7e
  modified: 2026-10-26T06:32:09.619Z
---

代码审查与多 agent workflow 由用户发起，不自行启动。默认以测试、正反样本验证与实际运行取证。

**Why:** 2026-10-25 制定 git 规范时启动两个审查 agent，2026-12-12 项目瘦身时启动审查 workflow，均被用户终止，原因是投入与改动规模不相称。

**How to apply:** 完成后自行运行测试并实测；用户需要第二意见时，通常指定由 Antigravity 复核，做法见 [[agy-reuse-pane]]。
