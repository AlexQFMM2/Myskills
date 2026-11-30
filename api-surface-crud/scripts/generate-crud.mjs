#!/usr/bin/env node
// Standalone Xstack / Drizzle generator. Loads dependencies from the target project.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join, relative, resolve } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const help = `node generate-crud.mjs --project DIR --list
node generate-crud.mjs --project DIR --spec FILE --env user|admin|secret [--write | --check] [--out DIR]

Default: validate and preview. --write creates files. --check verifies existing output.
--out uses a separate output root, with the same apps/api/src/domain layout.
The project supplies tsx and drizzle-orm. No database connection is required.`
const actions = ['list', 'create', 'update', 'delete']
const surfaces = ['user', 'admin', 'secret']
const base = ['id', 'is_active', 'last_modified']
const quote = JSON.stringify
const identifier = /^[A-Za-z_][A-Za-z0-9_]*$/u
const domainModule = /^domain\/(?:[A-Za-z0-9_]+\/)+[A-Za-z0-9_]+\.ts$/u
function ensure(test, message) {
  if (!test) throw new Error(message)
}
function keys(value, allowed, where) {
  ensure(value && typeof value === 'object' && !Array.isArray(value), `Expected object: ${where}`)
  for (const key of Object.keys(value)) ensure(allowed.includes(key), `Unknown ${where} option: ${key}`)
}
function fieldList(value, allowed, name) {
  ensure(Array.isArray(value) && new Set(value).size === value.length, `Expected unique array: ${name}`)
  for (const field of value) ensure(allowed.includes(field), `Unsupported ${name}: ${field}`)
  return value
}

async function models(project) {
  const api = join(project, 'apps/api')
  const require = createRequire(join(api, 'package.json'))
  const { getTableColumns, getTableName, is } = require('drizzle-orm')
  const { PgTable } = require('drizzle-orm/pg-core')
  const { tsImport } = require('tsx/esm/api')
  const schema = await tsImport(pathToFileURL(join(api, 'src/db/schema/index.ts')).href, import.meta.url)
  return Object.entries(schema).filter(([, table]) => is(table, PgTable)).map(([symbol, table]) => ({
    symbol,
    name: getTableName(table),
    columns: getTableColumns(table),
  }))
}

function scalar(column) {
  if (column.enumValues?.length) return `z.enum(${quote(column.enumValues)})`
  switch (column.columnType) {
    case 'PgUUID': return 'z.uuid()'
    case 'PgVarchar': return column.length ? `z.string().max(${column.length})` : 'z.string()'
    case 'PgText': return 'z.string()'
    case 'PgSerial':
    case 'PgInteger':
    case 'PgSmallInt': return 'z.number().int()'
    case 'PgDoublePrecision':
    case 'PgReal': return 'z.number()'
    case 'PgBoolean': return 'z.boolean()'
    case 'PgTimestamp': return 'z.iso.datetime({ offset: true })'
    default: return undefined
  }
}

function prepare(spec, env, tables) {
  keys(spec, ['table', 'title', 'labels', 'profiles'], 'spec')
  keys(spec.profiles, surfaces, 'profiles')
  ensure(typeof spec.title === 'string' && spec.title.trim(), 'Expected table title')
  const model = tables.find(table => table.name === spec.table)
  ensure(model && /^xmd[a-z0-9]+(?:_[a-z0-9]+)+$/u.test(model.name) && identifier.test(model.symbol), `Unsupported table: ${spec.table}`)
  const { columns } = model
  const fields = Object.keys(columns).filter(key => identifier.test(key) && scalar(columns[key]))
  ensure(columns.id?.primary && columns.id.dataType === 'number' && columns.is_active?.columnType === 'PgBoolean' &&
    columns.last_modified?.columnType === 'PgTimestamp' && columns.last_modified.precision === 3 && columns.last_modified.notNull, 'Expected a numeric primary id, boolean is_active and millisecond last_modified timestamp')
  const p = spec.profiles[env]
  keys(p, ['read', 'create', 'update', 'search', 'filters', 'relations', 'scope', 'permissions', 'actions', 'writers'], `profiles.${env}`)
  const enabled = fieldList(p.actions ?? actions, actions, 'actions')
  ensure(enabled.includes('list'), 'Table console requires list')
  const read = [...new Set([...base, ...fieldList(p.read, fields, 'read')])]
  const writableFields = read.filter(key => ![...base, 'uuid', 'created'].includes(key) &&
    !columns[key].generated && !columns[key].generatedIdentity && columns[key].dataType !== 'date')
  const create = fieldList(p.create ?? [], writableFields, 'create')
  const update = fieldList(p.update ?? [], writableFields, 'update')
  ensure(!enabled.includes('update') || update.length, 'Choose at least one editable field')
  const search = fieldList(p.search ?? [], read.filter(k => ['PgText', 'PgVarchar'].includes(columns[k].columnType)), 'search')
  const filters = fieldList(p.filters ?? [], read.filter(k => !base.includes(k) && columns[k].dataType !== 'date'), 'filters')
  keys(spec.labels ?? {}, Object.keys(columns), 'labels')
  for (const label of Object.values(spec.labels ?? {})) ensure(typeof label === 'string' && label.trim(), 'Invalid field label')
  const relations = p.relations ?? {}
  keys(relations, filters, 'relations')
  for (const [key, relation] of Object.entries(relations)) {
    keys(relation, ['table', 'value', 'label', 'filters'], key)
    const target = tables.find(item => item.name === relation.table)
    const targetKey = target?.columns[relation.value]
    const sameType = targetKey && (targetKey.columnType === columns[key].columnType ||
      (targetKey.primary && targetKey.dataType === 'number' && columns[key].dataType === 'number'))
    ensure(target?.columns[relation.label]?.dataType === 'string' && sameType, `Invalid lookup for ${key}`)
    keys(relation.filters ?? {}, Object.keys(target.columns), 'lookup filters')
    for (const [field, value] of Object.entries(relation.filters ?? {})) {
      const valueType = typeof value
      ensure(valueType === target.columns[field].dataType, `Invalid lookup filter: ${field}`)
    }
  }
  const scope = p.scope
  if (env === 'secret') {
    ensure(scope === undefined && p.permissions === undefined, 'secret always requires permission:secretadmin and has platform scope')
  } else {
    keys(scope, ['field', 'source', 'module', 'export'], 'scope')
    ensure(fields.includes(scope.field) && ['string', 'number'].includes(columns[scope.field].dataType) &&
      !create.includes(scope.field) && !update.includes(scope.field), 'Scope field must be server-owned')
    if (scope.source === 'siteuser') {
      ensure(columns[scope.field].dataType === 'number', 'siteuser scope requires numeric field')
    } else {
      ensure(scope.source === 'resolver' && domainModule.test(scope.module) &&
        typeof scope.export === 'string' && identifier.test(scope.export), 'Use a trusted resolver in src/domain')
    }
    if (env === 'admin' || p.permissions) {
      keys(p.permissions, enabled, 'permissions')
      for (const action of enabled) ensure(/^permission:[a-z0-9_:]+$/u.test(p.permissions[action] ?? ''), `Missing permission for ${action}`)
    }
  }
  const writers = p.writers ?? {}
  keys(writers, enabled.filter(a => a !== 'list'), 'writers')
  for (const hook of Object.values(writers)) {
    keys(hook, ['module', 'export'], 'writer')
    ensure(domainModule.test(hook.module) && typeof hook.export === 'string' && identifier.test(hook.export), 'Invalid writer module or export')
  }
  if (enabled.includes('create') && !writers.create) {
    for (const [key, col] of Object.entries(columns)) {
      if (col.notNull && !col.hasDefault && !col.generated && !col.generatedIdentity) {
        ensure(create.includes(key) || scope?.field === key, `Create requires ${key}; use a business handler or expose list only`)
      }
    }
  }
  return { ...model, env, title: spec.title, labels: spec.labels ?? {}, read, create, update, search, filters, relations, scope, permissions: p.permissions, writers, enabled, resource: `${model.name}_${env}`, stem: `${model.symbol}Crud${env[0].toUpperCase()}${env.slice(1)}` }
}

function schemaFor(model, field, mode) {
  const col = model.columns[field]
  let result = scalar(col)
  if (!col.notNull) result += '.nullable()'
  if (mode === 'update' || (mode === 'create' && (!col.notNull || col.hasDefault))) result += '.optional()'
  return result
}
function shape(model, fields, mode) {
  return fields.map(field => `  ${field}: ${schemaFor(model, field, mode)},`).join('\n')
}
const header = '// Generated by generate-crud.mjs from the resource declaration.\n'
function contract(m) {
  const metadata = {
    resource: m.resource,
    table: m.name,
    title: m.title,
    env: m.env,
    actions: m.enabled,
    columns: m.read.map(key => ({ key, label: m.labels[key] ?? key, type: m.columns[key].columnType, nullable: !m.columns[key].notNull, ...(m.columns[key].enumValues?.length ? { choices: m.columns[key].enumValues } : {}) })),
    create: m.create,
    requiredOnCreate: m.create.filter(k => m.columns[k].notNull && !m.columns[k].hasDefault),
    update: m.update,
    search: m.search,
    filters: m.filters,
    relations: m.relations,
  }
  const blocks = [`import { z } from 'zod/v4'
import { defineDapiContract, postContract } from '../../../ddd/DapiContract.ts'

export const ${m.stem}Resource = ${JSON.stringify(metadata, null, 2)} as const

const row = z.strictObject({
${shape(m, m.read, 'read')}
})
const listRequest = z.strictObject({
  id: z.number().int().positive().optional(),
  is_active: z.boolean().default(true),
  limit: z.number().int().min(1).max(100).default(25),
  offset: z.number().int().min(0).default(0),${m.search.length ? '\n  keyword: z.string().trim().min(1).max(128).optional(),' : ''}
  filters: z.strictObject({
${m.filters.map(key => `    ${key}: ${scalar(m.columns[key])}.optional(),`).join('\n')}
  }).default({}),
})
const listResponse = z.object({ status: z.literal('success'), objects: z.array(row), total: z.number().int() })`]
  if (m.enabled.some(a => a !== 'list')) blocks.push("const objectResponse = z.object({ status: z.literal('success'), object: row })")
  if (m.enabled.includes('create')) {
    blocks.push(`const createRequest = z.strictObject({ data: z.strictObject({
${shape(m, m.create, 'create')}
}) })`)
  }
  for (const action of ['update', 'delete'].filter(a => m.enabled.includes(a))) {
    blocks.push(`const ${action}Request = z.strictObject({
  id: z.number().int().positive(),
  expected_last_modified: z.iso.datetime({ offset: true }),${action === 'update'
    ? `
  data: z.strictObject({
${shape(m, m.update, 'update')}
  }).refine(data => Object.keys(data).length > 0, '请选择要修改的字段'),`
    : ''}
})`)
  }
  blocks.push(`export const ${m.stem}DapiContract = defineDapiContract({
  resourceName: '${m.resource}',
  title: ${quote(m.title)},
  actions: {
${m.enabled.map((a) => {
  const permission = m.env === 'secret' ? 'permission:secretadmin' : m.permissions?.[a]
  return `    ${a}: postContract({
      request: ${a}Request,
      response: ${a === 'list' ? 'list' : 'object'}Response,${permission ? `\n      permissions: [${quote(permission)}] as const,` : ''}
    }),`
}).join('\n')}
  },
})`)
  return `${header + blocks.join('\n\n')}\n`
}

function domainWrite(action, scope) {
  const scoped = scope ? `eq(table.${scope.field}, actor.scope), ` : ''
  if (action === 'create') {
    return `context.runInTransaction(async () => {
      const created = await write_create({ ...event.data${scope ? `, ${scope.field}: actor.scope` : ''} }, context)
      const [row] = await context.db.select(selection).from(table)
        .where(and(${scoped}eq(table.id, created.id), eq(table.is_active, true)))
      if (!row) throw new DDDException('crud_scope', '保存结果超出当前数据范围')
      return row
    })`
  }
  return `context.runInTransaction(async () => {
      const expected = new Date(event.expected_last_modified)
      const [current] = await context.db.select(selection).from(table).where(and(
        ${scoped}eq(table.id, event.id), eq(table.last_modified, expected), eq(table.is_active, true),
      )).for('update')
      if (!current) throw new DDDException('crud_conflict', '记录不可用或已被修改，请刷新')
      await write_${action}(current, ${action === 'update' ? 'event.data, ' : ''}context)
      const [row] = await context.db.update(table).set({
        last_modified: sql\`greatest(\${table.last_modified}, clock_timestamp(), \${expected.toISOString()}::timestamptz + interval '1 millisecond')\`,
      }).where(and(${scoped}eq(table.id, current.id), eq(table.is_active, ${action !== 'delete'}))).returning(selection)
      if (!row) throw new DDDException('crud_scope', '保存结果不符合预期状态或数据范围')
      return row
    })`
}

function api(m) {
  const { scope } = m
  const mutable = m.enabled.some(a => a === 'update' || a === 'delete')
  const imports = ['and', 'count', 'desc', 'eq', ...(m.search.length ? ['ilike', 'or'] : []), ...(mutable ? ['sql'] : [])]
  const columns = m.read.map(k => `  ${k}: table.${k},`).join('\n')
  const dates = m.read.filter(k => m.columns[k].dataType === 'date').map((k) => {
    const expr = m.columns[k].notNull ? `row.${k}.toISOString()` : `row.${k}?.toISOString() ?? null`
    return `  ${k}: ${expr},`
  }).join('\n')
  const title = m.stem
  const scopeWhere = scope ? `eq(table.${scope.field}, actor.scope), ` : ''
  const parts = [`import type { ContextType } from '../../../ddd/ContextType.ts'
import { ${imports.join(', ')} } from 'drizzle-orm'
import { ${m.symbol} as table } from '../../../db/schema/index.ts'
import { defineDapi } from '../../../ddd/DDDApi.ts'
import { DDDException } from '../../../ddd/DDDException.ts'
import { ${title}DapiContract } from './${title}DapiContract.ts'${scope?.source === 'resolver' ? `\nimport { ${scope.export} as resolveScope } from '../../../${scope.module}'` : ''}${Object.entries(m.writers).map(([a, hook]) => `\nimport { ${hook.export} as write_${a} } from '../../../${hook.module}'`).join('')}

const selection = {
${columns}
}
type Row = Pick<typeof table.$inferSelect, keyof typeof selection>
const present = (row: Row) => ({
  ...row,
${dates}
})

async function authorize(context: ContextType${m.env === 'secret' || m.permissions ? `, action: keyof typeof ${title}DapiContract.actions` : ''}) {
  const actorId = await context.getSiteuserId()
  if (!actorId) throw new DDDException('authentication_required', '需要登录')${m.env === 'secret' || m.permissions
    ? `
  const [permission] = ${title}DapiContract.actions[action].permissions!
  if (!await context.checkPermissionKey(permission)) throw new DDDException('permission_denied', '没有此操作权限')`
    : ''}${scope
    ? `
  const scope = ${scope.source === 'siteuser' ? 'actorId' : 'await resolveScope(context)'}
  if (!scope) throw new DDDException('permission_denied', '缺少当前数据范围')
  return { actorId, scope }`
    : '\n  return { actorId }'}
}`]
  const auth = (a, needsActor = true) => `${needsActor ? 'const actor = ' : ''}await authorize(context${m.env === 'secret' || m.permissions ? `, '${a}'` : ''})`
  const conditions = m.filters.map(k => `      event.filters.${k} === undefined ? undefined : eq(table.${k}, event.filters.${k}),`).join('\n')
  const methods = [`  async list(event, context) {
    ${auth('list', Boolean(scope))}${m.search.length ? "\n    const pattern = event.keyword ? '%' + event.keyword.replace(/[\\\\%_]/gu, '\\\\$&') + '%' : undefined" : ''}
    const where = and(
      ${scopeWhere}eq(table.is_active, event.is_active),
      event.id === undefined ? undefined : eq(table.id, event.id),${m.search.length
        ? `
      pattern ? or(${m.search.map(k => `ilike(table.${k}, pattern)`).join(', ')}) : undefined,`
        : ''}
${conditions}
    )
    const rows = await context.db.select(selection).from(table).where(where)
      .orderBy(desc(table.id)).limit(event.limit).offset(event.offset)
    const [summary] = await context.db.select({ total: count() }).from(table).where(where)
    return context.returnSuccess({ objects: rows.map(present), total: summary!.total })
  },`]
  for (const a of m.enabled.filter(a => a !== 'list')) {
    const write = a === 'create'
      ? `context.db.insert(table).values({ ...event.data${scope ? `, ${scope.field}: actor.scope` : ''} })`
      : `context.db.update(table).set({
      ${a === 'update' ? '...event.data' : 'is_active: false'},
      last_modified: sql\`greatest(clock_timestamp(), \${table.last_modified} + interval '1 millisecond')\`,
    }).where(and(${scopeWhere}eq(table.id, event.id), eq(table.is_active, true),
      eq(table.last_modified, new Date(event.expected_last_modified))))`
    methods.push(`  async ${a}(event, context) {
    ${auth(a)}
    ${m.writers[a]
      ? `const row = await ${domainWrite(a, scope)}`
      : `const [row] = await ${write}.returning(selection)
    if (!row) throw new DDDException('crud_conflict', '记录不可用或已被修改，请刷新')`}
    context.log('table_crud', { resource: '${m.resource}', action: '${a}', actor: actor.actorId, id: row.id })
    return context.returnSuccess({ object: present(row) })
  },`)
  }
  parts.push(`export const ${title}Dapi = defineDapi(${title}DapiContract, {
${methods.join('\n')}
})`)
  return `${header + parts.join('\n\n')}\n`
}

function checkCollisions(domain, target, resource) {
  const marker = new RegExp(`resourceName\\s*:\\s*(['"\x60])${resource}\\1`, 'u')
  for (const entry of readdirSync(domain, { withFileTypes: true })) {
    const file = join(domain, entry.name)
    if (file === target) continue
    if (entry.isDirectory()) checkCollisions(file, target, resource)
    else if (/(?:Api|DapiContract)\.ts$/u.test(entry.name) && marker.test(readFileSync(file, 'utf8'))) {
      throw new Error(`Resource already exists: ${resource} in ${file}`)
    }
  }
}

// Use the same compiler compatibility shim as the target project's lint entry point.
async function formatForProject(project, folder, files) {
  const shim = join(project, 'scripts/register-eslint-typescript-classic.cjs')
  if (!existsSync(shim) || !existsSync(join(project, 'eslint.config.ts'))) return files
  // CLI generation uses the noninteractive lint rules, including when launched from an editor.
  process.env.CI = 'true'
  // The flat config resolves its ignore globs from the process working directory.
  process.chdir(project)
  const require = createRequire(join(project, 'package.json'))
  require(shim)
  const { ESLint } = require('eslint')
  const lint = new ESLint({ cwd: project, fix: true })
  const result = {}
  for (const [name, source] of Object.entries(files)) {
    const [report] = await lint.lintText(source, { filePath: join(project, folder, name) })
    ensure(!report.errorCount, report.messages.map(m => `${name}:${m.line} ${m.message}`).join('\n'))
    result[name] = report.output ?? source
  }
  return result
}

function publish(target, files, options) {
  const names = Object.keys(files)
  if (existsSync(target)) {
    ensure(readdirSync(target).length === names.length && names.every(n => existsSync(join(target, n)) && readFileSync(join(target, n), 'utf8') === files[n]), `Output differs: ${target}. Generate into an empty --out directory and review the diff.`)
    return 'up-to-date'
  }
  ensure(!options.check, `Missing output: ${target}`)
  if (!options.write) return 'preview'
  mkdirSync(dirname(target), { recursive: true })
  const stage = mkdtempSync(join(dirname(target), `.${basename(target)}-`))
  try {
    for (const [name, source] of Object.entries(files)) writeFileSync(join(stage, name), source)
    renameSync(stage, target)
  } finally { rmSync(stage, { recursive: true, force: true }) }
  return 'created'
}

async function main() {
  const { values: v } = parseArgs({ options: {
    project: { type: 'string', default: '.' },
    spec: { type: 'string' },
    env: { type: 'string' },
    list: { type: 'boolean' },
    write: { type: 'boolean' },
    check: { type: 'boolean' },
    out: { type: 'string' },
    help: { type: 'boolean' },
  } })
  if (v.help) return console.log(help)
  const project = resolve(v.project)
  ensure(!(v.write && v.check), 'Choose --write or --check')
  const tables = await models(project)
  if (v.list) return console.log(tables.map(t => t.name).sort().join('\n'))
  ensure(v.spec && surfaces.includes(v.env), help)
  const m = prepare(JSON.parse(readFileSync(v.spec, 'utf8')), v.env, tables)
  for (const hook of [m.scope, ...Object.values(m.writers)]) {
    if (hook?.module) ensure(existsSync(join(project, 'apps/api/src', hook.module)), `Missing project adapter: ${hook.module}`)
  }
  const domain = join(project, 'apps/api/src/domain')
  const folder = join('apps/api/src/domain', m.name.split('_')[0], `crud-${m.resource}`)
  checkCollisions(domain, join(project, folder), m.resource)
  const target = join(resolve(v.out ?? project), folder)
  const files = await formatForProject(project, folder, { [`${m.stem}Api.ts`]: api(m), [`${m.stem}DapiContract.ts`]: contract(m) })
  console.log(JSON.stringify({ status: publish(target, files, v), resource: m.resource, actions: m.enabled, files: Object.keys(files).map(n => join(target, n)), registryImport: `./${relative(domain, join(project, folder, `${m.stem}Api.ts`))}`, exportName: `${m.stem}Dapi`, metadata: `${m.stem}Resource` }, null, 2))
}
main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
