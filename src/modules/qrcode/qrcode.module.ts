import { Buffer } from 'node:buffer'
import type { Context } from 'hono'
import type { Env } from '../../types.ts'
import { Common, json, text, markdown, argsRequired, param } from '../../common.ts'
import qrcode, { type Params } from 'yaqrcode'

class ServiceQRCode {
  handle() {
    return async (c: Context<Env>) => {
      const content = await param(c, 'text')

      if (!content) {
        return argsRequired(c, 'text')
      }

      const size = await param(c, 'size')
      const level = await param(c, 'level')
      const type = await param(c, 'type')

      const dataURI = qrcode(content, {
        size: size ? Number.parseInt(size) : 256,
        errorCorrectLevel: (level || 'M').toUpperCase() as 'L' | 'M' | 'Q' | 'H',
        typeNumber: type ? (Number.parseInt(type) as Params['typeNumber']) : undefined,
      })

      const rawBase64 = dataURI.split(',')[1] || ''

      switch (c.get('encoding')) {
        case 'text': {
          return text(c, rawBase64)
        }

        case 'markdown': {
          return markdown(
            c,
            `# 📱 二维码生成\n\n**内容**: ${content}\n\n**尺寸**: ${size || 256}px\n\n**纠错级别**: ${(level || 'M').toUpperCase()}\n\n![QR Code](${dataURI})`,
          )
        }

        case 'json': {
          return json(c, {
            mime_type: 'image/gif',
            text: content,
            base64: rawBase64,
            data_uri: dataURI,
          })
          break
        }

        case 'image':
        default: {
          return c.body(Buffer.from(rawBase64, 'base64'), 200, { 'Content-Type': 'image/gif' })
        }
      }
    }
  }
}

export const serviceQRCode = new ServiceQRCode()
