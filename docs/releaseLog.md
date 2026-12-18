# 技能发布日志

本仓库通过 GitHub 的 `main` 分支分发技能。以下按 GitHub 接收推送的时间倒序排列，统一使用 UTC。同次推送的技能变更合记一条，发布次数只统计含技能变更的推送。[GitHub 分支活动](https://github.com/AlexQFMM2/Myskills/activity?ref=main)

## 2026-12-18 09:44:53 UTC · 短篇互动小说的主线与选择后果

[`store-game`](../store-game/SKILL.md) 会跟随玩家在游戏中逐渐明确的目标。放弃追查、转而经营自己的差事后，接下来的选择也会围绕这份差事展开。人物处境改变时，早先说过的话可以有新的意味。结局分别交代玩家得到了什么、谁付出了代价、彼此的关系怎样变化。最后一次选择只能挽回确实还有机会弥补的损失。[版本 5f13f1f](https://github.com/AlexQFMM2/Myskills/commit/5f13f1fae3299826a261f616b7883c11e59e139e)

## 2026-12-17 03:53:17 UTC · 短篇互动小说的角色视角、两难选择与破案

[`store-game`](../store-game/SKILL.md) 可以从同一故事里挑不同的人物来玩，包括英雄的搭档或争储皇子的旧友。一局围绕几件相连的大事展开，早先争取到的人手、能力和信任会改变后面的选择与结局。遇到两难时，玩家能看清眼前谁需要帮助、长远的承诺有几分把握。侦探局在揭晓前给出关键证据，留出亲自断案的机会。[版本 a88ec61](https://github.com/AlexQFMM2/Myskills/commit/a88ec618b8921a38ba01b1f0904f36522167afb8)

## 2026-12-16 11:05:53 UTC · 短篇互动小说的自拟行动与成败判定

[`store-game`](../store-game/SKILL.md) 支持在左右选择上补充做法，也可以直接提出自己的方案。询问已知情况不消耗回合。角色会根据自身利益和承诺作出回应，四项属性、手头资源和先前的决定共同影响行动能否成功。玩家能看见哪些事办成了、哪些条件仍然欠缺，结局也会保留先前选择的代价。[版本 4f0dbfb](https://github.com/AlexQFMM2/Myskills/commit/4f0dbfbb72fa5acf9b01b537f4a64162cc5b8a78)

## 2026-12-16 09:05:27 UTC · 短篇互动小说的玩法与开场

[`store-game`](../store-game/SKILL.md) 用一句角色介绍和一小段剧情带出首次选择。随机开局可体验求生、经营、恋爱、成长和探索等玩法，主线和支线都移除了悬疑解谜。选项突出玩家能争取的收益，能顺手完成的小事直接带过，不再为凑数值变化强加损失。[版本 163b5a3](https://github.com/AlexQFMM2/Myskills/commit/163b5a343814838dfc851d6dfd70ee3972412af1)

## 2026-12-16 08:44:55 UTC · 短篇互动小说的角色介绍与剧情选择

[`store-game`](../store-game/SKILL.md) 在首张牌用一句话介绍玩家的身份和眼前目标。出题前交代人物关系、已知事实和选择代价，结算时核对四维变化，让人物反应和行动结果反映先前的决定。复盘时区分原文事实、推测和未交代的内容。[版本 a7fe79d](https://github.com/AlexQFMM2/Myskills/commit/a7fe79d32194142144145a581d77ce6810ffe17d)

## 2026-12-16 07:34:38 UTC · 短篇互动小说

新增 [`store-game`](../store-game/SKILL.md)。玩家给出故事背景，AI 选出四个影响剧情的变量。每回合左右二选一，人物会根据当前处境和过往选择作出反应。默认一局约 10～20 次选择，可随时暂停，结局也可能提前到来。[版本 6ac654b](https://github.com/AlexQFMM2/Myskills/commit/6ac654bfa9a032026f31c6a2af67989c95dd0fd1)

## 2026-12-08 08:03:43 UTC · 需求启动与实施规划用图

`requirements-kickoff` 根据项目边界、模块范围和跨角色流程选择业务图。`plan-governance` 在计划总览说明架构，在模块设计中按需补充表关系、API 时序和权限。差旅报销示例用同一笔单据演示十种图，可按项目阶段查阅。[十图示例](差旅报销系统设计图示例.md) · [版本 45b9b0f](https://github.com/AlexQFMM2/Myskills/commit/45b9b0fcb004d1f624bf13d4b44e13c0d5649d21)

## 2026-12-04 09:47:43 UTC · 界面文案与后台通知

前后台界面仅在开发者明确指定时添加副标题、步骤解释和常驻提示，适用于所有语言。后台需要告知操作结果时优先弹窗一次，业务状态正常更新。打开页面、筛选、翻页及自动刷新成功时默认静默。[版本 1106ec3](https://github.com/AlexQFMM2/Myskills/commit/1106ec3c6016a26588284b2ab09bf7f5661a80b9)

## 2026-12-03 07:13:59 UTC · 状态操作与发布追溯

本次发布的技能版本为 [d6337a4](https://github.com/AlexQFMM2/Myskills/commit/d6337a4bf09a9fca3cbf684f9adb013e4c570375)。

- `api-surface-crud` 补充了普通字段局部更新与专用动作的选择标准，并用设主联系人、审核通过和商品上下架说明如何处理并发切换或重复提交。
- `admin-ui-usability` 明确了列表按钮的调用方式。按钮只传动作所需参数，切换主联系人后同时刷新原联系人和新联系人的标记。
- `git-release-discipline` 约定在业务项目的 `docs/releaseLog.md` 记录实际上线时间、版本和用户可见的变化。同批任务合记一条，热修和回滚各自留痕。

同日 07:15:29 UTC，发布日志及 README 入口首次发布到 GitHub。[文档提交 eccc3d5](https://github.com/AlexQFMM2/Myskills/commit/eccc3d5ebb559cffe6dda63e6f3202dc88d90d53)

## 2026-12-03 02:28:11 UTC · 后台表格、表单与弹层交互

补充列表筛选、多图预览、关联记录搜索和金额回显的操作规范。新增弹层交互指南，说明如何让抽屉里的选择器可点击、关闭后焦点回到原处，以及如何在手机键盘弹出时保留保存入口。 [版本 bd40545](https://github.com/AlexQFMM2/Myskills/commit/bd40545bc0ee0d7238a0d697a86a3a88c01c0384)

## 2026-12-01 09:54:24 UTC · 桌面与手机的 API 错误反馈

新增 `application-error-handling`。请求失败时保留正在填写的内容，显示可关闭的错误卡片，合并重复报错，并支持复制可与服务端日志对应的诊断摘要。 [版本 e8cc867](https://github.com/AlexQFMM2/Myskills/commit/e8cc867518933785580cef8d879b9ec5e0f8b8d6)

## 2026-12-01 01:22:23 UTC · 需求启动、后台批量导入与分支清理

新增 `requirements-kickoff`，可从指定需求原文整理功能、角色、跨模块流程和验收依据。后台规范补充了带附件的表格导入、逐行预览纠错及表单内创建关联账号。Git 规范补充了已合并任务分支的核验与清理条件。 [本批次变更 5006b8e](https://github.com/AlexQFMM2/Myskills/compare/2be9e581f06d2b6284b9ef20bbbf72492ccbc0ae...5006b8e1c61acddfd84bef97b5594088262d50da)

## 2026-11-30 05:22:45 UTC · 分端 CRUD 与 Xstack 生成器

新增 `api-surface-crud`。用户端、日常管理端和机密管控台可分别声明操作、字段、权限与数据范围。随附单文件生成器、跨项目接入指南和试点示例，方便从一张真实表开始验证。 [版本 2be9e58](https://github.com/AlexQFMM2/Myskills/commit/2be9e581f06d2b6284b9ef20bbbf72492ccbc0ae)

## 2026-11-18 02:13:38 UTC · 统一 UI 主题文件与变量命名

`maintainable-ui-engineering` 为 CSS 项目约定统一的 `src/styles/theme.css` 入口和 `--app-theme-*` 前缀。页面与组件可直接复用颜色、字号等共享值，组件私有样式保留在组件内。 [版本 3905c9e](https://github.com/AlexQFMM2/Myskills/commit/3905c9e38238a3e6244c7bf4559f119f54c5dce7)

## 2026-11-17 11:30:04 UTC · 单工作区开发、热修与发布

新增 `git-release-discipline`，说明如何在同一工作区暂停任务、切换热修分支、审查后合入 `release`，再把修复带回原任务。新任务的计划与临时测试材料放在仓库旁，交接文档随任务分支纳入 Git。 [版本 b0d8c53](https://github.com/AlexQFMM2/Myskills/commit/b0d8c53e8c7bc87acb9879649a85f5cc21c60120)

## 2026-11-07 01:47:15 UTC · Docker 空间检查与计划工期复核

新增 `docker-release-safety` 和检查脚本，构建或拉取镜像前可核算空间、识别可复用镜像并预览清理范围。同批更新 `plan-governance`，要求估时异常时说明耗时来源、可复用的现有实现和剩余验证范围。 [本批次变更 2e84daf](https://github.com/AlexQFMM2/Myskills/compare/615bc54c50ad48060133d4a9c5b1141b85461cdd...2e84daf989ff858c682c34acf151c8e01573e11b)

## 2026-10-22 07:23:37 UTC · 基于证据的代码评审

新增 `ai-code-review`，沿实际调用路径检查变更。评审结果给出触发条件、影响位置和修复方向，将已证实的问题与待确认问题分开。附语言、框架和跨领域检查指南。 [版本 615bc54](https://github.com/AlexQFMM2/Myskills/commit/615bc54c50ad48060133d4a9c5b1141b85461cdd)

## 2026-09-19 06:48:39 UTC · 可直接实施的计划模板

`tasks.md` 先写完整业务要求，再列数据库、接口与 UI 的实施批次。模板要求写明修改位置、处理步骤、测试角色和预期结果，便于接手者按计划执行。 [版本 ff1d3d2](https://github.com/AlexQFMM2/Myskills/commit/ff1d3d22e73d8b35131bd1cb3ed475f50e5f9099)

## 2026-09-19 05:42:46 UTC · 冻结已确认的计划，按批次更新进度

计划确认后固定 `README.md` 和 `tasks.md`。实施期间通过 `taskList.md` 跟踪每个批次，在交接文档记录实际改动、验证和阻塞，便于对照原定范围。 [版本 5139719](https://github.com/AlexQFMM2/Myskills/commit/5139719aef2511023ab03678e198b2e122e04a0a)

## 2026-09-19 03:25:15 UTC · 文件级改动清单与任务交接

实施清单可追溯到具体文件、函数和操作。新增计划交接文档，用于记录已完成的工作、验证结果和接手后的下一步。 [版本 8088b44](https://github.com/AlexQFMM2/Myskills/commit/8088b449b3d6b37e80984756731d424202dd9eca)

## 2026-09-19 01:22:18 UTC · 跨业务任务分批实施与验证

保留业务任务各自的验收目标，集中安排数据库改动、API 实现、接口联调、UI 实现与自动化验证。多个需求可以共用一轮联调和界面检查。 [版本 eaf47e7](https://github.com/AlexQFMM2/Myskills/commit/eaf47e7b39ab49c542e59b4cd5c032ba249620d5)

## 2026-09-14 01:19:42 UTC · 项目计划治理

新增 `plan-governance`，提供计划目录、任务模板、依赖顺序、执行进度和验收记录，支持跨会话交接项目。 [版本 bf1c89c](https://github.com/AlexQFMM2/Myskills/commit/bf1c89c174b00a60b901cd6262e8cd59fc71e2df)

## 2026-09-11 08:54:55 UTC · 首批四个技能发布

首次发布 `kiss-solution-design`（方案取舍）、`admin-ui-usability`（后台操作）、`maintainable-ui-engineering`（组件与样式维护）和 `reference-ui-reconstruction`（按参考图还原界面）。 [版本 39ae55d](https://github.com/AlexQFMM2/Myskills/commit/39ae55d9b9ad2a2576dc8bada07ffc6ec0d0f3aa)
