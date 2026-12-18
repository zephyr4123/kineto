---
name: github-materials-collection
description: 开源项目片的素材收集：GraphQL 取全参与者头像与昵称、无头 Chrome 截 GitHub 页面、X 帖子走公开接口与嵌入卡片；哪些网站截不到
metadata:
  type: reference
---

做开源项目的庆祝或回顾片时，素材收集的做法（2026-12-18 为 snug-2k 实测）。

- **参与者集合**：GitHub GraphQL 一次取全 Star（`stargazers` 带 `starredAt`）、Fork 所有者、Issue 与 PR 作者及留言人、讨论区作者，字段取 `login`、`name`、`avatarUrl`；头像加 `s=256` 下载，按文件头判定 PNG 或 JPEG。字段类型有别：Star 的节点是 User，Fork 所有者是 RepositoryOwner，作者是 Actor，片段要分开写，否则 GraphQL 报错。
- **页面截图**：本地装 `playwright-core`，`channel: "chrome"` 调本机 Chrome，无头、2 倍像素、`zh-CN`、`Asia/Shanghai`。每页存首屏 PNG 与整页 JPEG（`scale: "css"` 控制体积）；要突出某一段时，只定位可见元素（`filter({ visible: true })`）再滚到屏幕上部。GitHub 未登录即可截 Issue、PR、Release、讨论区与 README，但 Star 列表页要登录。
- **X 帖子**：`https://api.fxtwitter.com/<账号>/status/<编号>` 免登录返回原文、浏览、赞、收藏与媒体地址；截图用 `https://platform.twitter.com/embed/Tweet.html?id=<编号>` 的卡片，x.com 帖子页本身要登录。帖子时刻可由编号推算：`(id >> 22) + 1288834974657` 毫秒。
- **截不到的网站**：Trendshift、LavX News、CSDN、AtomGit、V2EX 拦截无头浏览器（403 或 418），知乎、LINUX DO 连页面抓取都拒绝。Trendshift 的逐日名次按 UTC 日计。
- **帖子附带的视频**：下载后用时长对照 `renders.jsonl` 的帧数，可认出是哪一支 kineto 片。

素材放 `.kineto/tmp/<id>-materials/`，`./kineto storage clean` 会清空；定稿用到的再 `./kineto asset add`。相关：[[big-picture-briefs]]、[[examples-are-not-scope]]
