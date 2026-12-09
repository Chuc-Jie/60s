import type { Context } from 'hono'
import type { Env } from '../../types.ts'
import { Common, json, param, text, markdown } from '../../common.ts'
import questionsData from './awesome-js.json' with { type: 'json' }

interface JavaScriptQuestion {
  id: number
  question: string
  code?: string
  options: string[]
  answer: string
  explanation: string
}

class ServiceAwesomeJs {
  handle() {
    return async (c: Context<Env>) => {
      const id = await param(c, 'id')

      let result: JavaScriptQuestion

      if (id) {
        const questionId = Number.parseInt(id)
        const question = questionsData.find((q) => q.id === questionId)

        if (!question) {
          return json(c, null, 404, `未找到 ID 为 ${questionId} 的问题`)
        }

        result = question
      } else {
        result = Common.randomItem(questionsData)
      }

      switch (c.get('encoding')) {
        case 'text':
          return text(c, this.formatQuestionText(result))

        case 'markdown':
          return markdown(c, this.formatQuestionMarkdown(result))

        case 'json':
        default:
          return json(c, result)
      }
    }
  }

  private formatQuestionText(question: JavaScriptQuestion): string {
    let text = `${question.question}\n\n`

    if (question.code) {
      text += `代码:\n${question.code}\n\n`
    }

    text += '选项:\n'
    question.options.forEach((option) => {
      text += `${option}\n`
    })

    text += `\n答案: ${question.answer}\n\n`
    text += `解释: ${question.explanation}`

    return text
  }

  private formatQuestionMarkdown(question: JavaScriptQuestion): string {
    let md = `# 💻 JavaScript 面试题 #${question.id}\n\n## ${question.question}\n\n`

    if (question.code) {
      md += `\`\`\`javascript\n${question.code}\n\`\`\`\n\n`
    }

    md += `### 选项\n\n`
    question.options.forEach((option) => {
      md += `- ${option}\n`
    })

    md += `\n### ✅ 答案\n\n**${question.answer}**\n\n### 💡 解释\n\n${question.explanation}`

    return md
  }
}

export const serviceAwesomeJs = new ServiceAwesomeJs()
