import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'

import { createApp } from '../src/app.ts'

const app = createApp()
const source = (await readFile(new URL('../skills/60s/SKILL.md', import.meta.url), 'utf8')).replace(/\r\n?/g, '\n')

describe('skill endpoint', () => {
  it('points public URLs at this deployment', async () => {
    const response = await app.request('http://localhost/skill.md')
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/markdown')

    const body = await response.text()
    expect(body.match(/https:\/\/60s\.youyer\.top/g)).toHaveLength(4)
    expect(body).not.toContain('60s.viki.moe')
  })

  it('serves the normalized markdown source', async () => {
    const response = await app.request('http://localhost/skill.md')
    expect(await response.text()).toBe(source)
  })
})
