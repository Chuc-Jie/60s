import { serve } from '@hono/node-server'
import { app } from './src/app.ts'
import { config } from './src/config.ts'

serve({ fetch: app.fetch, port: config.port, hostname: config.host }, (info) => {
  console.log('[60s-api] listening on http://' + info.address + ':' + info.port)
})
