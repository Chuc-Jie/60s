import pkg from '../package.json' with { type: 'json' }
import { DOC_GROUPS } from './docs/index.ts'
import { renderDocs } from './docs/render.ts'

let cached: string | null = null

/** 文档页 HTML 有 300KB 量级，首次访问时才渲染，之后复用 */
export function getDocsHTML(): string {
  return (cached ??= renderDocs(DOC_GROUPS, pkg.version))
}
