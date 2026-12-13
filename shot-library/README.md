# 镜头库

给片子挑镜头用的资料库。怎么用见 [SKILL.md](../.agents/skills/shot-library/SKILL.md)，在对话里说「用镜头库」就会触发。

| 目录 | 内容 |
|---|---|
| `shots/` | 150 个镜头，按用途分六类。每类一个 `index.md`（概述），其余是原作者的详情卡 |
| `rules/` | 做片准则，按阶段分四个文件 |
| `usage/` | 每支片用过哪些镜头、改了什么、结论，一版一个文件 |
| `gallery/` | 本地看板，看样片用，[打开和重建的办法](gallery/README.md) |
| `upstream/` | 原作者的仓库，不进 git |

一张详情卡有时包含两三个镜头的做法，这几个镜头就共用一份详情。

## 来源和许可

镜头、样片源码和准则原文来自 [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)，版本 `904cc60a5948149c203b9368ac9e162433e880f4`，Apache-2.0，许可全文见 [LICENSE](LICENSE)。

- **原样复制**：`shots/` 下除 `index.md` 以外的文件，包括原作者对参考来源的说明 [ATTRIBUTION.md](shots/ATTRIBUTION.md)。
- **改写过**：`rules/` 由原仓 `references/aesthetic-rules.md` 等几份文档改写、重排、补充而成。
- **自己写的**：各 `index.md` 概述、`usage/`、`gallery/` 里的网页和脚本，随 kineto 用 MIT。

社区成片的版权归各自作者，只在本机看板里放，不入库、不发布。
