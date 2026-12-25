import { gunzipSync } from 'node:zlib'
import { describe, expect, it, vi } from 'vitest'

import { createApp } from '../src/app.ts'

const app = createApp()
const get = (path: string, headers: Record<string, string> = {}) => app.request('http://localhost' + path, { headers })

describe('response cache middleware', () => {
  it('caches deterministic JSON and refreshes per-request headers on hits', async () => {
    const url = '/v3/duanzi?id=0&case=basic'
    const first = await get(url, { 'x-request-id': 'first' })
    expect(first.status).toBe(200)
    expect(first.headers.get('x-cache')).toBe('MISS')
    expect(first.headers.get('content-type')).toContain('application/json')
    expect(first.headers.get('vary')).toBe('accept, accept-encoding')
    expect(first.headers.get('cache-control')).toContain('s-maxage=86400')
    expect(first.headers.get('cache-control')).toContain('stale-while-revalidate=86400')
    expect(first.headers.get('etag')).toBeTruthy()
    expect(first.headers.get('x-request-id')).toBe('first')
    expect(first.headers.get('server-timing')).toBeTruthy()

    const etag = first.headers.get('etag')
    const payload = await first.json()
    const second = await get(url, { 'x-request-id': 'second' })
    expect(second.status).toBe(200)
    expect(second.headers.get('x-cache')).toBe('HIT')
    expect(second.headers.get('x-request-id')).toBe('second')
    expect(second.headers.get('server-timing')).toBeTruthy()
    expect(second.headers.get('vary')).toBe('accept, accept-encoding')
    expect(second.headers.get('etag')).toBe(etag)
    expect(Number(second.headers.get('age'))).toBeGreaterThanOrEqual(0)
    expect(await second.json()).toEqual(payload)
  })

  it('keeps content-negotiated variants in separate cache entries', async () => {
    const url = '/v3/duanzi?id=0&case=negotiate'
    const firstJson = await get(url)
    expect(firstJson.headers.get('x-cache')).toBe('MISS')
    expect(firstJson.headers.get('content-type')).toContain('application/json')

    const firstText = await get(url, { accept: 'text/plain' })
    expect(firstText.headers.get('x-cache')).toBe('MISS')
    expect(firstText.headers.get('content-type')).toContain('text/plain')
    expect(firstText.headers.get('vary')).toBe('accept, accept-encoding')
    const text = await firstText.text()

    const secondText = await get(url, { accept: 'text/plain' })
    expect(secondText.headers.get('x-cache')).toBe('HIT')
    expect(await secondText.text()).toBe(text)

    const secondJson = await get(url)
    expect(secondJson.headers.get('x-cache')).toBe('HIT')
    expect(secondJson.headers.get('content-type')).toContain('application/json')
  })

  it('bypasses cache for forceUpdate and answers matching ETags with 304', async () => {
    const url = '/v3/duanzi?id=0&case=conditional'
    const first = await get(url)
    expect(first.headers.get('x-cache')).toBe('MISS')
    const etag = first.headers.get('etag')!

    const forced = await get(url + '&forceUpdate=1', { 'x-request-id': 'forced' })
    expect(forced.status).toBe(200)
    expect(forced.headers.get('x-cache')).toBeNull()
    expect(forced.headers.get('x-request-id')).toBe('forced')

    const hit = await get(url)
    expect(hit.headers.get('x-cache')).toBe('HIT')
    expect(hit.headers.get('etag')).toBe(etag)

    const notModified = await get(url, { 'if-none-match': etag })
    expect(notModified.status).toBe(304)
    expect(notModified.headers.get('x-cache')).toBe('HIT')
    expect(notModified.headers.get('etag')).toBe(etag)
  })

  it('does not HTTP-cache random responses without an id', async () => {
    const url = '/v3/duanzi?case=random'
    const first = await get(url)
    const second = await get(url)
    expect(first.status).toBe(200)
    expect(second.status).toBe(200)
    expect(first.headers.get('x-cache')).toBeNull()
    expect(second.headers.get('x-cache')).toBeNull()
  })

  it('precompresses eligible cached bodies and serves gzip when accepted', async () => {
    const url = '/v3/openapi.json'
    const first = await get(url)
    expect(first.headers.get('x-cache')).toBe('MISS')
    const original = await first.json()

    const gz = await get(url, { 'accept-encoding': 'gzip' })
    expect(gz.status).toBe(200)
    expect(gz.headers.get('x-cache')).toBe('HIT')
    expect(gz.headers.get('content-encoding')).toBe('gzip')
    expect(gz.headers.get('content-length')).toBeTruthy()
    const inflated = gunzipSync(Buffer.from(await gz.arrayBuffer())).toString('utf8')
    expect(JSON.parse(inflated)).toEqual(original)
  })

  it('caches v2 responses and keeps deprecation headers on hits', async () => {
    const url = '/v2/hash?content=v2-cache-probe'
    const first = await get(url)
    expect(first.status).toBe(200)
    expect(first.headers.get('x-cache')).toBe('MISS')
    expect(first.headers.get('etag')).toBeTruthy()
    expect(first.headers.get('deprecation')).toBe('true')
    const second = await get(url)
    expect(second.status).toBe(200)
    expect(second.headers.get('x-cache')).toBe('HIT')
    expect(second.headers.get('deprecation')).toBe('true')
    expect(second.headers.get('sunset')).toBeTruthy()
    expect(second.headers.get('link')).toContain('/v3')
  })

  it('expires memory entries after the route TTL', async () => {
    const now = vi.spyOn(Date, 'now')
    const base = Date.UTC(2026, 0, 1)
    now.mockReturnValue(base)
    try {
      const url = '/v3/duanzi?id=0&case=ttl'
      expect((await get(url)).headers.get('x-cache')).toBe('MISS')
      now.mockReturnValue(base + 86_400_000 - 1)
      expect((await get(url)).headers.get('x-cache')).toBe('HIT')
      now.mockReturnValue(base + 86_400_000)
      const expired = await get(url)
      expect(expired.headers.get('x-cache')).toBe('MISS')
      expect(expired.status).toBe(200)
    } finally {
      now.mockRestore()
    }
  })
})
