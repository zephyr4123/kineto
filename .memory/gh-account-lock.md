---
name: gh-account-lock
description: kineto 的 GitHub 账号锁定在专用 gh 配置上，不受其他会话切换账号影响；推送 403 时先查此处
metadata:
  node_type: memory
  type: project
  originSessionId: ada5fca0-4236-45b3-ae1f-c34f0cc84b7e
  modified: 2026-11-03T12:06:46.579Z
---

**现象与根因：** 本机 gh 登录了个人账号 zephyr4123 与一个公司账号，其他项目的会话会切换全局活动账号；git 推送经 `gh auth git-credential` 使用活动账号。2026-11-03 一次 ship 中途账号被切换，推送返回 403。

**解法（两层锁定）：**
- `.claude/settings.local.json` 的 `env.GH_CONFIG_DIR` 指向 `~/.config/gh-zephyr4123/`（仅登录 zephyr4123，token 存于钥匙串）。本仓库会话中的 gh 与 git 命令只使用该配置，新会话生效
- ship 脚本启动时按 origin 的 owner 取得对应账号的 token 并写入 `GH_TOKEN`，从终端或其他项目运行同样有效

**排查：**
- 推送 403 时，先以 `echo $GH_CONFIG_DIR` 确认会话已带上锁定配置
- 再以 `GH_CONFIG_DIR=~/.config/gh-zephyr4123 gh auth status` 检查 token；过期时在默认配置中用 `gh auth login` 重新登录 zephyr4123（两份配置共用钥匙串中的 token）
- 全局切号钩子依据全局 hosts.yml 判断活动账号，可能在本仓库多提示一次「已切换」，不影响锁定
