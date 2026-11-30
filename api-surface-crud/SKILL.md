---
name: api-surface-crud
description: 设计、生成或审查按调用端隔离的数据 API。适用于用户端、日常管理端与机密管理员数据管控端的接口边界、权限和 CRUD 契约。为 Xstack Dapi 和 PostgreSQL Drizzle 表提供可复制的生成器。
---

# 分端 API 与数据表 CRUD

## 调用边界

- 先确定这次请求的业务身份。用户端使用 `*_user`，日常管理端使用 `*_admin`，机密管控台使用 `*_secret`。已有项目可保留已登记的等价端名，例如 `*_web`。为不同端分别声明入口、鉴权、可读可写字段和数据范围。同一账号拥有多个角色时，由所调用入口确定语义。
- 端内的后端实现也遵守隔离。共用分页、定价、库存和领域规则可以下沉到内部模块或 `*_tool`。`*_tool` 仅供服务端导入。服务端从会话及可信业务上下文确定身份和范围，所有入口和按 ID 的读写都要校验权限。
- 多门店回归至少覆盖同一账号在甲店有管理权、能以顾客身份在乙店下单、无法在管理端修改乙店商品。选择记录、读取详情和外键候选应遵守同一端的数据范围。
- 生成一张表前先盘点现有 API、实际业务写入路径、字段与主键。用资源声明登记各端开放的操作、字段和筛选条件。新字段经声明后进入接口。已有退款、关联检查、审计、版本维护、缓存失效等规则时，写入复用项目领域方法；只读资源只登记查询。登录凭据、密钥和摘要排除在管控台通用数据契约之外。

## 使用生成器

Xstack 项目可将 [generate-crud.mjs](scripts/generate-crud.mjs) 单文件复制到仓库的 `scripts/`。使用目标项目指定的 Node 版本和已安装的 API 工作区依赖。先读取目标仓库的开发约定，使用 [生成器参数与数据契约](references/generator.md) 编写资源声明。

```bash
node scripts/generate-crud.mjs --project . --list
node scripts/generate-crud.mjs --project . --spec resources/product.json --env secret
node scripts/generate-crud.mjs --project . --spec resources/product.json --env secret --write
node scripts/generate-crud.mjs --project . --spec resources/product.json --env secret --check
```

`--env` 是生成时的固定目标。一个资源的默认操作为 `list/create/update/delete`；详情由同范围的 `list({id})` 获取。生成器输出契约、处理函数和同源的字段描述。按 CLI 打印的导入路径把选定资源接入项目既有 Dapi 注册表，再验证契约构建、权限、数据范围和业务写入。

在其他技术栈使用同样的 API 约束，沿用项目自己的 ORM、鉴权和路由。前端页面实现由工作区的 UI 约定负责。
