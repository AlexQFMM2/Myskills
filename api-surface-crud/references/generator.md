# Xstack 生成器

首次接入可按项目指南从一张真实表开始，完成声明、生成、注册和权限验收。[跨项目接入指南](https://github.com/AlexQFMM2/Myskills/blob/main/docs/handoffs/api-surface-crud/README.md)

## 输入与生成

脚本读取目标仓库 `apps/api/src/db/schema/index.ts` 导出的 Drizzle 表。它通过目标项目的 `apps/api/package.json` 解析 `tsx` 和 `drizzle-orm`，只需一份脚本。生成时只加载可信项目的模型代码。命令支持项目根目录内外执行，`--spec` 和 `--out` 相对于当前目录。

下面是声明格式示意。将表名、列、权限键替换为目标仓库的实际定义。

```json
{
  "table": "xmdcatalog_product",
  "title": "商品",
  "labels": { "name": "名称", "siteuser_id": "归属用户" },
  "profiles": {
    "secret": {
      "read": ["name", "siteuser_id"],
      "create": ["name", "siteuser_id"],
      "update": ["name"],
      "search": ["name"],
      "filters": ["siteuser_id"]
    },
    "user": {
      "read": ["name"],
      "create": ["name"],
      "update": ["name"],
      "scope": { "field": "siteuser_id", "source": "siteuser" }
    }
  }
}
```

- 用 `--env user|admin|secret` 选择已声明的配置，省略 `actions` 时生成完整 CRUD。只读表示例为 `"actions": ["list"]`。同一字段的可见、可创建、可修改、可搜索和可筛选能力分别声明。
- `secret` 固定需要登录和 `permission:secretadmin`。`admin` 需要按已启用动作提供现有权限键，例如 `"permissions": {"list":"permission:xmdstorage:company_asset_tag:list"}`。`user` 默认要求登录，也可为每个动作追加权限。配置在 TypeScript 检查时与项目权限类型核对。
- `user` 与 `admin` 都需要服务端行范围。数值型用户归属列可选 `siteuser`。组织、门店等可配置 `{"field":"company_uuid","source":"resolver","module":"domain/xmdexample/Scope.ts","export":"currentCompany"}`。项目函数接收当前 Context，返回已鉴权的单个归属键；缺少范围拒绝请求。范围字段在创建时由服务端赋值，后续不能通过请求转移归属。多单位集合、公开售卖目录等不同语义使用项目自己的领域接口。
- `relations` 的键须同时登记在 `filters`。例如 `"parent_uuid": {"table":"xmdcatalog_category","value":"uuid","label":"name"}`。可加固定 `filters`，例如只选择企业类型。将候选资源也登记在同端可用目录中，开放值、显示列、反查字段和固定筛选条件。数据库中的逻辑关联应显式登记；候选范围和关联写入校验各自生效。
- 脚本面向带数值主键 `id`、布尔 `is_active`、毫秒精度 `last_modified` 的 Xstack 标准表。支持常见文本、枚举、数值、UUID、布尔字段；时间字段用于展示，传输 ISO 时间。具有业务结构的 JSON、数组、复合主键、硬删除和专用版本模型交由项目适配。无唯一行标识的表应先解决定位语义。
- 允许用 `writers` 将特定写操作接到项目的领域方法。值为 `{"module":"domain/xmdexample/Writers.ts","export":"updateProduct"}`。创建方法接收 `(data, context)` 并返回带 `id` 的行。修改方法接收 `(current, patch, context)`；删除方法接收 `(current, context)` 并执行软删除。`current` 仅含可读字段，日期为数据库 Date。所有方法共享项目请求上下文的当前事务。已有规则校验和领域审计应保留在这些方法中。
- 标准写入会记录资源、动作、操作者及记录 ID 到项目日志。业务所需的持久审计、前后值或外部事件应沿用项目现有事务机制。生成器的日志本身不提供这样的持久性保证。

## 产物与集成

每次生成一个资源和一个端。缺省命令校验配置并打印预览。加 `--write` 在目标模块创建含 `*Api.ts`、`*DapiContract.ts` 的独立目录。相同输入可重跑，`--check` 验证已有文件。遇到已存在的同名资源或不同文件会给出冲突。修改声明后可将 `--out /path/to/empty-dir --write` 用作新输出目录，审阅差异后一起替换该资源的生成文件；手写适配器放在生成目录之外。

控制台通过受权的资源目录取得契约导出的 `*Resource` 描述，再调用具体资源。项目 agent 将 API 的具名 import、export 和标识符加入 `apps/api/src/domain/apis.ts` 的 `DAPI_DEFINITIONS` 流程。生成器不改变注册表。按项目入口运行契约绑定检查、Dapi manifest 生成、SDK 契约构建和类型检查。

| 动作 | 输入与结果 |
|---|---|
| list | 可传 `id`、白名单字段上的 `keyword`、`filters`、`limit`、`offset` 和 `is_active`。关键词按字面子串模糊匹配，多个搜索列之间取 OR，与精确筛选取 AND。按 ID 倒序，默认 25 条，最多 100 条，返回 `objects` 和筛选后的 `total`。默认查询有效记录。 |
| create | `{data: {...}}`。只接受该端可创建字段，返回 `object`。 |
| update | `{id, expected_last_modified, data: {...}}`。仅提交修改字段。时间取自上一次读取的记录，过期写入返回冲突。 |
| delete | `{id, expected_last_modified}`。将有效记录标记为已删除，返回 `object`。重复或过期请求保留当前状态。 |
