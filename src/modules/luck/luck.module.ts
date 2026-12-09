import type { Context } from 'hono'
import type { Env } from '../../types.ts'
import { Common, json, text, markdown, param } from '../../common.ts'
import luckData from './luck.json' with { type: 'json' }

class ServiceLuck {
  handle() {
    return async (c: Context<Env>) => {
      const id = await param(c, 'id')
      
      let result: any
      
      if (id) {
        // 获取指定ID的运势
        const index = parseInt(id)
        if (index >= 0 && index < luckData.length) {
          const luck = luckData[index]
          const tip = Common.randomItem(luck.content)
          const tip_index = luck.content.indexOf(tip)
          result = {
            luck_desc: luck['good-luck'],
            luck_rank: luck.rank,
            luck_tip: tip,
            luck_tip_index: tip_index,
          }
        } else {
          
          return json(c, null, 404, `未找到ID为 ${index} 的运势`)
        }
      } else {
        // 随机获取运势（默认行为）
        const luck = Common.randomItem(luckData)
        const tip = Common.randomItem(luck.content)
        const tip_index = luck.content.indexOf(tip)
        result = {
          luck_desc: luck['good-luck'],
          luck_rank: luck.rank,
          luck_tip: tip,
          luck_tip_index: tip_index,
        }
      }

      switch (c.get('encoding')) {
        case 'text':
          return text(c, `${result.luck_desc}: ${result.luck_tip}`)

        case 'markdown':
          return markdown(c, `# 🍀 今日运势\n\n## ${result.luck_desc}\n\n> ${result.luck_tip}\n\n**运势等级**: ${result.luck_rank}/10`)

        case 'json':
        default:
          return json(c, result)
      }
    }
  }
}

export const serviceLuck = new ServiceLuck()
