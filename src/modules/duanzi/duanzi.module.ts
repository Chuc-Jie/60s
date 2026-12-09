import type { Context } from 'hono'
import type { Env } from '../../types.ts'
import { Common, json, text, markdown, param } from '../../common.ts'
import duanziData from './duanzi.json' with { type: 'json' }

class ServiceDuanzi {
  handle() {
    return async (c: Context<Env>) => {
      const id = await param(c, 'id')

      let result: string

      if (id) {
        // 获取指定ID的段子
        const index = parseInt(id)
        if (index >= 0 && index < duanziData.length) {
          result = duanziData[index]
        } else {
          
          return json(c, null, 404, `未找到ID为 ${index} 的段子`)
        }
      } else {
        // 随机获取段子（默认行为）
        result = Common.randomItem(duanziData)
      }

      switch (c.get('encoding')) {
        case 'text':
          return text(c, result)

        case 'markdown':
          return markdown(c, `# 😄 段子\n\n${result}\n\n---\n\n*第 ${duanziData.findIndex((item) => item === result) + 1} 条段子*`)

        case 'json':
        default:
          return json(c, {
            index: duanziData.findIndex((item) => item === result),
            duanzi: result,
          })
          break
      }
    }
  }
}

export const serviceDuanzi = new ServiceDuanzi()
