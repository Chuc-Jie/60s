import type { Context } from 'hono'
import type { Env } from '../types.ts'
import { Common, json, text, markdown } from '../common.ts'

class ServiceDongchedi {
  handle() {
    return async (c: Context<Env>) => {
      const list = await this.#fetch()

      switch (c.get('encoding')) {
        case 'text':
          return text(c, `懂车帝热搜\n\n${list
            .slice(0, 20)
            .map((e, i) => `${i + 1}. ${e.title} (${e.score_desc})`)
            .join('\n')}`)
          break

        case 'markdown':
          return markdown(c, `# 懂车帝热搜\n\n${list
            .slice(0, 20)
            .map((e, i) => `${i + 1}. [${e.title}](${e.url}) \`${e.score_desc}\``)
            .join('\n')}`)
          break

        case 'json':
        default:
          return json(c, list)
      }
    }
  }

  #formateScore(score: number) {
    if (score >= 10000) return (score / 10000).toFixed(1) + 'w'
    return score.toString()
  }

  async #fetch() {
    // const api = 'https://www.dongchedi.com/motor/searchpage/launcher/main/v1/?aid=1839&app_name=auto_web_pc'
    // const response = await fetch(api)
    // const data = await response.json()

    const api = 'https://www.dongchedi.com/motor/searchpage/launcher/main/v1/?aid=1839&app_name=auto_web_pc'
    const res = await fetch(api, { headers: { 'user-agent': Common.chromeUA } })

    if (!res.ok) throw new Error(`获取懂车帝热搜失败: HTTP ${res.status}`)

    const json = (await res.json()) as { data?: { rank_board?: { rank_code: number; tops?: HotItem[] }[] } }
    const boards = json?.data?.rank_board || []
    const hotBoard = boards.find((e) => e.rank_code === 0) || boards[0]

    return (hotBoard?.tops || []).map((e, idx) => ({
      rank: idx + 1,
      title: e.title,
      url: `https://www.dongchedi.com/search?keyword=${encodeURIComponent(e.title)}`,
      score: e.score || 0,
      score_desc: e.description || (e.score ? this.#formateScore(e.score) : ''),
    }))
  }
}

export const serviceDongchedi = new ServiceDongchedi()

interface HotItem {
  gid?: string
  title: string
  is_hot?: number
  score?: number
  description?: string
  serial_icon?: string
  detail_url?: string
}
