# 60s API 架构迁移记录（Oak → 手写 Vercel handler → Hono 5）

> 本文档记录本项目从上游的 Deno / Oak 架构一路迁移到 Hono 5 的过程与最终架构。
> 详细的分阶段调研与实施记录见 [`hono-migration-plan.md`](./hono-migration-plan.md)。

---

## 一、历史：三个阶段

| 阶段 | 框架 | 入口 | 状态 |
|---|---|---|---|
| 上游 | Oak（Deno first） | `deno.ts` / `node.ts` / `bun.ts` / `cf-worker.ts` | 上游保留 |
| 第一次改造 | 无（手写 fake Oak ctx） | `api/index.ts`（约 400 行，Node `(req, res)`） | 已废弃 |
| 现在 | **Hono 5** | `node.ts` / `bun.ts` / `deno.ts` / `cf-worker.ts` / `api/index.ts`（5 行适配器） | 当前 |

第一次改造为了让项目跑在 Vercel 上，删掉了 Oak、`src/app.ts`、`src/router.ts` 和 7 个中间件，
在 `api/index.ts` 里伪造了一个 Oak `ctx`（`ctx.request` / `ctx.response` / `ctx.state`），
让 51 个业务模块误以为仍在 Oak 环境里。这个方案能用，但代价是：

- 路由、CORS、错误处理、编码协商全部手写在 Vercel 入口里，和框架无关、无法复用；
- Deno / Bun / Cloudflare Workers 入口全部失效（`wrangler.toml`、`Dockerfile`、`deno.json` 长期指向已删除的文件）；
- 类型层面只有手写的 `FakeOakCtx`，没有任何约束力。

迁移到 Hono 5 后，这些全部回归框架能力，业务模块改为原生 Hono handler。

---

## 二、当前架构

```
                    ┌─ node.ts        (@hono/node-server serve)
                    ├─ bun.ts         (Bun.serve)
请求 ──► src/app.ts ─┼─ deno.ts        (Deno.serve)
        (Hono 5)    ├─ cf-worker.ts   (export default { fetch })
                    └─ api/index.ts   (getRequestListener(app.fetch) → Vercel)
                              │
                              ▼
                    src/routes.ts  ── 78 条 app.all(路径)
                              │
                              ▼
                    src/modules/**/*.module.ts  ── 原生 Hono handler
```

### 分层

| 文件 | 职责 |
|---|---|
| `src/app.ts` | `new Hono<Env>({ strict: true })`；中间件顺序 `encoding → logger(DEBUG) → cors → cache`；站点路由 `/`、`/health`、`/docs`、`/endpoints`、`/favicon.ico`；`app.notFound()`（404 原文案）；`app.onError()`（500 原文案） |
| `src/routes.ts` | 78 条路由表 `{ path, factory }`；factory 内动态 import 模块（重依赖不进冷启动），`app.all` 回调里 await 后调 handler；`ENDPOINTS` 由同一张表派生 |
| `src/middlewares/encoding.ts` | 读 `encoding` query（名字由 `ENCODING_PARAM_NAME` 配置）写入 `c.set('encoding', ...)` |
| `src/middlewares/cache.ts` | GET 响应缓存：内存 LRU + single-flight + CDN `s-maxage` + ETag/304 + 预 gzip；策略集中在 `policyFor()` |
| `src/fetch.ts` | 全局 `fetch` 包装：默认 10 秒超时（`FETCH_TIMEOUT_MS` 可调），显式传 `signal` 的调用不受影响 |
| `src/types.ts` | `Env = { Variables: { encoding?: string } }`，所有 handler 类型为 `Context<Env>` |
| `src/common.ts` | `Common.*` 工具 + 7 个 Hono 响应助手：`json` / `text` / `markdown` / `argsRequired` / `upstreamUnavailable` / `clientIP` / `param` |
| `src/config.ts` | `HOST` / `PORT` / `DEBUG` / `OVERSEAS_FIRST` / `ENCODING_PARAM_NAME` |

### 与 Oak 的映射

| Oak | Hono |
|---|---|
| `ctx.request.url.searchParams.get(k)` | `c.req.query(k)` |
| `ctx.request.body({ type: 'json' })` | `await c.req.json()`（裸 `JSON.parse`，需 `.catch()`） |
| `ctx.response.body = x` | `return c.body(...)` / `return json(c, x)` |
| `ctx.response.status = n` | 传 `status` 参数给响应方法 |
| `ctx.response.headers.set(k, v)` | 第三个参数传 `Record<string, string>` |
| `ctx.response.redirect(url)` | `c.redirect(url, 302)` |
| `ctx.state.encoding` | `c.get('encoding')` |
| `ctx.params.id` | `c.req.param('id')` |
| `ctx.request.ip` | `clientIP(c)`（`x-forwarded-for` → `x-real-ip`） |

---

## 三、性能与缓存

2026-12 的一轮优化，目标是不买服务器、纯软件层把延迟与抗突发能力拉满。实测环境：本机 Node 24，`PORT=4400`。

### 三层结构

| 层 | 作用 | 失效方式 |
|---|---|---|
| Vercel CDN | 按 `Cache-Control: s-maxage` 缓存，命中时请求根本不进函数 | 过期后回源 |
| 进程内存 | `src/middlewares/cache.ts` 的 `store` | 冷启动 / 实例回收 |
| 模块级缓存 | 少数上游很慢的模块自己做（如 `gold-price`、`ip` 的公网 IP 60s、地理信息 10min） | 进程回收 |

### 关键改动

- 缓存中间件只缓存 200 且内容类型为 `application/json|xml`、`text/*`、`image/gif|png` 的 GET；502/4xx 一律 `no-store`，上游恢复后立即自愈。
- 同一 URL 的并发请求只放一个到上游（single-flight），其余等结果——30 并发打同一个热榜接口不会产生 30 次上游请求。
- 响应带 ETag，客户端 `If-None-Match` 命中直接返回 304。
- 大于 1KB 的响应在写入缓存时预 gzip，之后命中的请求直接返回压缩体（`CompressionStream`，无第三方依赖）。
- 78 条路由全部改成动态 `import()`，`cheerio`（282ms）、`fontkit`（96ms）等只在真正调用对应接口时才加载。
- `/docs` 的 35 万字符 HTML 首次访问才渲染，之后进程内复用；`/` 的 JSON 在启动时 stringify 一次。
- 全局 `fetch` 默认 10 秒超时，避免上游挂死把整个函数实例拖到 `maxDuration`。

### 本机实测

| 指标 | 优化前 | 优化后 |
|---|---|---|
| 冷启动（`import('./src/app.ts')`） | 608ms | 133ms |
| `/v2/weibo` 命中缓存 | 262ms（每次回源） | 0.8–8ms |
| `/docs` 命中缓存 | 53ms（每次渲染） | 5–9ms，304 时 0 字节 |
| 30 并发 `/v2/weibo` | wall 452ms，30 次上游 | wall 17ms，1 次上游 |
| 30 并发 `/v2/ncm-rank/3778678` | 无合并 | wall 48ms |

上线到 Vercel 后，绝大多数用户命中的是 CDN，函数调用与上游请求都趋近于零。

---

## 四、部署

### Vercel（主）

`vercel.json` 保持不变：

```json
{
  "functions": { "api/index.ts": { "includeFiles": "src/**" } },
  "rewrites": [{ "source": "/(.*)", "destination": "/api/index" }]
}
```

`api/index.ts` 只有一行有效逻辑：

```ts
import { getRequestListener } from '@hono/node-server'
import { app } from '../src/app.ts'

export default getRequestListener(app.fetch)
```

`getRequestListener` 返回的正是 Vercel Node.js Runtime 需要的 `(req, res)` 签名，
**不要**改成 `@hono/vercel` 的 `handle()` —— 那个是 Edge Runtime 的 Web 签名。

### 其他运行时

```bash
pnpm run dev      # Node.js
pnpm run bun      # Bun
pnpm run deno     # Deno
pnpm run cf:dev   # Cloudflare Workers
```

`wrangler.toml` 的 `main = "cf-worker.ts"` 现指向真实存在的文件，`nodejs_compat` 已开启。
`deno.json` 的 `exclude` 保留 `node.ts` / `bun.ts` / `cf-worker.ts`（各自依赖不同运行时的全局类型）。

---

## 五、Local development

```bash
pnpm install
pnpm run dev          # http://localhost:4398（watch）
pnpm exec tsc --noEmit  # 必须 0 错误
pnpm run smoke        # 端到端冒烟，输出 "TOTAL n OK n DEGRADED n BAD n"
```

冒烟测试直接驱动 Hono app（`app.request`），覆盖 70+ 条路径、三种编码与 8 个已知 502 降级接口。
新增接口时请把它加入 `scripts/smoke-test.mjs` 的 `PATHS`。

---

## 六、踩过的坑

| 坑 | 现象 | 解决 |
|---|---|---|
| `upstreamUnavailable(c, ...)` 后跟裸 `return` | 返回空 body 200（smoke 显示 NONJSON） | 必须 `return upstreamUnavailable(c, ...)`，否则 `Response` 被丢弃 |
| `c.body(stream, status, response.headers)` | `TypeError: v is not iterable` | `Headers` 需先转成 `Record<string, string>` |
| `c.json()` 默认 Content-Type | `application/json`（无 charset） | 统一用 `json(c, ...)` 助手，固定 `application/json; charset=utf-8` |
| cors 默认 `allowHeaders: []` | 缺少 `Access-Control-Allow-Headers: *` | 显式传 `allowHeaders: ['*']`，`allowMethods: ['GET, POST, OPTIONS']` |
| `Common.getParam` 解析 POST body 后忘记 return | `/v2/fanyi`、`/v2/hash`、`/v2/og` 一律 400 | 用 `await param(c, name, true)` |
| Hono 5 通配符与 v4 语义不同 | 尾斜杠 / `*` 路由匹配差异 | `new Hono({ strict: true })` 保持精确匹配 |
| 模块内局部变量 `text` 遮蔽助手函数 | `tsc`：`Type 'String' is not callable` | 局部变量改名（如 `content` / `queryText`） |

---

## 七、参考

- 实施记录（分阶段、含每步验收）：[`hono-migration-plan.md`](./hono-migration-plan.md)
- 框架调研（Oak→Hono 对照、官方文档来源）：[`hono-research.md`](./hono-research.md)
- Hono 文档：<https://hono.dev/docs>
