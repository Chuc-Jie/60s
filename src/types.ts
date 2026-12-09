/**
 * 全项目共享的 Hono 环境类型。
 *
 * Variables.encoding 由 src/middlewares/encoding.ts 写入，模块内统一用 c.get('encoding') 读取。
 */
export type Env = { Variables: { encoding?: string } }
