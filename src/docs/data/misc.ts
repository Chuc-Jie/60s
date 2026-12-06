import type { EndpointDoc } from '../types.ts'

export const miscEndpoints: EndpointDoc[] = [
  {
    id: 'olympics',
    method: 'GET',
    path: '/v2/olympics',
    summary: '获取指定奥运赛事的奖牌榜，含各国家/地区的金、银、铜牌数、总数与国旗图片',
    params: [
      {
        name: 'id',
        type: 'string',
        default: 'milano-cortina-2026',
        desc: '赛事 ID，缺省或传入 milano-cortina-2026 时返回当前赛事（2026 米兰科尔蒂纳冬奥会），传入其他 ID 则返回对应历史赛事；可用 /v2/olympics/events 查询全部赛事 ID',
      },
    ],
    fields: [
      { name: 'event_id', type: 'string', desc: '赛事唯一标识，如 milano-cortina-2026' },
      { name: 'event_name', type: 'string', desc: '赛事中文名称' },
      { name: 'start_date', type: 'string', desc: '赛事开始日期，格式 YYYY-MM-DD' },
      { name: 'end_date', type: 'string', desc: '赛事结束日期，格式 YYYY-MM-DD' },
      { name: 'updated', type: 'string', desc: '数据更新时间（东八区），格式 YYYY-MM-DD HH:mm:ss' },
      { name: 'updated_at', type: 'number', desc: '数据更新时间戳（毫秒）' },
      { name: 'list[].rank', type: 'number', desc: '奖牌榜排名' },
      { name: 'list[].code', type: 'string', desc: '国家/地区 IOC 三位代码' },
      { name: 'list[].country', type: 'string', desc: '国家/地区中文名称' },
      { name: 'list[].gold', type: 'number', desc: '金牌数' },
      { name: 'list[].silver', type: 'number', desc: '银牌数' },
      { name: 'list[].bronze', type: 'number', desc: '铜牌数' },
      { name: 'list[].total', type: 'number', desc: '奖牌总数' },
      { name: 'list[].flag', type: 'string', desc: '国旗 PNG 图片直链' },
    ],
    sample: `{
  "code": 502,
  "message": "接口暂不可用：奥运会官方数据源 olympics.com 访问受限（获取奖牌榜数据失败: 429 Too Many Requests）。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。",
  "data": null
}`,
    notes: [
      '数据来源：olympics.com 官方奖牌榜，当前赛事经 proxy.viki.moe 代理，历史赛事走 bff-api.olympics.com',
      '奖牌榜按金牌、银牌、铜牌依次降序排列，total 为奖牌总数，flag 为国旗 PNG 直链',
      '服务端无缓存，每次请求实时拉取上游数据',
    ],
    degraded: '上游 olympics.com 对奖牌榜接口限流（429 Too Many Requests），当前返回 502；上游恢复后自动可用',
  },
  {
    id: 'olympics-events',
    method: 'GET',
    path: '/v2/olympics/events',
    summary: '列出奥运会历史与未来的冬季、夏季赛事，返回赛事 ID、年份、名称、Logo 与官网链接',
    encodings: ['json'],
    fields: [
      { name: 'id', type: 'string', desc: '赛事 ID（slug），即 /v2/olympics 的 id 参数取值' },
      { name: 'year', type: 'string', desc: '赛事年份' },
      { name: 'name', type: 'string', desc: '赛事中文名称' },
      { name: 'season', type: 'string', desc: '赛季类型，取值为 冬季 或 夏季' },
      { name: 'logo', type: 'string', desc: '赛事 Logo 图片直链' },
      { name: 'url', type: 'string', desc: 'olympics.com 官方赛事页面地址' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "id": "utah-2034",
      "year": "2034",
      "name": "犹他2034",
      "season": "冬季",
      "logo": "https://img.olympics.com/images/image/private/t_original/primary/lq92flbkgxeuhoagzen8",
      "url": "https://www.olympics.com/zh/olympic-games/utah-2034/"
    },
    {
      "id": "brisbane-2032",
      "year": "2032",
      "name": "2032年布里斯班奥运会",
      "season": "夏季",
      "logo": "https://img.olympics.com/images/image/private/t_original/primary/cjjefi9urd7plbxhslqi",
      "url": "https://www.olympics.com/zh/olympic-games/brisbane-2032/"
    },
    {
      "id": "french-alps-2030",
      "year": "2030",
      "name": "2030年法国阿尔卑斯冬奥会",
      "season": "冬季",
      "logo": "https://img.olympics.com/images/image/private/t_original/primary/vq83i9yrsyfmjulcpvfz",
      "url": "https://www.olympics.com/zh/olympic-games/french-alps-2030/"
    }
  ]
}`,
    notes: [
      '数据来源：olympics.com 官方赛事菜单接口，镜像为仓库内 events.json',
      '仅返回 season 为冬季/夏季的奥运赛事，season 已转换为中文',
      '该接口只支持 JSON 编码，无 text/markdown 分支',
    ],
  },
  {
    id: 'beta-kuan',
    method: 'GET',
    path: '/v2/beta/kuan',
    summary: '获取酷安（CoolApk）热门话题列表，含话题简介、封面、关注数、评论数、热度与评分',
    fields: [
      { name: 'topics[].id', type: 'number', desc: '话题 ID' },
      { name: 'topics[].title', type: 'string', desc: '话题标题' },
      { name: 'topics[].description', type: 'string', desc: '话题简介' },
      { name: 'topics[].cover', type: 'string', desc: '话题封面图片直链' },
      { name: 'topics[].url', type: 'string', desc: '话题详情页地址，已补全 https://www.coolapk.com 前缀' },
      { name: 'topics[].followers', type: 'number', desc: '话题关注人数' },
      { name: 'topics[].comments', type: 'number', desc: '话题评论数' },
      { name: 'topics[].hotness', type: 'number', desc: '话题热度值' },
      { name: 'topics[].rating.score', type: 'number', desc: '话题评分' },
      { name: 'topics[].rating.total', type: 'number', desc: '参与评分的人数' },
      { name: 'topics[].created', type: 'string', desc: '话题创建时间' },
      { name: 'topics[].created_at', type: 'number', desc: '话题创建时间戳（毫秒）' },
      { name: 'total', type: 'number', desc: '本次返回的话题数量' },
      { name: 'updated', type: 'string', desc: '数据更新时间（东八区）' },
      { name: 'updated_at', type: 'number', desc: '数据更新时间戳（毫秒）' },
    ],
    sample: `{
  "code": 502,
  "message": "接口暂不可用：酷安接口鉴权失效，X-App-Token 已过期或被封禁（HTTP error! status: 403, statusText: Forbidden, response: ）。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。",
  "data": null
}`,
    notes: [
      '数据来源：酷安话题标签列表接口 api.coolapk.com，请求头需携带有效的 X-App-Token',
      'text 编码仅输出「序号. 标题」，markdown 编码最多展示前 20 条话题并附封面与评分',
      '服务端无缓存，每次请求实时拉取上游数据',
    ],
    degraded: '酷安接口鉴权失效，X-App-Token 已过期或被封禁（上游返回 403 Forbidden），当前返回 502',
  },
  {
    id: 'beta-qq-profile',
    method: 'GET/POST',
    path: '/v2/beta/qq/profile',
    summary: '根据 QQ 号获取用户昵称与头像，支持指定头像尺寸，可直接跳转到头像图片',
    encodings: ['json', 'text', 'markdown', 'image'],
    params: [
      {
        name: 'qq',
        type: 'string',
        required: true,
        desc: 'QQ 号码，5–11 位数字；同时支持 query 参数与 POST JSON body 传入',
      },
      { name: 'size', type: 'number', default: '0', desc: '头像尺寸，可选 0、40、100、160、640，0 表示默认尺寸' },
    ],
    fields: [
      { name: 'qq', type: 'string', desc: '查询的 QQ 号码' },
      { name: 'nickname', type: 'string', desc: 'QQ 用户昵称' },
      { name: 'avatar_url', type: 'string', desc: '头像图片直链，尺寸由 size 参数决定' },
      { name: 'avatar_size', type: 'number', desc: '头像尺寸，对应请求的 size 参数' },
    ],
    sample: `{
  "code": 502,
  "message": "接口暂不可用：腾讯 QQ 用户信息接口需登录，当前被 WAF 拦截（获取 QQ 用户信息失败: Error: 解析 QQ 用户信息失败，可能被腾讯 WAF 拦截（需要登录态））。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。",
  "data": null
}`,
    notes: [
      '数据来源：QQ 空间头像/昵称接口 users.qzone.qq.com，解析 portraitCallBack 回调',
      'encoding=image 时不返回 JSON，而是 302 跳转到对应尺寸的头像地址',
      'size 仅支持 0、40、100、160、640，其他值返回 400；qq 需为 5–11 位数字，否则返回 400',
    ],
    degraded: 'QQ 用户信息接口需登录态，请求被腾讯 WAF 拦截（解析 portraitCallBack 失败），当前返回 502',
  },
]
