import type { Context } from 'hono'
import type { Env } from '../types.ts'
import { Common, json, text, markdown } from '../common.ts'

class ServiceBili {
  handle() {
    return async (c: Context<Env>) => {
      const data = await this.#fetch()

      switch (c.get('encoding')) {
        case 'text':
          return text(c, `B站实时热搜\n\n${data
            .map((e, i) => `${i + 1}. ${e.title}`)
            .slice(0, 20)
            .join('\n')}`)
          break

        case 'markdown':
          return markdown(c, `# B站实时热搜\n\n${data
            .slice(0, 20)
            .map((e, i) => `${i + 1}. [${e.title}](${e.link})`)
            .join('\n')}`)
          break

        case 'json':
        default:
          return json(c, data)
      }
    }
  }

  async #fetch() {
    const options = {
      headers: {
        'User-Agent': Common.chromeUA,
        'X-Real-IP': '157.255.219.143',
        'X-Forwarded-For': '157.255.219.143',
      },
    }

    try {
      const api = 'https://api.bilibili.com/x/web-interface/wbi/search/square?limit=50'
      const { data = {} } = await (await fetch(api, options)).json()

      return ((data?.trending?.list || []) as Item[]).map((item) => {
        return {
          title: item.keyword || item.show_name,
          link: `https://search.bilibili.com/all?keyword=${encodeURIComponent(item.keyword)}`,
        }
      })
    } catch {
      const api = 'https://app.bilibili.com/x/v2/search/trending/ranking?limit=50'
      const { data = {} } = await (await fetch(api, options)).json()

      return ((data?.list?.filter((e: any) => +e?.is_commercial === 0) || []) as Item[]).map((item) => {
        return {
          title: item.keyword || item.show_name,
          link: `https://search.bilibili.com/all?keyword=${encodeURIComponent(item.keyword)}`,
        }
      })
    }
  }
}

export const serviceBili = new ServiceBili()

interface Item {
  icon?: string
  hot_id: number
  keyword: string
  position: number
  show_name: string
  word_type: number
  is_commercial: string
}
