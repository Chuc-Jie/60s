import { gzipSync } from 'node:zlib'

const BASE = process.env.BASE || 'http://127.0.0.1:4400'
const REPS = Number(process.env.REPS || 8)

const PATHS = [
  '/health',
  '/endpoints',
  '/docs',
  '/v2/60s',
  '/v2/weibo',
  '/v2/zhihu',
  '/v2/douyin',
  '/v2/bili',
  '/v2/toutiao',
  '/v2/baidu/hot',
  '/v2/baidu/tieba',
  '/v2/dongchedi',
  '/v2/rednote',
  '/v2/quark',
  '/v2/weather/realtime',
  '/v2/weather/forecast',
  '/v2/gold-price',
  '/v2/it-news',
  '/v2/hacker-news/top',
  '/v2/ncm-rank/3778678',
  '/v2/douban/weekly/movie',
  '/v2/lunar',
  '/v2/today-in-history',
  '/v2/bing',
  '/v2/maoyan/all/movie',
  '/v2/ky?',
]

const pct = (arr, p) => {
  if (!arr.length) return 0
  const s = [...arr].sort((a, b) => a - b)
  return s[Math.min(s.length - 1, Math.floor((s.length - 1) * p))]
}

async function one(path) {
  const t0 = performance.now()
  const res = await fetch(BASE + path, { headers: { 'accept-encoding': 'identity' } })
  const buf = Buffer.from(await res.arrayBuffer())
  return { ms: performance.now() - t0, status: res.status, bytes: buf.length, buf, headers: res.headers }
}

async function bench(path) {
  try {
    await one(path)
  } catch (e) {
    console.log('warmup-fail ' + path + ' ' + e.message)
  }
  const ms = []
  let last = null
  for (let i = 0; i < REPS; i++) {
    const r = await one(path)
    ms.push(r.ms)
    last = r
  }
  const gz = last ? gzipSync(last.buf, { level: 6 }).length : 0
  const h = last?.headers
  const cc = h?.get('cache-control') || '-'
  const et = h?.get('etag') || '-'
  const ce = h?.get('content-encoding') || '-'
  const cl = h?.get('content-length') || '-'
  console.log(
    [
      path.padEnd(28),
      String(last?.status ?? 0).padEnd(4),
      ('p50=' + pct(ms, 0.5).toFixed(1)).padEnd(12),
      ('min=' + Math.min(...ms).toFixed(1)).padEnd(12),
      ('max=' + Math.max(...ms).toFixed(1)).padEnd(12),
      ('bytes=' + (last?.bytes ?? 0)).padEnd(12),
      ('gz=' + gz).padEnd(10),
      'cc=' + cc,
      'etag=' + (et === '-' ? '-' : 'y'),
      'ce=' + ce,
      'cl=' + cl,
    ].join(' '),
  )
}

console.log('== sequential (warm) ' + BASE + ' ==')
for (const p of PATHS) {
  if (p === '/v2/ky?') continue
  await bench(p)
}

async function burst(path, n = 30) {
  const t0 = performance.now()
  const rs = await Promise.all(Array.from({ length: n }, () => one(path)))
  const total = performance.now() - t0
  const ms = rs.map((r) => r.ms)
  console.log(
    'burst ' +
      path.padEnd(26) +
      ' n=' +
      n +
      ' wall=' +
      total.toFixed(0) +
      'ms p50=' +
      pct(ms, 0.5).toFixed(0) +
      ' max=' +
      Math.max(...ms).toFixed(0),
  )
}

console.log('== burst (30 concurrent, same URL) ==')
for (const p of ['/v2/60s', '/v2/weibo', '/v2/weather/realtime', '/v2/ncm-rank/3778678']) {
  await burst(p, 30)
}
