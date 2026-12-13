---
name: agy-reuse-pane
description: 同一任务再次调用 Antigravity 时沿用已打开的 pane，不新开
metadata:
  type: feedback
---

同一任务中再次需要 Antigravity 时（如先出方案、完成后再复核），在已打开的 pane 中继续，不重复运行 `open.sh`。

**Why:** 重复开启会产生多余的 pane，且新对话缺少此前方案的上下文（2026-12-12 项目瘦身时确定）。

**How to apply:**
- 以 `rex block call -b <block_id> program_status` 确认原 pane 仍在且空闲；原 pane 已关闭时才新开
- 以 `git -C <worktree> checkout --detach <提交>` 将其 worktree 切换到待审版本
- 以 `rex send`（多行内容包成 bracketed paste）与 `rex send-key enter` 发送任务

相关：[[review-proportional]]
