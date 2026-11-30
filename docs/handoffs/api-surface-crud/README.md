# 在项目里接入 CRUD API 生成器

本指南供接手项目的开发者或 agent 使用。下面从一张表生成一个只读接口，再说明怎样开放写入、选择调用端，以及把资源接到后台数据表页面。

## 1. 确认项目适配范围

生成器面向 **Xstack Dapi + PostgreSQL Drizzle**。先对照目标项目的一张表和一组已注册 API。

- 表由 `apps/api/src/db/schema/index.ts` 导出，物理表名符合 `xmd模块_资源` 命名，例如 `xmduser_organization`。标准表有数值主键 `id`、布尔列 `is_active`、毫秒精度且非空的 `last_modified`。
- 项目使用 `defineDapiContract` 声明契约、`defineDapi` 绑定处理函数，并通过 `apps/api/src/domain/apis.ts` 注册。使用项目指定的 Node 版本和已有的工作区依赖。只列出表名表示模型能加载，接口兼容性还需通过该项目的契约和类型检查。
- 已有同端同用途的接口时，先核对其权限与业务规则。老版本 Xstack 或其他技术栈可以沿用分端规范，生成的处理函数需要对接它们自己的注册、鉴权与仓储机制。[API 规范](../../../api-surface-crud/SKILL.md)

## 2. 复制脚本，选一张真实表

在**目标项目根目录**运行。已安装 skill 时可直接使用以下路径。从 GitHub 克隆本仓库使用时，将 `crud_skill_dir` 设为该克隆中的 `api-surface-crud` 目录。如项目已有脚本副本，先用 `diff` 比较版本再更新。

```bash
crud_skill_dir="${CODEX_HOME:-$HOME/.codex}/skills/api-surface-crud"
mkdir -p scripts/crud-resources
cp -n "$crud_skill_dir/scripts/generate-crud.mjs" scripts/generate-crud.mjs
node scripts/generate-crud.mjs --project . --list
```

## 3. 先生成一个可验证的资源

例如，项目里有 `xmduser_organization` 表和 `name` 字段时，将下面的 JSON 保存为 `scripts/crud-resources/organization.json`。换表时，填写上一步列出的物理表名和模型实际字段。这个例子让机密管理员按 ID 或名称查组织，只返回基础字段和名称。

```json
{
  "table": "xmduser_organization",
  "title": "组织",
  "labels": { "name": "名称" },
  "profiles": {
    "secret": {
      "actions": ["list"],
      "read": ["name"],
      "search": ["name"]
    }
  }
}
```

```bash
crud_spec=scripts/crud-resources/organization.json
node scripts/generate-crud.mjs --spec "$crud_spec" --env secret
node scripts/generate-crud.mjs --spec "$crud_spec" --env secret --write
node scripts/generate-crud.mjs --spec "$crud_spec" --env secret --check
```

第一条打印资源名、目标文件和注册信息。第二条生成 `*Api.ts` 和 `*DapiContract.ts`，第三条核对文件内容。将声明、生成文件和手写适配器一起纳入项目版本控制。调整声明后若提示 `Output differs`，可用 `--out "$(mktemp -d)" --write` 输出新版本，对照打印的路径审阅差异，再更新项目里的生成文件。手写适配器放在生成目录之外。

## 4. 按调用端开放动作

同一生成器可多次运行。`--env` 选择声明中同名的 profile，固化资源名、字段和权限。项目只需生成实际使用的端。

| 目标端 | 配置与验证要点 |
|---|---|
| `secret` | 固定要求登录和 `permission:secretadmin`。该端具有平台级数据范围，逐表声明动作和字段。 |
| `admin` | 为启用的每个动作配置项目已有的权限键。用 `scope` 指定服务端计算的门店、组织或其他归属键。 |
| `user` | 要求登录并配置 `scope`。例如以 `{"field":"siteuser_id","source":"siteuser"}` 将数据限定到当前用户。 |

需要完整 CRUD 时，省略 `actions`，填写 `read`、`create` 和 `update`。可写列从可读业务列中选择，创建时还要覆盖表中无默认值的必填列或由服务端补齐。删除使用软删除。若已有“被引用时禁止删除”等规则，通过 `writers` 调用已有领域方法。声明精确筛选用 `filters`，关联候选用 `relations`。完整配置示例、支持的列类型和写入适配器签名见[生成器参数与数据契约](../../../api-surface-crud/references/generator.md)。

## 5. 注册和验收

1. 按 CLI 打印的 `registryImport` 和 `exportName`，在项目 Dapi 注册表中增加具名导入、导出，并将该标识符加入 `DAPI_DEFINITIONS`。按目标项目 `package.json` 的实际命令更新运行时 manifest，执行契约绑定检查、API 类型检查及客户端契约构建。
2. 用两个权限或归属不同的账号调用接口。只读例子应允许机密管理员按 ID、部分名称和分页查询，普通管理员直接调用也应被拒绝。对有行范围的端，再验证按另一归属的 ID 查询和写入。对可写表，在开发环境验证创建、部分更新、软删除，以及旧 `expected_last_modified` 触发的冲突。
3. **项目需要数据表页面时**，将生成契约导出的 `*Resource` 加入受权的资源目录，机密管控台的目录和各动作均要求 `permission:secretadmin`。页面根据目录显示选表、可用筛选和行操作。外键候选从同端已登记的目标资源取得，用名称展示、用关联键提交；目录、菜单和直达请求均需验证权限。

需要参照完整接入时，可查看已有项目怎样用两份表声明和一个领域适配器实现素材标签 CRUD、组织查询与外键筛选。[jczc 已验证实例](../jczc-data-console/HANDOFF.md)
