---
name: music-from-netease
description: 配乐由用户从本机网易云音乐目录指定，.ncm 先还原为 mp3；用户已购买，不再提示版权
metadata:
  node_type: memory
  type: feedback
  originSessionId: 195807af-e184-46fd-a084-8c4591a5fed3
  modified: 2026-12-10T15:00:11.466Z
---

配乐由用户指定，文件位于本机网易云音乐目录。`.ncm` 文件先还原为其中的 mp3（不重新编码），再去除封面与标签。

**Why:** 用户已购买所用曲目，仅用于配乐、不作分发，要求不再提示版权与授权事项（2026-11-30）。

**How to apply:**
- 取得 `.ncm` 后直接转换；mp3 暂存于 `.kineto/tmp/`，入库时沿用素材库中以往配乐的登记方式
- 转换脚本未留存，可用 Node 自带 crypto 重写。封面区存在两种排布（旧版为 CRC32 + 5 字节间隔；新版含版本号与封面区长度，且图片长度可能为 0），两种均尝试，以解出 mp3 文件头为准
- 转换后以 ffmpeg 完整解码一遍确认无损坏，再报告时长与码率
