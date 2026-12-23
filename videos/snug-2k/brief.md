# Snug 2000 Star · 方案

> 状态：**已发布**（成片为第 6 版，渲染 `c8f588d678bc`）。以下为收集阶段的定稿（第五稿，2026-12-17；12-18 定下基调与取舍）：全部内容按三层重排成一份清单：随时间走的（时间点）、阶段性的（时期与线索）、总的（全程累计）。讲法、结构与配乐见 `story.md`，镜头见 `storyboard.md`。
> 用法：对着编号提修改或补充（如「点27 补上……」「线1 加一列」「总2 换个口径」）；主人补充的内容先记入 U，再归到清单里。
> 数据取于 2026-12-17 14:35，站外页面（X、榜单、文章）取于 2026-12-18；时间一律北京时间（H1），发片当天重取。

## A. 定位

- **A1 主题**：Snug 开源第 33 天突破 2000 Star（2026-12-15），回顾一路走来的历程。
- **A2 主线**：时间（主人定）。
- **A3 内容导向，不讲技术**（主人定）：不是技术报告。提交、代码行数、系统接口、架构与实测过程不进片；事件和功能用观众能感受到的说法。
- **A4 社区参与本身就是内容**（主人定）：GitHub 上看得见的每一种参与都算，包括点 Star、提反馈、提交贡献，以及复刻、留言、讨论区（总2）。怎么呈现以后再定。
- **A5 用镜头库精细打磨**（主人定）：参考 shot-library（收录 video-shotcraft，渲染成可浏览各种动效的平台），一幕幕去拼，每一幕想清楚用什么镜头、动效和场景，用好别人的开源项目。内容定了再开始。
- **A6 沿用的规矩**（已有记忆，不再逐条讨论）：扬长避短，不贬低同类产品（含 UU远程）；遮去文字仍能看懂，同一时刻图形少而大；数据照录原文并注明出处；关键数字停稳不少于 1 秒、加条目须加时长、整屏冲击不超过 3 处、结尾能量最高、网址按主字幕字号（上一支量出的问题见 `shot-library/usage/snug-todesk/final.md`）。
- **A7 陈述事实与展示，不煽情**（主人定）：片中不讲作者个人的感悟与情感。作者自述（O）只作背景。
- **A8 基调**（主人定）：呈现结果、成就和这一路的历程。视角放宽，不纠缠细枝末节（如逐条回复 Issue）。
- **A9 只呈现好的部分**（主人定）：收费、已知限制这类内容不进片。
- **A10 不提前身与上游**（主人定）：Snug 与前身之间主要是借鉴了灵感，不值得放进片里；下游可以提。

# 内容清单

## 一、随时间走的：时间点

一个时刻发生的一件事，按时间排序。类别：开源、Star、社区（反馈、贡献、讨论区）、原话、推荐（X 上的帖子）、版本、远控、下游（别的项目基于或致谢 Snug）、收录、片子（kineto 做的宣传片）。编号带字母的（如点19a）是后补的，原编号不变。「第 N 天」以 11-13 开源当天为第 1 天。

| 编号 | 时间 | 类别 | 事件 | 出处 |
| :--- | :--- | :--- | :--- | :--- |
| 点4 | 11-13 11:26 | 开源 | Snug 仓库建立，第一个提交 | GitHub；git log |
| 点5 | 11-13 19:27 | 版本 | Snug 2.0 发布，主打手机专属屏幕 | 版本发布 |
| 点6 | 11-13 20:08 | Star | 第 1 颗 Star，作者自己点的 | Star 名单 |
| 点7 | 11-14 14:47 | 片子 | 宣传片 snug-promo 渲出定稿版，15:22 在 B 站发布 | renders.jsonl；B 站 |
| 点7a | 11-14 15:30 | 推荐 | 作者本人在 X 发帖：「Snug：让 UU远程 在 iPhone 上更好用的开源插件。专属竖屏、单指滚动、长按拷贝、轻点切窗口，手机远程 Mac 接近原生体验。免费，非网易官方。」（208 浏览，附宣传片 snug-promo）；3 分钟后来了第一颗社区的 Star（点8） | X（Z4） |
| 点8 | 11-14 15:33 | Star | 第一颗来自社区的 Star（qinmenghua） | Star 名单 |
| 点9 | 11-14 18:51 | 社区 | 第一条反馈（#1），两分钟后第一份贡献（#2），同为 gaofeng21cn | GitHub |
| 点9a | 11-14 | 收录 | Trendshift Swift 日榜第 12，已查到的第一次上榜；11-15、11-16 升到第 4 | Trendshift |
| 点10 | 11-15 20:39 | 原话 | hiouttime 在 #7：「非常感谢作者天才般的想法和实现！😭 第一次用的时候用哭了」（他 12-01 自己做了远控产品，见点53） | #7 |
| 点11 | 11-15 20:42 | Star | 第 100 颗（第 3 天，detailyang） | Star 名单 |
| 点12 | 11-16 10:56 | 原话 | shevekwang 在 #9：「再次感谢作者, 立马就上线适配比例了 … 真的很好用!」 | #9 |
| 点13 | 11-16 11:25 | 社区 | mentalfl0w 提出 #10「是否考虑增加电脑虚拟屏支持？」，全站留言最多（11 条） | #10 |
| 点13a | 11-16 19:15 | 收录 | HotRepo 新项目榜收录（当时 232 Star、16 复刻） | HotRepo |
| 点14 | 11-16 20:28 | 片子 | 三屏实录片 snug-demo 渲出（发布日期未核实） | renders.jsonl |
| 点15 | 11-16 23:33 | 下游 | persona（733 Star）加入「手机屏」，改自 Snug，第三方声明列出 Snug；Snug 开源第 4 天 | persona |
| 点16 | 11-17 10:47 | 社区 | nexmoe 提出 #16 手机横屏 | #16 |
| 点17 | 11-17 13:31 | 社区 | 第一份被采纳的社区贡献：手机上截图（#15，BruceY-rgb） | GitHub |
| 点18 | 11-17 15:36 | 下游 | Windows 移植 Snug for Windows 建仓（rizetngan） | GitHub |
| 点19 | 11-17 18:42 | 原话 | mingtian886 在 #10：「感觉我的macmini更好用了 谢谢大佬」 | #10 |
| 点19a | 11-17 19:26 | 推荐 | 铁锤人（@lxfater）在 X 推荐 Snug：「上次说的 UU 远程伴侣，@zephyrxiang12 又接着做了个叫 Snug项目 几个关键痛点全给解决了 … 还开源免费，民间开发者是真勤快」（11022 浏览、109 赞、127 收藏） | X（Z4） |
| 点20 | 11-17 20:57 | 下游 | Windows 移植 snug-win 建仓（nicocart，今 193 Star）；21:22 在 #18 宣布「发布了windows版本 欢迎大家测试维护」「感谢作者大佬开源」 | GitHub；#18 |
| 点20a | 11-17 21:10 | 推荐 | nexmoe 在 X 发帖推荐，附的视频是三屏实录片 snug-demo：「所有 UU 远程用户都应该必装的一个开源项目，非常好用」（102821 浏览、689 赞、804 收藏，所有推荐里最多）；当晚起 Star 一路走高，第二天单日 527 颗 | X（Z4） |
| 点21 | 11-17 21:17 | 原话 | mentalfl0w 在 #10：「感谢，作者动作真快👍」 | #10 |
| 点21a | 11-17 22:16 | 推荐 | 小弟调调（@jaywcjlove）在 X 推荐：「Snug - 专门为网易 UU 远程设计的 macOS 辅助工具 … 它不是另一个远程桌面软件，而是对现有远程桌面体验进行了一层原生化改造。」（4998 浏览） | X（Z4） |
| 点22 | 11-17 22:46 | 原话 | intelKANG 在 #20：「… 特来试用，发现无敌好用！」 | #20 |
| 点22b | 11-17 → 11-19 | 收录 | Trendshift Swift 日榜连续三天第 1；其中 11-18 全站日榜第 21 | Trendshift |
| 点23 | 11-18 10:43 | Star | 第 500 颗（第 6 天，vfffz）；这一天共 527 颗，全程最多，国内源下载 527 次也是最多（前一晚 nexmoe 的推荐，点20a） | Star 名单；下载统计 |
| 点24 | 11-18 13:32 | 远控 | 向日葵官方的适配版仓库建立。此前向日葵官方已找来邀请适配；当时 Snug 只能接 UU，接入要做较大改造，没有立刻答应，双方沟通后由向日葵官方自己做了适配版。这一天即向日葵的适配日 | GitHub；主人 |
| 点25 | 11-18 14:12 | 原话 | HansonChan 在 #24：「这个产品思路非常棒，解决我实际问题。」 | #24 |
| 点26 | 11-18 22:39 | 版本 | 2.6 发布：支持平板、电脑和手机横屏，回应 #10、#16 | 版本发布 |
| 点27 | 11-18 23:12 | 下游 | Windows 移植 snug-win-rust 建仓（mirakyux） | GitHub |
| 点27a | 11-19 10:03 | 推荐 | Ren（@Ryrenz）在 X 推荐：「躺着用手机写代码的外挂来了 … Snug 上了 Trendshift 日榜，仓库 11 月 13 号才建」（465 浏览） | X（Z4） |
| 点27c | 11-19 10:15 | 推荐 | 魏咕咕响（@weiwei2018831）在 X 介绍：「Snug 是一款开源的 Mac 远程显示与触控增强工具，专为网易 UU远程 打造」 | X（Z4） |
| 点30 | 11-19 13:44 | Star | 第 1000 颗（第 7 天，linghua-ai） | Star 名单 |
| 点31 | 11-19 13:50 | 下游 | snug-intel-mac 建仓（boycott96，Intel Mac 与 macOS 13 的长期维护版） | GitHub |
| 点32 | 11-19 | 收录 | 登上 GitHub Trending（当时 940 Star）；「AI 资讯日报」新上榜（中文）；GitDiscover 每日精选 | 存档；GitDiscover |
| 点33 | 11-19 20:14 | 社区 | 社区贡献的日文说明被采纳（#40，eltociear） | GitHub |
| 点34 | 11-19 20:52 | 远控 | Snug 的项目记忆还写着「专注 UU、暂不接其他远控」 | git log |
| 点34a | 11-19 21:01 → 23:30 | 远控 | 回复 #33、#35 时承诺，并在当晚把对接 UU 的部分拆开，欢迎社区接入其他远控 | git log |
| 点35 | 11-19 21:29 | 社区 | Qin-1202 提出 #42「iPad 接妙控键盘后无法操作」 | #42 |
| 点36 | 11-20 | 收录 | github1K 日报：新晋千星仓库第 8 名；Awesome-Daily-OpenSource 开始收录（至 11-23 连续四天） | 两份存档 |
| 点36a | 11-20 15:14、15:20 | 推荐 | Apple哥（@a89eef9371）与如比特（@JustLikeBit，616 浏览）在 X 推荐。如比特：「远程控制 Mac 上的 Claude Code、Cursor，窗口能直接铺满手机屏幕，字号自动放大，连触控手势都重新做了！」 | X（Z4） |
| 点36b | 11-20 15:32 | 收录 | 英文资讯站 LavX News 发文：「Snug is a macOS companion for UU Remote that adds a dedicated display for each device used to control a Mac.」，列为 Momentum 第 1（配图注明 AI 生成） | LavX News |
| 点36c | 11-21 13:44 | 收录 | CSDN 教程「如何 5 分钟装好 Snug：UU远程 手机远程 Mac 的虚拟屏入门教程」（207 阅读；页面注明 AI 辅助生成，下载指向 AtomGit 镜像） | CSDN |
| 点37 | 11-22 15:58 | 社区 | mingtian886 在讨论区 #51 建议接入 CrossDesk | 讨论区 |
| 点38 | 11-22 16:13 | 下游 | UUFlow 建仓（YuukiAS，「基于 Snug 扩展」） | GitHub |
| 点39 | 11-22 18:32 | 原话 | mirakyux 在 #52 宣布 snug-win-rust：「感谢大佬们的思路」 | #52 |
| 点39a | 11-22 | 收录 | gh-trends「过去 7 天 Star 增长 3 倍以上」名单（11-22、11-24 两期） | gh-trends |
| 点40 | 11-23 12:19 | 原话 | evilpwn 在 #54：「这个项目很实用，感谢持续开发和维护，也期待项目越来越完善！」 | #54 |
| 点40a | 11-23 | 社区 | V2EX 上另一个开源远控 Airhand 的帖子里，yinho 留言希望它支持 Snug：「希望可以支持 Snug, 现在似乎支持适配了」（27 楼） | V2EX |
| 点41 | 11-23 22:22 | 远控 | CrossDesk 适配：nexmoe 的贡献（#58，全程最大的社区贡献），前一天有人在讨论区建议；11-24 15:11 随 2.8 发布 | git log；版本发布 |
| 点41a | 11-24 11:14 | 远控 | 因为 nexmoe 的 CrossDesk 贡献，下决心把 Snug 整体改造成能接入任意一家远控的结构（主人口述）；提交记录中整体改造从这一刻开始，之后接入连连控、RustDesk、ToDesk | 主人；git log |
| 点42 | 11-25 14:51 | 下游 | PocketDesk 建仓（基于 Snug，加上 CrossDesk 适配） | GitHub |
| 点43 | 11-26 20:50 | 远控 | 向日葵官方适配版发布，Windows 电脑也能用；Snug 收录 | git log；公告 |
| 点44 | 11-26 22:14 | 片子 | 联合发布片 snug-sunlogin 一天做出（主人口述），次日 00:17 渲出最后一版 | renders.jsonl |
| 点45 | 11-27 07:28 | Star | 第 1500 颗（第 15 天，cage1016） | Star 名单 |
| 点46 | 11-27 16:08 | 下游 | CrossDesk（14200 Star）采用 Snug 2.8.0 的成果，让没接显示器的 Mac 也能远程；README 与关于页注明出处 | CrossDesk |
| 点46a | 11-29 12:42 | 收录 | 什么值得买「刚劝你卸载向日葵，UU远程就收费了：免费还剩什么，平替怎么选」把 Snug 列入开源名单：「11月13日蹿红的新星Snug（1583星）」 | 什么值得买 |
| 点46b | 11-30 08:00 | 收录 | 新浪财经（自媒体频道）刊出网罗灯下黑「UU远程明天收费，我给你找来了开源平替和增强插件」。作者写自己 11-17 在 X 上看到博主推荐 Snug，当天就装上；建议出门时以 UU远程 加 Snug 为主力，并请读者给 Snug、SnugWin 点 Star。12-01 22:10 同文发在什么值得买 | 新浪财经；什么值得买 |
| 点47 | 11-30 17:09 | 社区 | willimxp 在 #69 反馈 CrossDesk 仍有黑边 | #69 |
| 点48 | 11-30 18:12 | 远控 | 连连控适配（应官方邀请），20:41 随 2.11 发布 | git log；版本发布 |
| 点49 | 12-01 10:58 | 下游 | rustdesk-snug 建仓（TangSY） | GitHub |
| 点50 | 12-01 11:59 | 社区 | wenghaoping 在 #71 问「rustdesk什么时候可以支持一下」 | #71 |
| 点51 | 12-01 13:13 | 片子 | 推广片 snug-asklink 渲出 | renders.jsonl |
| 点52 | 12-01 20:06 | 原话 | willimxp 在 #69：「再次感谢你的无私付出」 | #69 |
| 点53 | 12-01 21:29 | 下游 | PinnaceHost 建仓（hiouttime，Pinnace 远控的 Mac 端）；致谢第一条写 Snug：「Its author redefined what remote access means to me.」（致谢写入的时间未查） | GitHub |
| 点53a | 12-02 07:41 | 收录 | 软件站「格律诗的软件世界」发文「Snug — 远程 Mac 显示与触控增强，手机平板电脑原生级体验」 | 格律诗的软件世界 |
| 点54 | 12-02 20:28 | 版本 | 触摸、桌面两种模式（2.12）：手指操作用触摸，接上键盘鼠标用桌面；回应 #42 | 版本发布 |
| 点55 | 12-03 11:04 | 远控 | RustDesk 适配：wenghaoping 提问两天后自己做了出来（#80）；12-04 14:41 随 2.14 发布 | git log；版本发布 |
| 点56 | 12-04 15:20 | 原话 | wenghaoping 在 #80：「自建服务器用这个蛮流畅的,希望可以继续优化,越来越好用.」 | #80 |
| 点56a | 12-05 09:13 | 下游 | iwRemote 建仓（Weiney，跨平台远控），专门写了一篇在 Mac 上与 Snug 配合的说明 | GitHub |
| 点57 | 12-05 20:48 | 版本 | 适配远控（2.15）：按所用的远控调整屏幕比例，竖屏不再留大片黑边；回应 #69 等 | 版本发布 |
| 点58 | 12-06 23:47 | 原话 | ShadowCabnient 在 #88：「非常感谢深夜回复！」 | #88 |
| 点59 | 12-07 14:33 | 下游 | OpenUU（3046 Star）推出「Snug-Style Touch Workspace」；17:23 在致谢中点名 Snug | OpenUU |
| 点60 | 12-10 11:09 | 远控 | ToDesk 适配（应官方邀请），15:23 随 2.16 发布 | git log；版本发布 |
| 点60a | 12-10 12:36 | 收录 | 什么值得买 数码搬砖员「Snug非独立软件，专为UU远程增强触控！」，逐项介绍手机屏、App 资源库、手势与还原 | 什么值得买 |
| 点60b | 12-11 12:04 | 收录 | 论坛「大佬说」Dev_Leo 发帖「SNUG——不同设备远程的终极方案，支持 uu 远程/向日葵/rustdesk/Todesk/CrossDesk」：「snug 是所有不同分辨率、不同屏幕尺寸设备之间互联的终极解决方案」；LINUX DO 上有同题帖子 | 大佬说 |
| 点61 | 12-11 15:47 | 片子 | 联合推广片 snug-todesk 渲出 | renders.jsonl |
| 点62 | 12-13 20:10 | 收录 | Homebrew 官方收录（Mac 上常用的软件安装渠道）；同日刷新的 RepoFOMO 周榜（按 7/30/60 天 Star 增速）列为第 1 | Homebrew；RepoFOMO |
| 点63 | 12-15 12:03 | Star | 第 2000 颗（第 33 天，akmha0） | Star 名单 |
| 点64 | 日期未写 | 收录 | Trendshift Swift 周榜第 1（页面没写是哪一周） | Trendshift |

## 二、阶段性的：时期与线索

### 时期（前后相接、不重叠）

| 编号 | 时期 | Star | 新版本 | 这段时间的事 |
| :--- | :--- | :--- | ---: | :--- |
| 期1 | 第一周：从 0 到 1000（11-13 → 11-19） | 1 → 1071 | 19 | 开源；第一条反馈、第一份贡献、第一份被采纳的贡献；平板、电脑、横屏；三个 Windows 移植与 persona 相继出现；11-18 全程最热；登上 GitHub Trending；前两支宣传片（点4–点35） |
| 期2 | 从一家到六家（11-20 → 12-10） | 1071 → 1933（+862） | 21 | 接入五家远控，其中三家应官方邀请；两种模式、适配远控；CrossDesk、OpenUU 采用或致谢；向日葵、连连控两支宣传片（点36–点60） |
| 期3 | 冲刺两千（12-11 → 12-15） | 1933 → 2014（+81） | 2 | ToDesk 联合推广片渲出；Homebrew 收录；第 2000 颗（点61–点63） |

此后两天（12-16、12-17）又多了 15 颗，当前 2029。

### 线索（跨几个时期）

- **线1 远控：一家到六家**

  | 远控 | 适配日 | 谁做的 | 由来 |
  | :--- | :--- | :--- | :--- |
  | UU远程 | 起点 | — | Snug 最初为 UU远程 而做 |
  | 向日葵 | 11-18 | 向日葵官方 | 官方邀请，双方沟通后官方建仓（点24、点43） |
  | CrossDesk | 11-23 | 社区（nexmoe） | 讨论区有人建议（点37、点41） |
  | 连连控 | 11-30 | Snug | 官方邀请（点48） |
  | RustDesk | 12-03 | 社区（wenghaoping） | 用户先提问、再自己动手（点50、点55） |
  | ToDesk | 12-10 | Snug | 官方邀请（点60） |

  经过：向日葵先找来，当时只能接 UU，没有立刻答应，由官方自己做（点24）→ 11-19 晚上还打算只做 UU，但把对接 UU 的部分拆开，欢迎社区接入（点34、点34a）→ 11-23 nexmoe 送来 CrossDesk（点41）→ 11-24 下决心整体改造（点41a）→ 连连控、RustDesk、ToDesk 相继接入。三周里从一家到六家。向日葵的口径沿用「向日葵官方适配」（主人此前确认，记忆 `snug-sunlogin-direction`）；对方仓库简介自称「个人作品，非向日葵官方产品」，片中若引用对方仓库，只引首句（snug-sunlogin 片的做法）。
- **线2 产品形态**：手机屏（11-13，点5）→ 平板、电脑与手机横屏（11-18，点26）→ 触摸、桌面两种模式（12-02，点54）→ 按所用远控适配比例（12-05，点57）。黑边一版比一版少。
- **线3 反馈变成功能**

  | 反馈 | 谁 | 提出 | 实现 | 隔了 |
  | :--- | :--- | :--- | :--- | :--- |
  | 电脑也要专属屏幕（#10） | mentalfl0w | 11-16 | 11-18 · 2.6 | 2 天 |
  | 手机横屏（#16） | nexmoe | 11-17 | 11-18 · 2.6 | 1 天 |
  | 建议接入 CrossDesk（讨论区 #51） | mingtian886 | 11-22 | 11-23 | 1 天 |
  | iPad 接妙控键盘无法操作（#42） | Qin-1202 | 11-19 | 12-02 · 两种模式 | 13 天 |
  | 支持 RustDesk（#35、#71） | mingtian886、wenghaoping | 11-19、12-01 | 12-03 | 提问者自己做了 |
  | CrossDesk 仍有黑边（#69） | willimxp | 11-30 | 12-05 · 适配远控 | 5 天 |

- **线4 Snug 成了别人的上游**（按首次可查的日子）：persona 11-16 → Snug for Windows、snug-win 11-17 → 向日葵适配版、snug-win-rust 11-18 → snug-intel-mac 11-19 → UUFlow 11-22 → PocketDesk 11-25 → CrossDesk 11-27 → rustdesk-snug、PinnaceHost 12-01 → iwRemote 12-05 → OpenUU 12-07。另有 DisplayExt（建仓 11-14，何时引用 Snug 未查）、KenFutRemote（12-01 建仓，把 Snug 列为参考仓库）。分类见总9。各项目原文出处见 Z3。
- **线5 被收录、被看见**：
  - X 上的推荐（浏览数取于 12-18）：作者本人 11-14（208）→ 铁锤人 11-17 19:26（11022）→ nexmoe 11-17 21:10（102821）→ 小弟调调 11-17 22:16（4998）→ Ren 11-19（465）、魏咕咕响 11-19（137）→ Apple哥、如比特 11-20（30、616）。
  - 榜单：Trendshift Swift 日榜 11-14 第 12 → 11-15、11-16 第 4 → 11-17 至 11-19 连续三天第 1（11-18 全站日榜第 21）→ 11-21 第 5、11-22 第 10、11-30 第 8、12-02 第 17；Swift 周榜第 1。HotRepo 新项目榜（11-16）→ GitHub Trending、AI 资讯日报、GitDiscover 每日精选（11-19）→ github1K 日报第 8、Awesome-Daily-OpenSource 连续四天（11-20 → 11-23）→ gh-trends（11-22、11-24）→ Homebrew 官方、RepoFOMO 周榜第 1（12-13）。另有 awesome-swift、awesome-projects 两个精选列表，xuanli199 周刊第 129 期，CrackerCat/feed（11-18、11-20、12-03）、w00tzenheimer/feed（11-18）等每日资讯源，encoreshao/github-trending 的 Trending 存档（11-19、11-20），homebrew-new-log（12-14）。
  - 文章与帖子：LavX News（英文，11-20）→ CSDN 教程（11-21）→ 什么值得买（11-29）→ 新浪财经（11-30）与什么值得买（12-01）同一篇 → 格律诗的软件世界（12-02）→ 什么值得买（12-10）→ 大佬说、LINUX DO（12-11）；另有知乎「替代 UU 远程的四个开源项目：RustDesk、CrossDesk、AirHand 与 Snug」。别的开源远控的帖子里有人请它支持 Snug（V2EX，11-23）。
  - 下载镜像与软件商店：GitHub Store（git.hiwiki.org，显示 638 次下载）、GitHubPlay、AtomGit 镜像。
  - 最近 14 天（约 12-03 → 12-17）浏览 5966 次、2568 人，来源依次为 GitHub、Google、Bing、X（t.co）、linux.do、开源榜、微博、知乎、V2EX；GitHub 只保留 14 天，11-18 前后的来源查不到。
- **线6 宣传片**（kineto 制作）：snug-promo（11-14 渲出，当天 15:22 在 B 站发布）→ snug-demo（11-16；11-17 随 nexmoe 的推荐传开，那条帖子 102821 浏览）→ snug-sunlogin（11-26，一天做出）→ snug-asklink（12-01）→ snug-todesk（12-11）。
- **线7 每天的 Star**：最高是 11-18（527），其次 11-19（234）、11-16（124）、11-22（114）；11-30 连连控上线那天 75；进入 12 月后每天十几到三十几。逐日数据见 Z1。爆火是从前一晚开始的：11-17 19:26 铁锤人、21:10 nexmoe 先后发帖，每小时新增从 0–1 颗升到 6–7 颗，凌晨 1 点 21 颗；11-18 上午 8 点到下午 5 点，每小时 20–40 颗。

## 三、总的：全程累计

- **总1 Star**：2029（含作者本人 1 颗）。里程碑：100 在第 3 天、500 在第 6 天、1000 在第 7 天、1500 在第 15 天、2000 在第 33 天。
- **总2 社区参与者**：去重 2125 人（不含作者本人；同一人可有多种参与）。

  | 参与方式 | 人数 | 说明 |
  | :--- | ---: | :--- |
  | 点 Star | 2028 | 每人有点 Star 的时刻 |
  | 复刻 | 148 | 名单查得到 148 人，仓库计数 164，差额原因未核实 |
  | 提反馈 | 45 | 共 60 条 |
  | 提交贡献 | 19 | 共 25 份 |
  | 只留言 | 4 | 在反馈和贡献下留言的共 26 人，其中 22 人也是反馈或贡献的作者 |
  | 讨论区 | 2 | 共 7 帖 |
  | 给反馈点表情 | 1 | |
  | 代码进入仓库 | 8 | Snug 开源以来，不含作者本人 |

  - 重叠：25 人既点了 Star 又提过反馈、贡献或留言；38 人提过反馈、贡献或留言但没点 Star；67 人复刻了但没点 Star；4 人点 Star、提反馈、提交贡献三样都做过（BruceY-rgb、lixiaoshuang79、nexmoe、wenghaoping）。
  - 来自哪里（粗略）：约四分之一（479 人）填了所在地，其中约 355 人在中国大陆，另有美国、香港、日本、新加坡、澳大利亚、德国、加拿大、台湾等十多个国家和地区；所在地由用户自填，只能看大概。
- **总3 反馈**：60 条、45 人；58 条有作者回复（#53、#93 未回复）；55 条已关闭（关闭不等于解决）。讨论区 7 帖。
- **总4 贡献**：26 份、20 人（社区 19 人 25 份，作者本人 1 份）；采纳 13 份（社区 12 份）。被采纳的社区贡献者：

  | 贡献者 | 采纳 | 做成了什么 |
  | :--- | :--- | :--- |
  | nexmoe | 4 | 支持 CrossDesk；iPhone Duo 内屏比例；程序坞不再跑到手机屏上（两份）；另提 4 条反馈 |
  | wenghaoping | 1 | 支持 RustDesk，先提问，再自己动手 |
  | BruceY-rgb | 1 | 手机上截图，第一份被采纳的社区贡献 |
  | eltociear | 1 | 日文说明 |
  | 11ze | 1 | 更省资源 |
  | lixiaoshuang79 | 1 | 断开后指针回到 Mac 的屏，源于他自己的反馈 |
  | end080101 | 1 | 修好新版 macOS 上的闪退 |
  | YaoS-Code | 1 | 远程结束后外接屏恢复原样 |
  | Jiangxy02 | 1 | 台前调度下窗口恢复原大小 |

- **总5 复刻**：164 次；名单查得到 148 个，其中 34 个复刻后有过推送或得到了 Star（不代表都做了实质改动）。
- **总6 新版本**：42 个，一个月内（11-13 发布 2.0，12-12 发布 2.16.3）。
- **总7 下载**：约 7860 次，指安装包完整下载：GitHub 4803 + 国内源 3057，已扣除自测；不等于用户数。
- **总8 远控**：6 家。UU远程 是起点；社区贡献 2 家（CrossDesk、RustDesk）；官方邀请 3 家（向日葵由官方自己做适配版，连连控、ToDesk 由 Snug 适配）。
- **总9 成了别人的上游**：15 个项目，分两种（2026-12-18 与主人对齐；Star 取于 12-18）。
  - **下游**（窄）：项目本身就是 Snug 的另一个版本，8 个：snug-win 193、snug-win-rust 22、Snug for Windows 17（Windows）；向日葵适配版 9；rustdesk-snug 3（RustDesk）；PocketDesk 1（加上 CrossDesk）；snug-intel-mac 0（Intel Mac）；UUFlow 0。
  - **参考**（宽）：别人自己的产品借鉴了 Snug 的一部分，7 个。移植具体实现：CrossDesk 14331（「内置虚拟屏的实现改编自 Snug 2.8.0」）、persona 738（第三方声明：手机屏改自 Snug）、DisplayExt 1（机型列表等取自 Snug）。借鉴设计或思路：OpenUU 3137（「Snug-Style Touch Workspace」，致谢写明交互借鉴 Snug）、PinnaceHost 89（致谢第一条）、KenFutRemote 3（把 Snug 列为参考仓库）、iwRemote 2（Mac 上与 Snug 配合，Windows 内置同款适配）。
- **总10 收录与推荐**：X 上作者之外至少 7 位推荐（铁锤人、小弟调调、nexmoe、Ren、魏咕咕响、Apple哥、如比特），浏览最多的是 nexmoe（102821）和铁锤人（11022）；Trendshift 三枚徽章（Swift 日榜第 1，连续三天；Swift 周榜第 1；全站日榜第 21）；GitHub Trending；另有 7 个榜单与日报（HotRepo、AI 资讯日报、GitDiscover、github1K、Awesome-Daily-OpenSource、gh-trends、RepoFOMO 周榜第 1）；中文文章与论坛帖至少 7 篇（CSDN、什么值得买 2 篇、网罗灯下黑一篇发在新浪财经和什么值得买、格律诗的软件世界、大佬说及 LINUX DO、知乎），英文资讯 1 篇（LavX News）；Homebrew 官方，另有 homebrew-cn 等两个第三方源（Homebrew 统计近 30 天安装 22 次）；下载镜像与软件商店 3 个。
- **总11 说明文档**：简体中文、English、日本語三种语言（日文由社区贡献）。
- **总12 宣传片**：5 支，均用 kineto 制作（线6）。
- **总13 有故事的人**：nexmoe（11-17 晚在 X 推荐，10 万+ 浏览，带来第二天的爆火；CrossDesk 的贡献让 Snug 下决心整体改造；采纳 4 份，另提 4 条反馈）；wenghaoping（先问后做）；hiouttime（「第一次用的时候用哭了」，后来自己做了远控产品并致谢 Snug）；mingtian886（反馈最多，8 条，CrossDesk 的建议也是他提的）；里程碑上的点星人：社区第一颗 qinmenghua、第 100 颗 detailyang、第 500 颗 vfffz、第 1000 颗 linghua-ai、第 1500 颗 cage1016、第 2000 颗 akmha0。

# 背景与约定

## O. 作者自述（只作背景，不进片，A7）

主人 2026-12-17 口述，书面整理。

- **O1 场景**：常因私事外出，健身、跑步、饭局，电脑上的 AI agent 还没跑完，开发环境也不能乱动，所以需要远程。
- **O2 遇见 UU远程**：第一次用就觉得品质特别好，当时还免费；但在随身的手机上体验不好。对 UU远程 由衷敬佩和感激：这么好的产品免费了三年，不可思议。
- **O3 为什么是自己**：在 AI 的辅助下，可以解决这个前人没有很好解决的问题，于是做了。UU 官方已经做了这么多，手机上体验不好，并不是理所当然该由官方解决的事，而是轮到自己来承担了。
- **O4 千星的梦**：从第一次把代码推上 GitHub 起，就幻想有一个属于自己的 1k Star 项目；很长一段时间里，这看起来根本不可能。
- **O5 之前的二十多个开源**：绝大多数是个位数，几乎每次只能看着一两个 Star 变化，但也很开心。核对：GitHub 账号建于 2023-11-08，Snug 之前公开的原创仓库 20 个，其中 17 个是个位数 Star（私有或已删除的未计入）。
- **O6 看到 Snug 的 Star 数**：来不及开心，或者说开心得不知所措。不只是数字，而是这一切都是真实的：真的做出了不一样的东西，在世界上留下了自己的东西。
- **O7 里程碑**：对自己来说是一次里程碑式的体验。
- **O8 成为上游**：看到线4 时的感想：原来自己有一天也能成为别人的参考和上游。
- **O10 由衷感谢 nexmoe**：他在 X 上的推荐带来了爆火的那一天；正是他提交的 CrossDesk 贡献，让主人下定决心整体改造（点20a、点41a）。
- **O11 向日葵**：向日葵官方更早就找来了，当时主人觉得改造太麻烦，没有立刻答应，让他们自己做了（点24）。
- **O9 真实与否的对比**：此前的项目 synapse-run 买过 200 个 Star，数据上去了，但知道是假的，并不开心；Snug 的 Star 是真实的，这才是里程碑。主人同意写入方案。synapse-run 现有 294 Star，含这 200 个，若片中出现以往的项目，这个数不能照用。

## W. 文字的写法

依据：记忆 `video-caption-copy`、`publish-copy-titles`；snug-asklink 方案 K 节；以往成片的画面文字。片中文字和这份方案都照此写。

- **W1** 写成功能名一样的书面短语，短语之间空一格或用「·」。不写主谓宾齐全的口语句子，不写对仗、比喻、诗化短句。
- **W2** 只写画面看不出来的信息；没有信息的副题删掉；能用图形表达的不写字，留两三个字点题。
- **W3** 数字连同限定词照录，注明口径。
- **W4** 中文为主、字号大，英文只作小标；对比度不低于 4.5:1。
- **W5 GitHub 术语直接用原词**（主人定）：PR、Issue、Star、Fork、Release，不翻译。
- **W6 过往认可的写法**：
  - 社区：七项外部贡献　均已合并 ／ 十五条反馈　十四条已解决 ／ 开源 MIT 许可　复刻 57 次（speakmore-promo-4）
  - 里程碑：3 天破百 ／ 7 天破千（snug-todesk）
  - 功能：手机专属屏幕 ／ 连接即就绪 ／ 打开　切换　关闭　一屏完成（snug-sunlogin）
  - 定位：原生体验 ／ 任何设备 · 免费开源（snug-todesk 封面）
- **W7 被否的写法（不能再出现）**：
  - 口语句：整块桌面缩进手机 ／ Mac 和 Windows 都支持
  - 口水话：Mac 上的 AI 还在干活
  - 诗句式对仗：生于大屏，归于掌心
  - 无信息的碎语：540 宽铺不满，换到 580 宽
- **W8** 本片的文案等内容收齐后再写。

## G. 查证与取舍

- **G10 只有主人知道的内容**（GitHub 上查不到；制作时没有再补充，成片未用）：社交平台上的反响（各宣传片的播放、点赞与评论，被转发的帖子，与 G1 相关）；赞助（请喝咖啡的人数）；用户群、私信、邮件里的反馈；接下来要做什么。B 站第一支片页面显示 5602 等数字，没标是哪一项，以主人后台为准。

已定（2026-12-18）：G1 nexmoe 的帖子已补（点20a）；G2 Trendshift 已查到（点9a、点22b）；G3 收费不提（A9）；G4 前身与上游不提（A10）；G9 用镜头库一幕幕拼（A5）；G13 不再追。

## M. 素材（2026-12-18 收集）

收集时存于 `.kineto/tmp/snug-2k-materials/`，不进 git，定稿后已随 `./kineto storage clean` 清空（收集方法见项目记忆 github-materials-collection，重跑可得）；定稿用到的素材再按规矩 `./kineto asset add`（头像沿用已有写法：`All rights reserved (<login>); public GitHub avatar, ...`）。用浏览器打开其中的 `index.html` 可以一页看全。

- **参与者**（`people.json`、`avatars/`）：2137 人（含作者本人），每人有 GitHub 用户名、昵称（1280 人填了）、256 像素头像，以及每种参与方式和时刻（北京时间）：Star 2041、Fork 146、Issue 作者 45、PR 作者 20（被合并的 10）、在 Issue 与 PR 下留言 27、讨论区 3、代码进入仓库 11；另记第一次出现的时刻。
- **截图**（`shots/`）：225 个页面（含 2026-12-18 补的证据图），每页一张首屏 2 倍图和一张整页长图，需要定位的再加一张滚到 Snug 那一段的图；X 帖子另截卡片。Snug 仓库 10、Issue 60、PR 26、讨论区 7、Release 42、下游 21、上游 2（片中不用）、X 推荐卡片 8、榜单与收录 26、文章与帖子 10。
- **图片与视频**（`media/`）：8 位推荐者的 X 头像，帖子里的视频与图片（nexmoe 附的 snug-demo、作者本人附的 snug-promo、如比特的录屏）；16 个上下游仓库的卡片图与所有者头像；Star 曲线图。
- **证据配对**（2026-12-18 按主人的素材要求补齐，见 story 总纲三）：

  | 项目或推荐 | 项目本身 | 写着 Snug 的那一处（原文） |
  | :--- | :--- | :--- |
  | CrossDesk | `06-downstream/kunkundi__crossdesk` | `crossdesk__proof-readme-zh`：「内置虚拟屏的实现改编自 Snug 2.8.0」；另有采用提交 `crossdesk__commit-adopt-snug` |
  | OpenUU | `onekb__OpenUU` | `OpenUU__readme-snug-style`、`OpenUU__acknowledgments`、提交 `OpenUU__commit-thanks` |
  | persona | `nwverse__persona` | `persona__third-party-notices`：「Snug and FreeDisplay」一节 |
  | PinnaceHost | `hiouttime__PinnaceHost` | `PinnaceHost__acknowledgements`：「Its author redefined what remote access means to me」 |
  | DisplayExt | `tacshi__DisplayExt` | `DisplayExt__proof`：致谢里「come from Snug (MIT)」 |
  | KenFutRemote | `KenFutRemote__repo` | `KenFutRemote__proof`：参考仓库清单第 15 行 `zephyr4123/snug` |
  | iwRemote | `Weiney__iwRemote` | `iwRemote__proof`：「macOS 原生无缝协同 Snug」；另有集成说明 `iwRemote__snug-integration` |
  | snug-win | `nicocart__snug-win` | `snug-win__proof`：「示意效果图取自上游 Snug，SnugWin 在 Windows 10/11 上 1:1 复刻交互体验」（字小，用时放大） |
  | snug-win-rust | `mirakyux__snug-win-rust` | `snug-win-rust__proof`：「本项目是 Snug 原项目的 Windows Rust 实现」 |
  | Snug for Windows | `rizetngan__snug-for-windows`（页头有 forked from zephyr4123/snug） | `snug-for-windows__proof`：「Snug 的独立社区 Windows 移植项目」 |
  | rustdesk-snug | `TangSY__rustdesk-snug` | `rustdesk-snug__proof`：「基于上游 zephyr4123/snug」 |
  | PocketDesk | `cccignore__pocketdesk` | `pocketdesk__proof`：「它基于开源项目 Snug 开发」 |
  | snug-intel-mac | `boycott96__snug-intel-mac` | `snug-intel-mac__proof`：「历史来源为 zephyr4123/snug」 |
  | UUFlow | `YuukiAS__UUFlow`（页头有 forked from zephyr4123/snug） | `UUFlow__proof`：简介「基于 Snug 扩展显示、触控与输入路由」 |
  | 向日葵适配版 | `skyvense__snug-sunlogin` | 简介「Snug 的向日葵（AweSun）移植版」，在项目本身那张图里 |
  | nexmoe 的推荐 | `08-recommendations/x-nexmoe.card` | 正文没写 Snug，内容在附的视频里：卡片里的视频区是视频第一帧（近白），另取一帧 Snug 字标 `media/x/nexmoe.video-snug.png`，两张一起用 |
  | 其余 6 条推荐 | `08-recommendations/x-*.card` | 正文都写了 Snug，卡片本身即可 |
  | Trendshift | 网站拦截，没截到 | `09-listings/snug-home__trendshift-badges`：Snug 首页 README 里的三枚徽章（Swift 日榜第 1、Swift 周榜第 1、全站日榜第 21） |
  | 新浪财经、什么值得买 12-01 | `10-articles/sina-11-30`、`smzdm-12-01` | 两张的定位图滚到了提到 Snug 的段落 |

  - 有几处原文挨着前身的名字或作者（snug-intel-mac 那句的后半、rustdesk-snug 和 PocketDesk 的版权行、UUFlow 的 README），用时只取写着 Snug 的部分，不露前身（A10）。
- **没截到的**：Trendshift、LavX News、CSDN、AtomGit 镜像、V2EX 五个网站拦截无头浏览器；GitHub 的 Star 列表页不登录看不到（头像已从接口取全）；x.com 帖子页要登录（改截嵌入卡片）。
- **脚本**（`_scripts/`）：`people.py` 取参与者与头像，`shots.mjs` 截图（清单在 `targets.json`），`gallery.py` 生成浏览页。发片前重跑可刷新数字。

## H. 口径

- **H1 时间**：一律北京时间（主人定）。远控的适配日取第一条适配提交的时刻（主人定）。
- **H2 第 N 天**：以 11-13 开源当天为第 1 天，与 snug-todesk 片中「3 天破百」「7 天破千」一致。
- **H3 Star 的时刻**：按当前的 Star 名单推算；之后取消 Star 的人不在名单里，「第 N 颗」的时刻会略有前后。
- **H4 数字**：主数字是里程碑「2000」；其余数字发片当天重取。

## J. 讲法、形式与制作

移到 `story.md`（2026-12-18 起）：这支片讲什么、内容驱动、分段、调子、色调与纲领规则。第二稿写过的讲法候选、形式点子留在提交 `107f962` 里。

## U. 主人补充

- **U1**（2026-12-17）视频不讲技术，不是技术报告，以内容为导向。→ A3。
- **U2**（2026-12-17）语言风格照以往片子。→ W。
- **U3**（2026-12-17）GitHub 上看得见的社区参与都是内容；头像快闪是举例，不是定下的形式。→ A4、总2。
- **U4**（2026-12-17）先收集内容，不急着定怎么呈现。→ J。
- **U5**（2026-12-17）Snug 也是一些项目的上游，如 snug-win；OpenUU 也致谢了 Snug。→ 线4、总9（查全后另有 CrossDesk、persona、PinnaceHost 等）。
- **U6**（2026-12-17）做 Snug 的初衷与这一路的感受。→ O。
- **U7**（2026-12-17）片子陈述事实与展示，不煽情，不讲个人感悟与情感。→ A7。
- **U8**（2026-12-17）连连控、向日葵、ToDesk 都是官方邀请适配的；向日葵官方建仓是双方沟通的结果；向日葵的联合发布片一天做出。→ 线1、点24、点44。
- **U9**（2026-12-17）日期一律北京时间；适配日取第一条适配提交。→ H1。
- **U10**（2026-12-17）全部内容整理成一份按时间排序的清单，区分随时间走的、阶段性的与总的。→ 第五稿的一、二、三。
- **U11**（2026-12-17）nexmoe 在 X 发帖推荐 Snug，10 万+ 浏览，那天爆火；他的 CrossDesk 贡献让主人下定决心整体改造；X 上还有不少人推荐过 Snug。→ 点20a、点41a、线5、总10、O10。
- **U12**（2026-12-17）向日葵更早就找来，当时嫌改造麻烦没有立刻答应，让他们自己做了。→ 点24、线1、O11。
- **U13**（2026-12-17）对 UU远程 由衷敬佩和感激，做 Snug 是自己来承担这份责任。→ O2、O3、G3。
- **U14**（2026-12-18）Google 搜 zephyr4123/snug 有十多页结果，站外的推荐与收录要查全。→ 站外补查：点7a、点9a、点13a、点22b、点27c、点36a–点36c、点39a、点40a、点46a、点46b、点53a、点60a、点60b，线5、线7，总10，Z4、Z5；顺带更正点7（B 站发布在 11-14，不是 11-15）。
- **U15**（2026-12-18）nexmoe 的帖子链接；片中只呈现好的部分，收费、已知限制不进片；前身与上游不提，下游可以；用镜头库一幕幕拼、精细打磨；收集全部参与者的头像与昵称，用无头浏览器截 PR、Issue、推荐、收录与上下游仓库；文字直接用 PR、Issue、Star；基调是结果、成就与历程，视角放宽；时间一律北京时间。→ A5、A8–A10、点20a、W5、W8、H1、G、M。

## N. 进度

- [x] 新建项目与分支 `feat/snug-2k`（2026-12-17）
- [x] 取数：Star、反馈、贡献、版本、下载、社区参与者、下游、收录（2026-12-17）
- [x] 主人补充 U1–U10；第五稿按三层重排
- [x] 站外补查：X 帖子的浏览数、Trendshift 逐日名次、文章与榜单（2026-12-18）
- [x] 素材收集：参与者头像与昵称、页面截图、推荐与上下游的图片（M，2026-12-18）
- [x] 主人补充 U11–U15（2026-12-17 至 12-18）
- [x] 内容收齐，G 有结论（2026-12-18）
- [x] 讲法、形式与制作：`story.md`、`storyboard.md`（2026-12-18）
- [x] 六版迭代后定稿，渲染横竖封面（2026-12-19），各版反馈见 `shot-library/usage/snug-2k/`
- [x] 发布

## Z. 附录

### Z1 每日新增 Star（北京时间，按当前名单）

| 日期 | 新增 | 累计 | 日期 | 新增 | 累计 |
| :--- | ---: | ---: | :--- | ---: | ---: |
| 11-13 | 1 | 1 | 11-30 | 75 | 1649 |
| 11-14 | 47 | 48 | 12-01 | 30 | 1679 |
| 11-15 | 75 | 123 | 12-02 | 63 | 1742 |
| 11-16 | 124 | 247 | 12-03 | 38 | 1780 |
| 11-17 | 63 | 310 | 12-04 | 20 | 1800 |
| 11-18 | 527 | 837 | 12-05 | 16 | 1816 |
| 11-19 | 234 | 1071 | 12-06 | 21 | 1837 |
| 11-20 | 48 | 1119 | 12-07 | 29 | 1866 |
| 11-21 | 93 | 1212 | 12-08 | 16 | 1882 |
| 11-22 | 114 | 1326 | 12-09 | 34 | 1916 |
| 11-23 | 60 | 1386 | 12-10 | 17 | 1933 |
| 11-24 | 29 | 1415 | 12-11 | 14 | 1947 |
| 11-25 | 45 | 1460 | 12-12 | 12 | 1959 |
| 11-26 | 35 | 1495 | 12-13 | 15 | 1974 |
| 11-27 | 28 | 1523 | 12-14 | 13 | 1987 |
| 11-28 | 35 | 1558 | 12-15 | 27 | 2014 |
| 11-29 | 16 | 1574 | 12-16 | 8 | 2022 |
| | | | 12-17 | 7 | 2029 |

### Z2 取数命令

```bash
R=repos/zephyr4123/snug
# 每颗 Star 的时刻与人（UTC，换算北京时间加 8 小时）
gh api -H 'Accept: application/vnd.github.star+json' "$R/stargazers?per_page=100" --paginate --jq '.[] | "\(.starred_at) \(.user.login)"'
# 复刻、反馈与贡献下的留言、代码贡献者
gh api "$R/forks?per_page=100" --paginate --jq '.[].owner.login'
gh api "$R/issues/comments?per_page=100" --paginate --jq '.[] | "\(.user.login) \(.issue_url|split("/")|last)"'
gh api "$R/contributors?per_page=100" --paginate --jq '.[].login'
# 反馈与贡献
gh issue list -R zephyr4123/snug --state all --limit 1000 --json number,title,author,createdAt,state,comments
gh pr list -R zephyr4123/snug --state all --limit 1000 --json number,title,author,createdAt,mergedAt
# 讨论区
gh api graphql -f query='query{repository(owner:"zephyr4123",name:"snug"){discussions(first:100){nodes{number title createdAt author{login} comments(first:50){nodes{author{login}}}}}}}'
# 提到 Snug 的其他仓库（下游、收录）；OpenUU 等只写名字不写网址的，要另外按名字搜
gh search code "zephyr4123/snug" --limit 100 --json repository,path --jq '.[] | .repository.nameWithOwner' | sort -u
# 近 14 天的访问来源与浏览量（只有仓库主人能取）
gh api "$R/traffic/popular/referrers"; gh api "$R/traffic/views"
# 点 Star 的人填写的所在地：GraphQL 按 100 人一批查 user(login){location}
# 安装包下载量（在 snug 仓库里运行，需要腾讯云密钥）
./snug ops stats
```

### Z3 下游与致谢的原文出处

- CrossDesk：README（中、英）macOS 一条；关于页组件清单 `apps/desktop/xmake/rules/about_resources.lua`；采用的提交 https://github.com/kunkundi/crossdesk/commit/4b84322692a683d1b6716455ac225cbbfce175e4 （11-27）
- OpenUU：README「Mobile: Snug-Style Touch Workspace」与「Acknowledgments」两节；加致谢的提交 https://github.com/onekb/OpenUU/commit/d52808fd442861d7d6a5a40caa3d8c3bf05892c7 （12-07）
- persona：`THIRD_PARTY_NOTICES.md`「Snug and FreeDisplay」一节；11-16 加入「Phone Screen」的提交说明写明 Snug（MIT）的声明
- PinnaceHost：README「Acknowledgements」第一条；作者在 Snug 的 #7（11-15）
- snug-intel-mac、PocketDesk、UUFlow、DisplayExt：各自 README 中注明来源的段落；KenFutRemote 仅在 `scripts/clone-references.sh` 中把 Snug 列为参考仓库

### Z4 X 上推荐 Snug 的帖子（时间由帖子编号推算，北京时间；数字取于 2026-12-18）

| 时间 | 谁 | 浏览 | 赞 | 收藏 | 链接 |
| :--- | :--- | ---: | ---: | ---: | :--- |
| 11-14 15:30 | 作者本人 @zephyrxiang12 | 208 | 3 | 2 | https://x.com/zephyrxiang12/status/2121506035034902658 |
| 11-17 19:26 | 铁锤人 @lxfater | 11022 | 109 | 127 | https://x.com/lxfater/status/2122652625661227464 |
| 11-17 21:10 | Nexmoe @nexmoe（附视频） | 102821 | 689 | 804 | https://x.com/nexmoe/status/2122678742824919207 |
| 11-17 22:16 | 小弟调调 @jaywcjlove | 4998 | 30 | 38 | https://x.com/jaywcjlove/status/2122695434707911040 |
| 11-19 10:03 | Ren @Ryrenz | 465 | 4 | 6 | https://x.com/Ryrenz/status/2123235753262031185 |
| 11-19 10:15 | 魏咕咕响 @weiwei2018831 | 137 | 0 | 1 | https://x.com/weiwei2018831/status/2123238830493123058 |
| 11-20 15:14 | Apple哥 @a89eef9371 | 30 | 0 | 0 | https://x.com/a89eef9371/status/2123676214749499725 |
| 11-20 15:20 | 如比特 @JustLikeBit | 616 | 3 | 2 | https://x.com/JustLikeBit/status/2123677761621426213 |

- Trendshift 还把 11-24 15:38 王楚南男（@iswangchu，1055 浏览）的帖子列为提及，但正文讲的是用 UU远程 远程用 Codex，没写 Snug，不计入。
- 取数方式：公开接口 `https://api.fxtwitter.com/<账号>/status/<编号>`，不需要登录。

### Z5 站外页面（2026-12-18 逐页打开核对）

- 榜单：Trendshift https://trendshift.io/repositories/355549 ；HotRepo https://hotrepo.ai/zh/zephyr4123/snug ；GitDiscover https://gitdiscover.org/repositories/zephyr4123/snug ；gh-trends https://github.com/raiscui/gh-trends/releases/tag/daily-2026-11-22 ；RepoFOMO https://repofomo.com/leaderboard/
- 资讯与文章：LavX News https://news.lavx.hu/article/zephyr4123-snug-shapes-mac-remote-desktops-for-each-device-2026-11-20 ；CSDN https://blog.csdn.net/gitblog_00303/article/details/171153065 ；什么值得买 https://post.smzdm.com/p/avgve5dm/ 、https://post.smzdm.com/p/anv5k097/ 、https://post.smzdm.com/p/axk6z6v2/ ；新浪财经 https://finance.sina.com.cn/wm/2026-11-30/doc-inkannmr3227750.shtml ；格律诗的软件世界 https://www.jamecling.com/archives/9795 ；大佬说 https://www.locdd.com/t/topic/119161 ；V2EX https://www.v2ex.com/t/1258609 （27 楼）
- 下载镜像与软件商店：https://git.hiwiki.org/zh-CN/repo/zephyr4123/snug 、https://githubplay.com/app/zephyr4123/snug 、https://gitcode.com/gh_mirrors/snug1/snug
- 作者自己的：B 站 https://www.bilibili.com/video/BV1hRsG6nE3p/ ；个人网站 https://www.zephyrxiang.com/projects/snug/
- 搜到但与 Snug 无关、已排除：ai-bot.cn 的 UU 平替文章、80aj 的 Airhand 报道、B 站「UU远程现已开始收费」（12.8 万，未提 Snug）。另外，搜索结果里大量是 GitHub 上的复刻仓库页（如 MichaelC001/snug、0xJingwei/snug），已计入总5。知乎、LINUX DO 的帖子对方拒绝访问，不再追。
