import { app } from './src/app.ts'
import { config } from './src/config.ts'

// Deno 入口：deno run --allow-net --allow-env deno.ts
// Deno 2 自带 process（node 兼容），因此 src/config.ts 无需改动
const deno = (globalThis as any).Deno

deno.serve({ port: config.port, hostname: config.host }, app.fetch)

console.log('[60s-api] listening on http://' + config.host + ':' + config.port)
