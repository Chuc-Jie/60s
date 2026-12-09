# Hono 迁移调研（面向 60s API / Oak 风格服务）

> 调研时间：2026-12-09。全部事实均标注来源 URL；抓取失败的页面在文末「抓取失败与替代源」中列出。
> 结论优先级：先版本与运行时结论，再 API 事实，最后 Oak → Hono 对照与坑。

---

## 0. 三条最重要的结论

1. **Hono 当前最新稳定版是 5.0.0**（`npm view hono version` → 5.0.0；dist-tags `latest=5.0.0`），v4 线最后版本 4.13.24。5.0.0 是 **ESM-only**、**要求 Node >= 22.12.0**、**零运行时依赖**（gzip ≈ 7.7 KB）。
2. **v5 把平台适配器全部拆成独立包**：主包 `hono@5.0.0` 的 exports 里已经没有 `hono/vercel`、`hono/bun`、`hono/deno`、`hono/cloudflare-workers`，改为 `@hono/vercel`、`@hono/bun`、`@hono/deno`、`@hono/cloudflare-workers`；其中 `@hono/vercel@1.0.1` 只导出 `handle(app) => (req: Request) => Response`（Web 标准签名，**没有** Node 版 handle），而 Vercel 官方对 Hono 的推荐做法根本不需要适配器：入口文件 `export default app` 即可零配置部署。
3. **迁移的核心心智变化**：Oak 是「改 `ctx.response.*`」的命令式风格，Hono 是「**handler 必须 return 一个 Response**」的函数式风格；状态传递从 `ctx.state` 变成 `c.set/c.get`（需 `Hono<{ Variables }>` 泛型才有类型）。

---

## 1. 版本现状

| 项目 | 值 | 来源 |
|---|---|---|
| npm dist-tags | `latest: 5.0.0`，`next: 5.0.0-rc.1`，`v4: 4.0.0-rc.4` | https://registry.npmjs.org/-/package/hono/dist-tags |
| 最新稳定版 | 5.0.0 | 同上 |
| v4 线最后版本 | 4.13.24（由 lead 本地 `npm view` 核对；registry 的 `v4` dist-tag 停留在 4.0.0-rc.4，**不要用它判断 v4 最新版**） | lead 核对 + 同上 |
| 模块格式 | `"type": "module"`，ESM-only（5.0 移除了 CJS 构建） | https://hono.dev/docs/guides/migrating-to-v5（raw: https://raw.githubusercontent.com/honojs/website/main/docs/guides/migrating-to-v5.md） |
| Node 要求 | `engines.node >= 22.12.0` | 同上 v5 迁移文档 + hono@5.0.0 package.json |
| 运行时依赖 | `dependencies: {}`（零依赖） | hono@5.0.0 package.json |
| 包体积 | bundlephobia `hono@5.0.0`：size 19,021 B / gzip 7,680 B / dependencyCount 0 | https://bundlephobia.com/package/hono@5.0.0 |
| 解包体积 | `dist.unpackedSize` 714,471 B（含全部路由/中间件/JSX） | hono@5.0.0 package.json |
| TypeScript | devDependency 为 `typescript ^6.0.3`；**使用方**需要 `moduleResolution` 为 `bundler`/`node16`/`nodenext`（`node`/node10 解析不了 `hono/cookie` 这类子路径） | https://hono.dev/docs/guides/migrating-to-v5 |

### 1.1 v4 → v5 的破坏性变更（迁移必读）

来源：https://hono.dev/docs/guides/migrating-to-v5

- **ESM 专用**：移除 CJS 构建。Node 22.12+ 支持 `require()` 加载 ESM，所以 `require('hono')` 仍可用；低于 22.12 不行。
- **Node 22.12+**（硬要求）。
- **TypeScript 解析模式**：`moduleResolution` 必须是 `bundler` | `node16` | `nodenext`。编译到 CJS 时用 `"module": "nodenext"`；用 `"node16"` 会得到 TS1479（CJS 文件 import ESM 包）。
- **适配器拆包**（旧 → 新）：
  | 旧导入 | v5 新包 |
  |---|---|
  | `hono/aws-lambda` | `@hono/aws-lambda` |
  | `hono/bun` | `@hono/bun` |
  | `hono/cloudflare-workers` | `@hono/cloudflare-workers` |
  | `hono/deno` | `@hono/deno` |
  | `hono/lambda-edge` | `@hono/lambda-edge` |
  | `hono/netlify` | `@hono/netlify` |
  | `hono/service-worker` | `@hono/service-worker` |
  | `hono/vercel` | `@hono/vercel`（README：`hono/vercel` deprecated，v5 移除） |
  | `hono/cloudflare-pages` | **移除，无替代**（CF Pages 现在就是 Workers，直接 `export default app`） |
  | `hono/adapter`（`env()`/`getRuntimeKey()`） | 保留 |
- **非 Error 的 throw 会进 `onError`**（作为 500，原始值挂在 `err.cause`）。
- `getColorEnabledAsync()` 移除，改用 `getColorEnabled(c.env)`。
- `c.req.query()` / `c.req.queries()` 无参时返回 `Record<string, string | undefined>` / `Record<string, string[] | undefined>`（只有存在的 key 出现）。
- `c.req.json()` 返回 `Promise<unknown>`。
- **Body 只缓存一份**：`c.req.text()` 或 `c.req.arrayBuffer()` 读一次后缓存，`json()` 从缓存派生；多次 `json()` 返回**同一个对象**（不再每次 parse）。`cloneRawRequest` 在需要从 text 重建 bytes 且长度变化时会丢弃 `Content-Length`。
- **`c.json(undefined)` 现在抛 `TypeError`**。
- **通配符语义统一**（重要，影响路由写法）：
  | 模式 | 请求路径 | v4 | v5 |
  |---|---|---|---|
  | `/x*/y` | `/x/y` | No match | **Match** |
  | `/x*/y` | `/xz/y` | No match | **Match** |
  | `/x*/y` | `/x/z/y` | Match | No match |
  | `/x*y` | `/xay` | Match | **No match**（段中间的 `/x*y` 不再是通配符） |
  | `/wild/*/card` | `/wild//card` | No match | No match（`*` 段匹配“一个非空段”） |
  另外 **`/files/*/:name?` 不再支持**（通配符后不能再跟可选参数）。
- 签名 cookie 的值里现在**包含 cookie 名**。
- `app.mount()` 移除 → 用 `hono/mount` 的 `mount()`；`app.fire()` 移除 → `@hono/service-worker` 的 `fire(app)`。
- `c.req.matchedRoutes` / `c.req.routePath` 移除 → `hono/route` 的 `matchedRoutes(c)` / `routePath(c)`（v4.8 起已弃用）。
- SSG 的 hooks 改为 plugins；`serve-static` 的 `pathResolve` 选项移除；`timingSafeEqual` 只接受 string；`getQueryStrings` 移除；`UnOfficalStatusCode` → `UnofficialStatusCode`；`checkOptionalParameter` 不再导出。

---

## 2. 安装与导入

### npm / pnpm（Node、Bun、Vercel 通用）

```sh
npm i hono                  # 主包，零依赖
npm i -D @types/node        # Node 场景
npm i @hono/node-server     # 只在需要自己起 http server 时
```

```ts
import { Hono } from 'hono'
import { cors } from 'hono/cors'
```

### Deno

```sh
deno init --npm hono --template=deno my-app
```

来源：https://hono.dev/docs/getting-started/deno

两种导入方式（deno.json 的 `imports`）：

```json
{
  "imports": {
    "hono": "jsr:@hono/hono",
    "hono/": "jsr:/@hono/hono/"
  }
}
```

或走 npm：

```json
{
  "imports": {
    "hono": "npm:hono",
    "hono/": "npm:/hono/"
  }
}
```

> 注意：用内置中间件（如 `hono/cors`）时**必须**加目录映射 `"hono/": ...`；第三方中间件要与 Hono 走同一个 registry（jsr 与 npm 不要混）。

### Bun

```sh
bun create hono@latest my-app
# 或
bun add hono
```

来源：https://hono.dev/docs/getting-started/bun

---

## 3. 各运行时 / 平台的标准写法

### 3.1 Vercel（**重点**）

**官方推荐（零配置）**：入口文件放 `export default app`，不需要任何适配器。

来源：https://vercel.com/docs/frameworks/backend/hono（md 版 last_updated 2026-11-14）+ https://hono.dev/docs/getting-started/vercel

入口文件路径必须是下列之一（Vercel 的框架探测）：
`app.{js,cjs,mjs,ts,cts,mts}`、`index.*`、`server.*`，或 `src/` 下的同名文件。

```ts
// server.ts 或 src/index.ts
import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => c.text('Hello Hono!'))

export default app   // ← 就这一句，Vercel 自动识别
```

官方 starter 模板也是同样写法：https://github.com/honojs/starter/blob/main/templates/vercel/src/index.ts

本地开发：`vc dev`（与线上行为一致）。

**Edge vs Node.js runtime 怎么选？**

| | Vercel Edge runtime | Vercel Node.js runtime |
|---|---|---|
| 启用方式 | `export const config = { runtime: 'edge' }` | 默认（不写 config） |
| 支持的 Hono 写法 | `export default app` | `export default app` |
| 体积上限 | Hobby 1 MB / Pro 2 MB / Enterprise 4 MB（gzip 后） | 见 Vercel Functions 体积限制 |
| 首字节时限 | 25s 内必须开始发送响应 | 见 Functions 限制 |
| 限制 | 无文件系统；`node_modules` 必须 ESM 且不能用原生 Node API；**不能用 `require`**；禁用 `eval` / `new Function()` / `WebAssembly.compile` / `WebAssembly.instantiate`（Wasm 只能 import） | 完整 Node API |
| 官方态度 | **建议从 Edge 迁移到 Node.js runtime**；Next.js 16.3 起 `runtime='edge'` 不再支持 | 推荐 |

来源：https://vercel.com/docs/functions/runtimes/edge（md 版 last_updated 2026-08-03）、https://vercel.com/docs/functions/functions-api-reference

**适配器 `@hono/vercel` 到底干嘛？**（仅在你需要显式包装成 Vercel Function 时用）

```ts
// @hono/vercel@1.0.1 的 dist/index.d.ts 实际内容：
// import { getConnInfo } from "./conninfo.js";
// import { handle } from "./handler.js";
// export { getConnInfo, handle };
// dist/handler.d.ts：
// export declare const handle: (app: Hono<any, any, any>) => (req: Request) => Response | Promise<Response>;

import { handle } from '@hono/vercel'
export default handle(app)          // 等价于 export default app.fetch
```

- 只有 `handle` 和 `getConnInfo` 两个导出，**没有** Node 版的 `handleNodejs`（v4 时代的 API 已不存在）。
- README 原话：`hono/vercel` 已弃用、v5 移除；导出不变，只改导入路径。

**Vercel Node.js runtime 想自己写 `(req, res)` 风格怎么办？**
`@hono/node-server@2.1.11` 导出 `getRequestListener`，可把 `app.fetch` 变成 Node listener：

```ts
import { getRequestListener } from '@hono/node-server'
// 签名（dist/index.d.mts 实读）：
// getRequestListener(fetchCallback, options?: { hostname?, errorHandler?, overrideGlobalObjects?, autoCleanupIncoming? })
//   => (incoming: IncomingMessage | Http2ServerRequest, outgoing: ServerResponse | Http2ServerResponse) => Promise<void>

export default getRequestListener(app.fetch)
```

但 **Vercel 上不推荐这么做**：Vercel 的 Hono 零配置走的是 Web 标准 `export default app`；如要写单个函数文件，Vercel 文档规定的也是 Web 标准 `fetch` handler / `export function GET(request: Request)` 形式（https://vercel.com/docs/functions/functions-api-reference）。`getRequestListener` 是给自建 Node HTTP server 或 Node 形态的框架接驳用的。

### 3.2 Node.js（自建 server）

来源：https://hono.dev/docs/getting-started/nodejs + https://unpkg.com/@hono/node-server@2.1.11/README.md

```ts
import { serve } from '@hono/node-server'
import { Hono } from 'hono'

const app = new Hono()
app.get('/', (c) => c.text('Hono meets Node.js'))

serve(app, (info) => {
  console.log(`Listening on http://localhost:${info.port}`)
})
```

- `serve` 签名：`serve(options: Options, listeningListener?: (info: AddressInfo) => void): ServerType`，`Options` 含 `fetch`（= `app.fetch`）、`port`、`hostname`、`websocket.server`。
- 版本要求冲突：hono 文档写 Node 18.14.1+/19.7+/20+，`@hono/node-server` README 写 **>20.x**；v5 主包要求 **>= 22.12.0**，实际以 22.12+ 为准。

### 3.3 Cloudflare Workers

来源：https://hono.dev/docs/getting-started/cloudflare-workers

```ts
import { Hono } from 'hono'

const app = new Hono<{ Bindings: { MY_KV: KVNamespace } }>()

app.get('/', (c) => c.text('Hello Cloudflare Workers!'))

export default app   // Workers 直接吃 default export 的 fetch handler

app.get('/kv', async (c) => {
  const v = await c.env.MY_KV.get('key')   // bindings
  c.executionCtx.waitUntil(someAsyncJob()) // 延长生命周期
  return c.json({ v })
})
```

开发端口 5173（`wrangler dev`）；测试推荐 `@cloudflare/vitest-plugin`。

> `hono/cache`（Cache API）是**为 Workers 设计的**，其它运行时没有 `caches` 全局对象。
> `c.executionCtx` 只在 Workers 类运行时存在。

### 3.4 Deno

```ts
import { Hono } from 'hono'

const app = new Hono()
app.get('/', (c) => c.text('Hello Deno!'))

Deno.serve(app.fetch)                        // 默认端口
// Deno.serve({ port: 8787 }, app.fetch)     // 指定端口
```

### 3.5 Bun

```ts
import { Hono } from 'hono'

const app = new Hono()
app.get('/', (c) => c.text('Hello Bun!'))

export default app
// 或自定义：
// export default { port: 3000, fetch: app.fetch }
```

开发脚本：`bun run --hot src/index.ts`。

### 3.6 一张表

| 运行时 | 一行启动 | 适配器包 | 来源 |
|---|---|---|---|
| Vercel | `export default app` | 不需要（或 `@hono/vercel` 的 `handle(app)`） | vercel.com/docs/frameworks/backend/hono |
| Node.js 自建 | `serve(app, cb)` | `@hono/node-server` | hono.dev/docs/getting-started/nodejs |
| Cloudflare Workers | `export default app` | 不需要 | hono.dev/docs/getting-started/cloudflare-workers |
| Deno | `Deno.serve(app.fetch)` | 不需要（`@hono/deno` 提供 conninfo 等） | hono.dev/docs/getting-started/deno |
| Bun | `export default app` | 不需要（`@hono/bun` 提供 conninfo/serveStatic 等） | hono.dev/docs/getting-started/bun |

---

## 4. Context API（`c`）

来源：https://hono.dev/docs/api/context，raw 版 https://raw.githubusercontent.com/honojs/website/main/docs/api/context.md
签名核对：https://github.com/honojs/hono/blob/main/src/context.ts

```ts
import type { Context } from 'hono'

app.get('/demo/:id', async (c) => {
  const id = c.req.param('id')            // :id
  const q  = c.req.query('q')             // string | undefined
  const ua = c.req.header('user-agent')   // string | undefined
  const url: string = c.req.url           // 字符串，非 URL 对象
  const raw: Request = c.req.raw          // 底层 Request

  c.header('X-Trace', 'abc')                        // 设置响应头
  c.header('Vary', 'Accept-Encoding', { append: true }) // 追加
  c.status(201)                                     // 只设状态码，返回 void

  return c.json({ id, q, ua }, 200)       // Content-Type: application/json
})
```

### 4.1 响应构造（全部返回 `Response`）

| API | 签名（依据 context.ts） | 说明 |
|---|---|---|
| `c.body(data, status?, headers?)` | `(data: Data \| null, arg?: StatusCode \| ResponseOrInit, headers?: HeaderRecord) => Response` | 等价 `new Response(...)`；不改 Content-Type |
| `c.text(str, status?, headers?)` | 设置 `Content-Type: text/plain` | |
| `c.json(obj, status?, headers?)` | 设置 `application/json` | v5 下传 `undefined` 会抛 TypeError |
| `c.html(str, status?, headers?)` | 设置 `text/html` | |
| `c.redirect(location, status = 302)` | `<T extends RedirectStatusCode = 302>(location, status?)` | 只允许 301/302/303/307/308 这类 |
| `c.notFound()` | 返回 404 Response | 默认 body 为 `404 Not Found` |
| `c.newResponse(...)` | 同 `c.body` 的内部实现 | 少数场景用 |

### 4.2 请求级状态（替代 `ctx.state`）

```ts
type Env = { Variables: { encoding: 'json' | 'text' | 'markdown' } }

const app = new Hono<Env>()

app.use('*', async (c, next) => {
  c.set('encoding', (c.req.query('encoding') ?? 'json') as 'json')
  await next()
})

app.get('/x', (c) => {
  const enc = c.get('encoding')       // 类型安全
  return enc === 'text' ? c.text('x') : c.json({ ok: true })
})
```

- `c.set(key, value)` / `c.get(key)`：**单请求生命周期**，跨中间件传递。
- `c.var`：以对象方式访问（`c.var.encoding`）。
- ⚠️ 官方警告：`declare module 'hono' { interface ContextVariableMap { ... } }` 这种全局增强会**让所有 handler 都显示该值存在**（即使没有中间件写入），容易掩盖 bug；优先用 `Hono<{ Variables }>` 泛型。

### 4.3 其它

| 成员 | 说明 | 限制 |
|---|---|---|
| `c.res` | 即将返回的 `Response`；可在 `await next()` 后改头 `c.res.headers.append(...)` | 整体替换要 `c.res = new Response(...)` |
| `c.env` | 运行时 bindings（CF KV/D1、Node 无） | 需 `Hono<{ Bindings }>` 泛型 |
| `c.executionCtx` | Workers 的 `ExecutionContext`，`waitUntil()` | 仅在提供 ExecutionContext 的运行时可用 |
| `c.error` | handler 抛错后，`await next()` 之后中间件可读到 | |
| `c.render()` / `c.setRenderer()` | 布局渲染（SSR/JSX） | 需配置 renderer |

---

## 5. HonoRequest API（`c.req`）

来源：https://hono.dev/docs/api/request，raw 版 https://raw.githubusercontent.com/honojs/website/main/docs/api/request.md
源码：https://github.com/honojs/hono/blob/main/src/request.ts

| 方法 | 签名 | 备注 |
|---|---|---|
| `param(key?)` | `param(key: string): string \| undefined`；`param(): Record<string, string>` | 路径参数 |
| `query(key?)` | `query(key: string): string \| undefined`；`query(): Record<string, string \| undefined>` | 走 `getQueryParam(this.url, key)` |
| `queries(key)` | `queries(key: string): string[] \| undefined` | 重复参数取全部 |
| `header(name?)` | `header(name: string): string \| undefined`；`header(): Record<string,string>`（键全小写） | 底层 `this.raw.headers.get(name) ?? undefined` |
| `json<T>()` | `json<T = unknown>(): Promise<T>` | **内部就是 `JSON.parse`**，非法 JSON 直接抛 `SyntaxError` |
| `text()` / `arrayBuffer()` / `blob()` / `formData()` | 标准 body 读法 | 共用一份 `#cachedBody` |
| `parseBody(opts?)` | `parseBody<{ all?: boolean; dot?: boolean }>(): Promise<Record<string, any>>` | 解析 `application/x-www-form-urlencoded` 与 `multipart/form-data`；**不支持 JSON**（那用 `json()`） |
| `valid(target)` | `valid('form' \| 'json' \| 'query' \| 'header' \| 'cookie' \| 'param')` | 搭配 `hono/validator` |
| `cloneRawRequest()` | 返回 `Request` 克隆 | 来自 `hono/request`；用于「先校验后重读 body」 |
| `raw` | 原始 `Request` | 需要 `body` 流时用 `c.req.raw.body` |
| `path` / `url` / `method` / `routePath` / `matchedRoutes` | `routePath`/`matchedRoutes` 自 v4.8 弃用 | 改用 `hono/route` 的 `routePath(c)` / `matchedRoutes(c)` |

---

## 6. 路由

来源：https://hono.dev/docs/api/routing

```ts
const app = new Hono()

app.get('/hello', (c) => c.text('GET'))
app.post('/hello', (c) => c.text('POST'))
app.all('/hello', (c) => c.text('ALL'))          // 所有方法
app.on('PURGE', '/cache', (c) => c.text('PURGE')) // 非标准方法
app.on(['PUT', 'DELETE'], '/post', (c) => c.text('PUT/DELETE'))
app.on('GET', ['/a', '/b'], (c) => c.text('multi path'))

app.get('/user/:name', (c) => c.text(c.req.param('name')))
app.get('/api/animal/:type?', (c) => c.text(c.req.param('type') ?? 'all'))
app.get('/post/:date{[0-9]+}/:title{[a-z]+}', (c) => c.text('regex'))
app.get('/posts/:filename{.+\.png}', (c) => c.text('slash in param'))
app.get('/wild/*/card', (c) => c.text('wildcard one segment'))
```

**分组与 basePath**

```ts
const book = new Hono()
book.get('/book', (c) => c.text('List Books'))
app.route('/book', book)          // → /book/book

const api = new Hono().basePath('/api')
api.get('/users', ...)            // → /api/users
```

⚠️ `app.route('/book/*', book)` 里的 `*` 只匹配**一段**，子路由实际挂在 `/book/<一段>/...`。

**优先级**：**按注册顺序，先命中即返回**（不是“更具体的优先”）。

```ts
app.get('*', ...)       // ← 放最前会把后面全部吞掉
app.get('/foo', ...)    // 永远进不来
```

- 兜底路由（中间件/catch-all）必须**最后**注册。
- 分组时先 `two.route('/three', three)` 再 `app.route('/two', two)` 才会生效；顺序反了会 404。

**strict**：默认 `strict: true`，`/hello` 与 `/hello/` 是两条路由；`new Hono({ strict: false })` 等价。

**Router 预设**（https://hono.dev/docs/api/presets）

| 导入 | 实现 | 场景 |
|---|---|---|
| `hono` | SmartRouter[RegExpRouter, TrieRouter] | 默认，最快 |
| `hono/quick` | SmartRouter[LinearRouter, TrieRouter] | 每个请求都要初始化 app 的场景（如某些 serverless/测试） |
| `hono/tiny` | PatternRouter | 体积最小 |

---

## 7. 中间件

来源：https://hono.dev/docs/guides/middleware（注意 `/docs/api/middleware` 是 404）

### 7.1 签名与语义

```ts
import type { MiddlewareHandler } from 'hono'

const mw: MiddlewareHandler = async (c, next) => {
  console.log('before')
  await next()                 // 返回 void：继续；返回 Response：短路
  console.log('after')
}
app.use('/api/*', mw)
```

- **Handler 必须 return `Response`**；一个请求只调用一个 handler。
- `next()` **永不 throw**：下游错误由 Hono 捕获后交给 `onError`（或默认 500）。
- 洋葱模型：`app.use` 顺序 = 进入顺序，退出顺序相反。
- `createMiddleware`（`hono/factory`）可带 `<{ Variables: ... }>` 泛型，链式 `.use()` 会累积类型。
- 中间件里替换响应：`c.res = undefined; c.res = new Response('New Response')`（或直接 `return new Response(...)`）。

### 7.2 内置中间件清单（全部从 `hono/<name>` 导入）

| 中间件 | 导入 | 最小用法 |
|---|---|---|
| CORS | `hono/cors` | `app.use('/api/*', cors())`，选项 `origin/allowMethods/allowHeaders/maxAge/credentials/exposeHeaders` |
| Logger | `hono/logger` | `app.use(logger())`，可传自定义 `fn` |
| prettyJSON | `hono/pretty-json` | `app.use(prettyJSON())`，`?pretty` 触发；选项 `space/query/force` |
| requestId | `hono/request-id` | `app.use('*', requestId())` → `c.get('requestId')`；选项 `limitLength/headerName/generator` |
| bodyLimit | `hono/body-limit` | `bodyLimit({ maxSize: 50 * 1024, onError: (c) => c.text('overflow :(', 413) })` |
| compress | `hono/compress` | `app.use(compress())`；选项 `encoding: 'gzip' \| 'deflate'`、`threshold`、`contentTypeFilter` |
| cache | `hono/cache` | `app.get('*', cache({ cacheName: 'my-app', cacheControl: 'max-age=3600' }))` — **Cloudflare Workers 专用** |
| secureHeaders | `hono/secure-headers` | `app.use(secureHeaders())`；CSP nonce 用 `NONCE` |
| etag | `hono/etag` | `app.use('/etag/*', etag())`；选项 `weak/retainedHeaders/generateDigest` |
| timing | `hono/timing` | `app.use(timing())` + `setMetric/startTime/endTime/wrapTime` |
| trailing slash | `hono/trailing-slash` | 导出两个：`appendTrailingSlash()` / `trimTrailingSlash()`，如 `app.use(trimTrailingSlash())`；选项 `alwaysRedirect: boolean`（默认仅在响应 404 时才重定向，通配路由场景要开 true） |
| timeout | `hono/timeout` | 超时中断 |

---

## 8. 测试

来源：https://hono.dev/docs/guides/testing + https://hono.dev/docs/helpers/testing

```ts
// 1) 直接调用 app.request —— 不需要起服务器
const res = await app.request('/posts', {
  method: 'POST',
  body: JSON.stringify({ title: 'Hello' }),
  headers: new Headers({ 'Content-Type': 'application/json' }),
})
expect(res.status).toBe(201)

// 2) 传 Request 实例
const req = new Request('http://localhost/posts', { method: 'POST', body: '...' })
await app.request(req)

// 3) 第三参数 mock c.env
const res2 = await app.request('/posts', {}, { KV: mockKV })
```

```ts
// 4) hono/testing 的类型化 client（要求路由链式定义才有类型推断）
import { testClient } from 'hono/testing'
const client = testClient(app)
await client.search.$get({ query: { q: 'hono' } })
```

> 60s API 的模块式 handler（`class X { handle() { return async (ctx) => ... } }`）迁移后如果仍保持「返回 middleware 函数」的形状，用 `app.request()` 就足够，不必上 `testClient`。

---

## 9. Oak → Hono 概念对照表

Oak 侧语义取自本仓库既有用法（Oak v17 风格的 `ctx`）；Hono 侧均据上文官方文档与源码。

| Oak（现有写法） | Hono 等价 | 注意 |
|---|---|---|
| `ctx.request.url: URL` | `c.req.url: string`；要 URL 对象就 `new URL(c.req.url)` | Hono 不给你 URL 对象 |
| `ctx.request.url.searchParams.get('x')` | `c.req.query('x')` | 返回 `string \| undefined` |
| `ctx.request.url.searchParams.getAll('x')` | `c.req.queries('x')` | 返回 `string[] \| undefined` |
| `ctx.request.url.searchParams`（遍历全部） | `c.req.query()` / `c.req.queries()` | 无 `.has()`/`.forEach()`，要遍历先判 `undefined` |
| `ctx.request.headers`（Headers） | `c.req.header(name)` 或 `c.req.raw.headers` | `c.req.header()` 无参返回全小写键的对象 |
| `ctx.request.ip` | 无内置；`c.req.header('x-forwarded-for')`（CF 用 `cf-connecting-ip`） | 需自己写工具函数 |
| `ctx.request.method` | `c.req.method` | |
| `await ctx.request.body.json()` | `await c.req.json<T>()` | **非法 JSON 抛 SyntaxError**，要 try/catch |
| `await ctx.request.body({ type: 'form' }).value` | `await c.req.parseBody()` | 不支持 JSON |
| `ctx.params` | `c.req.param()` / `c.req.param('id')` | |
| `ctx.state.encoding`（中间件写入） | `c.set('encoding', v)` / `c.get('encoding')` | 需 `Hono<{ Variables }>` 泛型 |
| `ctx.response.body = Common.buildJson(data)` | `return c.json(data)` | **必须 return**；不 return 就是空响应 |
| `ctx.response.body = 'text'` | `return c.text('text')` | |
| `ctx.response.body = html` | `return c.html(html)` | |
| `ctx.response.status = 400` | `return c.json(data, 400)` 或 `c.status(400)` 后 `return c.body(...)` | `c.status()` 自己返回 `void` |
| `ctx.response.headers.set('X', 'y')` | `c.header('X', 'y')` | 追加用 `{ append: true }` |
| `ctx.response.headers.append(...)` | `c.res.headers.append(...)`（`await next()` 之后） | |
| `ctx.response.type = 'text/plain'` | `c.text()`，或 `c.body(s, 200, { 'Content-Type': 'text/plain; charset=utf-8' })` | `c.body` 默认不加 Content-Type |
| `ctx.redirect(url)` | `return c.redirect(url)` | 默认 302 |
| `ctx.response.status = 404; ctx.response.body = ...` | `return c.text('Not Found', 404)` / `app.notFound((c) => c.text('404', 404))` | `notFound` 只由顶层 app 触发 |
| `app.use(mw)`（Oak Middleware） | `app.use(mw)`（`(c, next) => Promise<Response \| void>`） | 签名不同；必须 await next() |
| `ctx.throw(401)` | `throw new HTTPException(401, { message: 'Unauthorized' })` | 需 `app.onError` 处理 |
| `Router` / `@oak/acorn` 的 `router.get('/x/:id')` | `app.get('/x/:id', h)` | 语法基本一致 |
| `ctx.cookies` | `hono/cookie`：`getCookie(c, 'a')` / `setCookie(c, ...)` | |
| SSE / 流式 | `hono/streaming`：`streamSSE(c, ...)`、`streamText(c, ...)` | |
| `Application` 实例 | `const app = new Hono()` | |

---

## 10. 坑与注意事项

1. **`c.req.query` ≠ `URLSearchParams`**
   `c.req.query('x')` 返回 `string | undefined`（内部 `getQueryParam(this.url, key)`）；没有 `.has()`、`.entries()`、`.getAll()`。多值必须 `c.req.queries('x')`。无参 `c.req.query()` 返回 `Record<string, string | undefined>`（只有出现过的 key）。
   来源：https://hono.dev/docs/api/request

2. **必须 `return` Response**
   Hono handler 的返回值就是响应本体；**没有** `c.response.body =` 这种赋值式 API（`c.response` 根本不存在）。忘了 `return` → 返回 `undefined` → 运行时报错/500。返回普通对象也不会自动序列化，必须 `c.json(obj)`。
   来源：https://hono.dev/docs/api/context、https://hono.dev/docs/guides/middleware

3. **body 只能读一次（但有缓存）**
   `Request` 的 body 是 `ReadableStream`，第二次读会抛「body used already」。Hono 在 `HonoRequest` 内部用 `#cachedBody` 缓存（`text()` / `arrayBuffer()` 读一次，`json()` 从缓存派生），所以 **`c.req.json()` 调两次是安全的**；但如果你绕过 Hono 直接读 `c.req.raw.body`，或在别处 `await c.req.raw.json()`，就会冲突。需要「先校验再重读」时用 `cloneRawRequest()`（`hono/request`）。
   来源：https://github.com/honojs/hono/blob/main/src/request.ts、https://developer.mozilla.org/en-US/docs/Web/API/Request/bodyUsed

4. **`c.req.json()` 会直接抛 `SyntaxError`**
   源码就是 `JSON.parse(text)`，没有 try/catch、也不校验 Content-Type。生产服务要么在 handler 里 try/catch，要么全局 `app.onError` 兜住并返回 400。
   来源：https://github.com/honojs/hono/blob/main/src/request.ts、https://developer.mozilla.org/en-US/docs/Web/API/Request/json

5. **`c.json(undefined)` 在 v5 抛 `TypeError`**（v4 会静默返回空）。`Common.buildJson(null, ...)` 这种「data 可能为 undefined」的封装要显式转 `null`。
   来源：https://hono.dev/docs/guides/migrating-to-v5

6. **Cloudflare Workers 的 `node:crypto` 不是全量**
   Workers 实现了大部分 `node:crypto`，但**不支持**：`generateKeyPair` 的 `'ds'` 与 `'dh'` 算法、`argon2`/`argon2Sync`、`randomUUIDv7`、`ed448`/`x448` 曲线、FIPS 模式相关 API；需要开 `nodejs_compat` 兼容旗标（兼容日期 ≥ 2026-08-04 默认开启）。
   来源：https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/、https://developers.cloudflare.com/workers/runtime-apis/nodejs/

7. **Vercel Edge runtime 限制**（若坚持用 Edge）：不能读文件系统；不能 `require`；禁 `eval` / `new Function` / `WebAssembly.compile` / `WebAssembly.instantiate`；gzip 后体积 Hobby 1MB / Pro 2MB / Enterprise 4MB；25 秒内必须开始回包。**官方已建议迁到 Node.js runtime，Next.js 16.3 起 `runtime='edge'` 不再支持**。
   来源：https://vercel.com/docs/functions/runtimes/edge

8. **Node 版本**：hono@5.0.0 `engines` 是 `>=22.12.0`；`@hono/node-server` README 写 ">20.x"，两者取高。若 CI/Vercel 项目设置里的 Node 是 20 或更低，只有 4.13.24 可选。

9. **TypeScript `moduleResolution`**：必须是 `bundler` / `node16` / `nodenext`；用老的 `"node"`（node10）会解析不到 `hono/cookie` 之类的子路径导出。

10. **路由顺序即优先级**：`app.get('*')` / 兜底中间件一定放最后；分组时先注册子路由再挂到父 app。

11. **`strict` 默认 true**：`/hello` 与 `/hello/` 不互通，客户端带尾斜杠会 404；需要兼容就 `new Hono({ strict: false })`，或用 `hono/trailing-slash` 的 `trimTrailingSlash()` / `appendTrailingSlash()`（默认只在 404 时重定向）。

12. **中间件改响应要用 `c.res`**：没有 `c.response`；替换整个响应 `c.res = new Response(...)`，追加头 `c.res.headers.append(...)`。

13. **v5 适配器全拆包**：老代码里 `from 'hono/vercel'` / `'hono/bun'` 等一律要改成新包，否则解析失败（主包 exports 里已无这些子路径）。

---

## 11. 版本选型建议（本项目）

**目标运行时：Vercel Node.js runtime；未来可能恢复 Deno / Bun / Cloudflare Workers。**

**推荐：`hono@5.0.0`**，理由：

1. 三个目标平台（Vercel Node、Deno、Bun、CF Workers）在 v5 下的启动写法已经统一为 `export default app` / `Deno.serve(app.fetch)`，官方 getting-started 文档全部按 v5 编写，反而是 v4 的 `hono/vercel` 路线已被标记弃用，继续用 v4 等于给未来埋一次「适配器拆包」迁移。
2. 零运行时依赖 + gzip 7.7 KB，Edge/Node 两种 runtime 的冷启动代价都很低，60s API 这种「一堆小路由 + 大量 fetch 抓取」的服务形态适配良好。
3. 硬门槛只有一条：**Node >= 22.12.0**（Vercel 上把 Functions 的 Node 版本设到 22.x/24.x 即可满足；本地/CI 同步）。如果存在无法升级的 Node 20 环境（例如某个 Docker 基础镜像卡在 20），则退回 **4.13.24**——它是 v4 线最后版本，API 面基本一致，只是适配器仍走 `hono/vercel` 且 5.x 迁移时要做第 1.1 节那批改动。

不推荐 v4 的原因补充：`hono/vercel` 在 v5 被移除、`hono/cloudflare-pages` 直接删除、通配符语义在 v5 变更——越晚迁移，路由层要复核的地方越多。

---

## 12. 抓取失败与替代源（诚实记录）

| 目标 | 结果 | 替代方案 |
|---|---|---|
| https://hono.dev/docs/ 及各 `/docs/api/*` HTML | **抓取到但 truncated=true**（页面被 twoslash 的 popper 包裹，正文在 100k 字符处被截断），无法使用 | 用官方仓库里的同源 markdown：https://raw.githubusercontent.com/honojs/website/main/docs/<path>.md（与站点一一对应、完整） |
| https://hono.dev/llms-full.txt | 200，但 100k 截断 | 同上 |
| https://hono.dev/docs/api/middleware | **404**（该路径不存在） | 正确路径：/docs/guides/middleware 与 /docs/middleware/builtin/<name> |
| https://cdn.jsdelivr.net / data.jsdelivr.com | 抓取失败 | https://unpkg.com/<pkg>@<ver>/<file> 可用 |
| registry.npmjs.org 上 adapter 包的 `readme` 字段 | 为空字符串 | 从 unpkg 取 `README.md` |
| https://github.com/honojs/hono/tree/main/src/adapter | 目录已不存在（v5 拆包） | 各 adapter 独立仓库/包 |
| https://hono.dev/docs/api/middleware | 404 | 见上 |

## 13. 主要来源清单

- Hono 文档（markdown 源）：https://raw.githubusercontent.com/honojs/website/main/docs/{api/context,api/request,api/hono,api/routing,api/presets,api/exception,guides/middleware,guides/testing,guides/migrating-to-v5,helpers/testing,getting-started/{basic,nodejs,deno,bun,cloudflare-workers,vercel},middleware/builtin/*}.md
- Hono 官方站点：https://hono.dev/docs/、https://hono.dev/llms.txt
- Hono 源码：https://github.com/honojs/hono/blob/main/src/context.ts、https://github.com/honojs/hono/blob/main/src/request.ts
- npm 元数据：https://registry.npmjs.org/-/package/hono/dist-tags
- 体积：https://bundlephobia.com/package/hono@5.0.0
- `@hono/vercel@1.0.1`：https://unpkg.com/@hono/vercel@1.0.1/dist/index.d.ts、/dist/handler.d.ts、/README.md
- `@hono/node-server@2.1.11`：https://unpkg.com/@hono/node-server@2.1.11/README.md、/dist/index.d.mts
- Vercel：https://vercel.com/docs/frameworks/backend/hono、https://vercel.com/docs/functions/runtimes/edge、https://vercel.com/docs/functions/functions-api-reference
- Vercel starter 模板：https://github.com/honojs/starter/blob/main/templates/vercel/src/index.ts
- Cloudflare：https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/、https://developers.cloudflare.com/workers/runtime-apis/nodejs/
- MDN：https://developer.mozilla.org/en-US/docs/Web/API/Request/json、https://developer.mozilla.org/en-US/docs/Web/API/Request/bodyUsed
