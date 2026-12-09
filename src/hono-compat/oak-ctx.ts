import type { Context } from 'hono'
import { config } from '../config.ts'
import type { AppEnv } from '../app.ts'

/** 伪造的 Oak ctx —— 与原 api/index.ts 中的实现保持一致，供 46 个模块继续使用 */
export interface FakeOakCtx {
  request: {
    url: URL
    headers: Headers
    ip: string
    method: string
    _bodyJson?: Record<string, any>
    body: { json: () => Promise<any> }
  }
  state: { encoding?: string }
  response: {
    body: any
    status: number
    headers: Headers
    redirect(url: string): void
    type: string
  }
  params: Record<string, string>
}

export function createOakCtx(c: Context<AppEnv>, params: Record<string, string> = {}): FakeOakCtx {
  const url = new URL(c.req.url)
  const req = c.req.raw
  const responseHeaders = new Headers()

  let _status = 200
  let _body: any = null
  let _type = ''

  const response: any = {
    get body() {
      return _body
    },
    set body(v: any) {
      _body = v
    },
    get status() {
      return _status
    },
    set status(s: number) {
      _status = s
    },
    headers: responseHeaders,
    redirect(u: string) {
      _status = 302
      response.headers.set('Location', u)
    },
    get type() {
      return _type
    },
    set type(t: string) {
      _type = t
      if (!response.headers.has('Content-Type')) {
        response.headers.set('Content-Type', t)
      }
    },
  }

  return {
    request: {
      url,
      headers: req.headers,
      ip: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || '127.0.0.1',
      method: c.req.method,
      _bodyJson: undefined,
      body: {
        json: async () => {
          try {
            return await req.clone().json()
          } catch {
            return {}
          }
        },
      },
    },
    state: { encoding: url.searchParams.get(config.encodingParamName) || undefined },
    response,
    params,
  }
}
