---
name: align-before-build
description: 新片方向未定时不开工：先将讨论结论写入 videos/<id>/brief.md，据此修订，用户确认后再制作
metadata:
  type: feedback
---

新片处于方向讨论阶段时不开工。先在 `videos/<id>/brief.md` 编写方案文档，围绕文档修订，用户确认开工后再制作。

**Why:** 方向未定即动手，后续调整会造成返工。2026-11-30 筹备 [[snug-asklink-direction]] 时确定此流程；该片初版仅需修改一处，用户确认流程有效。

**How to apply:**
- 讨论阶段只回应、记录与取证，不编写画面代码，不做重构
- 方案文档逐条编号，区分「已定」「待用户决定」「默认做法」，文案草案一并写入
- 为存放文档可先运行 `./kineto new` 创建空项目
- 制作过程中方向有变的，先修订文档再修改代码
