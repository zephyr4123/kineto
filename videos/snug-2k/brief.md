# Snug 2000 Star · 方案

> 状态：**收集内容中**（第四稿，2026-12-17）。眼下只收集内容，讲法、结构、画面、配乐都等内容齐了再谈（U4）。第四稿新增：Snug 成了别人的上游（E）、被收录与被看见（F）、用户的声音（V）、里程碑上的那一位与所在地（S13、S14），以及只有主人知道的内容清单（G10）。第二稿按主人的三点补充（U1–U3）改写：不讲技术，各节改成观众视角；文字照以往片子的写法（W）；GitHub 上看得见的社区参与都是内容（S）。
> 用法：对着条目编号提修改或补充（如「T9 补上……」「P2 加一位」「W5 换个词」）；主人补充的内容先记入 U，再归到各节。
> 数据取于 2026-12-17 14:35（北京时间），发片当天重取。

## A. 定位（初稿）

- **A1 主题**：Snug 开源第 33 天突破 2000 Star（2026-12-15），回顾一路走来的历程。
- **A2 主线**：时间（主人定）。
- **A3 内容导向，不讲技术**（主人定）：不是技术报告。提交、代码行数、系统接口、架构与实测过程不进片；事件和功能用观众能感受到的说法。
- **A4 社区参与本身就是内容**（主人定）：GitHub 上看得见的每一种参与都算，包括点 Star、提反馈、提交贡献，以及复刻、留言、讨论区（全集见 S）。怎么呈现以后再定。
- **A5 附带目标**：借这支片验证新的视频技巧、协作方法和工具，具体由主人补充（G9）。
- **A6 沿用的规矩**（已有记忆，不再逐条讨论）：
  - 扬长避短，不贬低同类产品（含 UU远程）
  - 遮去文字仍能看懂；同一时刻图形少而大
  - 数据照录原文并注明出处
  - 关键数字停稳不少于 1 秒、加条目须加时长、整屏冲击不超过 3 处、结尾能量最高、网址按主字幕字号；上一支量出的问题见 `shot-library/usage/snug-todesk/final.md`

## W. 文字的写法

依据：记忆 `video-caption-copy`、`publish-copy-titles`；snug-asklink 方案 K 节；以往成片的画面文字。片中文字和这份方案都照此写。

- **W1** 写成功能名一样的书面短语，短语之间空一格或用「·」。不写主谓宾齐全的口语句子，不写对仗、比喻、诗化短句。
- **W2** 只写画面看不出来的信息；没有信息的副题删掉；能用图形表达的不写字，留两三个字点题。
- **W3** 数字连同限定词照录，注明口径。
- **W4** 中文为主、字号大，英文只作小标；对比度不低于 4.5:1。
- **W5 GitHub 术语换成白话**（沿用 speakmore-promo-4 的说法，待主人确认）：issue → 反馈；PR → 贡献；fork → 复刻；release → 新版本；merge → 采纳。Star 照写（snug-todesk 片中已用）。
- **W6 过往认可的写法**：
  - 社区：七项外部贡献　均已合并 ／ 十五条反馈　十四条已解决 ／ 逐一回复 ／ 开源 MIT 许可　复刻 57 次（speakmore-promo-4）
  - 里程碑：3 天破百 ／ 7 天破千（snug-todesk）
  - 功能：手机专属屏幕 ／ 连接即就绪 ／ 打开　切换　关闭　一屏完成（snug-sunlogin）
  - 定位：原生体验 ／ 任何设备 · 免费开源（snug-todesk 封面）
- **W7 被否的写法（不能再出现）**：
  - 口语句：整块桌面缩进手机 ／ Mac 和 Windows 都支持
  - 口水话：Mac 上的 AI 还在干活
  - 诗句式对仗：生于大屏，归于掌心
  - 无信息的碎语：540 宽铺不满，换到 580 宽
- **W8** 本片的文案等内容收齐后再写。已知一处：「逐一回复」目前不成立，60 条反馈中 58 条有回复（#53、#93 未回复），要用须发片前补上。

## T. 时间线（事实全集）

时间均为北京时间。「第 N 天」以 11-13 开源当天为第 1 天，与 snug-todesk 片中「3 天破百」「7 天破千」的口径一致。Star 的时刻按当前的 Star 名单推算，之后取消 Star 的人不在名单里，「第 N 颗」的时刻会略有前后。

| 编号 | 日期 | 事件 | 出处 |
| :--- | :--- | :--- | :--- |
| T1 | 10-09 | 前身「UU远程伴侣」开源（作者 AoyamaShou），解决 UU远程 在手机上的黑边 | GitHub |
| T2 | 10-13 | 前身停止更新；前身至今 371 Star | GitHub |
| T3 | 11-12 | 接手，打算长期维护 | git log |
| T4 | 11-13 | Snug 开源，围绕手机屏重新设计；保留原作者署名，并到原项目留言告知（至今无回复）。当晚 20:08 第 1 颗 Star 是作者自己点的 | README；GitHub |
| T5 | 11-14 | 15:33 第一颗来自社区的 Star（qinmenghua）；第一条反馈、第一份贡献，来自同一位用户（gaofeng21cn） | Star 名单；GitHub |
| T6 | 11-15 | 第 100 颗 Star（第 3 天）；宣传片 snug-promo 发布 | Star 名单；记忆 |
| T7 | 11-16 | 三屏实录片 snug-demo 完成（发布日期未核实） | renders.jsonl |
| T8 | 11-17 | 第一份被采纳的社区贡献：手机上截图（BruceY-rgb）；社区做出第一个 Windows 版（nicocart 的 snug-win，今 193 Star） | GitHub |
| T9 | 11-18 | **全程最热的一天**：一天 527 Star（第 500 颗在上午 10:43），国内源下载 527 次也是最多；支持平板、电脑和手机横屏，回应留言最多的一条反馈（#10，11 条留言）；向日葵开始适配；发布「立场」公告（见 G3） | Star 名单；下载统计；公告 |
| T10 | 11-19 | 第 1000 颗 Star（第 7 天）；登上 GitHub Trending 与「AI 资讯日报」新上榜；社区贡献日文说明 | Star 名单；F1、F2 |
| T11 | 11-23 | 支持 CrossDesk：前一天讨论区有人建议接入（mingtian886），由社区贡献者 nexmoe 做成 | 讨论区 #51；公告 |
| T12 | 11-26 | 向日葵官方适配版发布，Windows 电脑也能用；联合发布片 snug-sunlogin | 公告；记忆 |
| T13 | 11-27 | 第 1500 颗 Star（第 15 天）；CrossDesk（14200 Star）采用 Snug 的成果，让没接显示器的 Mac 也能远程（E1） | Star 名单；CrossDesk |
| T14 | 11-30 | 支持连连控；12-01 推广片 snug-asklink | 公告；记忆 |
| T15 | 12-02 | 触摸、桌面两种模式：手指操作用触摸，接上键盘鼠标用桌面；回应「iPad 接妙控键盘无法操作」的反馈 | 公告；#42 |
| T16 | 12-03 | 支持 RustDesk：wenghaoping 先问「什么时候支持」，两天后自己做了出来 | 公告；#71 |
| T17 | 12-05 | 适配远控：按所用的远控调整屏幕比例，竖屏不再留大片黑边；回应多条黑边反馈 | 公告；#69 |
| T17a | 12-06 → 12-07 | OpenUU（3046 Star）推出「Snug 式」手机触控工作区，并在致谢中点名 Snug（E2） | OpenUU |
| T18 | 12-09 | 支持 ToDesk；12-10 联合推广片 snug-todesk | 公告；记忆 |
| T19 | 12-13 | 收录于 Homebrew（Mac 上常用的软件安装渠道） | 公告 |
| T20 | 12-15 | 12:03 第 2000 颗 Star（第 33 天） | Star 名单 |
| T21 | 未查到 | Trendshift：Swift 日榜第 1、Swift 周榜第 1、全站日榜第 21（README 徽章） | 见 G2 |

## K. 数字

| 编号 | 数 | 口径 | 出处 |
| :--- | :--- | :--- | :--- |
| K1 | 2029 Star | 当前，含作者本人 1 颗 | GitHub |
| K2 | 1 → 100 → 500 → 1000 → 1500 → 2000 | 第 1 天 · 第 3 天 · 第 6 天 · 第 7 天 · 第 15 天 · 第 33 天；第 1 颗是作者自己，社区第一颗在第 2 天 | Star 名单 |
| K3 | 复刻 164 次 | 仓库计数 | GitHub |
| K4 | 33 天 42 个新版本 | 2.0.0（11-13）→ 2.16.3（12-12） | 版本记录 |
| K5 | 约 7860 次下载 | 安装包完整下载次数：GitHub 4803 + 国内源 3057，已扣除自测；不等于用户数 | `./snug ops stats` |
| K6 | 60 条反馈 · 45 人 | 58 条有作者回复；55 条已关闭（关闭不等于解决，进片前逐条核对） | GitHub |
| K7 | 26 份贡献 | 社区 19 人 25 份，作者本人 1 份；采纳 13 份（社区 12 份） | GitHub |
| K8 | 6 家远控 | UU远程、CrossDesk、向日葵（官方适配版）、连连控、RustDesk（自建服务器）、ToDesk | README |
| K9 | 4 个社区移植 + 1 个官方适配 | 移植：snug-win、Snug for Windows、snug-win-rust、rustdesk-snug | README |
| K10 | 3 种语言 | 说明文档有简体中文、English、日本語 | README |

第一稿的「提交次数」属技术细节，已删（A3）。

## S. 社区参与者（全集）

GitHub 上看得见的参与，按方式分。人数不含作者本人；同一人可以有多种参与。

| 编号 | 参与方式 | 人数 | 说明 |
| :--- | :--- | ---: | :--- |
| S1 | 点 Star | 2028 | 每人有点 Star 的时刻 |
| S2 | 复刻 | 148 | 名单查得到 148 人，仓库计数 164，差额原因未核实 |
| S3 | 提反馈 | 45 | 共 60 条 |
| S4 | 提交贡献 | 19 | 共 25 份 |
| S5 | 只留言 | 4 | 在反馈和贡献下留言的共 26 人，其中 22 人也是反馈或贡献的作者 |
| S6 | 讨论区 | 2 | 共 7 帖，其中 #51 建议接入 CrossDesk，次日支持（T11） |
| S7 | 给反馈点表情 | 1 | |
| S8 | 代码进入仓库 | 10 | 含前身作者 AoyamaShou 与前身时期的贡献者 JetsonChan |
| **S9** | **合计（去重）** | **2125** | |

- **S10 重叠**：
  - 25 人既点了 Star，又提过反馈、贡献或留言
  - 38 人提过反馈、贡献或留言，但没点 Star
  - 67 人复刻了，但没点 Star
  - 4 人点 Star、提反馈、提交贡献三样都做过：BruceY-rgb、lixiaoshuang79、nexmoe、wenghaoping
- **S11 回应**：60 条反馈中 58 条有作者回复，26 份贡献中 22 份有回复。
- **S12 每个人都有到场时间**：点 Star 的时刻、反馈和贡献的日期都在，可以按先后排进时间线。
- **S13 里程碑上的那一位**：社区第一颗 qinmenghua（11-14 15:33）；第 100 颗 detailyang；第 500 颗 vfffz；第 1000 颗 linghua-ai；第 1500 颗 cage1016；第 2000 颗 akmha0（12-15 12:03）。
- **S14 来自哪里**（粗略）：点 Star 的人只有约四分之一填了所在地（479 人），其中约 355 人在中国大陆；另有美国、香港、日本、新加坡、澳大利亚、德国、加拿大、台湾等十多个国家和地区。所在地由用户自填，有「Earth」「Mars」「127.0.0.1」之类，只能看大概。

## E. Snug 成了别人的上游（主人补充，U5）

别的项目基于 Snug 开发、采用它的成果，或在致谢中点名。按对方的 Star 数排；「何时」是对方首次提到 Snug 的日子。

| 编号 | 项目 | Star | 何时 | 关系（照对方原文） |
| :--- | :--- | ---: | :--- | :--- |
| E1 | CrossDesk（kunkundi/crossdesk） | 14200 | 11-27 | 开源远控，也是 Snug 支持的六家之一。没接显示器的 Mac 自动建屏，用的是改自 Snug 2.8.0 的成果（README 原文：uses code adapted from Snug 2.8.0）；关于页同样注明。互为上下游 |
| E2 | OpenUU（onekb/OpenUU） | 3046 | 12-06 | 开源远控，手机端默认「Snug-Style Touch Workspace」，窗口适配叫「Snug Adaptive Fit」。致谢原文：Special thanks to Snug. OpenUU's mobile interaction design … draws directly on Snug's interaction model. |
| E3 | persona（nwverse/persona） | 733 | 11-16 | 「手机屏」功能改自 Snug，第三方声明中列出 Snug。Snug 开源第 4 天就被采用 |
| E4 | snug-win 等四个移植 | 193 等 | 11-17 起 | 见 K9、P4 |
| E5 | PinnaceHost（hiouttime/PinnaceHost） | 87 | 12-01 | 致谢原文：special thanks for the inspiration this project gave me. Its author redefined what remote access means to me. 作者 hiouttime 11-15 曾在 #7 留言「第一次用的时候用哭了」（V） |
| E6 | 向日葵官方适配版（skyvense/snug-sunlogin） | 9 | 11-18 | 远控厂商官方基于 Snug 开发（T12） |
| E7 | 其他基于 Snug 的项目 | 0–3 | 11-19 起 | snug-intel-mac（Intel Mac 与 macOS 13 的长期维护版）、PocketDesk（加上 CrossDesk 适配）、UUFlow（「基于 Snug 扩展」）、DisplayExt（沿用 Snug 的做法，附 Snug 的许可声明）、KenFutRemote（列为参考项目） |

- **E8 复刻之后还有动静的**：名单查得到的 148 个复刻中，34 个在复刻后有过推送或得到了 Star；不代表都做了实质改动。
- **E9 上游的上游**：Snug 自己承接于前身 UUyc-companion（T1–T4）。前身至今 371 Star。

## F. 被收录、被看见

| 编号 | 何时 | 在哪 | 内容 |
| :--- | :--- | :--- | :--- |
| F1 | 11-19 | GitHub Trending | 当日热门仓库，当时 940 Star（encoreshao/github-trending 存档） |
| F2 | 11-19 | 「AI 资讯日报」 | 「新上榜（中文）」：UU远程 的 iPhone 端 Mac 工作区 |
| F3 | 11-20 | github1K 日报 | 新晋千星仓库第 8 名，当日 +116 |
| F4 | 11-20 → 11-23 | Awesome-Daily-OpenSource | 连续四天收录 |
| F5 | 未查到 | Trendshift | Swift 日榜第 1、Swift 周榜第 1、全站日榜第 21（T21） |
| F6 | 12-13 | Homebrew 官方 | 收录（T19）；另有 homebrew-cn 等两个第三方源收录。Homebrew 统计近 30 天安装 22 次 |
| F7 | 近 14 天 | 访问来源 | 浏览 5966 次 · 2568 人；来源依次为 GitHub、Google、Bing、X（t.co）、linux.do、开源榜、微博、知乎、V2EX。GitHub 只保留最近 14 天，11-18 那几天的来源查不到 |

## V. 用户的声音（原话照录）

摘自反馈和留言，未改字。

| 编号 | 谁 | 出处 | 原话 |
| :--- | :--- | :--- | :--- |
| V1 | hiouttime | #7（11-15） | 非常感谢作者天才般的想法和实现！😭 第一次用的时候用哭了 |
| V2 | mentalfl0w | #10 | 感谢，作者动作真快👍 |
| V3 | mingtian886 | #10 | 感觉我的macmini更好用了 谢谢大佬 |
| V4 | shevekwang | #9 | 再次感谢作者, 立马就上线适配比例了 … 真的很好用! |
| V5 | intelKANG | #20 | 之前一直在用 UU 远程伴侣，作者不怎么更新 … 特来试用，发现无敌好用！ |
| V6 | HansonChan | #24 | 这个产品思路非常棒，解决我实际问题。 |
| V7 | evilpwn | #54 | 这个项目很实用，感谢持续开发和维护，也期待项目越来越完善！ |
| V8 | willimxp | #69 | 再次感谢你的无私付出 |
| V9 | ShadowCabnient | #88 | 非常感谢深夜回复！ |
| V10 | nicocart | #18 | 感谢作者大佬开源（随后发布 Windows 版 snug-win） |
| V11 | mirakyux | #52 | 感谢大佬们的思路（随后发布 snug-win-rust） |
| V12 | wenghaoping | #80 | 自建服务器用这个蛮流畅的,希望可以继续优化,越来越好用. |

## P. 有故事的人

- **P1 前作者**：AoyamaShou，前身「UU远程伴侣」的作者。
- **P2 被采纳的社区贡献**（按采纳数）：

  | 贡献者 | 采纳 | 做成了什么 |
  | :--- | :--- | :--- |
  | nexmoe | 4 | 支持 CrossDesk；iPhone Duo 内屏比例；程序坞不再跑到手机屏上（两份）；另提 4 条反馈 |
  | wenghaoping | 1 | 支持 RustDesk，先提问，再自己动手（T16） |
  | BruceY-rgb | 1 | 手机上截图，第一份被采纳的社区贡献 |
  | eltociear | 1 | 日文说明 |
  | 11ze | 1 | 更省资源 |
  | lixiaoshuang79 | 1 | 断开后指针回到 Mac 的屏，源于他自己的反馈 |
  | end080101 | 1 | 修好新版 macOS 上的闪退 |
  | YaoS-Code | 1 | 远程结束后外接屏恢复原样 |
  | Jiangxy02 | 1 | 台前调度下窗口恢复原大小 |

- **P3 反馈最多**：mingtian886，8 条反馈加 1 帖讨论（CrossDesk 的建议就是他提的）。
- **P4 移植开发者**：nicocart（snug-win，193 Star）、rizetngan（Snug for Windows）、mirakyux（snug-win-rust）、TangSY（rustdesk-snug）。
- **P5 合作方**：向日葵官方（独立开发适配版）；连连控、ToDesk（官方邀请适配，联合推广）。合作背景在以往两支片中均未进片（见 G3）。
- **P6 反馈变成功能**（已核对回复）：

  | 反馈 | 谁 | 提出 | 实现 |
  | :--- | :--- | :--- | :--- |
  | 电脑也要专属屏幕（#10） | mentalfl0w | 11-16 | 11-18 |
  | 手机横屏（#16） | nexmoe | 11-17 | 11-18 |
  | 建议接入 CrossDesk（讨论区 #51） | mingtian886 | 11-22 | 11-23 |
  | iPad 接妙控键盘无法操作（#42） | Qin-1202 | 11-19 | 12-02 两种模式 |
  | 支持 RustDesk（#35、#71） | mingtian886、wenghaoping | 11-19、12-01 | 12-03 |
  | CrossDesk 仍有黑边（#69） | willimxp | 11-30 | 12-05 适配远控 |

## C. 内容分类（供挑选，不必全用）

| 类 | 内容 | 条目 |
| :--- | :--- | :--- |
| 里程碑 | Star 曲线与六个节点、千星、榜单、Homebrew | K1、K2、T20、T21、T19 |
| 社区 | 2125 位参与者，各种参与方式，到场的先后，来自哪里 | S |
| 成了别人的上游 | CrossDesk、OpenUU 等采用或致谢 Snug | E |
| 被看见 | 热榜、日报、Homebrew、讨论它的地方 | F |
| 用户的声音 | 反馈里的原话 | V |
| 有故事的人 | 前作者、贡献者、反馈最多的人、移植者、合作方 | P |
| 反馈变成功能 | 有人提，很快就有 | P6 |
| 转折 | 接手停更的前身；一家远控到六家 | T1–T4、T11–T18 |
| 看得见的变化 | 手机屏 → 平板、电脑 → 两种模式 → 适配远控；黑边一版比一版少 | T4、T9、T15、T17 |
| 勤更新 | 33 天 42 个新版本；反馈大多有回复 | K4、S11 |
| 致谢 | 原作者、贡献者、每一位参与者 | P、S |
| 主人补充 | 待补 | U |

## J. 讲法、形式与制作（暂缓）

内容收齐之前不讨论（U4）。第二稿写过的讲法候选、形式点子、署名与素材的默认做法留在提交 `107f962` 里，届时再翻出来对照。

## G. 内容上待查证、待主人定的

- **G1** 11-18 一天 527 Star 的来源：在哪里发了帖、上了什么榜？
- **G2** Trendshift 各榜单是哪天上的？
- **G3** 两件敏感事是否纳入。UU远程 调整 VIP：建议不提收费，只讲「一家 → 六家」。合作方「官方找来」：以往两支片均不进片，这支是否照旧。
- **G4** 前身与接手是否纳入：建议纳入，并致谢原作者。
- **G9** 这支片要验证的新技巧、协作方法和工具。
- **G10 只有主人知道的内容**（GitHub 上查不到）：
  - 为什么接手、做 Snug 的初衷，自己平时用它做什么
  - 社交平台上的反响：各宣传片的播放、点赞与评论，被转发的帖子（与 G1 相关）
  - 赞助：请喝咖啡的人数
  - 合作方是怎么找来的（与 G3 相关）
  - 用户群、私信、邮件里的反馈
  - 接下来要做什么

## H. 内容口径

- **H2** 时间一律写北京时间；「第 N 天」以 11-13 为第 1 天。
- **H3** 主数字是里程碑「2000」；其余数字发片当天重取。

## D. 数据

Star 名单（含时刻）、复刻、反馈、贡献、留言、讨论区，取数命令见 Z2；当前一份在会话临时目录，用时重取。

## U. 主人补充

- **U1**（2026-12-17）视频不讲技术，不是技术报告，以内容为导向。→ A3；T、K、P、X 已据此改写。
- **U2**（2026-12-17）语言风格照以往片子。→ W。
- **U3**（2026-12-17）点 Star、提反馈、提交贡献的人，即 GitHub 上看得见的社区参与，都是内容的一部分；头像快闪是举例，不是定下的形式。→ A4、S。
- **U4**（2026-12-17）先收集内容，不急着定怎么呈现。→ J 暂缓。
- **U5**（2026-12-17）Snug 也是一些项目的上游，如 snug-win；另一个很火的项目 OpenUU 也致谢了 Snug。→ E（查全后另有 CrossDesk、persona、PinnaceHost 等）。

## N. 进度

- [x] 新建项目与分支 `feat/snug-2k`（2026-12-17）
- [x] 取数：Star、反馈、贡献、版本、下载（2026-12-17 14:35）
- [x] 主人第一批补充（U1–U3）；取社区参与者全集（S）
- [x] 主人补充上游（U5）；查全下游与致谢（E）、收录（F）、用户原话（V）
- [ ] 主人继续补充（U）
- [ ] 内容收齐，G1–G4、G9 有结论
- [ ] 之后再谈讲法、形式与制作（J）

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
