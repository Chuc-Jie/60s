import pkg from '../package.json' with { type: 'json' }
import { DOC_GROUPS } from './docs/index.ts'
import { renderDocs } from './docs/render.ts'

export const docsHTML = renderDocs(DOC_GROUPS, pkg.version)
