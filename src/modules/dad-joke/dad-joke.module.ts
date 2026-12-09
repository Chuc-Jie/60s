import type { Context } from 'hono'
import type { Env } from '../../types.ts'
import { Common, json, text, markdown, param } from '../../common.ts'
import dadJokeList from './dad-joke.json' with { type: 'json' }

class ServiceDadJoke {

  handle() {
    return async (c: Context<Env>) => {
      const id = await param(c, 'id')

      let result: string

      if (id) {
        // 获取指定 ID 的冷笑话
        const index = parseInt(id)
        if (index >= 0 && index < dadJokeList.length) {
          result = dadJokeList[index]
        } else {
          
          return json(c, null, 404, `未找到 ID 为 ${index} 的冷笑话`)
        }
      } else {
        // 随机获取冷笑话（默认行为）
        result = Common.randomItem(dadJokeList)
      }

      switch (c.get('encoding')) {
        case 'text':
          return text(c, result)

        case 'markdown':
          return markdown(c, `# 😂 Dad Joke\n\n${result}\n\n---\n\n*#${dadJokeList.findIndex((item) => item === result) + 1}*`)

        case 'json':
        default:
          return json(c, {
            index: dadJokeList.findIndex((item) => item === result),
            content: result,
          })
          break
      }
    }
  }

}

export const serviceDadJoke = new ServiceDadJoke()