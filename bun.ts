/// <reference types="bun" />

import { app } from './src/app.ts'
import { config } from './src/config.ts'

const server = Bun.serve({ fetch: app.fetch, port: config.port, hostname: config.host })

console.log('[60s-api] listening on http://' + server.hostname + ':' + server.port)
