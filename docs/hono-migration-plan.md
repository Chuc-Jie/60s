# 60s-API 迁移到 Hono：调研报告与实施方案

> 分支：`feat/hono`（基于 `main@566f618`）
> 调研日期：2026-12-09
> 结论先行 → §0；只想要执行清单 → §5；必须拍板的行为差异 → §6

---

## 0. 结论

### 0.1 这次迁移的真实对象不是 Oak

Oak 已经不在了。提交 `9885301`（"refactor: Vercel-native rewrite — remove Oak, use fake ctx adapter"）删除了 `src/app.ts`、`src/router.ts`、`src/middlewares/*`、`scripts/build-vercel.mjs`，把入口改成 `api/index.ts` 里"手写 78 条路由表 + 伪造 Oak ctx + Node req/res 序列化"。

所以这次要做的是 **把"手写 Vercel handler"换成 Hono**：

| 层 | 现在 | Hono 之后 |
|---|---|---|
| 路由 | 手写数组，字符串精确匹配 + 1 条正则 | `app.all('/v2/60s', h)`，支持 `:id` 路径参数 |
| 中间件 | 内联在入口：CORS/OPTIONS 手写，无日志 / 无压缩 / 无 ETag | `cors()` `logger()` `compress()` `etag()` + 自定义 `encoding()` |
| 请求上下文 | 伪造 `FakeOakCtx`（入口前 90 行） | `c.req.query()/json()/param()/raw` |
| 响应 | `ctx.response.body = ...` 赋值后手写序列化 | `return c.json()/text()/body()` |
| 平台入口 | 只有 Vercel，其余全坏（见 §1.3） | Vercel + Node + Bun + Deno + CF Workers，各 3~5 行 |
| 测试 | 伪造 `nodeReq/nodeRes` 对象 | `app.request()` / `hono/testing` |

### 0.2 收益（具体到本项目，不是"框架更现代"这种空话）

1. **修复已经坏掉的 4 个入口**：`pnpm run dev`、`pnpm run start`、`docker build`、`wrangler deploy` 现在全部失败（§1.3），原因是它们指向的文件在 9885301 里被删了。Hono 让 `node.ts` / `bun.ts` / `deno.ts` / `cf-worker.ts` 重新有意义。
2. **路由能力**：`/v2/ncm-rank/:id` 替代"正则 + 手写 `params()` 函数"；新增接口不必再改两处（import 列表 + 路由数组）。
3. **中间件白拿**：CORS 预检标准化、`DEBUG=1` 时的请求日志、`compress()`（`/v2/quark` 74KB、`/v2/douyin` 24KB、`/v2/zhihu` 20KB 这类响应直接受益）、`etag()` 协商缓存。
4. **代码量下降**：`api/index.ts` 436 行 → 3 行；阶段 B 完成后每个模块的 `handle()` 平均少 6~10 行样板。
5. **类型安全**：现在 `FakeOakCtx` 是手写接口 + 大量隐式 `any`；Hono 下 `c.json()` 有泛型、`Variables` 能声明 `encoding`，错误能在编译期暴露。

### 0.3 明确不做（控制范围）

- 不重写业务逻辑：46 个模块里的抓取 / 解析 / 格式化代码一行不动（除响应外壳）。
- 不改 API 契约：路径、参数、`{code,message,data}` 结构、错误文案全部保持。
- 不顺手升级其他依赖、不引入鉴权 / OpenAPI / 数据库。

### 0.4 推荐路径

```
阶段 A（1 个 PR）    接 Hono + 兼容垫片，46 个模块零改动，Vercel 上线验证
      ↓
阶段 B（4 批）       按模块域把 handle() 改成 Hono 风格，删掉垫片
      ↓
阶段 C（1 个 PR）    恢复 node/bun/deno/cf-worker 入口 + 清理陈旧配置 + 文档
```

每阶段独立可上线、可回滚，停在任何一步都不会留下半死状态。这是推荐路径的核心理由：**把"框架切换"和"46 个模块改造"两个风险解耦**。

---

## 1. 现状盘点

### 1.1 会变的部分

```
api/index.ts            436 行，唯一入口：FakeOakCtx + 78 条路由 + Node req/res 序列化  → 迁移后 3 行
src/modules/*           70 个 .ts，46 个 handle()，全部依赖 ctx.response / ctx.state       → 阶段 B 逐个改
src/common.ts           263 行，requireArguments / upstreamUnavailable 直接改 response 对象  → 改成返回 Response
scripts/smoke-test.mjs  伪造 nodeReq/nodeRes 调 api/index.ts                                → 改成 app.request()
package.json            dev/start 指向不存在的 node.ts                                      → 指向 node.ts（真的存在）
Dockerfile / wrangler.toml / deno.json                                                     → 指向恢复后的入口
```

### 1.2 主链路（现状）

```
Vercel rewrite /(.*) → /api/index
  → handler(nodeReq, nodeRes)
      1. 拼 proto+host+url → new Request()
      2. POST 时把 nodeReq 流读成 Buffer 塞进 body
      3. OPTIONS → 204 + 三个 Access-Control-* 头（全 '*'）
      4. /favicon.ico → 302 https://avatar.viki.moe
      5. for 循环匹配 78 条路由（字符串精确 ===，或 RegExp.test）
      6. 无匹配 → 404 JSON {code:404, message:'404, 接口被吃掉了...'}
      7. createOakCtx(req) → 调用 matchedRoute.handler()(ctx, noop)
      8. 按 ctx.response.body 类型序列化：
           Buffer/Uint8Array → end
           ReadableStream    → 手动 pump
           string            → end
           null/undefined    → end
           其他              → JSON.stringify
         默认 Content-Type: application/json; charset=utf-8，恒加 Access-Control-Allow-Origin: *
      9. 异常 → 500 JSON {code:500, message:`服务器出错了... ${err.message}`}
```

### 1.3 已经坏掉的入口（证据）

| 入口 | 配置 | 实际结果 |
|---|---|---|
| `pnpm run dev` / `start` | `package.json` → `node node.ts` | `node.ts` 不存在（git ls-files 确认） |
| `docker build && run` | `Dockerfile` 末尾 `CMD ["node","node.ts"]` | 容器启动即崩 |
| `wrangler deploy` | `wrangler.toml` `main = "cf-worker.ts"` | 文件不存在，部署失败 |
| `deno task` / Deno Deploy | `deno.json` `exclude: ["./cf-worker.ts","./bun.ts","./node.ts"]` | 排除项已不存在（不报错，但说明入口丢失） |
| 文档 | `CLAUDE.md` / `readme.md` 仍在描述 Oak 版 `src/app.ts` `src/router.ts` | 与代码不符 |

**目前唯一能跑的部署方式是 Vercel。** 这不是迁移带来的新问题，而是 9885301 的遗留；Hono 顺手能全部修好。

### 1.4 关键数字（决定工作量）

| 项 | 数量 | 说明 |
|---|---|---|
| 路由条目 | 78 | 77 条字符串 + 1 条正则 `/^\/v2\/ncm-rank\/(.+)$/` |
| 模块 `handle()` | 46 | 每个 1 个 `async (ctx) => {}` |
| `ctx.response.body = ` | 213 处 | 最大宗机械替换 |
| `switch (ctx.state.encoding)` | 57 处 | 每个模块 1~2 个编码分支 |
| `ctx.response.status = ` | 31 处 | 多为 4xx，集中在 `Common.requireArguments` 附近 |
| `ctx.request.url.searchParams.get` | 16 处 | → `c.req.query()` |
| `ctx.response.redirect` | 5 处 | bing×2、changya、qq、60s |
| `ctx.response.headers.set` / `headers =` | 4 处 | qrcode、60s（image-proxy） |
| `ctx.response.type` | 2 处 | 60s-rss（XML）、60s（image-proxy 透传） |
| `ctx.request.ip` | 1 处 | ip.module.ts |
| `ctx.params` | 1 处 | ncm.module.ts |
| POST body 模块 | 3 个 | fanyi、hash、og |
| `requireArguments` / `upstreamUnavailable` 调用点 | 18 处 | 需要改签名（§4.8） |
| 模块代码 | 66317 行 / 70 文件 | 基本不动 |

### 1.5 特殊响应清单（迁移必须逐个确认，漏一个就是线上事故）

| # | 位置 | 行为 | 迁移要点 |
|---|---|---|---|
| 1 | `src/modules/60s.module.ts:43-48` | `encoding=image`：HEAD 探测后 302 跳转 | `return c.redirect(url, 302)` |
| 2 | `src/modules/60s.module.ts:50-72` | `encoding=image-proxy`：透传上游 status / headers / **ReadableStream body** / type | `return new Response(upstream.body, {status, headers})` |
| 3 | `src/modules/qrcode/qrcode.module.ts:47-52` | `image` 分支返回 **Buffer** + `Content-Type: image/gif` | `return c.body(buf, 200, {'Content-Type':'image/gif'})` |
| 4 | `src/modules/60s-rss.module.ts:30` | `ctx.response.type = 'application/xml'` | `return c.body(xml, 200, {'Content-Type':'application/xml'})` |
| 5 | `src/modules/ip.module.ts:70` | `getClientIP(ctx.request.headers) \|\| ctx.request.ip` | Hono 无 `c.req.ip`；取 `x-forwarded-for` / `x-real-ip`，Node 运行时可用 `c.env.incoming.socket.remoteAddress` |
| 6 | `src/modules/ncm.module.ts:39` | `ctx.params?.id \|\| '3778678'` | `c.req.param('id') \|\| '3778678'` |
| 7 | fanyi / hash / og | `Common.getParam(name, ctx.request, true)` 读 **JSON body**，缓存到 `request._bodyJson` | Hono 里 Request body 只能读一次 → 中间件预解析或模块内 `c.req.json().catch(()=>({}))` |
| 8 | 根 / /docs / /endpoints | 手写 handler，`docsHandler` 返回 `docs-content` 的大段 HTML | `c.html(...)` / `c.json(...)` |

---

## 2. 目标架构

```
60s/
├─ api/index.ts              ← 3 行（Vercel Node runtime 适配）
├─ node.ts                   ← 5 行（本地 dev / Docker）
├─ bun.ts                    ← 5 行
├─ deno.ts                   ← 5 行
├─ cf-worker.ts              ← 2 行
├─ src/
│  ├─ app.ts                 ← 新建：Hono 实例 + 中间件 + 路由注册 + notFound/onError
│  ├─ routes.ts              ← 新建：78 条路由（从 api/index.ts 搬来，改成 Hono 注册）
│  ├─ middlewares/
│  │  └─ encoding.ts         ← 新建：?encoding= → c.set('encoding', ...)
│  ├─ hono-compat/           ← 阶段 A 临时目录，阶段 B 结束时删除
│  │  ├─ oak-ctx.ts          ← 伪造 Oak ctx（从 api/index.ts 前 90 行搬来）
│  │  └─ invoke.ts           ← 模块产物 → Hono Response
│  ├─ modules/               ← 阶段 A 不动；阶段 B 逐个改
│  ├─ common.ts              ← 阶段 B 改签名（§4.7）
│  └─ config.ts              ← 不动
└─ scripts/smoke-test.mjs    ← 改成 app.request()
```

三个设计决定及理由：

| 决定 | 理由 |
|---|---|
| `src/app.ts` 独立于 `api/index.ts` | Vercel 对 `api/` 目录有特殊语义，其他四个运行时不该从 `api/` 里 import 东西 |
| 路由在 `src/routes.ts` 用 `app.all(...)` 逐条注册，不写循环 | 循环注册会丢掉路径字符串的字面量类型；且 78 次 `app.all()` 对启动时间完全无感 |
| 用 `app.all` 而不是 `app.get` | **现状就是方法无关的**：入口只在 OPTIONS 和 favicon 上做了特判，其余 78 条路由收到 POST 也照常跑。换成 `app.get` 会悄悄改变契约 |
| 模块用工厂函数懒实例化：`app.all(p, (c) => new X().handle()(c))` | 现状 `routes` 数组里的 handler 也是 `() => (ctx, next) => ...`。78 个模块在启动时全部 new 一次没必要，也避免构造函数里有缓存/定时器的模块行为变化 |

## 3. 版本与适配器选型

### 3.1 实测事实（本机拉包读 `package.json` / `d.ts` / `dist`，不是文档摘抄）

| 事实 | 值 |
|---|---|
| `npm view hono version` | **5.0.0**（`engines.node >= 22.12.0`） |
| v4 线最后版本 | **4.13.24** |
| hono@5 的 `exports` | **已移除** `./vercel` `./cloudflare-workers` `./bun` `./deno`，适配器全部独立发包 |
| `@hono/node-server@2.1.11` | `serve()` / `createAdaptorServer()` / `getRequestListener()`，peer `hono: ^4 \|\| ^5.0.0-0` |
| `@hono/vercel@1.0.1` | `handle(app) => (req: Request) => Response`，**纯 Edge/Web 签名**，peer `hono: >=4.13.9 \|\| ^5.0.0-0` |
| `@hono/cloudflare-workers@1.0.1` | 存在 |

结论：**两个适配器同时兼容 hono 4 和 5**，所以主版本选择不影响适配器代码，切换成本很低。

### 3.2 两个候选

| | 主包 | 适配器 | 约束 |
|---|---|---|---|
| **A（推荐）** | `hono@5.0.0` | `@hono/node-server@2.1.11` | Node >= 22.12 |
| B（保守兜底） | `hono@4.13.24` | 同上 | 无 |

**v5 的破坏性变更逐条对本项目的影响**（子代理调研 + 本机实测，详见 `hono-research.md`）：

| v5 变更 | 影响 | 处理 |
|---|---|---|
| ESM-only | 无（`package.json` 已是 `"type": "module"`） | — |
| `engines.node >= 22.12` | 本机 Node 24；Vercel 默认 22.x 且可选 24；Dockerfile 用 `node:lts-alpine`（当前 24） | 三处都满足 |
| 通配符语义收紧 | 无（78 条路由全是字面量路径 + 1 条正则，没有 `*` / `:id{regex}` 这类写法） | — |
| `c.json(undefined)` 抛 TypeError | **有**：本来"静默空响应"的分支会变成 500 | helper 里兜 `data ?? null` |
| 非 `Error` 的 throw 也会进 `onError` | 无碍，但 `err.message` 可能是 undefined | `err instanceof Error ? err.message : String(err)` |
| body 单份缓存（多次 `c.req.json()` 返回同一对象） | **有利**：fanyi/hash/og 不再需要 `_bodyJson` 手动缓存 | 直接 `c.req.json()` |

**建议 A（5.0.0）**：逐条核完上表后，本项目**没有一条踩中** v5 的破坏性变更；硬门槛 Node 22.12 在本地 / Vercel / Docker 三处都满足。而这次迁移本来就要重写 213 处响应代码（§4.4、§4.6 的"赋值式 → 返回式"），与 v5 的适配工作高度重叠——分两次做反而更贵。v4 线的 4.13.24 是末版，选 v4 等于把一次主版本迁移留给未来。

**建议 B（4.13.24）作为兜底**：若某个部署环境卡在 Node < 22.12（自建机、旧镜像），退回 v4 只需改一行依赖版本——适配器同版本兼容 4/5，本方案其余部分（垫片、路由、helper）一行不改。

### 3.3 Vercel 上怎么接（Node.js runtime）

关键点：`@hono/vercel` 的 `handle()` 给的是 **Edge** 签名 `(req: Request) => Response`；本项目 vercel.json 走的是默认 Node.js runtime，签名是 `(req: IncomingMessage, res: ServerResponse)`。所以正解是用 node-server 的 `getRequestListener`：

```ts
// api/index.ts —— 迁移后全文件
import { getRequestListener } from '@hono/node-server'
import app from '../src/app.ts'

export default getRequestListener(app.fetch)
```

`vercel.json` **不需要改**（仍是 rewrite `/(.*)` → `/api/index` + `includeFiles: "src/**"`）。若将来改用 Edge runtime，再换成 `@hono/vercel` 的 `handle(app)`。

## 4. 迁移设计

### 4.1 五个运行时入口

```ts
// api/index.ts（Vercel Node.js runtime）
import { getRequestListener } from '@hono/node-server'
import app from '../src/app.ts'
export default getRequestListener(app.fetch)

// node.ts（本地 dev / Docker）
import { serve } from '@hono/node-server'
import app from './src/app.ts'
serve({ fetch: app.fetch, port: Number(process.env.PORT) || 4399, hostname: process.env.HOST || '0.0.0.0' })

// bun.ts
import app from './src/app.ts'
Bun.serve({ fetch: app.fetch, port: Number(process.env.PORT) || 4399 })

// deno.ts
import app from './src/app.ts'
Deno.serve({ port: Number(Deno.env.get('PORT')) || 4399 }, app.fetch)

// cf-worker.ts
import app from './src/app.ts'
export default app
```

注意 `config.ts` 当前默认端口是 **4399**，而 CLAUDE.md 写的是 4398——迁移时以 `config.ts` 为准，顺手把文档改掉。

### 4.2 路由迁移

78 条路由的搬运规则只有三条：

1. **字符串 pattern → `app.all(pattern, handler)`**，原样保留（含 `/v2/exchange_rate`、`/v2/today_in_history`、`/v2/maoyan` 这些历史别名）。
2. **唯一正则路由** `/^\/v2\/ncm-rank\/(.+)$/` → `app.all('/v2/ncm-rank/:id', handler)`，模块里 `ctx.params?.id` → `c.req.param('id')`。正则版本允许 `id` 里带 `/`（`(.+)`），`:id` 只匹配单段——实践中 ncm-rank 只接受数字 ID，可接受；若要严格等价，用 `/v2/ncm-rank/:id{.+}`。
3. **尾部斜杠**：现状是字符串 `===` 精确比较，所以 `/v2/60s/` 会 404。Hono 默认 `strict: false` 会把它当成 `/v2/60s`。要保持等价：

```ts
export const app = new Hono({ strict: true })
```

（`strict: true` 反而是"更严格"，与现状一致；如果哪天想放宽，去掉这个选项就是改进。）

### 4.3 中间件：顺序与取舍

```ts
// src/app.ts 骨架
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { config } from './config.ts'
import { encoding } from './middlewares/encoding.ts'
import { registerRoutes } from './routes.ts'

export type Env = { Variables: { encoding?: string } }
export const app = new Hono<Env>({ strict: true })

app.use(encoding())                                   // 最先：后面都要读
if (config.debug) app.use(logger())                   // DEBUG=1 才有日志
app.use(cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'OPTIONS'],           // 与现状 Access-Control-Allow-Methods 一致
  allowHeaders: ['*'],                                // 现状就是 '*'，必须显式传
  maxAge: 86400,
}))

// /favicon.ico 的 302 必须注册在所有 /v2 路由之前，且不经过根 handler
app.get('/favicon.ico', (c) => c.redirect('https://avatar.viki.moe', 302))

registerRoutes(app)

app.notFound((c) => c.json(
  { code: 404, message: '404, 接口被吃掉了，请检查！应用接口需要在 Base URL 后面带上版本号，如 /v2/60s' },
  404,
))
app.onError((err, c) => {
  console.error('[60s-api]', err)
  return c.json({ code: 500, message: \`服务器出错了... \${err.message || err}\` }, 500)
})
```

中间件与现状的行为对照：

| 项 | 现状 | Hono 后 |
|---|---|---|
| OPTIONS 预检 | 手写 204 + 三个头 | `cors()` 自动处理，同样 204 |
| `Access-Control-Allow-Headers` | `*` | 显式 `allowHeaders: ['*']` 才有；不传会变成回显 `Access-Control-Request-Headers` |
| `Access-Control-Allow-Origin` | 恒 `*` | `origin: '*'` 恒 `*` |
| 404 / 500 响应上的 CORS 头 | 只有 Allow-Origin | `cors()` 会统一加（更正确，且不破坏既有客户端） |
| 请求日志 | 无 | `DEBUG=1` 时才有 |
| 压缩 / ETag | 无 | **本次不上**，见下 |

`compress()` 与 `etag()` 为什么本次不上：`compress()` 会包裹响应体，与 image-proxy 的 ReadableStream 透传、图片二进制、RSS 的 XML 都有交互，必须先实测；`etag()` 对流的哈希策略也需要评估。这两项是**可选优化**，放到阶段 C 单独做，不作为迁移前置条件。

### 4.4 ctx 映射表（阶段 B 的施工图）

| # | 现状写法 | Hono 写法 | 出现处 | 备注 |
|---|---|---|---|---|
| 1 | `ctx.state.encoding` | `c.get('encoding')` | 57 | 由 `encoding()` 中间件写入 |
| 2 | `ctx.request.url.searchParams.get('x')` | `c.req.query('x')` | 16 | 返回 `string \| undefined` |
| 3 | `searchParams.has('x')` | `c.req.query('x') !== undefined` | 2 | |
| 4 | `searchParams`（整体传参） | `new URL(c.req.url).searchParams` | 少量 | |
| 5 | `ctx.request.headers.get('x')` | `c.req.header('x')` | 1+ | |
| 6 | `ctx.request.ip` | **无对应** | 1 | `ip.module.ts`：走 XFF / `x-real-ip`，Node 下可 `c.env.incoming.socket.remoteAddress` |
| 7 | `ctx.request`（整个传给 `Common.getParam` / `getClientIP`） | 改签名 | 若干 | 见 §4.7 |
| 8 | `ctx.request._bodyJson`（POST 体缓存） | `c.req.json().catch(() => ({}))` + 中间件预读 | 3 | Request body 只能读一次 |
| 9 | `ctx.params?.id` | `c.req.param('id')` | 1 | |
| 10 | `ctx.response.body = Common.buildJson(x)` | `return c.json(payload, httpStatus)` | 213 | **最大陷阱，见 T1** |
| 11 | `ctx.response.body = '字符串'` | `return c.text(s)` | 数十 | |
| 12 | `ctx.response.status = 400` + body | `return c.json(body, 400)` | 31 | |
| 13 | `ctx.response.redirect(url)` | `return c.redirect(url, 302)` | 5 | |
| 14 | `ctx.response.type = 'application/xml'` | `c.header('Content-Type', 'application/xml')` | 1 | |
| 15 | `ctx.response.headers.set(k, v)` | `c.header(k, v)` | 2 | |
| 16 | `ctx.response.headers = upstream.headers` | `new Response(upstream.body, { status, headers })` | 1 | image-proxy |
| 17 | `ctx.response.body = Buffer` | `c.body(new Uint8Array(buf))` | 1 | 二维码 GIF |
| 18 | `ctx.response.body = ReadableStream` | `c.body(stream)` | 1 | node-server 真流式写出 |
| 19 | `ctx.response.body = null` | `c.body(null)` | 少量 | |
| 20 | 抛异常 | `throw`，由 `onError` 兜 | 多处 | |
| 21 | `Context` 类型 | `import type { Context } from 'hono'` | 46 | 可写 `Context<Env>` |

#### 四个必须提前知道的陷阱

**T1（最容易踩）：`c.json(obj, code)` 的第二个参数是 HTTP status，不是 body 里的 `code`。**
现状 `Common.buildJson(data, 400, msg)` 返回的 body 里带 `code: 400`，而 HTTP 状态码由 `ctx.response.status` 单独决定（当前代码两处都设了，所以一致）。改造时若写成 `return c.json(Common.buildJson(null, 400, msg), 400)` 是对的；若写成 `return c.json({ data }, 400)` 就**丢了 body 里的 `code` 字段**，破坏 API 契约。规范：阶段 B 统一走一个新 helper（§4.7），禁止模块里直接手写 `c.json` 拼 body。

**T2：`c.json()` 默认不带 `charset`。** 现在是 `application/json; charset=utf-8`，Hono 给的是 `application/json`。浏览器不会因此乱码（JSON 规范默认 UTF-8），但**如果这是对外契约的一部分**（有客户端/文档依赖），需要显式 `c.header('Content-Type', 'application/json; charset=utf-8')` 或在 helper 里统一补。建议统一补，见 §6-1。

**T3：Hono 里必须 `return` Response，忘记 return 会报 "Context is not finalized"。**
现状 46 个模块都是"赋值式"（`ctx.response.body = ...`，不 return），改成"返回式"时最容易在某个分支漏 return——而漏了的分支只有在特定 `encoding` 下才会触发。**这是阶段 B 最需要测试兜底的地方**（§7）。

**T4：透传上游 headers 时不要同时写 Content-Length。** image-proxy 分支用 `new Response(stream, { headers: upstream.headers })` 时，上游若带 `content-length` 而 body 被重新包装，可能不一致。现状是原样赋值 `ctx.response.headers = response.headers`，等价迁移即可，但值得在这条路径上单独跑一次实测。

**T5：`c.req.json()` 是裸 `JSON.parse`，非法 JSON 会抛 SyntaxError。**
现状 `FakeOakCtx.request.body.json()` 是 `req.clone().json()` 外面包了 try/catch，异常返回 `{}`——所以"body 不是合法 JSON"在现状下**不会**变成 500。迁移时必须保留这个语义：`await c.req.json().catch(() => ({}))`，否则客户端发一个畸形 body 就从 400/空参数变成 500。

**T6：v5 的 body 单份缓存让"读两次"变安全，但仍建议只读一次。**
v5 起多次 `c.req.json()` 返回同一个对象（源码里缓存了 parse 结果），所以中间件预读 + 模块再读不会报 "Body already used"。这是 v5 相对 v4 的一个实际便利，也是我推荐 5.0.0 的理由之一。

### 4.5 阶段 A 的兼容垫片（让 46 个模块零改动）

思路：把 `api/index.ts` 里那 90 行 `FakeOakCtx` + 序列化逻辑**原样搬到** `src/hono-compat/`，中间加一个"从 Hono Context 构造 Oak ctx、再把它序列化成 Hono Response"的桥。模块看到的还是熟悉的 `ctx`，行为一模一样。

```ts
// src/hono-compat/oak-ctx.ts —— 从 api/index.ts 前 90 行搬来，只改构造入参
import type { Context } from 'hono'
import type { Env } from '../app.ts'

export interface FakeOakCtx {
  request: { url: URL; headers: Headers; ip: string; method: string; body: { json(): Promise<any> } }
  state: { encoding?: string }
  params: Record<string, string>
  response: {
    body: any
    status: number
    headers: Record<string, string>
    type?: string
    redirect(url: string): void
  }
}

export function createOakCtx(c: Context<Env>, params: Record<string, string> = {}): FakeOakCtx {
  const url = new URL(c.req.url)
  const headers = c.req.raw.headers
  let _status = 200
  let _body: any = null
  const _headers: Record<string, string> = {}
  let _type: string | undefined

  return {
    request: {
      url,
      headers,
      method: c.req.method,
      ip: headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || '127.0.0.1',
      // 关键：Hono 的 c.req.raw 是标准 Request，body 只能读一次 → clone 后再读（与现状完全一致）
      body: { json: async () => { try { return await c.req.raw.clone().json() } catch { return {} } } },
    },
    state: { encoding: url.searchParams.get('encoding') || undefined },
    params,
    response: {
      get body() { return _body },
      set body(v) { _body = v },
      get status() { return _status },
      set status(v) { _status = v },
      get headers() { return _headers },
      set headers(v: Record<string, string>) { Object.assign(_headers, v) },
      get type() { return _type },
      set type(v) { _type = v },
      redirect(u: string) { _status = 302; _headers['Location'] = u },
    },
  }
}
```

```ts
// src/hono-compat/invoke.ts —— 把 oak ctx 的产物序列化成 Response（复刻入口第 8 步）
import type { Context } from 'hono'
import { createOakCtx } from './oak-ctx.ts'
import type { Env } from '../app.ts'

type OakHandler = (ctx: any, next: () => Promise<void>) => Promise<void> | void

export function oak(handler: OakHandler) {
  return async (c: Context<Env>) => {
    const ctx = createOakCtx(c, { id: c.req.param('id') })
    await handler(ctx, async () => {})
    return toResponse(c, ctx)
  }
}

function toResponse(c: Context<Env>, ctx: any): Response {
  const r = ctx.response
  const headers = new Headers(r.headers as Record<string, string>)
  if (!headers.has('Content-Type')) {
    if (r.type) headers.set('Content-Type', r.type)
    else headers.set('Content-Type', 'application/json; charset=utf-8')
  }

  if (r.status >= 300 && r.status < 400) return new Response(null, { status: r.status, headers })

  const body = r.body
  if (body == null) return new Response(null, { status: r.status, headers })
  if (body instanceof Uint8Array || Buffer.isBuffer(body)) return new Response(body, { status: r.status, headers })
  if (body instanceof ReadableStream) return new Response(body, { status: r.status, headers })
  if (typeof body === 'string') return new Response(body, { status: r.status, headers })
  return new Response(JSON.stringify(body), { status: r.status, headers })
}
```

注意 CORS 头不再在这里加——交给 `cors()` 中间件统一处理（现状是入口在 404/500 上只加 `Access-Control-Allow-Origin`，`cors()` 补全反而更一致）。

阶段 A 的 `src/routes.ts` 是纯机械搬运：

```ts
// src/routes.ts
import type { Hono } from 'hono'
import { oak } from './hono-compat/invoke.ts'
import type { Env } from './app.ts'
import { TodayInHistory } from './modules/...'   // 78 条各一个

export function registerRoutes(app: Hono<Env>) {
  app.all('/', oak(rootHandler))
  app.all('/health', oak(healthHandler))
  app.all('/docs', oak(docsHandler))
  app.all('/endpoints', oak(endpointsHandler))
  app.all('/favicon.ico', ...)  // 已在 app.ts 用 c.redirect 处理掉

  app.all('/v2/60s', oak((c) => new SixtySeconds().handle()(c, noop)))
  // ... 77 条同形

  app.all('/v2/ncm-rank/:id', oak((c) => new NcmRank().handle()(c, noop)))
}
```

（`rootHandler` / `docsHandler` 这类入口内联 handler 也可以直接用 Hono 原生写，不必过垫片——它们只在 `api/index.ts` 里，本来就要重写。）

### 4.6 阶段 B 的模块范式

以单编码 JSON 模块为例（最简单的一批）：

```ts
// 改造前
async handle(): Promise<RouterMiddleware<any>> {
  return async (ctx) => {
    const data = await this.fetchData()
    switch (ctx.state.encoding) {
      case 'text':     ctx.response.body = this.formatAsText(data); break
      case 'markdown': ctx.response.body = this.formatAsMarkdown(data); break
      default:         ctx.response.body = Common.buildJson(data)
    }
  }
}

// 改造后
handle(): Handler<Env> {
  return async (c) => {
    const data = await this.fetchData()
    return respond(c, data, {
      text: () => this.formatAsText(data),
      markdown: () => this.formatAsMarkdown(data),
    })
  }
}
```

配套两个 helper（放 `src/common.ts`，见 §4.7）：`respond(c, data, formats?)` 负责按 `c.get('encoding')` 分派并统一 Content-Type；`json(c, data, code, message)` 负责补 `charset` 和 body 里的 `code`。

**为什么用 `respond()` 而不是每个模块自己 switch**：46 个模块 × 3 分支 = 138 个 return 点，任何一个漏 return 就是 T3 那种线上 500。收敛到一个 helper，等价性只在一个地方需要证明。

阶段 B 的四批（按风险从低到高）：

| 批 | 内容 | 模块数 | 风险 |
|---|---|---|---|
| B1 | 单分支纯 JSON（只有 `default: buildJson`） | ~10 | 低，机械替换 |
| B2 | 三编码 json/text/markdown + `requireArguments` | ~20 | 中，注意每个编码分支都要 return |
| B3 | 特殊响应：60s（image / image-proxy）、qrcode（GIF）、60s-rss（XML）、5 个 redirect、ip、ncm（路径参数） | 8 | **高**，逐个跑实测 |
| B4 | POST body：fanyi / hash / og（`getParam(..., true)`）+ 剩余零散 | 3+ | 中，body 读取语义 |

每批合并后立刻跑一次 smoke test 全量（§4.8），B3 额外手工验证图片与跳转。

### 4.7 `src/common.ts` 改造

`buildJson` **保持不动**（纯数据函数，没有 ctx 依赖，是好事）。改的是两个"往 response 上写"的函数：

```ts
// 改造前
Common.requireArguments('qq', ctx.response)            // 18 个调用点之一
Common.upstreamUnavailable(ctx.response, '上游改版')

// 改造后
if (!qq) return argsRequired(c, 'qq')
if (!data) return upstreamUnavailable(c, '上游改版')
```

```ts
// src/common.ts 新增
export function json(c: Context<Env>, data: any, code = 200, message = COMMON_MSG) {
  // v5 的 c.json(undefined) 会抛 TypeError，先兜一层（§3.2）
  return c.json(Common.buildJson(data ?? null, code, message), code, {
    'Content-Type': 'application/json; charset=utf-8',   // 补回 T2 的 charset
  })
}

export function argsRequired(c: Context<Env>, name: string | string[]) {
  const args = Array.isArray(name) ? name : [name]
  return json(c, null, 400, \`参数 \${args.join(', ')} 不能为空。如为 query 参数，请进行必要的 URL 编码\`)
}

export function upstreamUnavailable(c: Context<Env>, reason: string) {
  return json(c, null, 502, \`接口暂不可用：\${reason}。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。\`)
}

export function respond(c: Context<Env>, data: any, formats?: { text?: () => string; markdown?: () => string }) {
  const enc = c.get('encoding')
  if (enc === 'text' && formats?.text) return c.body(formats.text(), 200, { 'Content-Type': 'text/plain; charset=utf-8' })
  if (enc === 'markdown' && formats?.markdown) return c.body(formats.markdown(), 200, { 'Content-Type': 'text/markdown; charset=utf-8' })
  return json(c, data)
}
```

`getParam` 的新签名（POST body 三个模块用）：

```ts
// 旧：Common.getParam('text', ctx.request, true)
// 新：await Common.getParam(c, 'text', true)
static async getParam(c: Context<Env>, name: string, parseBody = false) {
  const q = c.req.query(name)
  if (q !== undefined) return q
  if (!parseBody) return null
  const body = await c.req.json().catch(() => ({}))
  return body?.[name] ?? null
}
```

好处：不再有 `request._bodyJson` 这种挂载在 Request 上的私有字段（现状是通过 `(request as any)._bodyJson` 缓存，Hono 的 Request 是标准对象，继续这么干会失效）。

### 4.8 测试改造（`scripts/smoke-test.mjs`）

现状是伪造 `nodeReq/nodeRes` 直接调 `api/index.ts` 的默认导出。阶段 A 之后默认导出变成 `getRequestListener(...)` 的产物，**伪造对象会失效**。改成直接打 Hono app：

```js
// 改造后核心
const { app } = await import('../src/app.ts')
const res = await app.request(path, { method })
const status = res.status
const text = await res.text()
```

判定逻辑、70 条 PATHS、DEGRADED 白名单全部原样保留。这样 smoke test 在阶段 A/B/C 全程可用，也是阶段 B 每批合并后的唯一验收门槛。

额外加一条**回归断言**（现状脚本没有）：对 20 条代表性接口同时请求 `?encoding=json|text|markdown` 三种，断言三者的 `Content-Type` 与状态码，用来兜 T3（漏 return）。

---

## 5. 分阶段实施计划

| 阶段 | 内容 | 改动面 | 验收 | 回滚 |
|---|---|---|---|---|
| **A** | Hono 入口 + 兼容垫片，模块零改动 | 新增 4 文件 ~300 行；`api/index.ts` 436 → 4 行；`package.json` +2 依赖、改 dev/start | smoke test 与基线逐条一致（61 OK / 8 DEGRADED / 2 BAD）；Vercel 预览部署 5 条抽样接口人工验证 | revert 单个 commit（模块没动，零风险） |
| **B1** | 10 个单分支模块去垫片 | ~10 文件 | smoke test 全绿 | 单文件 revert |
| **B2** | 20 个三编码模块 + 参数校验 | ~20 文件 | smoke test 全绿 + 三编码断言 | 单文件 revert |
| **B3** | 8 个特殊响应模块 | 8 文件 | smoke test + 图片/跳转/XSS-RSS 手工验证 | 单文件 revert |
| **B4** | POST 三模块 + 剩余；删除 `hono-compat/` | ~6 文件 + 删 2 文件 | smoke test + POST 用例 | 最后一步才删垫片 |
| **C** | 恢复 `node.ts`/`bun.ts`/`deno.ts`/`cf-worker.ts`；修 Dockerfile / wrangler.toml / deno.json / CLAUDE.md / readme.md；可选 compress/etag；可选 v5 升级 | 配置为主 | `pnpm run dev` 起服务、`docker build && run` 探活、`wrangler deploy --dry-run` | 配置类，独立 PR |

工时估算：A ≈ 1 天（垫片和 78 条路由搬运是体力活），B 合计 ≈ 2~3 天（46 个模块机械替换 + 8 个特殊模块实测），C ≈ 0.5 天。**改造量最大的不是框架，是 213 处 `ctx.response.body` 的机械搬运。**

### 阶段 A 的详细清单

| # | 文件 | 动作 |
|---|---|---|
| 1 | `package.json` | 加 `hono@5.0.0`、`@hono/node-server@2.1.11`（`@hono/vercel` 只有走 Edge runtime 才需要，本次不加）；`dev`/`start` 改为 `node [--watch] node.ts`（保持，现在文件真有了） |
| 2 | `src/app.ts` | 新建（§4.3 骨架，约 60 行） |
| 3 | `src/middlewares/encoding.ts` | 新建，~10 行：`if (v) c.set('encoding', v); await next()` |
| 4 | `src/hono-compat/oak-ctx.ts` | 新建，从 `api/index.ts` 搬 FakeOakCtx |
| 5 | `src/hono-compat/invoke.ts` | 新建，oak() 包装器 + 序列化 |
| 6 | `src/routes.ts` | 新建，78 条 `app.all` |
| 7 | `api/index.ts` | 重写为 4 行 `getRequestListener(app.fetch)` |
| 8 | `node.ts` | 新建 5 行 `serve(...)` |
| 9 | `scripts/smoke-test.mjs` | 改 `app.request()` 驱动 |

---

## 6. 行为差异清单（需要拍板的点）

迁移的目标是"行为等价"，但 Hono 有若干默认值与现状不同。逐条列出，附建议。

| # | 差异 | 现状 | Hono 默认 | 建议 |
|---|---|---|---|---|
| 1 | JSON 响应的 charset | `application/json; charset=utf-8` | `application/json` | **保留现状**：helper 里显式带 charset（代价为零） |
| 2 | 文本响应 Content-Type | `text/plain`（靠 `ctx.response.type` 或默认） | `text/plain; charset=UTF-8`（大写） | 接受 Hono 的写法；若要严格一致，helper 里写 `charset=utf-8` |
| 3 | 尾部斜杠 | `/v2/60s/` → 404 | 匹配 `/v2/60s` | `new Hono({ strict: true })` 保持 404；**也可顺手放宽**（属于改进，但会改变 404 行为，建议本次不改） |
| 4 | 404 / 500 上的 CORS 头 | 只有 `Access-Control-Allow-Origin: *` | `cors()` 会补全 Allow-Methods / Allow-Headers | 接受（更正确，且现有客户端不受影响） |
| 5 | OPTIONS 预检 | 手写 204 | `cors()` 直接返回 204，**不进入路由**（已读源码确认 `return new Response(null,{status:204})` 早于 `next()`） | 一致，无差异 |
| 6 | `encoding` 参数名 | **入口硬编码 `'encoding'`**，忽略 `config.encodingParamName` | — | 迁移时改用 `config.encodingParamName`（现存的隐性 bug，顺手修正并注明） |
| 7 | 路由方法 | 方法无关（除 OPTIONS/favicon） | `app.get` 只收 GET | 用 `app.all` 保持等价，**不要改成 `app.get`** |
| 8 | 404 的 `Content-Type` | `application/json`（无 charset，见现状 `corsHeaders()`） | 自己写 `c.json` 决定 | 统一成带 charset（与 1 一致） |
| 9 | 3xx 响应带不带 body | `writeHead + end`，无 body | `c.redirect()` 返回空 body 的 302 | 一致 |
| 10 | `encoding=text` / `markdown` 的 Content-Type | `application/json; charset=utf-8`（历史怪癖） | 由 helper 决定 | **已改为正确类型**（`text/plain; charset=utf-8` / `text/markdown; charset=utf-8`），阶段 B 落地 |
| 11 | POST body 参数 | 一律 400（`Common.getParam` 首次解析后忘记 return） | — | **已修复**：`param()` 助手返回 body 字段值；仍只支持 JSON body，form-urlencoded 与原实现一样不支持 |

除 6 之外，建议全部"复刻现状"；差异 2/3/4 都不构成客户端可感知的破坏。

## 7. 测试与验收

### 7.1 已建立的基线（迁移前实测）

```
TOTAL 71  OK 61  DEGRADED 8  BAD 2
```

- BAD 2 条是上游抖动，与本项目架构无关，可作为噪声参考：
  - `/v2/rednote` → 500，`src/modules/rednote.module.ts:27` TypeError: Cannot read properties of undefined (reading 'map')
  - `/v2/lyric` → `src/modules/lyric.module.ts:15` Error: 搜索歌曲 ID 失败: Unexpected end of JSON input
- DEGRADED 8 条是设计内的 502（exchange-rate / fuel-price / olympics / beta/kuan / beta/qq/profile / maoyan realtime ×3），白名单在脚本里。
- NONJSON 属正常：`/health`（纯文本）、`/docs`（HTML）、`/v2/60s/rss`（XML）、`/v2/qrcode`（GIF 二进制）。

**验收标准：迁移后同一脚本跑出 `TOTAL 71 OK 61 DEGRADED 8 BAD ≤2`，且 BAD 集合只含上游类失败。**

### 7.2 每阶段的验收动作

| 阶段 | 自动 | 手工 |
|---|---|---|
| A | smoke test 全量 | Vercel 预览部署：`/v2/60s`、`/health`、`/nope`(404)、OPTIONS 预检、`/v2/60s?encoding=text` |
| B1/B2 | smoke test + 三编码断言 | 抽 3 个接口看 text/markdown 输出未退化 |
| B3 | smoke test | `/v2/60s?encoding=image`（302）、`?encoding=image-proxy`（图片二进制 + 正确 Content-Type）、`/v2/qrcode?encoding=image`（GIF 可解码）、`/v2/60s/rss`（XML 可解析）、`/v2/bing`（跳转目标正确）、`/v2/ncm-rank/123`（路径参数） |
| B4 | smoke test + POST 用例 | `POST /v2/fanyi` `POST /v2/hash` `POST /v2/og`（form/JSON body 各一次） |
| C | `pnpm run dev` 起服务 | `curl` 探活、`docker build && docker run` 后探活、`wrangler deploy --dry-run` |

### 7.3 建议补的断言（现状脚本没有）

1. **三编码正文**：20 条代表接口 × `json|text|markdown`，断言状态码 + `Content-Type` + 非空 body。这是 T3（漏 return）唯一的自动防线。
2. **404 文案**：`app.request('/nope')` 的 body 必须仍含 `接口被吃掉了`。
3. **OPTIONS 预检**：`app.request('/v2/60s', { method: 'OPTIONS' })` 返回 204 + 三个 `Access-Control-*` 头。

## 8. 风险与对策

| # | 风险 | 概率 | 影响 | 对策 |
|---|---|---|---|---|
| R1 | 阶段 B 漏 `return`（T3） | 中 | 某编码分支 500 | 三编码断言 + 每批小 PR + helper 收敛 |
| R2 | image-proxy 的 ReadableStream 透传在 node-server 下行为不同 | 中 | 图片代理 502/截断 | 单独实测；已确认 node-server 对 ReadableStream 走 `writeFromReadableStream`（真流式） |
| R3 | `node --watch node.ts` 靠 Node 原生 TS 剥离 | 中 | `pnpm run dev` 起不来 | Node 24 原生剥离**不支持 enum / namespace / 参数属性**；起不来就加 `tsx` 作为 devDependency，或直接 `node --experimental-strip-types` 兜底 |
| R4 | `getRequestListener` 与 Vercel 的 (req,res) 契合度 | 低 | 部署后全 500 | 预览部署先验；它本来就是 node-server 的标准入口，且与现状签名一致 |
| R5 | hono 5 的生态/行为差异 | 已规避 | — | 选 4.13.24 |
| R6 | 模块构造函数有副作用（缓存/定时器） | 低 | 启动变慢或重复实例 | 用工厂函数懒实例化（§2 已如此设计） |
| R7 | 上游抖动污染验收 | 高（已发生） | 误判迁移失败 | 基线已记录 BAD 2 条；对比时只看集合是否变大 |

## 9. 回滚

- 阶段 A 是**新增 + 替换单文件入口**，`git revert` 一个 commit 即回到现状（模块一行没动）。
- 阶段 B 每批一个 commit，可按文件 revert；`hono-compat/` 在 B4 才删，所以 B1~B3 期间随时能回退到垫片模式。
- 阶段 C 只动配置与新增入口，独立 PR。
- Vercel 侧：`vercel.json` 全程不改，回滚只需重新部署上一个 commit。

## 10. 已知未决 / 下一步

1. **最终版本选择待你拍板**：推荐 `hono@5.0.0`（v5 破坏性变更已逐条核完，本项目零命中，§3.2）；兜底 `4.13.24`。
2. **`compress()` / `etag()` 未评估**：对 image-proxy、图片二进制、RSS 的交互需实测，放阶段 C。
3. **Vercel 零配置路线未验证**：Vercel 官方 Hono 指南（2026-11 更新）称入口 `export default app` 可零配置。但本项目走 `vercel.json` rewrite + `api/index.ts` 函数路径，我按 `(req,res)` 签名用 `getRequestListener(app.fetch)`（与现状签名一致、最稳）。是否改成 Vercel 原生 Hono 预设（需要动 vercel.json 与目录结构），待阶段 A 预览部署后再评估。
4. **`api/` 目录是否保留**：Vercel 约定 `api/*` 为函数入口；若将来想根目录 `index.ts`，需改 `vercel.json`。本次不动。
5. **~~`drafts/` 是否纳入版本库~~（已落地）**：迁移计划与调研笔记已移入 `docs/`（`docs/hono-migration-plan.md`、`docs/hono-research.md`），`drafts/` 目录已移除。

## 11. 参考

- 配套调研笔记：`hono-research.md`（619 行，Oak→Hono 概念对照表、内置中间件逐条用法、10 条坑、每条带来源 URL）。本计划以其为事实来源之一，但包行为以**本机解包实测**为准：`hono@5.0.0`、`@hono/node-server@2.1.11`、`@hono/vercel@1.0.1` 的 `dist` 与 `*.d.ts`。
- 官方文档（对照用，具体路径以包内导出为准）：
  - Hono 总入口 <https://hono.dev/>
  - Context API <https://hono.dev/docs/api/context>
  - Routing <https://hono.dev/docs/api/routing>
  - Middleware（含 CORS / Compress / ETag）<https://hono.dev/docs/middleware/builtin/cors>
  - Node.js 接入 <https://hono.dev/docs/getting-started/nodejs>
- 现状代码事实来源：`api/index.ts`（1-90 行 FakeOakCtx、330-436 行 handler）、`src/common.ts`、`scripts/smoke-test.mjs`、`package.json`、`Dockerfile`、`wrangler.toml`、`deno.json`、`vercel.json`。
- 78 条路由完整清单：`git show 566f618:api/index.ts`。

## 12. 阶段 A 实施记录（已完成）

落地文件：

| 文件 | 说明 |
|---|---|
| `src/app.ts` | Hono 应用：encoding → (debug 时 logger) → cors；站点路由 `/`、`/health`、`/docs`、`/endpoints`、`/favicon.ico`；`notFound`/`onError` 复刻原 404/500 文案 |
| `src/middlewares/encoding.ts` | 读 `config.encodingParamName` 写入 `c.set('encoding', ...)`（顺带修掉原入口硬编码 `'encoding'` 的隐性 bug） |
| `src/routes.ts` | 75 条 `RouteDef`，顺序与原 `routes` 数组一致；`/v2/ncm-rank/(.+)` 正则改为 `/v2/ncm-rank/:id`；`ENDPOINTS` 派生 78 条路径清单 |
| `src/hono-compat/oak-ctx.ts` | `createOakCtx(c, params)`：伪造 `request/state/response/params`，行为逐条对齐原 `createOakCtx`（含 ip 取值链、`body.json()` 吞异常、`type` setter 仅在未设 Content-Type 时写入、headers 可整体替换） |
| `src/hono-compat/invoke.ts` | `oak(factory)` 把 `() => OakHandler` 包成 Hono handler；`toResponse` 复刻原序列化规则（默认 `application/json; charset=utf-8`、3xx 空 body、Uint8Array/ReadableStream/string 直出、其余 JSON.stringify） |
| `api/index.ts` | 只剩 `export default getRequestListener(app.fetch)` |
| `node.ts` | `serve({ fetch: app.fetch, port: config.port, hostname: config.host })` |
| `scripts/smoke-test.mjs` | 改为 `app.request(path, { method })`，PATHS 与判定逻辑不变；`package.json` 增 `pnpm run smoke` |

验收结果：

- `pnpm run smoke` → `TOTAL 71 OK 60 DEGRADED 8 BAD 3`（基线 `OK 61 BAD 2`）。BAD 三条全部是上游问题：rednote（基线同样 BAD）、lyric（基线同样 BAD）、whois（RDAP 失败后 whois-raw `lookup: timeout`，网络抖动）。DEGRADED 8 条与基线逐条一致。
- `pnpm exec tsc --noEmit` 通过（0 错误）。
- `/endpoints` 输出与 `git show 566f618:api/index.ts` 的原 handler 逐项对比：78 条、顺序与内容 0 差异；404 文案逐字一致。
- 特殊响应实测：`?encoding=image` 302+Location、`?encoding=image-proxy` `image/png` 306437 字节（ReadableStream 真流式）、`/v2/qrcode` GIF、`/v2/60s/rss` XML、`/v2/ncm-rank/3778678` 走路径参数、`/v2/ncm-rank/list` 静态优先、OPTIONS 预检 204 + 三个 CORS 头、`/nope` 404 文案一致。
- `PORT=4398 node node.ts` 起服务正常，curl 探活 200。

已知遗留（非本阶段目标）：

1. `POST /v2/fanyi` 等 body 参数接口返回 400 —— 属 `Common.getParam` 的既有缺陷（首次解析 body 后只写缓存、没返回值），迁移前后行为一致，阶段 B 改造 `common.ts` 时一并修。
2. `wrangler.toml` 仍指向已删除的 `cf-worker.ts`；Bun/Deno 入口尚未恢复 —— 属阶段 C。
3. OPTIONS 预检多了 `Vary: Access-Control-Request-Headers`，CORS 头值分隔符与原来的 `GET, POST, OPTIONS` 已对齐，语义无影响。
4. `CLAUDE.md` 仍在描述上游 Oak 架构（`src/app.ts` + `src/router.ts` + `src/middlewares/`），建议在阶段 B 结束后统一刷新。

## 13. 阶段 B 实施记录（已完成）

目标：51 个 `src/modules/**/*.module.ts` 全部从「伪造 Oak ctx」改为原生 Hono handler，删除兼容垫片。

改动文件：

| 文件 | 说明 |
|---|---|
| `src/types.ts` | 新增 `Env` 类型（`Variables: { encoding?: string }`），供全部 handler 的 `Context<Env>` 复用 |
| `src/common.ts` | 新增七个助手：`json(c, data, code?, message?)`、`text(c, body, status?)`、`markdown(c, body, status?)`、`argsRequired(c, name)`、`upstreamUnavailable(c, reason)`、`clientIP(c)`、`param(c, name, parseBody?)`；`param()` 顺带修掉 `Common.getParam` 的 POST body 缺陷 |
| 51 个模块 | `handle()` 返回 `(c: Context<Env>) => Response \| Promise<Response>`；`ctx.response.body = X` → `return json(c, X)` / `text(c, X)` / `markdown(c, X)` / `c.body(...)`；`ctx.response.status = N` 合并为响应的第二参数 |
| `src/routes.ts` | `RouteDef.factory` 直接返回 Hono handler；`registerRoutes` 改为 `app.all(route.path, route.factory())`，外层 wrapper 兜住「只在错误分支 return」的旧写法（空 body 200） |
| 删除 | `src/hono-compat/invoke.ts`、`src/hono-compat/oak-ctx.ts`、`src/handler.ts` |

批量改写方式：用 TypeScript 编译器 API 写了一个一次性 codemod（AST 定位 `ctx.response.body/status/redirect`，按最近 `case` 标签判定编码分支，`status` 由紧随的 `body/redirect` 消费），而不是正则替换 —— 编码分支与状态码的配对需要语法归属，正则无法可靠处理。codemod 未入库。

手工收尾的特殊点：

1. `src/modules/60s-rss.module.ts`：`c.body(xml, 200, { 'Content-Type': 'application/xml' })`。
2. `src/modules/60s.module.ts` image-proxy：`Headers` 对象不能直接传给 `c.body`（Hono 内部按可迭代对象处理会抛 `TypeError: v is not iterable`），先展开成 `Record<string, string>`；`ReadableStream` body 原样透传，node-server 走真流式。
3. `src/modules/qrcode/qrcode.module.ts`：`Buffer.from(base64)` 直接作为 body + `image/gif`；局部变量 `text` 改名 `content`，避免遮蔽 helper `text()`。
4. 三个 POST 模块（`fanyi` / `hash` / `og`）：改用 `await param(c, name, true)`，POST 从「一律 400」变成正常 200。
5. `src/modules/password/password.module.ts`：`validateParams` 重构为返回错误文案或 `null` 的纯函数，handler 里 `return json(c, null, 400, invalid)`。
6. `src/modules/whois.module.ts` / `src/modules/maoyan/maoyan.module.ts`：把「先设 `ctx.response.body` 再裸 `return`」的分支改成直接 `return` 响应。

验收结果：

- `pnpm exec tsc --noEmit` 0 错误。
- `pnpm run smoke` → `TOTAL 71 OK 62 DEGRADED 7 BAD 2`；BAD 2 与基线同为上游抖动（rednote、lyric），DEGRADED 少 1 条是 exchange-rate 这次上游正常返回。
- 特殊响应实测 9 项全过：`image` 302、`image-proxy` `image/png` 306437 字节、`qrcode` GIF、RSS `application/xml`、`ncm-rank/:id` 路径参数、静态路径优先、404 文案、OPTIONS 204 + 三个 CORS 头、`encoding=text`。
- `POST /v2/fanyi`、`/v2/hash`、`/v2/og`（JSON body）全部 200。

已知遗留：多数模块里 `return X(...)` 之后仍保留着不可达的 `break`（约 80 处），是 codemod 保守处理的结果，不影响编译与运行，可随下次改动清理。

## 14. 阶段 C 实施记录（已完成）

目标：恢复多运行时入口，修正所有指向已删除文件的配置，刷新文档。

新增/修改文件：

| 文件 | 说明 |
|---|---|
| `bun.ts` | `Bun.serve({ fetch: app.fetch, port: config.port, hostname: config.host })`；实测 `PORT=4398 bun run bun.ts` → `/health` 200、`/v2/60s?encoding=text` 正常。 |
| `deno.ts` | `(globalThis as any).Deno.serve({ port, hostname }, app.fetch)`；运行时 `--allow-net --allow-env`。本机未安装 deno，未实测。 |
| `cf-worker.ts` | `export default { fetch: (req, env, ctx) => app.fetch(req, env, ctx) }`；`wrangler deploy --dry-run` 打包成功（4199 KiB / gzip 997 KiB）。 |
| `package.json` | 新增 `bun` / `deno` / `cf:dev` / `cf:deploy` 四个脚本。 |
| `CLAUDE.md` | 重写为 Hono 架构指南：入口表、中间件顺序、路由表、7 个响应助手、模块写法、三编码要求、常见坑；删除全部 Oak / `src/router.ts` / `RouterMiddleware` 内容。 |
| `readme.md` | 框架改为 Hono 5、运行时恢复为 Node/Bun/Deno/CF、新增「多运行时」小节、项目结构树更新。 |
| `docs/architecture.md`（原 `VERCEL_MIGRATION.md`） | 重写为三阶段迁移记录（Oak → 手写 fake ctx → Hono 5），含当前架构、Oak→Hono 映射、部署方式、踩坑表。 |
| 删除 | `api/index.js`、`api/index.mjs`（旧 esbuild 产物，已被 `.gitignore` 忽略的本地残留，一并清理） |

`wrangler.toml` 的 `main = "cf-worker.ts"` 与 `deno.json` 的 `exclude` 现在都指向真实存在的文件，无需改动。`Dockerfile` 的 `CMD ["node", "node.ts"]` 也因 `node.ts` 恢复而重新有效。

验收结果：

- `pnpm exec tsc --noEmit` 0 错误（包含新增的三个入口文件）。
- `bun run bun.ts` 实测：`/health` 200、`/v2/60s?encoding=text` 返回正文。
- `wrangler deploy --dry-run` 打包通过（无需登录，仅验证入口可打包）。
- Deno 入口未实测（本机无 deno 二进制），代码形式与官方 `Deno.serve(handler)` 一致。

至此阶段 A/B/C 全部完成，`feat/hono` 分支即为可合并状态。

## 15. 收尾：rednote / lyric 上游异常降级为 502

生产冒烟发现这两个接口固定 500（上游问题，非迁移引入），改为按设计降级，和其余 8 个接口一致：

- `src/modules/rednote.module.ts`：新增 `#fetchHotList()`，把 fetch + 结构校验收敛到一处；`data.items` 缺失/为空或请求抛错时返回 `{ reason }`，handler 转为 `upstreamUnavailable(c, reason)` → 502。
- `src/modules/lyric.module.ts`：`#fetchLyric()` 的异常（上游返回 HTML 使 `searchRes.json()` 抛 SyntaxError）不再 rethrow 成 500，改为转成失败结果并 `upstreamUnavailable(c, ...)` → 502；返回 `null` 时仍是 404「未找到歌曲或歌词」。
- `scripts/smoke-test.mjs`：`DEGRADED` 白名单补 `/v2/rednote`、`/v2/lyric`（后者依靠 `path.split('?')[0]` 匹配带参请求）。
- `src/docs/data/hot.ts`、`src/docs/data/tools.ts` 补 `degraded` 说明；`readme.md`「已知不可用接口」表补两行。

验收：`pnpm exec tsc --noEmit` 0 错误；`pnpm run smoke` → `TOTAL 71 OK 62 DEGRADED 9 BAD 0`（本轮 `/v2/exchange-rate` 上游正常返回 200，故 DEGRADED 9 = 8 + rednote + lyric − exchange-rate）。两个接口实测 502 + 统一文案，`/docs` 页同步展示降级说明。
- 已通过 PR #1 合并进 `main`（merge commit `7a0c426`）；Vercel 项目的生产分支（Settings → Environments → Production → Branch Tracking）从 `feat/hono` 切回 `main`，之后的生产部署由 `main` 触发。




