import type { Env as HonoEnv, Handler } from 'hono'
import type { Env } from './types.ts'

/** 原生 Hono handler 的标记（阶段 B 迁移期间用于区分新旧两种写法） */
export const NATIVE = Symbol.for('60s.native-handler')

/**
 * 把 Hono handler 标记为原生实现。
 *
 * 迁移期间 routes.ts 仍按 "`() => Oak 中间件` 工厂" 注册路由，oak() 包装器先检查该标记：
 * 命中则直接调用 handler（不再创建 Oak 兼容 ctx），否则回退到旧的兼容垫片。
 * 全部模块迁移完成后，本文件与标记一起删除。
 */
export function native<E extends HonoEnv = Env>(handler: Handler<E>): Handler<E> {
  Object.defineProperty(handler, NATIVE, { value: true })
  return handler
}

export function isNative(handler: unknown): boolean {
  return typeof handler === 'function' && (handler as any)[NATIVE] === true
}
