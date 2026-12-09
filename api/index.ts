// api/index.ts — Vercel Serverless Function entry (Node.js runtime)
// Hono app lives in src/app.ts; this file only adapts (req, res) → fetch.

import { getRequestListener } from '@hono/node-server'
import { app } from '../src/app.ts'

export default getRequestListener(app.fetch)
