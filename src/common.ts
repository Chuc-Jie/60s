import pkg from '../package.json' with { type: 'json' }
import crypto from 'node:crypto'
import { Buffer } from 'node:buffer'
import type { Context } from 'hono'
import { COMMON_MSG, config } from './config.ts'
import type { Env } from './types.ts'

import type { BinaryToTextEncoding } from 'node:crypto'
import _dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc.js'
import timezone from 'dayjs/plugin/timezone.js'
import isBetween from 'dayjs/plugin/isBetween.js'

_dayjs.extend(utc)
_dayjs.extend(timezone)
_dayjs.extend(isBetween)

export const TZ_SHANGHAI = 'Asia/Shanghai'

export const dayjs = _dayjs

interface FormatOptions {
  locale?: string
  timeZone?: string
}

type Primitive = boolean | number | string | null | undefined

export class Common {
  static chromeUA =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'

  static buildJson(data: boolean | number | string | object | null, code = 200, message = COMMON_MSG) {
    const response = { code, message, data }

    if (config.debug) {
      return {
        ...response,
        __debug__: Common.getApiInfo(),
      }
    }

    return response
  }

  static requireArguments(name: string | string[], response: { status: number; body: any }) {
    response.status = 400
    const args = Array.isArray(name) ? name : [name]

    response.body = Common.buildJson(
      null,
      400,
      `参数 ${args.join(', ')} 不能为空。如为 query 参数，请进行必要的 URL 编码`,
    )
  }

  /**
   * 上游数据源不可用时的统一降级响应（HTTP 502）。
   *
   * 用于目标站点反爬、需要登录、网络不可达、第三方 token 失效等与本站代码无关的故障：
   * 明确返回 502 与具体原因，不再用 200 或 500 混淆故障来源。
   *
   * @param response Oak 兼容的 response 对象
   * @param reason 人类可读的具体原因（中文）
   */
  static upstreamUnavailable(response: { status: number; body: any }, reason: string) {
    response.status = 502
    response.body = Common.buildJson(
      null,
      502,
      `接口暂不可用：${reason}。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。`,
    )
  }

  static localeDate(ts: number | string | Date = Date.now(), options: FormatOptions = {}) {
    const { locale = 'zh-CN', timeZone = 'Asia/Shanghai' } = options
    const today = ts instanceof Date ? ts : new Date(ts)

    const formatter = new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone,
    })

    return formatter.format(today)
  }

  static localeTime(ts: number | string | Date = Date.now(), options: FormatOptions & { seconds?: boolean } = {}) {
    const { locale = 'zh-CN', timeZone = 'Asia/Shanghai', seconds = true } = options
    const now = ts instanceof Date ? ts : new Date(ts)

    const formatter = new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hourCycle: 'h23',
      minute: '2-digit',
      second: seconds ? '2-digit' : undefined,
      timeZone,
    })

    return formatter.format(now)
  }

  static useProxiedUrl(link: string) {
    // deno-lint-ignore no-process-global
    if (!process.env.DEV) return link
    const url = new URL(link)
    url.searchParams.set('proxy-host', url.host)
    url.host = 'proxy.viki.moe'
    return url.toString()
  }

  static randomInt(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min
  }

  static randomItem<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)]
  }

  static async getParam(
    name: string,
    request: { url: URL; _bodyJson?: Record<string, any>; body?: { json: () => Promise<any> } | null },
    parseBody = false,
  ) {
    const value = request.url.searchParams.get(name) ?? ''

    if (!parseBody && value) return value

    try {
      const json = request?._bodyJson

      if (!json) {
        if (!request.body?.json) return value
        request._bodyJson = await request.body.json()
      } else {
        return json[name] ?? ''
      }
    } catch {}

    return value
  }

  static transformEntities(str: string, mode: 'unicode2ascii' | 'ascii2unicode' = 'ascii2unicode') {
    if (mode === 'ascii2unicode') {
      return str.replace(/&#(\d+);/g, (_, $1) => String.fromCharCode(Number($1)))
    }

    return str.replace(/./, (_) => `&#${_.charCodeAt(0)};`)
  }

  static md5(text: string, encoding: 'buffer'): Buffer
  static md5(text: string, encoding?: BinaryToTextEncoding): string
  static md5(text: string, encoding: 'buffer' | BinaryToTextEncoding = 'hex'): string | Buffer {
    if (encoding === 'buffer') {
      return crypto.createHash('md5').update(text).digest()
    }
    return crypto.createHash('md5').update(text).digest(encoding)
  }

  static isNullish(value: unknown): value is null | undefined {
    return value === null || value === undefined
  }

  static qs(
    params: Record<string, Primitive | Primitive[]> | string | URLSearchParams,
    options: {
      /** 是否移除值为 null 或 undefined 的键 */
      removeNullish?: boolean
    } = {},
  ): string {
    const { removeNullish = true } = options
    if (typeof params === 'string') return params
    if (params instanceof URLSearchParams) return params.toString()
    const entries = Object.entries(params)
    const hasArray = entries.some(([, value]) => Array.isArray(value))

    if (hasArray) {
      const result = new URLSearchParams()
      for (const [key, value] of entries) {
        if (Array.isArray(value)) {
          for (const item of value) {
            if (removeNullish && this.isNullish(item)) continue
            result.append(key, String(item))
          }
        } else {
          if (removeNullish && this.isNullish(value)) continue
          result.append(key, String(value))
        }
      }
      return result.toString()
    }

    return new URLSearchParams(entries as [string, string][]).toString()
  }

  static getApiInfo() {
    return {
      api_name: '60s-api',
      api_version: pkg.version,
      api_docs: 'https://docs.60s-api.viki.moe',
      author: config.author,
      user_group: config.group,
      github_repo: config.github,
      updated: pkg.updateTime,
      updated_at: new Date(pkg.updateTime).getTime(),
    }
  }

  static debug(...args: any[]) {
    if (config.debug) {
      console.log('[debug]', ...args)
    }
  }

  static async tryRepoUrl(options: { repo: string; path: string; branch?: string; alternatives?: string[] }) {
    const { repo, path, branch = 'main', alternatives = [] } = options

    const urls = config.overseas_first
      ? [
          `https://raw.githubusercontent.com/${repo}/refs/heads/${branch}/${path}`,
          `https://cdn.jsdelivr.net/gh/${repo}/${path}`,
          ...alternatives,
          `https://cdn.jsdmirror.com/gh/${repo}/${path}`,
        ]
      : [
          `https://cdn.jsdmirror.com/gh/${repo}/${path}`,
          `https://raw.githubusercontent.com/${repo}/refs/heads/${branch}/${path}`,
          `https://cdn.jsdelivr.net/gh/${repo}/${path}`,
          ...alternatives,
        ]

    for (const url of urls) {
      try {
        Common.debug(`Trying URL: ${url}`)

        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 3_000)

        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            'User-Agent': Common.chromeUA,
            'X-Real-IP': '157.255.219.143',
            'X-Forwarded-For': '157.255.219.143',
          },
        })

        clearTimeout(timeoutId)

        if (response.ok) {
          Common.debug(`Successful URL: ${url}`)
          return response
        }
      } catch {
        Common.debug(`Failed URL: ${url}`)
      }
    }

    return null
  }
}

/**
 * ============ Hono 响应助手 ============
 *
 * 阶段 B 起模块直接返回 Hono Response，不再往 Oak 兼容 ctx 上赋值。
 * 这些助手统一了状态码、Content-Type 与 buildJson 包装，模块内只需选择编码出口。
 */

/** JSON 出口：与原先 Common.buildJson + ctx.response.body 完全等价（含 __debug__ 开关） */
export function json(c: Context<Env>, data: unknown, code = 200, message = COMMON_MSG) {
  return c.body(JSON.stringify(Common.buildJson((data ?? null) as any, code, message)), code as any, {
    'Content-Type': 'application/json; charset=utf-8',
  })
}

/** 纯文本出口（终端/脚本友好） */
export function text(c: Context<Env>, body: unknown, status = 200) {
  return c.body(String(body ?? ''), status as any, { 'Content-Type': 'text/plain; charset=utf-8' })
}

/** Markdown 出口（文档/展示友好） */
export function markdown(c: Context<Env>, body: unknown, status = 200) {
  return c.body(String(body ?? ''), status as any, { 'Content-Type': 'text/markdown; charset=utf-8' })
}

/** 读参数：先查 query，parseBody 时回退到 JSON body（供 POST 接口使用） */
export async function param(c: Context<Env>, name: string, parseBody = false): Promise<string> {
  const fromQuery = c.req.query(name)

  if (fromQuery) return fromQuery
  if (!parseBody) return ''

  const body: any = await c.req.json().catch(() => ({}))
  const value = body?.[name]

  return value == null ? '' : String(value)
}

/** 必填参数校验失败时的 400 响应 */
export function argsRequired(c: Context<Env>, name: string | string[]) {
  const args = Array.isArray(name) ? name : [name]
  return json(c, null, 400, `参数 ${args.join(', ')} 不能为空。如为 query 参数，请进行必要的 URL 编码`)
}

/** 上游数据源不可用时的统一降级响应（HTTP 502） */
export function upstreamUnavailable(c: Context<Env>, reason: string) {
  return json(
    c,
    null,
    502,
    `接口暂不可用：${reason}。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。`,
  )
}

/** 取客户端 IP：x-forwarded-for 首段 → x-real-ip → 127.0.0.1（与原 Oak 兼容层一致） */
export function clientIP(c: Context<Env>): string {
  return c.req.header('x-forwarded-for')?.split(',')[0]?.trim() || c.req.header('x-real-ip') || '127.0.0.1'
}
