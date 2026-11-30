# 接入实例：jczc 机密管理员数据表管控台

其他项目可从通用指南开始。本文保留 jczc 的试点配置、领域适配器和验证结果，便于对照实际代码。[跨项目接入指南](../api-surface-crud/README.md)

目标是在现有管理后台增加一张通用数据表页面，仅授予现有 `permission:secretadmin`。首批以素材标签演示完整增删改查，用只读组织资源提供选表、企业候选和上级组织筛选。两张表是可运行的试点配置，后续按相同声明逐表接入。此项目只部署 `secret` 资源。首版范围为选表、分页、ID 精确查询、关键词模糊查询、外键筛选和已授权的行操作。

## 接手位置

- 目标仓库为 `xstack-jczc`。实验基线为 `d01090c1f588e5769b1ecbe32ce826d6ffdae0b7`。接入时按仓库根 `AGENTS.md` 核实当前基线。
- 生成器和声明格式见 [skill](../../../api-surface-crud/SKILL.md) 和 [参数说明](../../../api-surface-crud/references/generator.md)。本目录的 [pilot](pilot) 包含两份资源声明和一个很小的素材标签业务适配器。适配器复用已有标签校验、组织检查和“仍有素材引用时禁止删除”的业务方法。
- 页面开始前读 `apps/admin/AGENTS.md`。在 `apps/admin/src/app/navigation.ts` 参照已有的机密管理员菜单，沿用项目的路由、表格和表单组件。

## 在目标仓库接入

以下命令在 jczc 仓库根目录执行，使用 `.nvmrc` 指定的 Node 和现有工作区依赖。先将 `skill_repo` 设为本机 Myskills 克隆的绝对路径，示例所需的 `pilot/` 文件随该仓库提供。新分支上若已有相同路径的文件，先比较内容，合并已有实现。资源声明放在源码仓库便于复现生成。

```bash
skill_repo=/path/to/Myskills
pilot_dir="$skill_repo/docs/handoffs/jczc-data-console/pilot"
mkdir -p scripts/crud-resources
cp -n "$skill_repo/api-surface-crud/scripts/generate-crud.mjs" scripts/generate-crud.mjs
cp -n "$pilot_dir"/{tag,organization}.json scripts/crud-resources/
cp -n "$pilot_dir/XmdstorageTagCrudWriters.ts" apps/api/src/domain/xmdstorage/
node scripts/generate-crud.mjs --project . --list
node scripts/generate-crud.mjs --spec scripts/crud-resources/tag.json --env secret --write
node scripts/generate-crud.mjs --spec scripts/crud-resources/organization.json --env secret --write
```

1. 在 `apps/api/src/domain/apis.ts` 加入两项生成结果。每项按 CLI 打印的 `registryImport` 和 `exportName` 增加具名 import，在 export 列表导出，并将同一标识符加入 `DAPI_DEFINITIONS`。这个项目的 registry 检查会核对三处及同名配套契约。遵循当前仓库对功能组文件和共享注册点的约定。
2. 增加一个机密端的资源目录 Dapi，例如 `xmdadmin_tables_secret.list`，按该仓库的契约和注册方式接入，显式要求 `permission:secretadmin`。仅返回登记的 `XmdstorageAssetTagCrudSecretResource`、`XmduserOrganizationCrudSecretResource`。两者从各自 `*DapiContract.ts` 导出。表列表、字段、可执行动作和关联元数据来自这些描述。向浏览器发送数据描述，通过项目 Dapi 客户端访问具体动作。
3. 在机密管理员权限下增加菜单和路由。按截图布局，顶部选表、ID、关键词、外键筛选和新增按钮，中部列表及查改删，底部分页。按资源描述决定按钮、表单字段和必填项。切换表时清理上张表的筛选和分页，旧请求返回时保留当前所选表的结果。组织为只读，标签可以新增、编辑和删除。
4. 标签的所属企业候选调用 `xmduser_organization_secret.list`，按 `name` 搜索，附上元数据的 `filters.type=company`，展示名称、提交 UUID。组织的上级筛选使用同一资源，按 `parent_uuid` 精确匹配。列表按需分页；已有 UUID 可以通过 `filters.uuid` 反查显示名。按 ID 查看详情使用同资源 `list({id})`。编辑和删除传列表返回的 `last_modified`，冲突时提示刷新并保留用户输入。删除前显示名称和影响，后端成功再更新页面。
5. 项目里含有专用写入路径的表逐张接入。资产版本、财务、审计、权限等先核对写入语义，再选择开放动作。像素材标签一样，现有业务规则可由 `writers` 接入；一个方法只调用一次项目领域操作。目录与写操作分开审核，新表不会因扫描到模型就自动对外提供写权限。

## 验收

在目标仓库重跑以下命令，并按当前仓库约定执行相应的前端检查、lint 与 feature 检查。

```bash
node scripts/generate-crud.mjs --env secret --spec scripts/crud-resources/tag.json --check
node scripts/generate-crud.mjs --env secret --spec scripts/crud-resources/organization.json --check
pnpm --filter @dcoding/xstack-api dapi:manifest
pnpm --filter @dcoding/xstack-api check:types
pnpm --filter @dcoding/xstack-dapi-contracts build
```

- 以普通管理员验证菜单、直达路由、资源目录和四个标签动作的权限；以机密管理员验证完整流程。使用现有测试账号和开发数据。
- 新增临时标签，按 ID、部分名称和企业分别查询，修改描述后刷新并核对持久化。旧版本号写入须得到冲突。已被素材引用的标签删除应保留原记录，未引用标签可软删除并在“已删除”筛选中找到。
- 组织表展示中文名称和上级组织候选。两张表切换、翻页和筛选后，列表和总数匹配当前表。缺少对应动作的表只显示可用操作。
- 自审实际改动并在 jczc 任务分支记录页面入口、验证账号类型、结果及待办。项目中的真实登录、浏览器验收和接入后的完整回归由本工作区完成。

## 已完成的实验

使用上述 jczc 提交的模型和 Dapi 源码在临时目录生成接口并注册。素材标签的 `user/admin/secret` 都按同一个脚本生成四个动作；另生成只读组织资源。实验中的 user 和 admin 使用隔离的测试范围，交付给 jczc 的两份配置只有 secret。

用 Drizzle 模型生成临时 DDL，在内存 PostgreSQL（PGlite）中执行生成的处理函数。测试注入会话权限与企业范围，使用真实请求、响应契约和项目标签写入逻辑。已覆盖四个机密动作拒绝普通账号、不同归属的数据隔离、拒绝篡改归属、按 ID 和外键筛选、字面关键词匹配、分页、部分更新、过期写入、已有引用删除时的事务回滚、成功软删除。未连接项目运行中的数据库。

生成器脚本、适配器及生成的 TypeScript 已通过目标项目的 ESLint 入口检查。临时副本的 API 类型检查、契约绑定检查、SDK 契约构建和运行时 manifest 校验均通过。已复验相同输入重跑、预览零写入、同名手写资源冲突、缺少主键和手改输出保护。
