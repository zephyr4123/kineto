---
name: no-subagents-for-build
description: 制作片子与编写代码由主 agent 独立完成，不派子 agent，包括交付前终检；渲染后交用户查看，再小步调整
metadata:
  type: feedback
---

场景制作、代码编写等可自行完成的工作不派子 agent（包括 fork）。先完成初版，再与用户小步迭代。

**Why:** 2026-12-01 制作连连控片子时将两段分派给 fork，2026-12-10 制作 ToDesk 片子时派出独立终检 agent，均被用户终止。片子质量由用户观看成片判断，无需 agent 预先审查。

**How to apply:** 完成后自行截帧检查并回测卡点，随即渲染成片交付；参考流程（如 shotcraft）要求终检 agent 的，跳过该步骤。仅在用户明确要求并行或编排时派出子 agent。相关：[[review-proportional]]、[[align-before-build]]
