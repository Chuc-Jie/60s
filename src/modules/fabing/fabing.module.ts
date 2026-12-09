import type { Context } from 'hono'
import type { Env } from '../../types.ts'
import { Common, json, text, markdown, param } from '../../common.ts'
import fabingData from './fabing.json' with { type: 'json' }

class ServiceFabing {
  handle() {
    return async (c: Context<Env>) => {
      const name = (await param(c, 'name')) || '主人'
      const id = await param(c, 'id')
      
      let result: string
      
      if (id) {
        // 获取指定ID的发病文学
        const index = parseInt(id)
        if (index >= 0 && index < fabingData.length) {
          result = fabingData[index].replaceAll('[name]', name)
        } else {
          
          return json(c, null, 404, `未找到ID为 ${index} 的发病文学`)
        }
      } else {
        // 随机获取发病文学（默认行为）
        result = Common.randomItem(fabingData).replaceAll('[name]', name)
      }

      switch (c.get('encoding')) {
        case 'text':
          return text(c, result)

        case 'markdown':
          return markdown(c, `# 💝 发病文学\n\n${result}\n\n---\n\n*献给: **${name}***`)

        case 'json':
        default:
          return json(c, {
            index: fabingData.findIndex(item => item.replaceAll('[name]', name) === result),
            saying: result,
          })
          break
      }
    }
  }
}

export const serviceFabing = new ServiceFabing()
