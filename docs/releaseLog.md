# 技能发布日志

本仓库通过 GitHub 的 `main` 分支分发技能。以下按发布时间倒序记录技能变更。

## 2026-12-03 07:14 UTC · 状态操作与发布追溯

本次发布的技能版本为 [d6337a4](https://github.com/AlexQFMM2/Myskills/commit/d6337a4bf09a9fca3cbf684f9adb013e4c570375)。

- `api-surface-crud` 补充了普通字段局部更新与专用动作的选择标准，并用设主联系人、审核通过和商品上下架说明如何处理并发切换或重复提交。
- `admin-ui-usability` 明确了列表按钮的调用方式。按钮只传动作所需参数，切换主联系人后同时刷新原联系人和新联系人的标记。
- `git-release-discipline` 约定在业务项目的 `docs/releaseLog.md` 记录实际上线时间、版本和用户可见的变化。同批任务合记一条，热修和回滚各自留痕。
