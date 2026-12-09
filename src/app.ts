import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { config } from './config.ts'
import { Common } from './common.ts'
import { docsHTML } from './docs-content.ts'
import { encoding } from './middlewares/encoding.ts'
import type { Env } from './types.ts'
import { registerRoutes, ENDPOINTS } from './routes.ts'

export type AppEnv = Env

export const app = new Hono<AppEnv>({ strict: true })

// 中间件顺序：encoding 最先（后面都要读）→ 日志（DEBUG 才开）→ CORS
app.use(encoding())
if (config.debug) app.use(logger())
app.use(
  cors({
    origin: '*',
    allowMethods: ['GET, POST, OPTIONS'],
    allowHeaders: ['*'],
  }),
)

// 站点级路由（原 api/index.ts 里的手写 handler）
app.all('/favicon.ico', (c) => c.redirect('https://avatar.viki.moe', 302))

app.all('/', (c) =>
  c.body(JSON.stringify({ ...Common.getApiInfo(), endpoints: ENDPOINTS }, null, 2), 200, {
    'Content-Type': 'application/json; charset=utf-8',
  }),
)

app.all('/health', (c) => c.body('ok', 200, { 'Content-Type': 'application/json; charset=utf-8' }))

app.all('/docs', (c) => c.body(docsHTML, 200, { 'Content-Type': 'text/html; charset=utf-8' }))

app.all('/endpoints', (c) =>
  c.body(JSON.stringify(ENDPOINTS), 200, { 'Content-Type': 'application/json; charset=utf-8' }),
)

// 78 条 API 路由（阶段 A 走兼容垫片，模块零改动）
registerRoutes(app)

app.notFound((c) =>
  c.json(
    {
      code: 404,
      message: '404, 接口被吃掉了，请检查！应用接口需要在 Base URL 后面带上版本号，如 /v2/60s',
    },
    404,
  ),
)

app.onError((err, c) => {
  console.error('[60s-api]', err)
  const msg = err instanceof Error ? err.message : String(err)
  return c.json({ code: 500, message: '服务器出错了... ' + msg }, 500)
})

export default app
