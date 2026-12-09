import type { Context } from 'hono'
import type { Env } from '../types.ts'
import { Common, json, text, markdown, param } from '../common.ts'

class ServiceChemical {
  handle() {
    return async (c: Context<Env>) => {
      const id = await param(c, 'id')

      const finalId = id || Common.randomInt(1, 60_000_000).toString()

      const res = await fetch(`https://www.chemspider.com/Chemical-Structure.${finalId}.html`)
      const html = await res.text()
      const raw = JSON.parse(/id="__NUXT_DATA__"[^>]*>([^<]*)</.exec(html)?.[1] || '[]') as unknown[]

      // NUXT 载荷是扁平数组：对象里的字段值是指向数组中另一项的下标
      const resolve = (ref: unknown) => (typeof ref === 'number' ? raw[ref] : ref)

      const compound = raw.find(
        (item): item is Record<string, unknown> =>
          !!item && typeof item === 'object' && !Array.isArray(item) && 'ChemSpiderId' in item,
      )

      if (!compound) throw new Error('化学物质数据解析失败')

      const massData = (resolve(compound.MolecularMass) || {}) as Record<string, unknown>
      const toNumber = (ref: unknown) => {
        const value = Number(resolve(ref))
        return Number.isFinite(value) ? value : undefined
      }

      const result = {
        id: +finalId,
        name: String(resolve(compound.Title) || ''),
        mass: toFixedNumber(toNumber(massData.AverageMass), 3),
        formula: String(resolve(compound.MolecularFormula) || ''),
        image: `https://legacy.chemspider.com/ImagesHandler.ashx?id=${finalId}`,
        monoisotopicMass: toFixedNumber(toNumber(massData.MonoisotopicMass), 3),
      }

      switch (c.get('encoding')) {
        case 'text':
          return text(c, `化学元素信息\n名称: ${result.name}\n分子式: ${result.formula}\n质量: ${result.mass}\n单同位素质量: ${result.monoisotopicMass}`)

        case 'markdown':
          return markdown(c, `# 🧪 化学物质信息\n\n## ${result.name}\n\n**分子式**: ${result.formula}\n\n**质量**: ${result.mass}\n\n**单同位素质量**: ${result.monoisotopicMass}\n\n![结构式](${result.image})\n\n*ID: ${result.id}*`)

        case 'json':
        default:
          return json(c, result)
      }
    }
  }
}

export const serviceChemical = new ServiceChemical()

function toFixedNumber(num: number | undefined, fixed: number): number | string {
  return typeof num === 'number' && Number.isFinite(num) ? +num.toFixed(fixed) : ''
}
