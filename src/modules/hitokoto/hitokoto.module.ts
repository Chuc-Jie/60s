import type { Context } from 'hono'
import type { Env } from '../../types.ts'
import { Common, json, text, markdown, param } from '../../common.ts'
import hitokotoData from './hitokoto.json' with { type: 'json' }

class ServiceHitokoto {
  handle() {
    return async (c: Context<Env>) => {
      const id = await param(c, 'id')
      
      let result: string
      
      if (id) {
        // 获取指定ID的句子
        const index = parseInt(id)
        if (index >= 0 && index < hitokotoData.length) {
          result = hitokotoData[index]
        } else {
          
          return json(c, null, 404, `未找到ID为 ${index} 的句子`)
        }
      } else {
        // 随机获取句子（默认行为）
        result = Common.randomItem(hitokotoData)
      }

      switch (c.get('encoding')) {
        case 'text':
          return text(c, result)

        case 'markdown':
          return markdown(c, `# 一言\n\n> ${result}\n\n---\n\n*第 ${hitokotoData.findIndex((item) => item === result) + 1} 条*`)

        case 'json':
        default:
          return json(c, {
            index: hitokotoData.findIndex((item) => item === result),
            hitokoto: result,
          })
          break
      }
    }
  }
}

export const serviceHitokoto = new ServiceHitokoto()
