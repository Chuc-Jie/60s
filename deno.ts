import { app } from './src/app.ts'
import { config } from './src/config.ts'

// Deno entry: deno run --allow-net --allow-env deno.ts
// Deno 2 provides a Node-compatible process, so src/config.ts needs no changes.
const deno = (globalThis as any).Deno

deno.serve({ port: config.port, hostname: config.host }, app.fetch)

console.log('[60s-api] listening on http://' + config.host + ':' + config.port)
