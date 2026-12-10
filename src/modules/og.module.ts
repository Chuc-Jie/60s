import { load } from 'cheerio'
import type { Context } from 'hono'
import type { Env } from '../types.ts'
import { Common, json, text, markdown, argsRequired, param } from '../common.ts'

/** OG 标签都在 <head> 里，最多读 30KB，避免为解析标题下载整页 */
const MAX_HTML_BYTES = 30 * 1024

/** 单次请求超时（每一次重定向单独计时） */
const FETCH_TIMEOUT_MS = 8_000

/** 最多跟随的重定向次数，防止无限跳转 */
const MAX_REDIRECTS = 5

/** 参数本身不合法（URL 无效、内网地址、目标不是 HTML），对应 400；其余失败按上游不可用处理 */
class OGInputError extends Error {}

/** 合并字节块，不依赖 Node 的 Buffer，保证 Cloudflare Workers 下可用 */
function concatBytes(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0)
  const merged = new Uint8Array(total)
  let offset = 0

  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.length
  }

  return merged
}

/** 按指定编码解码，编码不受支持时回退 UTF-8 */
function decodeBytes(bytes: Uint8Array, encoding: string): string {
  try {
    return new TextDecoder(encoding).decode(bytes)
  } catch {
    return new TextDecoder().decode(bytes)
  }
}

class ServiceOG {
  handle() {
    return async (c: Context<Env>) => {
      const url = await param(c, 'url', true)

      if (!url) {
        return argsRequired(c, 'url')
      }

      try {
        const data = await this.#fetch(url)

        switch (c.get('encoding')) {
          case 'text':
            return text(c, `标题: ${data.title}\n描述: ${data.description}`)

          case 'markdown': {
            const lines = ['# 🔗 Open Graph 信息', '', `## [${data.title || '无标题'}](${url})`, '']

            if (data.description) {
              lines.push(`> ${data.description}`, '')
            }

            lines.push(data.image ? `![预览图](${data.image})` : '*无预览图*')

            return markdown(c, lines.join('\n'))
          }

          case 'json':
          default:
            return json(c, data)
        }
      } catch (e) {
        const error = e instanceof Error ? e : new Error(String(e))
        const status = error instanceof OGInputError ? 400 : 502

        if (status >= 500) {
          console.error('[og] 解析失败:', error.message)
        }

        return json(c, null, status, `OG 信息解析失败: ${error.message}`)
      }
    }
  }

  async #fetch(url: string) {
    const trimmed = url.trim()
    const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed)

    // 显式给了非 http(s) 协议时直接拒绝，不能靠补 https:// 前缀绕过
    if (hasScheme && !/^https?:/i.test(trimmed)) {
      throw new OGInputError('不支持的 URL 协议')
    }

    const link = hasScheme ? trimmed : `https://${trimmed}`

    let target: URL

    try {
      target = new URL(link)
    } catch {
      throw new OGInputError('无效的 URL')
    }

    const response = await this.#fetchWithSafeRedirects(target)
    const type = response.headers.get('content-type') || ''
    const isHTML = ['text/html', 'application/xhtml+xml'].some((e) => type.includes(e))

    if (!isHTML) {
      throw new OGInputError('目标 URL 不是一个 HTML 页面，无法解析 OG 信息')
    }

    const html = await this.#readHead(response)
    const $ = load(html)

    // 同时匹配 property 与 name，忽略大小写，不依赖属性顺序
    const metaContent = (keys: string[]) => {
      const selectors = keys.flatMap((key) => [`meta[property="${key}" i]`, `meta[name="${key}" i]`])

      for (const element of $(selectors.join(', ')).toArray()) {
        const content = $(element).attr('content')

        if (content) {
          return content.trim()
        }
      }

      return ''
    }

    const title = metaContent(['og:title']) || $('title').first().text().trim()
    const description = metaContent(['og:description', 'description'])
    const rawImage = metaContent(['og:image', 'og:image:url', 'twitter:image'])

    let image = ''

    if (rawImage) {
      try {
        const absolute = new URL(rawImage, response.url)

        if (absolute.protocol === 'http:' || absolute.protocol === 'https:') {
          image = absolute.href
        }
      } catch {
        // 忽略无效的 og:image
      }
    }

    return { title, image, description }
  }

  /**
   * 跟随重定向，但每一个跳转目标都要重新校验，避免用 302 绕过 SSRF 检查。
   */
  async #fetchWithSafeRedirects(url: URL, redirects = 0): Promise<Response> {
    if (redirects > MAX_REDIRECTS) {
      throw new Error('重定向次数过多')
    }

    this.#assertPublicUrl(url)

    let response: Response

    try {
      response = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: { 'User-Agent': Common.chromeUA },
      })
    } catch (e) {
      const message = e instanceof Error ? (e.name === 'TimeoutError' ? '请求超时' : e.message) : String(e)
      throw new Error(`无法访问目标地址: ${message}`)
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location')

      if (!location) {
        throw new Error('重定向缺少 Location 头')
      }

      let next: URL

      try {
        next = new URL(location, url)
      } catch {
        throw new Error('重定向地址无效')
      }

      return this.#fetchWithSafeRedirects(next, redirects + 1)
    }

    if (!response.ok) {
      throw new Error(`目标地址返回 HTTP ${response.status}`)
    }

    return response
  }

  /** 拒绝非 http(s) 协议以及本地 / 私网 / 保留地址（SSRF 防护） */
  #assertPublicUrl(url: URL) {
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new OGInputError('不支持的 URL 协议')
    }

    const hostname = url.hostname.replace(/^\[|\]$/g, '').toLowerCase()

    if (
      hostname === 'localhost' ||
      hostname.endsWith('.localhost') ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal')
    ) {
      throw new OGInputError('不允许访问本地地址')
    }

    if (this.#isPrivateIp(hostname)) {
      throw new OGInputError('不允许访问私有网络地址')
    }
  }

  #isPrivateIp(hostname: string) {
    if (hostname.includes(':')) {
      // IPv6：::1 回环、fc00::/7 唯一本地、fe80::/10 链路本地，以及 ::ffff:a.b.c.d 映射的 IPv4
      const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(hostname)

      if (mapped) {
        return this.#isPrivateIp(mapped[1])
      }

      const firstGroup = Number.parseInt(hostname.split(':')[0] || '0', 16)

      return hostname === '::1' || (firstGroup & 0xfe00) === 0xfc00 || (firstGroup & 0xffc0) === 0xfe80
    }

    const parts = hostname.split('.').map(Number)

    if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
      return false
    }

    const [a, b] = parts

    return (
      a === 0 || // 0.0.0.0/8
      a === 10 || // 10.0.0.0/8
      a === 127 || // 127.0.0.0/8
      a >= 224 || // 组播与保留地址（含 240.0.0.0/4）
      (a === 100 && b >= 64 && b <= 127) || // 100.64.0.0/10 CGNAT
      (a === 169 && b === 254) || // 169.254.0.0/16 链路本地（含云元数据）
      (a === 172 && b >= 16 && b <= 31) || // 172.16.0.0/12
      (a === 192 && b === 0) || // 192.0.0.0/24
      (a === 192 && b === 168) || // 192.168.0.0/16
      (a === 198 && (b === 18 || b === 19)) // 198.18.0.0/15 基准测试
    )
  }

  /** 只读 <head> 且限制大小，按响应头 / <meta charset> / BOM 探测编码 */
  async #readHead(response: Response) {
    const reader = response.body?.getReader()

    if (!reader) {
      return response.text()
    }

    const chunks: Uint8Array[] = []
    let length = 0
    let done = false

    try {
      while (!done && length < MAX_HTML_BYTES) {
        const result = await reader.read()
        done = result.done

        if (result.value) {
          chunks.push(result.value)
          length += result.value.length
        }
      }

      if (!done) {
        await reader.cancel()
      }
    } finally {
      reader.releaseLock()
    }

    const bytes = concatBytes(chunks)
    const contentType = response.headers.get('content-type') || ''
    const fromHeader = /charset\s*=\s*["']?([\w-]+)/i.exec(contentType)?.[1]
    const fromMeta = /<meta[^>]+charset\s*=\s*["']?\s*([\w-]+)/i.exec(
      decodeBytes(bytes.subarray(0, 4096), 'latin1'),
    )?.[1]

    // 浏览器把 ISO-8859-1 当作 Windows-1252 处理
    let encoding = (fromHeader || fromMeta || 'utf-8').toLowerCase()

    if (encoding === 'iso-8859-1' || encoding === 'latin1') {
      encoding = 'windows-1252'
    }

    return decodeBytes(bytes, encoding)
  }
}

export const serviceOG = new ServiceOG()
