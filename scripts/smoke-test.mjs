
import handler from '../api/index.ts'

const PATHS = [
  '/', '/health', '/docs', '/endpoints',
  '/v2/60s', '/v2/60s/rss', '/v2/answer', '/v2/baike?word=土豆', '/v2/bili', '/v2/bing', '/v2/changya',
  '/v2/chemical', '/v2/douyin', '/v2/duanzi', '/v2/epic', '/v2/exchange-rate', '/v2/fabing',
  '/v2/hitokoto', '/v2/ip', '/v2/kfc', '/v2/luck', '/v2/today-in-history', '/v2/toutiao',
  '/v2/weibo', '/v2/zhihu', '/v2/lunar', '/v2/ai-news', '/v2/it-news', '/v2/it-news/rank',
  '/v2/awesome-js', '/v2/qrcode?text=hello', '/v2/dad-joke', '/v2/rednote', '/v2/dongchedi', '/v2/moyu',
  '/v2/quark', '/v2/whois?domain=example.com', '/v2/health?height=180&weight=70&gender=male&age=30', '/v2/password', '/v2/password/check?password=123456',
  '/v2/maoyan/all/movie', '/v2/maoyan/realtime/movie', '/v2/maoyan/realtime/tv', '/v2/maoyan/realtime/web',
  '/v2/hacker-news/new', '/v2/hacker-news/top', '/v2/hacker-news/best',
  '/v2/baidu/hot', '/v2/baidu/teleplay', '/v2/baidu/tieba',
  '/v2/weather/realtime', '/v2/weather/forecast',
  '/v2/ncm-rank/list', '/v2/color/random', '/v2/color/palette', '/v2/lyric?query=晴天',
  '/v2/fuel-price', '/v2/gold-price', '/v2/olympics', '/v2/olympics/events',
  '/v2/douban/weekly/movie', '/v2/douban/weekly/tv_chinese', '/v2/douban/weekly/tv_global',
  '/v2/douban/weekly/show_chinese', '/v2/douban/weekly/show_global',
  '/v2/og?url=https://example.com', '/v2/hash?content=abc', '/v2/fanyi?text=hello', '/v2/fanyi/langs',
  '/v2/beta/kuan', '/v2/beta/qq/profile?qq=10001',
]

// 上游数据源已失效、按设计返回 502 + 原因的接口（见 src/docs-content.ts 顶部说明）
const DEGRADED = new Set([
  '/v2/exchange-rate',
  '/v2/fuel-price',
  '/v2/olympics',
  '/v2/beta/kuan',
  '/v2/beta/qq/profile',
  '/v2/maoyan/realtime/movie',
  '/v2/maoyan/realtime/tv',
  '/v2/maoyan/realtime/web',
])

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
  if (res.status === 502 && DEGRADED.has(path.split('?')[0])) {
    return { path, ms, status: res.status, verdict: 'DEGRADED', detail: body.replace(/\s+/g, ' ').slice(0, 160) }
  }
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
// NONJSON = 200 且不是 JSON（/health 文本、/docs HTML、RSS、二维码图片），属正常返回
const healthy = results.filter(r => r.verdict === 'OK' || r.verdict === 'NONJSON')
const degraded = results.filter(r => r.verdict === 'DEGRADED')
const bad = results.filter(r => r.verdict !== 'OK' && r.verdict !== 'NONJSON' && r.verdict !== 'DEGRADED')
console.log('TOTAL', results.length, 'OK', healthy.length, 'DEGRADED', degraded.length, 'BAD', bad.length)
for (const r of results) console.log([r.verdict, r.status, r.ms + 'ms', r.path, r.detail].join(' | '))
