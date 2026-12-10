import type { DocGroup, EndpointDoc, EndpointExample, EndpointField, EndpointParam } from './types.ts'

const esc = (s: string): string =>
  s.split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;').split("'").join('&#39;')

const methodClass = (m: string): string => (m === 'GET' ? 'get' : m === 'POST' ? 'post' : 'both')

function chips(list: string[] | undefined): string {
  if (!list || list.length === 0) return ''
  return '<div class="chips">' + list.map((c) => '<span class="chip">' + esc(c) + '</span>').join('') + '</div>'
}

function paramsTable(params: EndpointParam[] | undefined): string {
  if (!params || params.length === 0) return '<p class="muted">无请求参数</p>'
  const rows = params
    .map((p) => {
      const req = p.required ? '<span class="req">必填</span>' : '<span class="opt">可选</span>'
      const def = p.default ? '<code>' + esc(p.default) + '</code>' : '—'
      return (
        '<tr><td class="mono">' +
        esc(p.name) +
        '</td><td class="dim">' +
        esc(p.type) +
        '</td><td>' +
        req +
        '</td><td>' +
        def +
        '</td><td>' +
        esc(p.desc) +
        '</td></tr>'
      )
    })
    .join('')
  return (
    '<div class="tbl"><table><thead><tr><th>参数</th><th>类型</th><th>必填</th><th>默认</th><th>说明</th></tr></thead><tbody>' +
    rows +
    '</tbody></table></div>'
  )
}

function fieldsTable(fields: EndpointField[] | undefined): string {
  if (!fields || fields.length === 0) return ''
  const rows = fields
    .map(
      (f) =>
        '<tr><td class="mono">' + esc(f.name) + '</td><td class="dim">' + esc(f.type) + '</td><td>' + esc(f.desc) + '</td></tr>',
    )
    .join('')
  return (
    '<h5>返回字段 <span class="dimm">data 内</span></h5><div class="tbl"><table><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>' +
    rows +
    '</tbody></table></div>'
  )
}

function codeBlock(code: string, lang: string): string {
  return (
    '<div class="cb"><button class="copy" type="button">复制</button><span class="lang">' +
    esc(lang) +
    '</span><pre>' +
    esc(code) +
    '</pre></div>'
  )
}

const BASE_URL = 'https://60s.youyer.top'
const PASSTHROUGH_ENCODINGS = ['image', 'image-proxy', 'image-4k', 'audio']

function isPlaceholderDefault(value: string): boolean {
  return /今天|当前|随机|自动/.test(value)
}

function paramValue(param: EndpointParam): string {
  if (param.example) return param.example
  if (param.default && !isPlaceholderDefault(param.default)) return param.default
  return '<' + param.name + '>'
}

function queryOf(list: EndpointParam[]): string {
  if (list.length === 0) return ''
  return '?' + list.map((p) => p.name + '=' + paramValue(p)).join('&')
}

function buildExamples(e: EndpointDoc): EndpointExample[] {
  if (e.examples && e.examples.length > 0) return e.examples
  const url = BASE_URL + e.path.split(':id').join('3778678')
  const params = e.params || []
  const required = params.filter((p) => p.required)
  const optional = params.filter((p) => !p.required)
  const out: EndpointExample[] = []

  if (required.length > 0) {
    out.push({ title: '只传必填参数', note: '其余参数使用默认值', code: 'curl "' + url + queryOf(required) + '"' })
  } else {
    out.push({ title: '默认请求', note: optional.length > 0 ? '不传参数，全部使用默认值' : undefined, code: 'curl "' + url + '"' })
  }

  if (optional.length > 0) {
    out.push({
      title: '带全部参数',
      note: '必填 + 全部可选参数',
      code: 'curl "' + url + queryOf(required.concat(optional)) + '"',
    })
  }

  const alt = (e.encodings || []).filter((x) => x !== 'json')[0]
  if (alt) {
    const qs = queryOf(required)
    const cmd = PASSTHROUGH_ENCODINGS.indexOf(alt) >= 0 ? 'curl -L' : 'curl'
    out.push({
      title: '指定输出格式',
      note: 'encoding=' + alt,
      code: cmd + ' "' + url + (qs || '?') + (qs ? '&' : '') + 'encoding=' + alt + '"',
    })
  }

  if (e.method !== 'GET') {
    const body: Record<string, string> = {}
    const bodyParams = required.length > 0 ? required : params.slice(0, 2)
    for (const p of bodyParams) body[p.name] = paramValue(p)
    out.push({
      title: 'POST 传参',
      note: '适合长文本，请带 Content-Type: application/json',
      code:
        'curl -X POST ' + url + ' \\\n' + "  -H 'Content-Type: application/json' \\\n" + "  -d '" + JSON.stringify(body) + "'",
    })
  }

  return out
}

function examplesBlock(e: EndpointDoc): string {
  const items = buildExamples(e)
  return (
    '<div class="exs">' +
    items
      .map(
        (x) =>
          '<div class="ex"><div class="ex-h"><span class="ex-t">' +
          esc(x.title) +
          '</span>' +
          (x.note ? '<span class="ex-n">' + esc(x.note) + '</span>' : '') +
          '</div>' +
          codeBlock(x.code, 'bash') +
          '</div>',
      )
      .join('') +
    '</div>'
  )
}

function notesList(notes: string[] | undefined, degraded: string | undefined): string {
  const items: string[] = []
  if (degraded) items.push('<li class="warn">上游不可用：' + esc(degraded) + '</li>')
  for (const n of notes || []) items.push('<li>' + esc(n) + '</li>')
  if (items.length === 0) return ''
  return '<ul class="notes">' + items.join('') + '</ul>'
}

function endpointCard(e: EndpointDoc): string {
  const search = (e.id + ' ' + e.path + ' ' + e.summary + ' ' + (e.notes || []).join(' ')).toLowerCase()
  const degraded = e.degraded
    ? '<div class="badge502">上游数据源不可用 · 当前返回 <strong>HTTP 502</strong>，恢复后自动返回正常数据</div>'
    : ''
  const sample = e.sample ? '<h5>示例响应</h5>' + codeBlock(e.sample, 'json') : ''
  return (
    '<article class="ep" id="ep-' +
    e.id +
    '" data-search="' +
    esc(search) +
    '"><div class="ep-head"><span class="method ' +
    methodClass(e.method) +
    '">' +
    esc(e.method) +
    '</span><h3><a href="#ep-' +
    e.id +
    '">' +
    esc(e.path) +
    '</a></h3></div><p class="ep-sum">' +
    esc(e.summary) +
    '</p>' +
    chips(e.encodings) +
    degraded +
    '<h5>请求参数</h5>' +
    paramsTable(e.params) +
    fieldsTable(e.fields) +
    '<h5>请求示例</h5>' + examplesBlock(e) +
    sample +
    notesList(e.notes, e.degraded) +
    '</article>'
  )
}

function groupSection(g: DocGroup): string {
  return (
    '<section class="group" id="g-' +
    g.id +
    '"><div class="gh"><h2>' +
    esc(g.title) +
    '</h2><span class="count">' +
    g.endpoints.length +
    ' 个接口</span></div><p class="gdesc">' +
    esc(g.desc) +
    '</p>' +
    g.endpoints.map(endpointCard).join('') +
    '</section>'
  )
}

function sidebar(groups: DocGroup[], total: number, version: string): string {
  const items = groups
    .map(
      (g) =>
        '<div class="ng"><a class="ngt" href="#g-' +
        g.id +
        '">' +
        esc(g.title) +
        '</a>' +
        g.endpoints
          .map((e) => '<a class="ne" href="#ep-' + e.id + '">' + esc(e.path) + '</a>')
          .join('') +
        '</div>',
    )
    .join('')
  return (
    '<aside class="sidebar"><div class="brand"><div class="logo">⏰ 60s API</div><div class="ver">v' +
    esc(version) +
    ' · 自部署</div></div><input id="docs-search" type="search" placeholder="搜索接口，如 微博 / weather" autocomplete="off"><div id="search-info" class="search-info"></div><nav>' +
    items +
    '<div class="ng"><a class="ngt" href="#legacy">🔁 兼容旧路径</a><a class="ngt" href="#deploy">🚢 部署与说明</a></div>' +
    '</nav><div class="side-foot">共 ' +
    total +
    ' 个接口<br><a href="https://github.com/Chuc-Jie/60s" target="_blank" rel="noopener">GitHub</a> · <a href="https://docs.60s-api.viki.moe" target="_blank" rel="noopener">官方文档</a></div></aside>'
  )
}

function hero(total: number, version: string): string {
  const mtoc = ''
  return (
    '<header class="hero"><div class="hero-top"><h1>⏰ 60s API <span class="v">v' +
    esc(version) +
    '</span></h1><p class="lead">高质量、开源、可靠的开放 API 集合：新闻简报、热搜榜单、天气、翻译、汇率、工具与娱乐接口。</p></div><div class="hero-meta"><span class="pill green">Vercel 自部署</span><span class="pill blue">' +
    total +
    ' 个接口</span><span class="pill blue">免注册 / 免费</span><span class="pill orange">全球 CDN</span><span class="pill">Base URL <code>https://60s.youyer.top</code></span></div>' +
    mtoc +
    '</header>'
  )
}

function degradedNote(list: EndpointDoc[]): string {
  if (list.length === 0) return ''
  const items = list
    .map((e) => '<li><code>' + esc(e.method) + ' ' + esc(e.path) + '</code>：' + esc(e.degraded || '') + '</li>')
    .join('')
  return (
    '<div class="callout amber"><strong>⚠️ 部分接口暂不可用（自动降级为 HTTP 502）</strong><p>下列接口依赖的上游数据源已启用反爬、要求登录、token 失效或对本服务网络不可达，服务端无法绕过。调用时返回 <code>HTTP 502</code> 与具体原因（响应体 <code>code: 502</code>）。上游恢复后<strong>无需改代码</strong>即可自动恢复：</p><ul>' +
    items +
    '</ul></div>'
  )
}

function staticSections(): string {
  return [
    '<section class="group" id="quick"><div class="gh"><h2>🚀 快速开始</h2></div>',
    '<p class="gdesc">所有接口以 <code>https://60s.youyer.top</code> 为根路径，默认返回 JSON，无需鉴权、无需 API Key。直接浏览器打开即可调试；跨域已开启 <code>Access-Control-Allow-Origin: *</code>。</p>',
    codeBlock(
      [
        '# 健康检查（纯文本 ok）',
        'curl "https://60s.youyer.top/health"',
        '',
        '# 今日 60 秒（纯文本，适合推送）',
        'curl "https://60s.youyer.top/v2/60s?encoding=text"',
        '',
        '# 今日 60 秒图片（302 跳转到图片直链）',
        'curl -L "https://60s.youyer.top/v2/60s?encoding=image"',
        '',
        '# 微博热搜（Markdown）',
        'curl "https://60s.youyer.top/v2/weibo?encoding=markdown"',
        '',
        '# 北京实时天气',
        'curl "https://60s.youyer.top/v2/weather/realtime?query=北京"',
      ].join('\n'),
      'bash',
    ),
    '</section>',

    '<section class="group" id="convention"><div class="gh"><h2>📋 通用约定</h2></div>',
    '<h5>响应结构</h5>',
    '<p class="gdesc">除少数返回图片 / XML / 纯文本的接口外，响应体统一为：</p>',
    codeBlock(
      [
        '{',
        '  "code": 200,',
        '  "message": "获取成功。开源地址 ...",',
        '  "data": { }',
        '}',
      ].join('\n'),
      'json',
    ),
    '<h5>响应格式 <code>encoding</code></h5>',
    '<p class="gdesc">所有 JSON 接口都支持 <code>?encoding=</code> 切换格式，默认 <code>json</code>；部分接口额外支持图片 / 音频 / HTML：</p>',
    '<div class="tbl"><table><thead><tr><th>值</th><th>返回</th><th>适用场景</th></tr></thead><tbody>',
    '<tr><td class="mono">json</td><td>结构化 JSON</td><td>程序调用、二次开发</td></tr>',
    '<tr><td class="mono">text</td><td>格式化纯文本</td><td>终端、Shell 脚本、消息推送</td></tr>',
    '<tr><td class="mono">markdown</td><td>Markdown 文本</td><td>AI 消费、机器人、文档展示</td></tr>',
    '<tr><td class="mono">image / image-proxy</td><td>302 到图片 / 代理图片</td><td><code>/v2/60s</code></td></tr>',
    '<tr><td class="mono">image-4k</td><td>302 到 4K 壁纸</td><td><code>/v2/bing</code></td></tr>',
    '<tr><td class="mono">audio</td><td>302 到音频文件</td><td><code>/v2/changya</code></td></tr>',
    '<tr><td class="mono">html</td><td>HTML 页面</td><td><code>/v2/color</code></td></tr>',
    '</tbody></table></div>',
    '<h5>GET 与 POST</h5><p class="gdesc"><code>/v2/fanyi</code>、<code>/v2/hash</code>、<code>/v2/og</code>、<code>/v2/lyric</code>、<code>/v2/fuel-price</code> 同时支持 <code>POST application/json</code>，适合传长文本；其余接口使用 GET query 参数。</p>',
    '<h5>时间字段</h5><p class="gdesc">涉及时间的接口通常同时给出格式化字符串与 13 位毫秒时间戳：<code>updated</code> / <code>updated_at</code>。所有时间默认按 <code>Asia/Shanghai</code> 时区处理。</p>',
    '<h5>错误码</h5>',
    '<div class="tbl"><table><thead><tr><th>HTTP</th><th>含义</th><th>处理建议</th></tr></thead><tbody>',
    '<tr><td class="mono">200</td><td>成功</td><td>读取 <code>data</code></td></tr>',
    '<tr><td class="mono">400</td><td>缺少必填参数</td><td>检查 query 参数是否缺失或未做 URL 编码</td></tr>',
    '<tr><td class="mono">404</td><td>路径 / 资源不存在</td><td>检查路径是否带 <code>/v2</code> 前缀，或查询目标不存在</td></tr>',
    '<tr><td class="mono">500</td><td>服务端或上游解析异常</td><td>稍后重试；持续失败请反馈</td></tr>',
    '<tr><td class="mono">502</td><td>上游数据源不可用（已降级）</td><td>原因见 <code>message</code>，上游恢复后自动恢复</td></tr>',
    '</tbody></table></div>',
    '<h5>缓存与频率</h5><p class="gdesc">响应带 <code>Cache-Control: public, max-age=0, s-maxage=…</code> 与 <code>ETag</code>：CDN 按接口 TTL 缓存（热榜 2 分钟、新闻 10–30 分钟、静态工具 1 天），带 <code>If-None-Match</code> 命中返回 304。服务端进程内还有一层内存缓存，冷启动后失效。无固定 QPS 限制，但请勿高频轮询，建议客户端复用 CDN 与本地缓存。</p>',
    '<h5>请求来源 IP</h5><p class="gdesc"><code>/v2/ip</code> 不传 <code>ip</code> 参数时，会解析 <code>X-Forwarded-For</code> / <code>X-Real-IP</code>，在 Vercel 等反向代理后同样可用。</p>',
    '</section>',

    '<section class="group" id="legacy"><div class="gh"><h2>🔁 兼容旧路径</h2><span class="count">保留</span></div>',
    '<p class="gdesc">以下旧路径继续可用，行为与对应新路径一致；新项目请使用右侧新路径：</p>',
    '<div class="tbl"><table><thead><tr><th>旧路径</th><th>等价新路径</th></tr></thead><tbody>',
    '<tr><td class="mono">/v2/exchange_rate</td><td class="mono">/v2/exchange-rate</td></tr>',
    '<tr><td class="mono">/v2/today_in_history</td><td class="mono">/v2/today-in-history</td></tr>',
    '<tr><td class="mono">/v2/maoyan</td><td class="mono">/v2/maoyan/all/movie</td></tr>',
    '<tr><td class="mono">/v2/baidu/realtime</td><td class="mono">/v2/baidu/hot</td></tr>',
    '<tr><td class="mono">/v2/weather</td><td class="mono">/v2/weather/realtime</td></tr>',
    '<tr><td class="mono">/v2/ncm-rank</td><td class="mono">/v2/ncm-rank/list</td></tr>',
    '<tr><td class="mono">/v2/color</td><td class="mono">/v2/color/random</td></tr>',
    '</tbody></table></div></section>',

    '<section class="group" id="deploy"><div class="gh"><h2>🚢 部署与说明</h2></div>',
    '<p class="gdesc">本项目是上游 <a href="https://github.com/vikiboss/60s" target="_blank" rel="noopener">vikiboss/60s</a> 的 Vercel Serverless 适配分支（源码：<a href="https://github.com/Chuc-Jie/60s" target="_blank" rel="noopener">Chuc-Jie/60s</a>），入口为 <code>api/index.ts</code>，路由与模块逻辑与上游保持一致。</p>',
    '<ul class="notes"><li>接口完全免费、无需注册；请勿用于商业采集或高频刷量。</li><li>上游数据源（微博、知乎、猫眼等）随时可能调整反爬策略，接口状态以本页标注为准。</li><li>自部署：Fork 仓库后在 Vercel 导入即可，无需配置环境变量；如需调试信息可设置 <code>DEBUG=1</code>，响应会附带 <code>__debug__</code> 字段。</li><li>反馈与交流：QQ 群 595941841。</li></ul></section>',
  ].join('')
}

const CSS = [
  ':root{--bg:#fff;--card:#f8fafc;--border:#e2e8f0;--text:#0f172a;--dim:#64748b;--accent:#2563eb;--green:#16a34a;--orange:#d97706;--red:#dc2626;--radius:10px}',
  '*{box-sizing:border-box;margin:0;padding:0}',
  'html{scroll-behavior:smooth}',
  'body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB",sans-serif;background:var(--bg);color:var(--text);line-height:1.7;font-size:15px}',
  'a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}',
  '.sidebar{position:fixed;inset:0 auto 0 0;width:280px;border-right:1px solid var(--border);background:#fbfdff;overflow:auto;padding:20px 14px 24px}',
  '.brand{padding:4px 8px 14px;border-bottom:1px solid var(--border);margin-bottom:12px}',
  '.logo{font-size:19px;font-weight:700;letter-spacing:-.3px}',
  '.ver{color:var(--dim);font-size:12px;margin-top:2px}',
  '#docs-search{width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:13px;outline:none;background:#fff;color:var(--text)}',
  '#docs-search:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(37,99,235,.12)}',
  '.search-info{color:var(--dim);font-size:12px;height:16px;padding:2px 4px}',
  '.ng{margin:6px 0 10px}',
  '.ngt{display:block;font-weight:600;font-size:13px;color:var(--text);padding:5px 8px;border-radius:6px}',
  '.ngt:hover{background:#eef2ff;text-decoration:none}',
  '.ne{display:block;font-family:"SF Mono",Consolas,monospace;font-size:11.5px;color:var(--dim);padding:3px 8px 3px 18px;border-radius:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.ne:hover{color:var(--accent);background:#eff6ff;text-decoration:none}',
  '.side-foot{border-top:1px solid var(--border);margin-top:14px;padding:12px 8px;color:var(--dim);font-size:12px}',
  '.main{margin-left:280px;max-width:1080px;padding:0 40px 80px}',
  '.hero{padding:44px 0 28px;border-bottom:2px solid var(--border)}',
  '.hero h1{font-size:2em;letter-spacing:-.5px;margin-bottom:8px}',
  '.hero .v{font-size:.55em;color:var(--dim);font-weight:500;vertical-align:middle}',
  '.lead{color:var(--dim);font-size:15px;max-width:760px}',
  '.hero-meta{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}',
  '.pill{display:inline-block;padding:4px 12px;border-radius:20px;font-size:12.5px;background:#f1f5f9;color:#334155}',
  '.pill.green{background:#dcfce7;color:var(--green)}.pill.blue{background:#dbeafe;color:var(--accent)}.pill.orange{background:#fef3c7;color:var(--orange)}',
  '.pill code{font-size:12px}',
  '.group{padding-top:34px}',
  '.gh{display:flex;align-items:baseline;gap:12px;border-bottom:2px solid var(--border);padding-bottom:8px;margin-bottom:6px}',
  '.gh h2{font-size:1.32em;letter-spacing:-.2px}',
  '.count{color:var(--dim);font-size:12.5px}',
  '.gdesc{color:var(--dim);font-size:13.5px;margin:8px 0 14px;max-width:820px}',
  '.ep{background:#fff;border:1px solid var(--border);border-radius:var(--radius);padding:18px 20px;margin:16px 0;box-shadow:0 1px 2px rgba(15,23,42,.03)}',
  '.ep:target{border-color:var(--accent);box-shadow:0 0 0 3px rgba(37,99,235,.14)}',
  '.ep-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
  '.ep-head h3{font-size:15.5px;font-family:"SF Mono",Consolas,monospace;letter-spacing:-.2px;word-break:break-all}',
  '.method{font-family:inherit;font-size:11px;font-weight:700;padding:2px 8px;border-radius:5px;color:#fff;letter-spacing:.4px}',
  '.method.get{background:#2563eb}.method.post{background:#16a34a}.method.both{background:#7c3aed}',
  '.ep-sum{color:#334155;font-size:14px;margin:8px 0 6px}',
  '.chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px}',
  '.chip{font-size:11.5px;color:#475569;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:20px;padding:1px 9px;font-family:"SF Mono",Consolas,monospace}',
  '.badge502{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:13px;border-radius:8px;padding:8px 12px;margin:10px 0 4px}',
  'h5{font-size:12.5px;color:#475569;font-weight:700;margin:18px 0 6px;text-transform:none;letter-spacing:.2px}',
  'h5 .dimm{font-weight:400;color:var(--dim);font-size:11.5px;margin-left:6px}',
  '.muted{color:var(--dim);font-size:13px}',
  '.tbl{overflow-x:auto;border:1px solid var(--border);border-radius:8px;margin:6px 0 4px}',
  'table{width:100%;border-collapse:collapse;font-size:13px}',
  'th,td{padding:8px 12px;text-align:left;border-bottom:1px solid #eef2f7;vertical-align:top}',
  'thead th{background:#f8fafc;color:#475569;font-size:11.5px;font-weight:700;letter-spacing:.3px;white-space:nowrap}',
  'tbody tr:last-child td{border-bottom:0}',
  'tbody tr:hover td{background:#fcfdff}',
  '.mono{font-family:"SF Mono",Consolas,monospace;font-size:12.5px;color:#1e40af;white-space:nowrap}',
  '.dim{color:var(--dim)}',
  '.req{color:var(--red);font-size:12px;font-weight:600}.opt{color:#94a3b8;font-size:12px}',
  '.cb{position:relative;background:#0f172a;border-radius:8px;margin:6px 0 4px;overflow:hidden}',
  '.cb pre{margin:0;padding:16px 16px 14px;color:#e2e8f0;font-family:"SF Mono",Consolas,monospace;font-size:12.5px;line-height:1.6;white-space:pre-wrap;word-break:break-all;overflow-x:auto}',
  '.cb .lang{position:absolute;top:8px;right:56px;color:#64748b;font-size:11px;text-transform:uppercase}',
  '.cb .copy{position:absolute;top:6px;right:8px;background:#1e293b;color:#cbd5e1;border:1px solid #334155;border-radius:6px;font-size:11px;padding:3px 9px;cursor:pointer}',
  '.cb .copy:hover{background:#334155;color:#fff}',
  '.exs{margin:2px 0 4px}',
  '.ex{margin-top:8px}',
  '.ex-h{display:flex;align-items:baseline;gap:8px;margin:10px 0 0;flex-wrap:wrap}',
  '.ex-t{font-size:13px;font-weight:600;color:#334155}',
  '.ex-n{font-size:12px;color:var(--dim)}',
  '.ex .cb{margin-top:5px}',
  '.notes{margin:12px 0 2px;padding-left:18px;color:var(--dim);font-size:13px}',
  '.notes li{margin:3px 0}',
  '.notes li.warn{color:#b45309}',
  '.callout{border-radius:10px;padding:14px 18px;margin:22px 0;font-size:13.5px}',
  '.callout.amber{background:#fffbeb;border:1px solid #fde68a;color:#78350f}',
  '.callout p{margin:6px 0}',
  '.callout ul{margin:8px 0 0 18px;padding-left:10px}',
  '.callout li{margin:4px 0}',
  '.callout code{background:#fef3c7;padding:1px 5px;border-radius:4px}',
  'footer{border-top:2px solid var(--border);margin-top:56px;padding:28px 0 8px;color:var(--dim);font-size:12.5px;text-align:center}',
  '@media(max-width:1024px){.sidebar{display:none}.main{margin-left:0;padding:0 18px 60px}.hero{padding-top:28px}}',
  '@media(max-width:640px){.hero h1{font-size:1.5em}.ep{padding:14px}.mono{white-space:normal;word-break:break-all}}',
].join('')

const HEAD =
  '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>60s API 接口文档 | 60s.youyer.top</title><meta name="description" content="60s API 完整接口文档：60 秒读懂世界、热搜榜单、天气、汇率、翻译、工具与娱乐接口。"><style>' +
  CSS +
  '</style></head><body>'

const SCRIPT =
  '<script>(function(){var q=document.getElementById("docs-search");if(q){q.addEventListener("input",function(){var v=q.value.trim().toLowerCase();var eps=document.querySelectorAll(".ep");var shown=0;for(var i=0;i<eps.length;i++){var el=eps[i];var hit=!v||(el.getAttribute("data-search")||"").indexOf(v)>=0;el.style.display=hit?"":"none";if(hit)shown++;}var groups=document.querySelectorAll(".group");for(var j=0;j<groups.length;j++){var g=groups[j];var vis=false;var kids=g.querySelectorAll(".ep");for(var k=0;k<kids.length;k++){if(kids[k].style.display!=="none"){vis=true;break;}}g.style.display=vis?"":"none";}var info=document.getElementById("search-info");if(info){info.textContent=v?("命中 "+shown+" 个接口"):"";}});}var btns=document.querySelectorAll(".copy");for(var b=0;b<btns.length;b++){(function(btn){btn.addEventListener("click",function(){var pre=btn.parentNode.querySelector("pre");if(!pre)return;var t=pre.innerText;if(navigator.clipboard){navigator.clipboard.writeText(t).then(function(){btn.textContent="已复制";setTimeout(function(){btn.textContent="复制";},1200);});}});})(btns[b]);}})();</script>'

const FOOTER =
  '<footer>基于 <a href="https://github.com/vikiboss/60s" target="_blank" rel="noopener">vikiboss/60s</a> 开源项目 · 自部署于 Vercel<br>官方文档 <a href="https://docs.60s-api.viki.moe" target="_blank" rel="noopener">docs.60s-api.viki.moe</a> · 反馈 QQ 群 595941841</footer>'

export function renderDocs(groups: DocGroup[], version: string): string {
  const total = groups.reduce((n, g) => n + g.endpoints.length, 0)
  const degraded = groups.reduce<EndpointDoc[]>((acc, g) => acc.concat(g.endpoints.filter((e) => !!e.degraded)), [])
  return (
    HEAD +
    sidebar(groups, total, version) +
    '<div class="main">' +
    hero(total, version) +
    degradedNote(degraded) +
    staticSections() +
    groups.map(groupSection).join('') +
    FOOTER +
    '</div>' +
    SCRIPT +
    '</body></html>'
  )
}
