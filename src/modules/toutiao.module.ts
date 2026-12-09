import type { Context } from 'hono'
import type { Env } from '../types.ts'
import { Common, json, text, markdown } from '../common.ts'

class ServiceToutiao {
  handle() {
    return async (c: Context<Env>) => {
      const data = await this.#fetch()

      switch (c.get('encoding')) {
        case 'text':
          return text(c, `头条实时热搜\n\n${data
            .map((e, idx) => `${idx + 1}. ${e.title} (${e.hot_value})`)
            .slice(0, 20)
            .join('\n')}`)
          break

        case 'markdown':
          return markdown(c, `# 头条实时热搜\n\n${data
            .slice(0, 20)
            .map(
              (e, idx) =>
                `### ${idx + 1}. [${e.title}](${e.link}) \`热度: ${e.hot_value}\`\n\n${e.cover ? `![${e.title}](${e.cover})\n\n` : ''}---\n`,
            )
            .join('\n')}`)
          break

        case 'json':
        default:
          return json(c, data)
      }
    }
  }

  async #fetch() {
    const api = 'https://www.toutiao.com/hot-event/hot-board/?origin=toutiao_pc'
    const { data = [] } = await (await fetch(api)).json()

    return (data as Item[]).map((e) => ({
      title: e.Title,
      hot_value: +e.HotValue,
      cover: e.Image.url,
      link: e.Url.split('?')[0].replace(/\/$/, ''),
    }))
  }
}

export const serviceToutiao = new ServiceToutiao()

interface Item {
  ClusterId: number
  Title: string
  LabelUrl: string
  Label: string
  Url: string
  HotValue: string
  Schema: string
  LabelUri: {
    uri: string
    url: string
    width: number
    height: number
    url_list: { url: string }[] | null
    image_type: number
  }
  ClusterIdStr: string
  ClusterType: number
  QueryWord: string
  InterestCategory?: string[]
  Image: {
    uri: string
    url: string
    width: number
    height: number
    url_list: { url: string }[]
    image_type: number
  }
  LabelDesc?: string
}
