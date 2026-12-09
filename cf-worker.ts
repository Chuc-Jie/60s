import { app } from './src/app.ts'

export default {
  fetch: (request: Request, env: unknown, ctx: unknown) => app.fetch(request, env as any, ctx as any),
}
