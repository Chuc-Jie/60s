# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

60s API is a comprehensive API collection providing news, trending topics, and utility services. It is built on **Hono 5** and runs on four targets from one codebase: **Node.js** (primary, Vercel serverless), **Bun**, **Deno**, and **Cloudflare Workers**. Docker is also supported.

The project started as a Vercel fork of [vikiboss/60s](https://github.com/vikiboss/60s) (originally Deno + Oak). The Oak layer is gone: routing, middleware and the request context are now pure Hono, so no compatibility shim exists and none should be reintroduced.

## Development Commands

```bash
# Development (port 4398, watch mode)
pnpm run dev

# Production mode (port 4398)
pnpm run start

# Other runtimes
pnpm run bun            # Bun.serve on port 4398
pnpm run deno           # Deno.serve (needs deno on PATH)
pnpm run cf:dev         # wrangler dev (Cloudflare Workers)
pnpm run cf:deploy      # wrangler deploy

# Smoke test: hits ~70 real endpoints through the Hono app
pnpm run smoke

# Type check (must stay at zero errors)
pnpm exec tsc --noEmit

# 检查上游是否有新的接口改动（--fetch 先拉取 upstream）
node scripts/upstream-check.mjs

# Docker
pnpm run docker:build
pnpm run docker:run

# Release (bumps version and creates git tag)
pnpm run release
```

Node.js >= 22.12 is required (Hono 5 engine floor; the repo relies on native TypeScript type stripping, so no build step exists for the Node entry).

## Architecture

### Entry points
| File | Runtime | Notes |
|---|---|---|
| `node.ts` | Node.js | `@hono/node-server` `serve({ fetch: app.fetch })` |
| `bun.ts` | Bun | `Bun.serve({ fetch: app.fetch })` |
| `deno.ts` | Deno | `Deno.serve({ ... }, app.fetch)` |
| `cf-worker.ts` | Cloudflare Workers | `export default { fetch: (req, env, ctx) => app.fetch(...) }` |
| `api/index.ts` | Vercel Functions | `export default getRequestListener(app.fetch)` |

All entries import the single Hono instance from `src/app.ts`; nothing else is per-runtime.

### Core structure
- **`src/app.ts`** — `new Hono<Env>({ strict: true })`, middleware chain, site-level routes (`/`, `/health`, `/docs`, `/endpoints`, `/favicon.ico`), `app.notFound()`, `app.onError()`.
  Middleware order matters: `encoding()` first (every handler reads `c.get('encoding')`), then `logger()` when `DEBUG`, then `cors()`, then `responseCache()`（站内内存缓存 + CDN 头，命中直接短路，不进入业务 handler）。
- **`src/routes.ts`** — the 78 API routes as a flat table; each entry is `{ path, factory: () => Handler | Promise<Handler> }`, and the factory **dynamically imports** its module so heavy deps (cheerio, fontkit) stay out of the cold start. `registerRoutes()` awaits the factory, then calls the handler. `ENDPOINTS` is derived from the same table for `/` and `/endpoints`.
- **`src/middlewares/cache.ts`** — GET response cache: in-memory LRU (400 entries / 64MB) + single-flight + `Cache-Control: s-maxage` + ETag/304 + pre-gzip. Per-route TTLs live in `policyFor()`; random / client-IP-dependent / login-dependent endpoints are excluded. `DISABLE_HTTP_CACHE=1` turns it off.
- **`src/fetch.ts`** — wraps `globalThis.fetch` with a default 10s `AbortSignal.timeout` (`FETCH_TIMEOUT_MS`) when the caller passes no signal.
- **`src/modules/`** — one module per API family (`*.module.ts`), 51 files.
- **`src/middlewares/encoding.ts`** — reads the `encoding` query parameter (name configurable via `ENCODING_PARAM_NAME`) into `c.set('encoding', ...)`.
- **`src/common.ts`** — shared utilities plus the Hono response helpers listed below.
- **`src/config.ts`** — env-driven config (`HOST`, `PORT`, `DEBUG`, `OVERSEAS_FIRST`, `ENCODING_PARAM_NAME`).
- **`src/types.ts`** — `Env = { Variables: { encoding?: string } }`; every handler is typed `Context<Env>`.
- **`src/docs-content.ts`** + `src/docs/` — the `/docs` page renderer.
- **`docs/`** — 项目文档：`architecture.md`（现行架构与迁移记录）、`hono-migration-plan.md` / `hono-research.md`（Hono 迁移实施与调研）、`legacy/`（Hono 迁移前的历史文档，已过期）。

## Development Guidelines

### Module Development Pattern

Each API endpoint follows a consistent pattern:

1. Create the service class in `src/modules/[name].module.ts`.
2. Implement `handle()` that **returns** a Hono handler: `async (c: Context<Env>) => Response`.
3. Branch on `c.get('encoding')` and `return` the matching response helper.
4. Register the route in `src/routes.ts`.

```ts
import { json, markdown, text } from '../common.ts'
import type { Context } from 'hono'
import type { Env } from '../types.ts'

export class MyModule {
  async handle() {
    return async (c: Context<Env>) => {
      const data = await this.fetchData()

      switch (c.get('encoding')) {
        case 'text':
          return text(c, this.formatAsText(data))
        case 'markdown':
          return markdown(c, this.formatAsMarkdown(data))
        default:
          return json(c, data)
      }
    }
  }
}
```

**Always return the response.** A bare `return` after a helper call discards the `Response`, producing an empty 200 — this exact bug shipped once during the migration and was caught only by the smoke test.

### Response helpers (src/common.ts)

| Helper | Produces |
|---|---|
| `json(c, data, code = 200, message = COMMON_MSG)` | `{ code, message, data }` with `application/json; charset=utf-8` |
| `text(c, body, status = 200)` | `text/plain; charset=utf-8` |
| `markdown(c, body, status = 200)` | `text/markdown; charset=utf-8` |
| `argsRequired(c, 'name' \| ['a', 'b'])` | 400 + standard "参数不能为空" message |
| `upstreamUnavailable(c, reason)` | 502 + standard "上游数据源侧限制" message |
| `clientIP(c)` | `x-forwarded-for` → `x-real-ip` → `127.0.0.1` |
| `param(c, name, parseBody = false)` | query value, optionally falling back to a JSON request body |

`Common.buildJson()` is still the payload builder — the helpers call it, modules should not.

### Response Format Standards

**IMPORTANT**: Unless specifically noted otherwise, ALL APIs MUST support these three encoding formats:

- `json` (default) — structured JSON via `json(c, data)`
- `text` — plain text for terminals/scripts via `text(c, ...)`
- `markdown` — markdown for docs/AI consumption via `markdown(c, ...)`

Special formats (only when explicitly needed):
- `image` — redirect to an image URL (`c.redirect(url, 302)`)
- `image-proxy` — proxied binary; pass a `ReadableStream` straight to `c.body(stream, status, headers)`
- `html` — `c.body(html, status, { 'Content-Type': 'text/html; charset=utf-8' })`
- `xml` — `c.body(xml, status, { 'Content-Type': 'application/xml' })`

Pass response headers as a plain `Record<string, string>`; a `Headers` instance is not accepted by `c.body()`.

### Time Handling Standards

**ALWAYS use `dayjs` for time operations:**

```ts
import { dayjs, TZ_SHANGHAI } from './common.ts'

const now = dayjs().tz(TZ_SHANGHAI)
const dateStr = now.format('YYYY-MM-DD')
const parsedDate = dayjs(timestamp).tz(TZ_SHANGHAI)
```

**Default timezone**: always `TZ_SHANGHAI` (`Asia/Shanghai`) unless explicitly stated otherwise.

### Common Patterns

```ts
// Success
return json(c, data)

// Error with custom message
return json(c, null, 400, 'Custom error message')

// Required argument
const query = c.req.query('query')
if (!query) return argsRequired(c, 'query')

// Path parameter (e.g. /v2/ncm-rank/:id)
const id = c.req.param('id')

// Query and JSON body
const largeParam = await param(c, 'url', true)

// Client IP
const ip = clientIP(c)

// Web scraping — always use Common.chromeUA
const response = await fetch(url, { headers: { 'User-Agent': Common.chromeUA } })
```

**Caching** for expensive operations:

```ts
const cache = new Map<string, { data: any; timestamp: number }>()
const CACHE_TTL = 30 * 60 * 1000 // 30 minutes

const cached = cache.get(key)
if (cached && Date.now() - cached.timestamp < CACHE_TTL) return cached.data
```

### Code Quality Standards

- **Type safety**: use TypeScript types; avoid `any` where a real type exists (`tsc --noEmit` must pass).
- **Error handling**: handle fetch failures and invalid upstream payloads; degrade with `upstreamUnavailable()` rather than throwing.
- **Validation**: validate required parameters with `argsRequired()`.
- **Consistency**: follow existing modules in `src/modules/`.
- **Documentation**: JSDoc for non-obvious logic.
- **Testing**: run `pnpm run smoke` and exercise json/text/markdown for changed endpoints. `scripts/smoke-test.mjs` drives the real handler; extend its `PATHS` list when adding a route.
- **Formatting**: repo uses prettier (`printWidth: 120, semi: false, singleQuote: true, trailingComma: 'all'`). The baseline already has unformatted files — format only the files you touch, never the whole repo.

### Useful Utilities

From `src/common.ts`:
- `json` / `text` / `markdown` / `argsRequired` / `upstreamUnavailable` / `clientIP` / `param` — Hono response helpers (see table above)
- `Common.buildJson()` — standard `{ code, message, data }` payload builder
- `dayjs` / `TZ_SHANGHAI` — time operations (prefer over legacy `Common.localeDate()` / `Common.localeTime()`)
- `Common.randomInt()` / `Common.randomItem()` — random utilities
- `Common.md5()` — MD5 hashing
- `Common.qs()` — query string builder
- `Common.tryRepoUrl()` — GitHub CDN fallback fetcher
- `Common.chromeUA` — desktop Chrome UA string
