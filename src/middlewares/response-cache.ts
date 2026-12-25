import { createHash } from 'node:crypto'
import type { Context, MiddlewareHandler } from 'hono'

interface CachePolicy {
  /** CDN 缓存秒数（s-maxage） */
  ttl: number
  /** stale-while-revalidate 秒数，默认 ttl * 2 */
  swr?: number
}

interface CacheEntry {
  status: number
  body: ArrayBuffer
  gzip?: ArrayBuffer
  etag: string
  headers: Record<string, string>
  storedAt: number
  /** 内存条目过期时间；过期后重新回源，CDN 的 s-maxage 并不能清掉进程内缓存 */
  expiresAt: number
  size: number
}

/** 单条响应最大 2MB，超过不缓存 */
const MAX_ENTRY_BYTES = 2 * 1024 * 1024
/** 条目数 / 总字节上限，防止长驻实例内存膨胀 */
const MAX_ENTRIES = 400
const MAX_TOTAL_BYTES = 64 * 1024 * 1024
/** 小于 1KB 不预压缩，省 CPU */
const GZIP_MIN_BYTES = 1024
/** 只缓存这几类内容，重定向与流式响应不进来 */
const CACHEABLE_TYPE = /^(application\/[a-z0-9.+-]*\+?xml|application\/json|text\/|image\/(gif|png))/i
const DROPPED_HEADERS = new Set([
  'content-length',
  'content-encoding',
  'etag',
  'cache-control',
  'x-cache',
  'age',
  'transfer-encoding',
  'x-request-id',
  'server-timing',
  'x-timestamp',
])

const store = new Map<string, CacheEntry>()
const inflight = new Map<string, Promise<CacheEntry | null>>()
let totalBytes = 0

const HOT_PATHS = /^\/v3\/(baidu\/(hot|tv)|bili|dongchedi|douyin|quark|tieba|toutiao|weibo|zhihu)$/
const FORCE_UPDATE_FALSE = new Set(['false', '0', 'no', 'off', 'n', 'disabled'])

function hasForceUpdate(c: Context): boolean {
  const raw = c.req.query('forceUpdate')
  if (raw === undefined) return false
  const value = raw.trim().toLowerCase()
  return value !== '' && !FORCE_UPDATE_FALSE.has(value)
}

function v3Policy(path: string, query: Record<string, string | undefined>): CachePolicy | null {
  switch (path) {
    case '/v3/60s':
    case '/v3/60s/rss':
      return { ttl: 1800 }
    case '/v3/ai-news':
    case '/v3/it-news':
      return { ttl: 600 }
    case '/v3/bing':
    case '/v3/baike':
    case '/v3/exchange-rate':
    case '/v3/gold-price':
      return { ttl: 3600 }
    case '/v3/weather':
    case '/v3/og':
      return { ttl: 600 }
    case '/v3/history':
      return { ttl: 21600 }
    case '/v3/epic':
    case '/v3/fuel-price':
      return { ttl: 1800 }
    case '/v3/whois':
      return { ttl: 1800 }
    case '/v3/olympics':
      return { ttl: 300 }
    case '/v3/lyric':
      return { ttl: 86400, swr: 86400 }
    case '/v3/qrcode':
      return { ttl: 86400, swr: 86400 }
    case '/v3/fanyi':
      return { ttl: 3600 }
    case '/v3/static/fanyi-langs':
    case '/v3/static/olympics-events':
      return { ttl: 86400, swr: 86400 }
    // 这些接口不传 id 时随机返回，不能走 HTTP 缓存
    case '/v3/answer':
    case '/v3/duanzi':
    case '/v3/hitokoto':
    case '/v3/kfc':
      return query.id ? { ttl: 86400, swr: 86400 } : null
    case '/v3/awesome-js':
      return query.id ? { ttl: 3600 } : null
    case '/v3/fabing':
      return query.id ? { ttl: 86400 } : null
    // 指定 ip 时结果稳定；不传 ip 时返回访客自己的 IP
    case '/v3/ip':
      return query.ip ? { ttl: 600 } : null
    // 每次都随机，不缓存
    case '/v3/luck':
    case '/v3/changya':
      return null
  }
  if (path.startsWith('/v3/douban/')) return { ttl: 3600 }
  if (path.startsWith('/v3/it-rank/')) return { ttl: 600 }
  if (path.startsWith('/v3/hacker-news/')) return { ttl: 600 }
  if (HOT_PATHS.test(path)) return { ttl: 600 }
  return null
}

/** fork 时代 /v2 的逐路由缓存策略，原样保留（v2 已冻结） */
function v2Policy(path: string, query: Record<string, string | undefined>): CachePolicy | null {
  if (path === '/v2/60s' || path === '/v2/60s/rss') return { ttl: 300 }
  if (path === '/v2/ai-news') return { ttl: 1800 }
  if (path === '/v2/it-news' || path === '/v2/it-news/rank') return { ttl: 600 }
  if (path === '/v2/bing') return { ttl: 1800 }
  if (path === '/v2/exchange-rate' || path === '/v2/exchange_rate') return { ttl: 1800 }
  if (path === '/v2/today-in-history' || path === '/v2/today_in_history') return { ttl: 86400, swr: 86400 }
  if (path === '/v2/epic') return { ttl: 3600 }
  if (path === '/v2/gold-price') return { ttl: 300 }
  if (path === '/v2/fuel-price') return { ttl: 1800 }
  if (path === '/v2/lunar') return { ttl: 3600 }
  if (path === '/v2/weather' || path === '/v2/weather/realtime') return { ttl: 600 }
  if (path === '/v2/weather/forecast') return { ttl: 1800 }

  if (/^\/v2\/(weibo|zhihu|douyin|bili|toutiao|rednote|dongchedi|quark)$/.test(path)) return { ttl: 120 }
  if (/^\/v2\/baidu\/(hot|realtime|teleplay|tieba)$/.test(path)) return { ttl: 120 }
  if (/^\/v2\/hacker-news\/(new|top|best)$/.test(path)) return { ttl: 300 }
  if (path === '/v2/ncm-rank' || path === '/v2/ncm-rank/list' || path.startsWith('/v2/ncm-rank/')) return { ttl: 600 }
  if (path === '/v2/maoyan' || path === '/v2/maoyan/all/movie') return { ttl: 600 }
  if (/^\/v2\/maoyan\/realtime\/(movie|tv|web)$/.test(path)) return { ttl: 600 }
  if (path.startsWith('/v2/douban/weekly/')) return { ttl: 3600 }

  if (path === '/v2/fanyi') return { ttl: 3600 }
  if (path === '/v2/fanyi/langs') return { ttl: 86400, swr: 86400 }
  if (path === '/v2/hash') return { ttl: 86400, swr: 86400 }
  if (path === '/v2/og') return { ttl: 600 }
  if (path === '/v2/baike') return { ttl: 86400, swr: 86400 }
  if (path === '/v2/whois') return { ttl: 1800 }
  if (path === '/v2/health') return { ttl: 86400, swr: 86400 }
  if (path === '/v2/password/check') return { ttl: 3600 }
  if (path === '/v2/lyric') return { ttl: 86400, swr: 86400 }
  if (path === '/v2/chemical') return query.id ? { ttl: 86400, swr: 86400 } : null
  if (path === '/v2/qrcode') return { ttl: 86400, swr: 86400 }
  if (path === '/v2/color/palette') return query.color ? { ttl: 86400, swr: 86400 } : null
  if (path === '/v2/awesome-js') return query.id ? { ttl: 3600 } : null
  if (path === '/v2/fabing') return query.id ? { ttl: 86400 } : null
  if (path === '/v2/moyu') return { ttl: 3600 }
  if (path === '/v2/olympics') return { ttl: 600 }
  if (path === '/v2/olympics/events') return { ttl: 86400, swr: 86400 }
  if (path === '/v2/ip') return query.ip ? { ttl: 86400, swr: 86400 } : null
  return null
}

function policyFor(c: Context): CachePolicy | null {
  const path = c.req.path
  const query = c.req.query()

  if (path === '/v3' || path === '/v3/') return { ttl: 600 }
  if (path === '/v3/docs') return { ttl: 86400, swr: 86400 }
  if (path === '/v3/openapi.json') return { ttl: 600 }
  if (path.startsWith('/v3/')) return v3Policy(path, query)
  if (path.startsWith('/v2/')) return v2Policy(path, query)
  return null
}

function cacheControl(policy: CachePolicy): string {
  const swr = policy.swr ?? policy.ttl * 2
  return 'public, max-age=0, s-maxage=' + policy.ttl + ', stale-while-revalidate=' + swr
}

async function gzipOf(body: ArrayBuffer): Promise<ArrayBuffer | undefined> {
  try {
    const source = new Blob([body]).stream()
    const stream = source.pipeThrough(new CompressionStream('gzip'))
    return await new Response(stream).arrayBuffer()
  } catch {
    return undefined
  }
}

/** 把响应体读进内存并生成缓存条目；不适合缓存的响应返回 null */
async function snapshot(res: Response, policy: CachePolicy): Promise<CacheEntry | null> {
  if (res.body === null) return null
  const contentType = res.headers.get('content-type') ?? ''
  if (!CACHEABLE_TYPE.test(contentType)) return null
  if (res.headers.has('set-cookie')) return null

  const body = await res.clone().arrayBuffer()
  if (body.byteLength > MAX_ENTRY_BYTES) return null

  const etag = '"' + createHash('sha1').update(new Uint8Array(body)).digest('base64url').slice(0, 27) + '"'
  // 图片本身已压缩，再 gzip 只浪费 CPU
  const compressible = !contentType.startsWith('image/')
  const gzip = compressible && body.byteLength >= GZIP_MIN_BYTES ? await gzipOf(body) : undefined

  const headers: Record<string, string> = {}
  res.headers.forEach((value, key) => {
    if (!DROPPED_HEADERS.has(key.toLowerCase())) headers[key] = value
  })
  headers['cache-control'] = cacheControl(policy)

  const now = Date.now()
  return {
    status: res.status,
    body,
    gzip,
    etag,
    headers,
    storedAt: now,
    expiresAt: now + policy.ttl * 1000,
    size: body.byteLength + (gzip?.byteLength ?? 0),
  }
}

function remember(key: string, entry: CacheEntry) {
  const previous = store.get(key)
  if (previous) {
    totalBytes -= previous.size
    store.delete(key)
  }
  store.set(key, entry)
  totalBytes += entry.size

  while (store.size > MAX_ENTRIES || totalBytes > MAX_TOTAL_BYTES) {
    const oldest = store.keys().next().value
    if (oldest === undefined) break
    const victim = store.get(oldest)
    store.delete(oldest)
    if (victim) totalBytes -= victim.size
  }
}

function mergeVary(existing: string | null | undefined): string {
  const parts = new Set(
    (existing ?? '')
      .split(',')
      .map((part) => part.trim().toLowerCase())
      .filter(Boolean),
  )
  parts.add('accept-encoding')
  return [...parts].join(', ')
}

/** 用缓存条目回复：协商 gzip、处理 If-None-Match → 304、补 X-Cache / Age */
function fromEntry(c: Context, entry: CacheEntry, label: 'HIT' | 'MISS'): Response {
  const headers: Record<string, string> = {
    ...entry.headers,
    etag: entry.etag,
    'x-cache': label,
    age: String(Math.max(0, Math.floor((Date.now() - entry.storedAt) / 1000))),
    vary: mergeVary(entry.headers.vary),
  }

  const ifNoneMatch = c.req.header('if-none-match')
  if (ifNoneMatch && ifNoneMatch.split(',').some((tag) => tag.trim() === entry.etag)) {
    return new Response(null, { status: 304, headers })
  }

  const acceptsGzip = (c.req.header('accept-encoding') ?? '').includes('gzip')
  const useGzip = Boolean(entry.gzip) && acceptsGzip
  const payload = useGzip ? entry.gzip! : entry.body
  headers['content-length'] = String(payload.byteLength)
  if (useGzip) headers['content-encoding'] = 'gzip'

  return new Response(payload, { status: entry.status, headers })
}

/**
 * GET 响应缓存：内存 + CDN 双层。
 * - 命中内存直接返回，不进入业务 handler（随机接口按 policy 排除）
 * - 未命中时同一 URL 只有一个请求打上游（single-flight），其余等结果
 * - 200 且内容类型合适才写入；502 等错误响应不缓存，上游恢复即可自愈
 * - 内存条目按策略 TTL 过期，过期后重新回源
 * - 响应携带 s-maxage / stale-while-revalidate，CDN 命中时不回源
 * - forceUpdate 请求既不吃缓存也不写缓存
 * - Vary: Accept 的内容协商：缓存键包含 Accept 头，保留原有 Vary 并追加 accept-encoding
 */
export function responseCache(): MiddlewareHandler {
  const disabled = process.env.DISABLE_HTTP_CACHE === '1' || process.env.DISABLE_HTTP_CACHE === 'true'
  if (disabled) return async (_c, next) => next()

  return async (c, next) => {
    if (c.req.method !== 'GET') return next()

    const policy = policyFor(c)
    if (!policy) return next()
    if (hasForceUpdate(c)) return next()

    const accept = c.req.header('accept')?.trim().toLowerCase() ?? ''
    const key = c.req.url + '\naccept:' + accept

    const hit = store.get(key)
    if (hit) {
      if (hit.expiresAt > Date.now()) {
        store.delete(key)
        store.set(key, hit)
        return fromEntry(c, hit, 'HIT')
      }
      store.delete(key)
      totalBytes -= hit.size
    }

    const running = inflight.get(key)
    if (running) {
      const shared = await running.catch(() => null)
      if (shared) return fromEntry(c, shared, 'MISS')
      return next()
    }

    const leader = (async () => {
      await next()
      if (c.res.status !== 200) return null
      const entry = await snapshot(c.res, policy)
      if (entry) remember(key, entry)
      return entry
    })()

    inflight.set(key, leader)
    try {
      const entry = await leader
      if (entry) {
        // leader 的响应已经写进 c.res，直接 return Response 会被 Hono 忽略，这里补头
        c.res.headers.set('cache-control', cacheControl(policy))
        c.res.headers.set('etag', entry.etag)
        c.res.headers.set('x-cache', 'MISS')
        c.res.headers.set('vary', mergeVary(c.res.headers.get('vary')))
        return undefined
      }

      c.res.headers.set('cache-control', 'no-store')
      return undefined
    } finally {
      if (inflight.get(key) === leader) inflight.delete(key)
    }
  }
}
