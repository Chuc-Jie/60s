import type { Context } from 'hono'
import { createOakCtx } from './oak-ctx.ts'
import { isNative } from '../handler.ts'
import type { AppEnv } from '../app.ts'

export type OakHandler = (ctx: any, next: () => Promise<void>) => Promise<void> | void

/**
 * 把一个 "() => Oak 中间件" 的工厂包成 Hono handler。
 * 工厂在每次请求时调用，与原入口的惰性实例化行为一致。
 *
 * 阶段 B 迁移期间：若工厂返回的是已标记的原生 Hono handler（src/handler.ts 的 native()），
 * 直接调用它并跳过 Oak 兼容垫片；否则回退到旧的兼容路径。
 */
export function oak(factory: () => any) {
  return async (c: Context<AppEnv>): Promise<Response> => {
    const handler = factory()
    if (isNative(handler)) return await handler(c)

    const paramMap: any = (c.req as any).param?.()
    const params = paramMap && typeof paramMap === 'object' ? paramMap : {}
    const ctx = createOakCtx(c, params)
    await factory()(ctx, async () => {})
    return toResponse(ctx)
  }
}

/** 复刻原入口第 8 步的序列化规则 */
function toResponse(ctx: FakeOakCtxLike): Response {
  const status: number = ctx.response.status
  const headers = new Headers()
  ctx.response.headers.forEach((v: string, k: string) => headers.set(k, v))
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json; charset=utf-8')
  }

  if (status >= 300 && status < 400) {
    return new Response(null, { status, headers })
  }

  const body: any = ctx.response.body
  if (body === null || body === undefined) return new Response(null, { status, headers })
  if (body instanceof ArrayBuffer) return new Response(body, { status, headers })
  if (body instanceof Uint8Array) return new Response(body as unknown as BodyInit, { status, headers })
  if (body instanceof ReadableStream) return new Response(body, { status, headers })
  if (typeof body === 'string') return new Response(body, { status, headers })
  return new Response(JSON.stringify(body), { status, headers })
}

interface FakeOakCtxLike {
  response: { body: any; status: number; headers: Headers }
}
