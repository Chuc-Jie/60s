import type { MiddlewareHandler } from 'hono'
import { config } from '../config.ts'
import type { AppEnv } from '../app.ts'

/**
 * 解析 ?encoding= 查询参数并写入 c.set('encoding', v)。
 * 参数名取自 config.encodingParamName（默认 'encoding'）。
 */
export const encoding = (): MiddlewareHandler<AppEnv> => async (c, next) => {
  const value = new URL(c.req.url).searchParams.get(config.encodingParamName)
  if (value) c.set('encoding', value)
  await next()
}
