
import handler from '../api/index.ts'

const PATHS = [
  '/', '/health', '/docs', '/endpoints',
  '/v2/60s', '/v2/60s/rss', '/v2/answer', '/v2/baike', '/v2/bili', '/v2/bing', '/v2/changya',
  '/v2/chemical', '/v2/douyin', '/v2/duanzi', '/v2/epic', '/v2/exchange-rate', '/v2/fabing',
  '/v2/hitokoto', '/v2/ip', '/v2/kfc', '/v2/luck', '/v2/today-in-history', '/v2/toutiao',
  '/v2/weibo', '/v2/zhihu', '/v2/lunar', '/v2/ai-news', '/v2/it-news', '/v2/it-news/rank',
  '/v2/awesome-js', '/v2/qrcode', '/v2/dad-joke', '/v2/rednote', '/v2/dongchedi', '/v2/moyu',
  '/v2/quark', '/v2/whois', '/v2/health', '/v2/password', '/v2/password/check',
  '/v2/maoyan/all/movie', '/v2/maoyan/realtime/movie', '/v2/maoyan/realtime/tv', '/v2/maoyan/realtime/web',
  '/v2/hacker-news/new', '/v2/hacker-news/top', '/v2/hacker-news/best',
  '/v2/baidu/hot', '/v2/baidu/teleplay', '/v2/baidu/tieba',
  '/v2/weather/realtime', '/v2/weather/forecast',
  '/v2/ncm-rank/list', '/v2/color/random', '/v2/color/palette', '/v2/lyric',
  '/v2/fuel-price', '/v2/gold-price', '/v2/olympics', '/v2/olympics/events',
  '/v2/douban/weekly/movie', '/v2/douban/weekly/tv_chinese', '/v2/douban/weekly/tv_global',
  '/v2/douban/weekly/show_chinese', '/v2/douban/weekly/show_global',
  '/v2/og', '/v2/hash', '/v2/fanyi', '/v2/fanyi/langs',
  '/v2/beta/kuan', '/v2/beta/qq/profile',
]

function makeRes() {
  let done
  const finished = new Promise(r => { done = r })
  const res = {
    status: 0, headers: {}, chunks: [], finished,
    writeHead(s, h) { res.status = s; res.headers = h || {} },
    write(c) { res.chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)) },
    end(c) { if (c) res.chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)); done() },
  }
  return res
}

async function call(path, method = 'GET') {
  const res = makeRes()
  const req = { method, url: path, headers: { host: 'localhost' } }
  const t0 = Date.now()
  const to = new Promise(r => setTimeout(() => r('TIMEOUT'), 45000))
  await Promise.race([handler(req, res).then(() => res.finished), to])
  const ms = Date.now() - t0
  if (res.status === 0) return { path, ms, status: 'NO-RESPONSE' }
  const body = Buffer.concat(res.chunks).toString('utf8')
  let verdict = 'OK'
  let detail = ''
  try {
    const j = JSON.parse(body)
    const isEmpty = j && j.data !== undefined && (Array.isArray(j.data) ? j.data.length === 0 : (j.data && typeof j.data === 'object' && Object.keys(j.data).length === 0))
    if (j && j.code !== undefined && j.code !== 200) { verdict = 'ERR'; detail = String(j.message || '').slice(0, 120) }
    else if (isEmpty) { verdict = 'EMPTY'; detail = String(j.message || 'data empty').slice(0, 120) }
    else detail = 'len=' + body.length
  } catch {
    verdict = res.status >= 400 ? 'HTTP' + res.status : 'NONJSON'
    detail = body.slice(0, 120).replace(/\s+/g, ' ')
  }
  return { path, ms, status: res.status, verdict, detail }
}

const results = []
const CONC = 6
let i = 0
async function worker() {
  while (i < PATHS.length) {
    const p = PATHS[i++]
    try { results.push(await call(p)) } catch (e) { results.push({ path: p, status: 'THROW', verdict: 'ERR', detail: String(e.message).slice(0, 150), ms: 0 }) }
  }
}
await Promise.all(Array.from({ length: CONC }, worker))
results.sort((a, b) => PATHS.indexOf(a.path) - PATHS.indexOf(b.path))
const bad = results.filter(r => r.verdict !== 'OK')
console.log('TOTAL', results.length, 'BAD', bad.length)
for (const r of results) console.log([r.verdict, r.status, r.ms + 'ms', r.path, r.detail].join(' | '))
