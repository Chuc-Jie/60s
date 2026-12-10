import type { Context } from 'hono'
import type { Env } from '../types.ts'
import { Common, json, text, markdown, clientIP } from '../common.ts'
/** 洲代号 → 中文名，ip.sb 返回的是 continent_code */
const CONTINENT_NAMES: Record<string, string> = {
  AF: '非洲',
  AN: '南极洲',
  AS: '亚洲',
  EU: '欧洲',
  NA: '北美洲',
  OC: '大洋洲',
  SA: '南美洲',
}

/** 同一 IP 的地理信息缓存 10 分钟；/v2/ip 不带参数时 URL 不固定，靠这里兜住重复查询 */
const GEO_TTL_MS = 10 * 60 * 1000
const geoCache = new Map<string, { info: IpInfo; at: number }>()

/** 公网 IP 60 秒内复用，避免每个请求都打三个探测服务 */
let publicIPCache = { ip: '', at: 0 }

class ServiceIP {
  getClientIP(requestHeaders: Headers): string {
    const headerFields = ['x-forwarded-for', 'x-real-ip', 'x-client-ip', 'x-real-client-ip']

    for (const field of headerFields) {
      const value = requestHeaders.get(field)?.trim()

      if (value) {
        // 取逗号分隔的第一个 IP，去除空格
        const firstIP = value.split(',')[0].trim()
        if (firstIP) return firstIP
      }
    }

    return ''
  }

  // 检查是否为本地或内网 IP
  private isLocalIP(ip: string): boolean {
    if (!ip) return false

    // IPv6 本地地址
    if (ip === '::1' || ip.startsWith('::ffff:127.')) return true

    // IPv4 本地和内网地址
    if (ip === '127.0.0.1' || ip === 'localhost') return true

    // 私有网络地址段
    if (ip.startsWith('192.168.') || ip.startsWith('10.')) return true

    // 172.16.0.0/12 (172.16.0.0 - 172.31.255.255)
    if (ip.startsWith('172.')) {
      const parts = ip.split('.')
      if (parts.length >= 2) {
        const secondOctet = parseInt(parts[1], 10)
        return secondOctet >= 16 && secondOctet <= 31
      }
    }

    return false
  }

  // 获取公网 IP
  private async getPublicIP(): Promise<string> {
    try {
      if (publicIPCache.ip && Date.now() - publicIPCache.at < 60_000) return publicIPCache.ip

      // 三个服务并发，谁先返回有效 IP 用谁，避免串行超时叠加成 3 秒
      const services = ['https://api.ipify.org?format=text', 'https://ifconfig.me/ip', 'https://icanhazip.com']

      const tasks = services.map(async (service) => {
        const response = await fetch(service, { signal: AbortSignal.timeout(1500) })
        if (!response.ok) throw new Error('bad status')
        const ip = (await response.text()).trim()
        if (!ip || this.isLocalIP(ip)) throw new Error('bad ip')
        return ip
      })

      try {
        const ip = await Promise.any(tasks)
        publicIPCache = { ip, at: Date.now() }
        return ip
      } catch {
        return '' // 所有服务都失败时返回空字符串
      }
    } catch {
      return ''
    }
  }

  handle() {
    return async (c: Context<Env>) => {
      let ip = this.getClientIP(c.req.raw.headers) || clientIP(c)
      const inputIp = c.req.query('ip') || ''

      // 优先使用请求参数中的 IP
      if (inputIp) {
        ip = inputIp
      }

      // 如果是本地 IP，尝试获取公网 IP
      if (!inputIp && this.isLocalIP(ip)) {
        const publicIP = await this.getPublicIP()

        if (publicIP) {
          ip = publicIP
        }
      }

      switch (c.get('encoding')) {
        case 'text':
          return text(c, ip)

        case 'markdown': {
          const data = await this.fetchIpInfo(ip)
          return markdown(c, `# 🌐 IP 地址查询\n\n## ${ip}\n\n${data.continent ? `**洲**: ${data.continent}\n\n` : ''}${data.country ? `**国家**: ${data.country}\n\n` : ''}${data.prov ? `**省份**: ${data.prov}\n\n` : ''}${data.city ? `**城市**: ${data.city}\n\n` : ''}${data.district ? `**区县**: ${data.district}\n\n` : ''}${data.isp ? `**运营商**: ${data.isp}` : ''}`)
        }

        case 'json':
        default: {
          const data = await this.fetchIpInfo(ip)
          return json(c, data)
        }
      }
    }
  }

  async fetchIpInfo(ip: string): Promise<IpInfo> {
    // https://qifu-api.baidubce.com/ip/geo/v1/district?ip=
    // 上述接口已失效，使用 ip.sb 接口简单 fallback 对齐，防止接口异常
    const cached = geoCache.get(ip)
    if (cached && Date.now() - cached.at < GEO_TTL_MS) return cached.info

    const data = await (
      await fetch('https://api.ip.sb/geoip/' + encodeURIComponent(ip), { signal: AbortSignal.timeout(4000) })
    )
      .json()
      .catch(() => {})

    const info: IpInfo = {
      ip,
      continent: CONTINENT_NAMES[String(data?.continent_code || '').toUpperCase()] || '',
      country: data?.country || '',
      zipcode: '',
      timezone: data?.timezone || '',
      accuracy: '',
      owner: '',
      isp: data?.isp || '',
      source: 'ip.sb',
      areacode: '',
      adcode: '',
      asnumber: String(data?.asn || ''),
      lat: data?.latitude || '',
      lng: data?.longitude || '',
      radius: '',
      prov: data?.region || '',
      city: data?.city || '',
      district: '',
    }

    // 只有拿到真实数据才缓存，上游失败时下次请求还能重试
    if (data) geoCache.set(ip, { info, at: Date.now() })

    return info
  }
}

interface IpInfo {
  ip: string // '222.79.47.25'
  continent: string // '亚洲'
  country: string // '中国'
  zipcode: string // '350007'
  timezone: string // 'UTC+8'
  accuracy: string // '区县'
  owner: string // '中国电信'
  isp: string // '中国电信'
  source: string // '数据挖掘'
  areacode: string // 'CN'
  adcode: string // '350104'
  asnumber: string // '4134'
  lat: string // '26.016978'
  lng: string // '119.323547'
  radius: string // '13.7621'
  prov: string // '福建省'
  city: string // '福州市'
  district: string // '仓山区'
}

export const serviceIP = new ServiceIP()
