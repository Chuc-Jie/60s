import type { EndpointExample } from './types.ts'

export interface EndpointExamples {
  param?: Record<string, string>
  items?: EndpointExample[]
}

const BASE = 'https://60s.youyer.top'

export const ENDPOINT_EXAMPLES: Record<string, EndpointExamples> = {
  '60s': {
    param: { date: '2026-12-01', 'force-update': '1' },
    items: [
      { title: '默认请求', note: '返回今天的 JSON 数据', code: 'curl "' + BASE + '/v2/60s"' },
      { title: '纯文本', note: 'encoding=text，适合终端和消息推送', code: 'curl "' + BASE + '/v2/60s?encoding=text"' },
      { title: 'Markdown', note: 'encoding=markdown，适合 AI / 机器人', code: 'curl "' + BASE + '/v2/60s?encoding=markdown"' },
      { title: '当日图片', note: 'encoding=image，302 跳转到图片直链', code: 'curl -L "' + BASE + '/v2/60s?encoding=image" -o 60s.png' },
      { title: '指定日期', note: 'date=YYYY-MM-DD', code: 'curl "' + BASE + '/v2/60s?date=2026-12-01"' },
    ],
  },
  bing: {
    items: [
      { title: '默认请求', note: '返回明日壁纸的 JSON 信息', code: 'curl "' + BASE + '/v2/bing"' },
      { title: '纯文本', note: 'encoding=text', code: 'curl "' + BASE + '/v2/bing?encoding=text"' },
      { title: '1080P 图片', note: 'encoding=image，302 到图片直链', code: 'curl -L "' + BASE + '/v2/bing?encoding=image" -o bing.jpg' },
      { title: '4K 图片', note: 'encoding=image-4k；部分日期没有 4K 源，会自动回退到 1080P', code: 'curl -L "' + BASE + '/v2/bing?encoding=image-4k" -o bing-4k.jpg' },
    ],
  },
  'ai-news': {
    param: { date: '2026-12-01', all: '1' },
    items: [
      { title: '默认请求', note: '返回昨天的 AI 资讯', code: 'curl "' + BASE + '/v2/ai-news"' },
      { title: '指定日期', note: 'date=YYYY-MM-DD', code: 'curl "' + BASE + '/v2/ai-news?date=2026-12-01"' },
      { title: '返回全部日期', note: 'all=1，此时 date 恒为 all', code: 'curl "' + BASE + '/v2/ai-news?all=1"' },
      { title: 'Markdown', note: 'encoding=markdown', code: 'curl "' + BASE + '/v2/ai-news?encoding=markdown"' },
    ],
  },
  'it-news': { param: { limit: '5' } },
  'it-news-rank': { param: { type: 'week' } },
  'exchange-rate': { param: { currency: 'USD' } },
  'today-in-history': { param: { date: '2026-12-07' } },
  'fuel-price': { param: { region: '广东', 'force-update': '1' } },
  lunar: {
    param: { date: '1735689600000' },
    items: [
      { title: '默认请求', note: '返回当前时间的农历信息', code: 'curl "' + BASE + '/v2/lunar"' },
      { title: '指定日期', note: 'date 支持 YYYY-MM-DD', code: 'curl "' + BASE + '/v2/lunar?date=2026-12-01"' },
      { title: '时间戳', note: 'date 支持 10 位秒级 / 13 位毫秒级时间戳', code: 'curl "' + BASE + '/v2/lunar?date=1735689600000"' },
    ],
  },
  'weather-realtime': {
    param: { query: '汕头', city: '杭州', province: '浙江' },
    items: [
      { title: '按城市名查询', note: 'query 可写省 / 市 / 区县', code: 'curl "' + BASE + '/v2/weather/realtime?query=汕头"' },
      { title: '按区县查询', note: '潮阳 → 广东汕头潮阳区', code: 'curl "' + BASE + '/v2/weather/realtime?query=潮阳"' },
      { title: '省市分开传', note: '不传 query 时依次取 city、province', code: 'curl "' + BASE + '/v2/weather/realtime?city=杭州&province=浙江"' },
      { title: '纯文本', note: 'encoding=text，适合推送', code: 'curl "' + BASE + '/v2/weather/realtime?query=汕头&encoding=text"' },
    ],
  },
  'weather-forecast': {
    param: { query: '汕头', city: '杭州', province: '浙江', days: '3' },
    items: [
      { title: '默认请求', note: '默认 7 天预报', code: 'curl "' + BASE + '/v2/weather/forecast?query=汕头"' },
      { title: '指定预报天数', note: 'days=3，逐日最多 8 天、日出日落最多 15 天', code: 'curl "' + BASE + '/v2/weather/forecast?query=汕头&days=3"' },
      { title: 'Markdown', note: 'encoding=markdown', code: 'curl "' + BASE + '/v2/weather/forecast?query=汕头&encoding=markdown"' },
    ],
  },
  'ncm-rank-detail': {
    items: [
      { title: '热歌榜', note: 'id 是路径参数，取自 /v2/ncm-rank/list', code: 'curl "' + BASE + '/v2/ncm-rank/3778678"' },
      { title: '只要前 10 首', note: 'size 仅对 text / markdown 编码生效', code: 'curl "' + BASE + '/v2/ncm-rank/3778678?size=10&encoding=text"' },
    ],
  },
  'maoyan-realtime-movie': { param: { date: '2026-12-01' } },
  'maoyan-realtime-tv': { param: { date: '2026-12-01' } },
  'maoyan-realtime-web': { param: { date: '2026-12-01' } },
  'hacker-news-top': { param: { limit: '5', 'force-update': '1' } },
  'hacker-news-new': { param: { limit: '5', 'force-update': '1' } },
  'hacker-news-best': { param: { limit: '5', 'force-update': '1' } },
  fanyi: {
    param: { text: '你好', from: 'zh', to: 'en' },
    items: [
      { title: '自动识别语言', note: '只传必填的 text', code: 'curl "' + BASE + '/v2/fanyi?text=你好"' },
      { title: '指定源语言与目标语言', note: '语言代码见 /v2/fanyi/langs', code: 'curl "' + BASE + '/v2/fanyi?text=你好&from=zh&to=en"' },
      {
        title: 'POST 传长文本',
        note: '同时支持 JSON body，适合长文本',
        code: 'curl -X POST "' + BASE + '/v2/fanyi" \\\n  -H \'Content-Type: application/json\' \\\n  -d \'{"text":"今天天气很好，适合出门散步","from":"zh","to":"en"}\'',
      },
    ],
  },
  hash: {
    param: { content: 'abc' },
    items: [
      { title: 'GET 查询', note: 'content 为待处理文本', code: 'curl "' + BASE + '/v2/hash?content=abc"' },
      {
        title: 'POST 传长文本',
        note: 'JSON body 中的 content 字段',
        code: 'curl -X POST "' + BASE + '/v2/hash" \\\n  -H \'Content-Type: application/json\' \\\n  -d \'{"content":"一段较长的文本"}\'',
      },
    ],
  },
  og: {
    param: { url: 'https://example.com' },
    items: [
      { title: 'GET 查询', note: 'url 需为完整的 http(s) 地址', code: 'curl "' + BASE + '/v2/og?url=https://example.com"' },
      {
        title: 'POST 传参',
        note: 'JSON body 中的 url 字段',
        code: 'curl -X POST "' + BASE + '/v2/og" \\\n  -H \'Content-Type: application/json\' \\\n  -d \'{"url":"https://example.com"}\'',
      },
    ],
  },
  qrcode: {
    param: { text: 'hello', size: '300', level: 'Q', type: '5' },
    items: [
      { title: '默认请求', note: '返回 PNG 的 base64（JSON）', code: 'curl "' + BASE + '/v2/qrcode?text=hello"' },
      { title: '自定义尺寸与纠错级别', note: 'size=600，level=H', code: 'curl "' + BASE + '/v2/qrcode?text=hello&size=600&level=H"' },
      { title: 'GIF 图片', note: 'encoding=image 直接返回图片', code: 'curl -L "' + BASE + '/v2/qrcode?text=hello&encoding=image" -o qrcode.gif' },
    ],
  },
  baike: { param: { word: '土豆' } },
  whois: { param: { domain: 'example.com' } },
  ip: {
    param: { ip: '1.1.1.1' },
    items: [
      { title: '查询请求来源 IP', note: '不传 ip 时解析 X-Forwarded-For / X-Real-IP', code: 'curl "' + BASE + '/v2/ip"' },
      { title: '查询指定 IP', note: 'ip=1.1.1.1', code: 'curl "' + BASE + '/v2/ip?ip=1.1.1.1"' },
    ],
  },
  health: { param: { height: '180', weight: '70', gender: 'male', age: '30' } },
  password: {
    param: {
      length: '24',
      numbers: 'true',
      symbols: 'true',
      lowercase: 'true',
      uppercase: 'true',
      exclude_similar: 'false',
      exclude_ambiguous: 'false',
    },
    items: [
      { title: '默认请求', note: '16 位，含数字与大小写字母', code: 'curl "' + BASE + '/v2/password"' },
      {
        title: '自定义规则',
        note: '长度 24，包含符号，不排除易混淆字符',
        code: 'curl "' + BASE + '/v2/password?length=24&symbols=true&exclude_similar=false"',
      },
    ],
  },
  'password-check': { param: { password: 'P@ssw0rd123' } },
  lyric: { param: { query: '晴天', clean: 'false' } },
  chemical: {
    param: { id: '6000' },
    items: [
      { title: '随机化合物', note: '不传 id 时随机取 1-60000000 间的编号', code: 'curl "' + BASE + '/v2/chemical"' },
      { title: '指定化合物', note: 'id 为 ChemSpider 化合物编号', code: 'curl "' + BASE + '/v2/chemical?id=6000"' },
    ],
  },
  'color-palette': {
    param: { color: '#FF5733' },
    items: [
      { title: '随机配色', note: '不传 color 时随机生成', code: 'curl "' + BASE + '/v2/color/palette"' },
      { title: '指定基础色', note: 'color 支持 #FF5733、f00 等写法', code: 'curl "' + BASE + '/v2/color/palette?color=%23FF5733"' },
    ],
  },
  answer: { param: { id: '0' } },
  luck: { param: { id: '0' } },
  'dad-joke': { param: { id: '0' } },
  'awesome-js': { param: { id: '1' } },
  changya: {
    items: [
      { title: '默认请求', note: '返回 JSON（含音频地址）', code: 'curl "' + BASE + '/v2/changya"' },
      { title: '音频直链', note: 'encoding=audio，302 跳转到音频文件', code: 'curl -L "' + BASE + '/v2/changya?encoding=audio" -o changya.mp3' },
    ],
  },
  duanzi: { param: { id: '0' } },
  hitokoto: { param: { id: '0' } },
  fabing: { param: { name: '宝宝', id: '0' } },
  moyu: { param: { date: '2026-12-01' } },
  olympics: {
    param: { id: 'milano-cortina-2026' },
    items: [
      { title: '当前赛事', note: '不传 id 即返回 2026 米兰科尔蒂纳冬奥会', code: 'curl "' + BASE + '/v2/olympics"' },
      { title: '历史赛事', note: '赛事 ID 可通过 /v2/olympics/events 获取', code: 'curl "' + BASE + '/v2/olympics?id=tokyo-2020"' },
    ],
  },
  'beta-qq-profile': {
    param: { qq: '10001', size: '640' },
    items: [
      { title: '查询 QQ 资料', note: 'qq 必填，5-11 位数字', code: 'curl "' + BASE + '/v2/beta/qq/profile?qq=10001"' },
      { title: '指定头像尺寸', note: 'size 可选 0 / 40 / 100 / 160 / 640', code: 'curl "' + BASE + '/v2/beta/qq/profile?qq=10001&size=640"' },
      {
        title: '头像图片',
        note: 'encoding=image，302 跳转到头像',
        code: 'curl -L "' + BASE + '/v2/beta/qq/profile?qq=10001&encoding=image" -o qq.jpg',
      },
    ],
  },
}
