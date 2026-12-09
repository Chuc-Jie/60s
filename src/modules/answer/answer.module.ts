import type { Context } from 'hono'
import type { Env } from '../../types.ts'
import { Common, json, text, markdown, param } from '../../common.ts'
import answerData from './answer.json' with { type: 'json' }

class ServiceAnswer {
  handle() {
    return async (c: Context<Env>) => {
      const id = await param(c, 'id')

      let result: any

      if (id) {
        // 获取指定ID的答案
        const index = parseInt(id)
        if (index >= 0 && index < answerData.length) {
          result = answerData[index]
        } else {
          
          return json(c, null, 404, `未找到ID为 ${index} 的答案`)
        }
      } else {
        // 随机获取答案（默认行为）
        result = Common.randomItem(answerData)
      }

      switch (c.get('encoding')) {
        case 'text':
          return text(c, result.answer)

        case 'markdown':
          return markdown(c, `# 答案之书\n\n## ${result.answer}\n\n---\n\n*第 ${answerData.findIndex((item) => item === result) + 1} 条答案*`)

        case 'json':
        default:
          return json(c, {
            ...result,
            index: answerData.findIndex((item) => item === result),
          })
          break
      }
    }
  }
}

export const serviceAnswer = new ServiceAnswer()
