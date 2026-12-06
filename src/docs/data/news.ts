import type { EndpointDoc } from '../types.ts'

export const newsEndpoints: EndpointDoc[] = [
  {
    id: '60s',
    method: 'GET',
    path: '/v2/60s',
    summary: '每天 60 秒读懂世界：返回当日新闻列表、微语、配图与农历日期，适合做每日简报、壁纸或订阅推送。',
    encodings: ['json', 'text', 'markdown', 'image', 'image-proxy'],
    params: [
      {
        name: 'date',
        type: 'string',
        default: '今天',
        desc: '日期，格式 YYYY-MM-DD；不传取今天，当天数据尚未发布时自动回退到前 1–2 天',
      },
      { name: 'force-update', type: 'string', desc: '传任意值跳过内存缓存，重新拉取静态数据源' },
    ],
    fields: [
      { name: 'date', type: 'string', desc: '数据日期，格式 YYYY-MM-DD' },
      { name: 'news', type: 'string[]', desc: '新闻条目列表；少数条目带链接时元素为 { title, link } 对象' },
      { name: 'tip', type: 'string', desc: '今日微语' },
      { name: 'image', type: 'string', desc: '当日图片直链（PNG）' },
      { name: 'cover', type: 'string', desc: '微信公众号封面图直链' },
      { name: 'link', type: 'string', desc: '当日原文（微信公众号）链接' },
      { name: 'day_of_week', type: 'string', desc: '星期几，如 星期日' },
      { name: 'lunar_date', type: 'string', desc: '农历日期，如 丙午年十月廿九' },
      { name: 'created', type: 'string', desc: '数据创建时间，格式 YYYY/MM/DD HH:mm' },
      { name: 'updated', type: 'string', desc: '数据更新时间，格式 YYYY/MM/DD HH:mm' },
      { name: 'api_updated', type: 'string', desc: '接口本次生成响应的时间' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "date": "2026-12-06",
    "news": [
      "11 月中国仓储指数为 51.4%，较上月回升 1.6 个百分点，时隔三个月重回扩张区间",
      "11 月中国大宗商品价格指数为 131.9 点，同比上涨 15.5%",
      "多家银行宣布：下调存款利率，调整覆盖短、中、长期多个期限"
    ],
    "cover": "https://mmbiz.qpic.cn/sz_mmbiz_jpg/LMNfgJMd0Uicr8oyCXTpWd8llZxxhtPSdnoF3BhticGtOetEMHcOaGeTKkueOEIz4561461ztESJ29Ig8hIyVibDOBibEYic4lXsMyu1NTOJiapxo/640?wx_fmt=jpeg&from=appmsg",
    "tip": "别怕跨出舒适区的忐忑，敢于尝试新的可能，才会看见不一样的风景",
    "image": "https://cdn.jsdmirror.com/gh/vikiboss/60s-static-host@main/static/images/2026-12-06.png",
    "link": "http://mp.weixin.qq.com/s?__biz=MzkyNDE4NDQ0Nw==&mid=2247499115&idx=1&sn=3980b225faf3ef6fc22cd08797144a35",
    "created": "2026/12/06 09:00",
    "created_at": 1796518813695,
    "updated": "2026/12/06 09:00",
    "updated_at": 1796518813695,
    "day_of_week": "星期日",
    "lunar_date": "丙午年十月廿九",
    "api_updated": "2026/12/07 00:48:51",
    "api_updated_at": 1796575731617
  }
}`,
    notes: [
      '数据来自 vikiboss/60s-static-host 静态仓库的 static/60s/<date>.json，每天 0 点后更新当天内容。',
      'encoding=image 会 302 跳转到当日图片直链（不可用时回退 60s-static.viki.moe），encoding=image-proxy 由本站代理返回图片字节。',
      '结果按日期在进程内缓存，force-update 可跳过缓存。',
    ],
  },
  {
    id: '60s-rss',
    method: 'GET',
    path: '/v2/60s/rss',
    summary: '把最近 7 天的「每天 60 秒」合并成一条 RSS 2.0 feed，可直接订阅到任意阅读器。',
    encodings: ['xml'],
    params: [],
    fields: [
      { name: 'channel.title', type: 'string', desc: '订阅源标题，固定为 每天 60s 读懂世界' },
      { name: 'channel.link', type: 'string', desc: '站点链接，https://60s-static.viki.moe' },
      { name: 'channel.lastBuildDate', type: 'string', desc: '本次生成时间，RFC 822 格式' },
      { name: 'channel.image.url', type: 'string', desc: '订阅源图标地址' },
      { name: 'item[].title', type: 'string', desc: '形如 📅 2026-12-06 星期日' },
      { name: 'item[].link', type: 'string', desc: '当日项目页面链接，带 date 参数' },
      { name: 'item[].guid', type: 'string', desc: '唯一标识，isPermaLink 为 true' },
      { name: 'item[].pubDate', type: 'string', desc: '当日 00:00:00 的 RFC 822 时间' },
      { name: 'item[].description', type: 'string', desc: 'CDATA 包裹的 HTML：问候语、编号新闻、微语、图片与页脚' },
    ],
    sample: `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>每天 60s 读懂世界</title>
    <link>https://60s-static.viki.moe</link>
    <description>每天 60 秒，一图一文，读懂世界大事！</description>
    <language>zh-CN</language>
    <lastBuildDate>Mon, 07 Dec 2026 00:48:51 +0800</lastBuildDate>
    <atom:link href="https://60s-api.viki.moe/v2/60s/rss" rel="self" type="application/rss+xml"/>
    <image>
      <url>https://60s-static.viki.moe/favicon.ico</url>
      <title>每天 60s 读懂世界</title>
      <link>https://60s-static.viki.moe</link>
    </image>
    <item>
      <title>📅 2026-12-06 星期日</title>
      <link>https://60s-static.viki.moe?date=2026-12-06</link>
      <guid isPermaLink="true">https://60s-static.viki.moe?date=2026-12-06</guid>
      <pubDate>Sun, 06 Dec 2026 00:00:00 +0800</pubDate>
      <description><![CDATA[
<p>早上好，今天是 2026年12月6日，星期日，农历丙午年十月廿九。</p>
<p>1. 11 月中国仓储指数为 51.4%，较上月回升 1.6 个百分点</p>
<p>2. 多家银行宣布：下调存款利率，覆盖短、中、长期多个期限</p>
<h3>💬 微语</h3><p>别怕跨出舒适区的忐忑，敢于尝试新的可能</p>
<h3>📷 图片版本</h3><img src="https://60s-static.viki.moe/images/2026-12-06.png" alt="每天 60s 读懂世界"/>
]]></description>
    </item>
  </channel>
</rss>`,
    notes: [
      '固定返回 application/xml，无论 encoding 传什么都返回同一份 RSS。',
      '只合并最近 7 天且能取到数据（news 非空）的日期，缺失的日期直接跳过。',
      '数据来自与 /v2/60s 相同的静态仓库，并做了进程内缓存。',
    ],
  },
  {
    id: 'ai-news',
    method: 'GET',
    path: '/v2/ai-news',
    summary: 'AI 资讯快报：按日期返回 AI 行业新闻的标题、摘要、来源与原文链接。',
    encodings: ['json', 'text', 'markdown'],
    params: [
      {
        name: 'date',
        type: 'string',
        default: '昨天',
        desc: '日期，格式 YYYY-MM-DD；不传取昨天，源站滞后时自动回退到页面上最新的一天',
      },
      { name: 'all', type: 'string', desc: '传任意值返回全部日期的资讯，此时 date 恒为 all' },
    ],
    fields: [
      { name: 'date', type: 'string', desc: '资讯日期；使用 all 参数时固定为 all' },
      { name: 'news[].title', type: 'string', desc: '资讯标题' },
      { name: 'news[].detail', type: 'string', desc: '资讯正文摘要' },
      { name: 'news[].link', type: 'string', desc: '原文链接（多为微信公众号文章）' },
      { name: 'news[].source', type: 'string', desc: '来源，如 千问大模型、腾讯混元' },
      { name: 'news[].date', type: 'string', desc: '该条资讯所属日期' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "date": "2025-12-04",
    "news": [
      {
        "title": "MiniMax 稀宇科技开源旗舰大模型 MiniMax M4",
        "detail": "推出旗舰原生多模态模型 ，拥有2.74万亿参数、单Token激活660亿参数，支持百万Token上下文。官方称新架构MSA2与MFlashKV显著降低KV Cache对HBM的依赖，提升训练与推理吞吐，并可跑在华为950DT、平头哥M890等国产芯片上；强化学习投入已达预训练算力20%，后续拟升至50%。",
        "link": "https://mp.weixin.qq.com/s/W7QO62j4ltKKipv5VIgD9w",
        "source": "MiniMax 稀宇科技",
        "date": "2025-12-04"
      },
      {
        "title": "阿里千问开源多模态模型 Qwen4-35B-A3B",
        "detail": "阿里千问开源多模态模型，采用新一代架构，原生多模态，支持百万上下文，总参数35B但每次推理仅激活3B，部分能力媲美千亿参数模型，多数评测超过Inkling2 Mini、等同级热门模型。Qwen4-35B-A3B在智能体、长文档分析、企业知识库、端侧部署等场景表现出色，量化版可跑在单张显卡上。",
        "link": "https://mp.weixin.qq.com/s/Mbuj_B5_cB-M-ZEtW_3_Ug",
        "source": "千问大模型",
        "date": "2025-12-04"
      },
      {
        "title": "腾讯混元开放 Hy4 数学研究原始思维链轨迹",
        "detail": "腾讯开源数学研究原始思维链轨迹。团队整理140道未解开放问题建成HYM140评测集，Hy4单次通过率26.4%，幻觉率仅9.5%，在诚实度上表现突出。Hy4成功解决有几何断层学65年历史的Hammer X射线问题，并结合多智能体系统HyProver攻克一般维数情形，在移流扩散方程正则性、反应扩散动力学、量子哈密顿量复杂性等领域取得进展。",
        "link": "https://mp.weixin.qq.com/s/mq5YPTNp-1oMskL-aufG8A",
        "source": "腾讯混元",
        "date": "2025-12-04"
      }
    ]
  }
}`,
    notes: [
      '数据抓取自 ai-bot.cn 的 AI 日报页面。',
      '结果按日期（all 用 all 键）在进程内缓存；抓取失败时回退到上次缓存。',
    ],
  },
  {
    id: 'it-news',
    method: 'GET',
    path: '/v2/it-news',
    summary: 'IT 之家新闻流：返回最新科技新闻的标题、摘要、链接与发布时间。',
    encodings: ['json', 'text', 'markdown'],
    params: [{ name: 'limit', type: 'number', default: '20', desc: '返回条数上限，最大 50，超过按 50 处理' }],
    fields: [
      { name: 'title', type: 'string', desc: '新闻标题' },
      { name: 'description', type: 'string', desc: '摘要，约截断到 360 字，末尾以 ... 结尾' },
      { name: 'link', type: 'string', desc: 'IT 之家原文链接' },
      { name: 'created', type: 'string', desc: '发布时间，格式 YYYY-MM-DD HH:mm:ss（北京时间）' },
      { name: 'created_at', type: 'number', desc: '发布时间戳（毫秒）' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "title": "今日大雪：雪纷飞，仲冬始",
      "description": "IT之家 12 月 7 日消息，今天是二十四节气中的第 21 个节气大雪，也是冬季的第 3 个节气，标志着仲冬（即农历十一月）时节的正式开始，气温将更低，白昼也将更短。①今日迎来“大雪”节气，标志着仲冬时节正式开始。②此时节，天气会比“小雪”节气时更冷，下雪的可能性也比“小雪”时更大。③气温越来越低，水面凝冰，北风卷地，瑞雪将临，万物冬藏。④冬日景象丛生，雾…",
      "link": "https://www.ithome.com/1/037/794.htm",
      "created": "2026-12-07 00:02:04",
      "created_at": 1796572924000
    },
    {
      "title": "古尔曼：苹果公司正内部讨论为人工智能助手打造应用商店",
      "description": "IT之家 12 月 6 日消息，彭博社记者马克 · 古尔曼今日发布新一期《Power On》，爆料称苹果公司正在进行关于为人工智能助手打造应用商店的内部讨论。其中一种设想是，当用户下载某个 iPhone 应用时，相关的智能助手也会自动安装到用户设备上 —— 就像现在的 iMessage 扩展功能一样。IT之家从文中获悉，古尔曼提到，与 2007 年苹果为移动…",
      "link": "https://www.ithome.com/1/037/793.htm",
      "created": "2026-12-06 23:44:17",
      "created_at": 1796571857000
    },
    {
      "title": "古尔曼：苹果 2027 年初将优先更新平价产品线，iPhone 18、MacBook Air、MacBook Neo 等在列",
      "description": "IT之家 12 月 6 日消息，彭博社记者马克 · 古尔曼今天在最新一期《Power On》通讯中透露，苹果预计将在 2027 年第一季度优先更新平价产品线，为广大消费者带来 iPhone 18、MacBook Air、MacBook Neo 等新品。古尔曼表示，苹果 2027 年将优先推出多款平价产品，率先登场的产品包括 iPhone 18、iPhone …",
      "link": "https://www.ithome.com/1/037/792.htm",
      "created": "2026-12-06 23:39:20",
      "created_at": 1796571560000
    }
  ]
}`,
    notes: ['数据来源 IT 之家 RSS（https://www.ithome.com/rss/）。', '列表在进程内缓存 10 分钟。'],
  },
  {
    id: 'it-news-rank',
    method: 'GET',
    path: '/v2/it-news/rank',
    summary: 'IT 之家日榜 / 周榜 / 月榜：返回对应榜单的新闻标题与原文链接，用于热榜类展示。',
    encodings: ['json', 'text', 'markdown'],
    params: [
      {
        name: 'type',
        type: 'string',
        default: 'day',
        desc: '榜单类型：day（日榜）、week（周榜）、month（月榜）；其他值返回 HTTP 400',
      },
    ],
    fields: [
      { name: 'title', type: 'string', desc: '榜单新闻标题' },
      { name: 'link', type: 'string', desc: 'IT 之家原文链接' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "title": "因收到合规通知，“B 站空降助手”开源浏览器扩展宣布下架",
      "link": "https://www.ithome.com/1/037/596.htm"
    },
    {
      "title": "16+512G 7999 → 3899 元：华为 Pura 80 Pro+ 新低，配一英寸高动态主摄",
      "link": "https://www.ithome.com/1/037/712.htm"
    },
    {
      "title": "红果短剧撤下“重生”“穿越”等入口",
      "link": "https://www.ithome.com/1/037/668.htm"
    }
  ]
}`,
    notes: [
      '三个榜单一次性抓取后在进程内缓存 10 分钟，切换 type 不会重复请求上游。',
      'type 非法时返回 { error: "Invalid rank type. ..." } 且 HTTP 状态码为 400。',
    ],
  },
  {
    id: 'bing',
    method: 'GET',
    path: '/v2/bing',
    summary: '必应每日壁纸：返回当日 Bing 壁纸的标题、简介、版权信息与 1080P / 4K 直链。',
    encodings: ['json', 'text', 'markdown', 'image', 'image-4k'],
    params: [],
    fields: [
      { name: 'title', type: 'string', desc: '壁纸标题' },
      { name: 'headline', type: 'string', desc: '壁纸大标题' },
      { name: 'description', type: 'string', desc: '壁纸描述' },
      { name: 'main_text', type: 'string', desc: '主文案（通常与 title 相同）' },
      { name: 'cover', type: 'string', desc: '1920x1080 壁纸直链' },
      { name: 'cover_4k', type: 'string', desc: 'UHD（4K）壁纸直链' },
      { name: 'copyright', type: 'string', desc: '版权信息，含拍摄地与作者' },
      { name: 'update_date', type: 'string', desc: '壁纸日期，格式 YYYY-MM-DD HH:mm:ss' },
      { name: 'update_date_at', type: 'number', desc: '壁纸日期时间戳（毫秒）' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "title": "冬日的静谧雪境",
    "headline": "冬日的静谧雪境",
    "description": "冬日的静谧雪境",
    "main_text": "冬日的静谧雪境",
    "cover": "https://bing.com/th?id=OHR.DaxueY26_ZH-CN4028726564_1920x1080.jpg",
    "cover_4k": "https://bing.com/th?id=OHR.DaxueY26_ZH-CN4028726564_UHD.jpg",
    "copyright": "喀纳斯冬日雪景，新疆，中国 (© HuanPhoto/Shutterstock)",
    "update_date": "2026-12-07 00:48:48",
    "update_date_at": 1796575728626
  }
}`,
    notes: [
      '数据来自 CN Bing 的每日壁纸接口，按自然日在进程内缓存。',
      'encoding=image 302 跳转到 1920x1080 版本，encoding=image-4k 跳转到 UHD 版本，encoding=text 只返回图片直链。',
      '部分部署区域可能获取不到 CN Bing 数据，此时返回 HTTP 500。',
    ],
  },
  {
    id: 'exchange-rate',
    method: 'GET',
    path: '/v2/exchange-rate',
    summary: '汇率查询：以指定货币为基准，返回全量货币的最新汇率与下次更新时间。',
    encodings: ['json', 'text', 'markdown'],
    params: [
      {
        name: 'currency',
        type: 'string',
        default: 'CNY',
        desc: '基准货币代码，如 CNY、USD、EUR；其他货币的汇率为「1 基准货币 = X 目标货币」',
      },
    ],
    fields: [
      { name: 'base_code', type: 'string', desc: '基准货币代码' },
      { name: 'updated', type: 'string', desc: '汇率更新时间，格式 YYYY-MM-DD HH:mm:ss' },
      { name: 'updated_at', type: 'number', desc: '汇率更新时间戳（毫秒）' },
      { name: 'next_updated', type: 'string', desc: '上游下次更新时间' },
      { name: 'next_updated_at', type: 'number', desc: '上游下次更新时间戳（毫秒）' },
      { name: 'rates[].currency', type: 'string', desc: '目标货币代码' },
      { name: 'rates[].rate', type: 'number', desc: '汇率值（1 基准货币可兑换的目标货币数量）' },
    ],
    sample: `{
  "code": 502,
  "message": "接口暂不可用：汇率数据源 open.er-api.com 连接失败（fetch failed）。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。",
  "data": null
}`,
    notes: [
      '汇率来自 open.er-api.com 的免费接口，按「日期 + 基准货币」在进程内缓存。',
      'rates 为上游返回的全量货币列表，未做裁剪，条目较多。',
    ],
    degraded:
      '上游 open.er-api.com 当前连接失败（fetch failed），接口统一返回 HTTP 502 与 data: null；上游恢复后会自动返回正常数据。',
  },
  {
    id: 'today-in-history',
    method: 'GET',
    path: '/v2/today-in-history',
    summary: '历史上的今天：返回指定日期（默认今天）的历史事件、诞辰与忌日，含年份与百科链接。',
    encodings: ['json', 'text', 'markdown'],
    params: [
      {
        name: 'date',
        type: 'string',
        default: '今天',
        desc: '日期，格式 YYYY-MM-DD 或 dayjs 可解析的日期字符串；只取其中的月、日',
      },
    ],
    fields: [
      { name: 'date', type: 'string', desc: '查询的月-日，格式 M-D' },
      { name: 'month', type: 'number', desc: '月份（1–12）' },
      { name: 'day', type: 'number', desc: '日期' },
      { name: 'items[].title', type: 'string', desc: '事件标题' },
      { name: 'items[].year', type: 'string', desc: '事件年份（字符串）' },
      { name: 'items[].description', type: 'string', desc: '事件简介' },
      { name: 'items[].event_type', type: 'string', desc: '类型：event（事件）、birth（诞辰）、death（忌日）' },
      { name: 'items[].link', type: 'string', desc: '百度百科词条链接' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "date": "12-7",
    "month": 12,
    "day": 7,
    "items": [
      {
        "title": "第一个充气轮胎受专利保护",
        "year": "1889",
        "description": "第一个空心轮子是1845年英国人罗伯特·汤姆逊发明的。他提出用压缩空气充入弹性囊，以缓和运动时的振动与冲击。",
        "event_type": "event",
        "link": "https://baike.baidu.com/item/%E5%85%85%E6%B0%94%E8%BD%AE%E8%83%8E"
      },
      {
        "title": "中国现代小说家、散文家郁达夫出生",
        "year": "1896",
        "description": "郁达夫（1896—1945），原名郁文，幼名荫生、阿凤，字达夫，浙江富阳人，中国现代著名小说家、散文家、诗人。",
        "event_type": "birth",
        "link": "https://baike.baidu.com/item/%E9%83%81%E8%BE%BE%E5%A4%AB/285937"
      },
      {
        "title": "美国政治漫画家托马斯·纳斯特逝世",
        "year": "1902",
        "description": "托马斯·纳斯特（Thomas Nast，1840年9月27日－1902年12月7日），德裔美国漫画家，生于德国兰岛，后随家人移居美国。",
        "event_type": "death",
        "link": "https://baike.baidu.com/item/%E6%89%98%E9%A9%AC%E6%96%AF%C2%B7%E7%BA%B3%E6%96%AF%E7%89%B9"
      }
    ]
  }
}`,
    notes: [
      '数据来自百度百科 eventsOnHistory 的按月静态 JSON。',
      '按「月-日」在进程内缓存，同一天多次请求不会重复抓取。',
      'items 按年份升序排列。',
    ],
  },
  {
    id: 'epic',
    method: 'GET',
    path: '/v2/epic',
    summary: 'Epic 免费游戏：返回当前与即将免费的游戏列表，含原价、发行商、封面与免费起止时间。',
    encodings: ['json', 'text', 'markdown'],
    params: [],
    fields: [
      { name: 'id', type: 'string', desc: 'Epic 商品 id' },
      { name: 'title', type: 'string', desc: '游戏名（神秘游戏会替换为「神秘游戏」）' },
      { name: 'cover', type: 'string', desc: '宽幅封面图直链' },
      { name: 'original_price', type: 'number', desc: '原价（元）' },
      { name: 'original_price_desc', type: 'string', desc: '格式化原价，如 ¥56.00' },
      { name: 'description', type: 'string', desc: '游戏简介' },
      { name: 'seller', type: 'string', desc: '发行商' },
      { name: 'is_free_now', type: 'boolean', desc: '当前是否已在免费期内' },
      { name: 'free_start', type: 'string', desc: '免费开始时间（北京时间）' },
      { name: 'free_end', type: 'string', desc: '免费结束时间（北京时间）' },
      { name: 'link', type: 'string', desc: 'Epic 商店页面链接' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "id": "72bd05148adb4e2cacb8b2efaa4c0297",
      "title": "Strange Antiquities",
      "cover": "https://cdn1.epicgames.com/spt-assets/d0e3b7c3690c485ca7a435d298262ab2/strange-antiquities-1kl5s.png",
      "original_price": 56,
      "original_price_desc": "¥56.00",
      "description": "Strange Antiquities is a game set in Undermere, where you explore occult artifacts and solve dark mysteries. As an apprentice thaumaturge, you'll identify magical items and help to…",
      "seller": "Iceberg Interactive",
      "is_free_now": true,
      "free_start": "2026/12/04 00:00:00",
      "free_start_at": 1796313600000,
      "free_end": "2026/12/11 00:00:00",
      "free_end_at": 1796918400000,
      "link": "https://store.epicgames.com/store/zh-CN/p/strange-antiquities-e37660"
    }
  ]
}`,
    notes: [
      '数据来自 Epic Games 官方 freeGamesPromotions 接口（locale=zh-CN，country=CN）。',
      '只返回带 0 折促销、仍在有效期内的作品，按免费开始时间排序。',
    ],
  },
  {
    id: 'gold-price',
    method: 'GET',
    path: '/v2/gold-price',
    summary: '黄金与贵金属价格：返回实时行情、品牌金店金价、银行金条价与黄金回收价。',
    encodings: ['json', 'text', 'markdown'],
    params: [],
    fields: [
      { name: 'date', type: 'string', desc: '数据日期，格式 YYYY-MM-DD' },
      { name: 'metals[].name', type: 'string', desc: '品种，如 今日金价、黄金_9999、伦敦金(现货黄金)' },
      { name: 'metals[].sell_price', type: 'string', desc: '卖出价' },
      { name: 'metals[].today_price', type: 'string', desc: '今日价' },
      { name: 'metals[].high_price', type: 'string', desc: '当日最高价' },
      { name: 'metals[].low_price', type: 'string', desc: '当日最低价' },
      { name: 'metals[].unit', type: 'string', desc: '计价单位，如 元/克' },
      { name: 'stores[].brand', type: 'string', desc: '金店品牌' },
      { name: 'stores[].product', type: 'string', desc: '商品名' },
      { name: 'stores[].price', type: 'string', desc: '金店报价' },
      { name: 'banks[].bank', type: 'string', desc: '银行名' },
      { name: 'banks[].price', type: 'string', desc: '银行金条报价' },
      { name: 'recycle[].type', type: 'string', desc: '回收品种，如 黄金' },
      { name: 'recycle[].price', type: 'string', desc: '回收价' },
      { name: 'recycle[].purity', type: 'string', desc: '纯度，如 99.9%' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "date": "2026-12-07",
    "metals": [
      {
        "name": "今日金价",
        "sell_price": "810",
        "today_price": "813",
        "high_price": "813",
        "low_price": "813",
        "unit": "元/克",
        "updated": "2026-12-07 00:48:51",
        "updated_at": 1796575731827
      },
      {
        "name": "黄金价格",
        "sell_price": "810",
        "today_price": "813",
        "high_price": "813",
        "low_price": "813",
        "unit": "元/克",
        "updated": "2026-12-07 00:48:51",
        "updated_at": 1796575731827
      },
      {
        "name": "黄金_9999",
        "sell_price": "796.11",
        "today_price": "809.98",
        "high_price": "809",
        "low_price": "779",
        "unit": "元/克",
        "updated": "2026-12-07 00:48:51",
        "updated_at": 1796575731827
      }
    ],
    "stores": [],
    "banks": [],
    "recycle": []
  }
}`,
    notes: [
      '行情与金店数据抓取自 huangjinjiage.cn / res.huangjinjiage.com.cn，按天缓存。',
      'stores、banks、recycle 抓取失败时为空数组，metals 仍可用。',
      '价格均为字符串以保留原始精度，单位见各条目的 unit 字段。',
    ],
  },
  {
    id: 'fuel-price',
    method: 'GET',
    path: '/v2/fuel-price',
    summary: '今日油价：按省份返回 92/95/98 号汽油与柴油价格，并附带下一轮调价预测。',
    encodings: ['json', 'text', 'markdown'],
    params: [
      {
        name: 'region',
        type: 'string',
        default: '北京',
        desc: '地区名，按后缀匹配，如 北京、广东、江苏；匹配不到时返回 HTTP 400',
      },
      { name: 'force-update', type: 'string', desc: '传任意值跳过 60 分钟缓存，重新抓取' },
    ],
    fields: [
      { name: 'region', type: 'string', desc: '实际匹配到的地区全名' },
      { name: 'updated', type: 'string', desc: '数据抓取时间' },
      { name: 'items[].name', type: 'string', desc: '油品名，如 92号汽油、0号柴油' },
      { name: 'items[].price', type: 'number', desc: '价格（元/升）' },
      { name: 'items[].price_desc', type: 'string', desc: '格式化价格，如 7.28 元/升' },
      { name: 'trend.next_adjustment_date', type: 'string', desc: '下次调价日期，如 2月24日24时' },
      { name: 'trend.direction', type: 'string', desc: '调价方向：上调 / 下调 / 搁浅' },
      { name: 'trend.change_ton_desc', type: 'string', desc: '每吨变化描述，如 上调110元/吨' },
      { name: 'trend.change_liter_desc', type: 'string', desc: '每升变化区间，如 0.08元/升-0.10元/升' },
      { name: 'trend.description', type: 'string', desc: '调价预测完整描述' },
      { name: 'link', type: 'string', desc: '该地区油价数据源页面' },
    ],
    sample: `{
  "code": 502,
  "message": "接口暂不可用：油价数据源 qiyoujiage.com 无法访问（fetch failed）。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。",
  "data": null
}`,
    notes: [
      '数据抓取自 qiyoujiage.com，结果缓存 60 分钟，force-update 可跳过缓存。',
      'trend 在无预测信息时为 null；region 与 force-update 只能通过查询参数传入。',
    ],
    degraded:
      '上游 qiyoujiage.com 当前无法访问（fetch failed），接口统一返回 HTTP 502 与 data: null；上游恢复后会自动返回正常数据。',
  },
  {
    id: 'lunar',
    method: 'GET',
    path: '/v2/lunar',
    summary: '农历黄历：把公历时间换算为农历、干支、生肖、节气、星座、时辰宜忌与今日运势。',
    encodings: ['json', 'text', 'markdown'],
    params: [
      {
        name: 'date',
        type: 'string',
        default: '当前时间',
        desc: '日期字符串（YYYY-MM-DD）或时间戳：10 位秒级、13 位毫秒级',
      },
    ],
    fields: [
      { name: 'solar.full', type: 'string', desc: '公历日期，如 2026-12-07' },
      { name: 'solar.full_with_time', type: 'string', desc: '公历日期时间' },
      { name: 'solar.week_desc', type: 'string', desc: '星期几' },
      { name: 'solar.season_name', type: 'string', desc: '季节，如 冬' },
      { name: 'lunar.desc_short', type: 'string', desc: '农历日期，如 农历丙午年十月廿九' },
      { name: 'lunar.is_leap_month', type: 'boolean', desc: '当月是否为闰月' },
      { name: 'term.today', type: 'string', desc: '今天是哪个节气（不在节气当天为 null）' },
      { name: 'term.stage.name', type: 'string', desc: '当前所处节气名' },
      { name: 'zodiac.year', type: 'string', desc: '年肖，如 马' },
      { name: 'sixty_cycle.year.name', type: 'string', desc: '年干支，如 丙午年' },
      { name: 'constellation.name', type: 'string', desc: '星座，如 射手座' },
      { name: 'phase.name', type: 'string', desc: '月相，如 残月' },
      { name: 'taboo.day.recommends', type: 'string', desc: '当日宜，点号分隔' },
      { name: 'taboo.day.avoids', type: 'string', desc: '当日忌，点号分隔' },
      { name: 'fortune.today_luck', type: 'string', desc: '今日运势文案' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "solar": {
      "year": 2026,
      "month": 12,
      "day": 7,
      "full": "2026-12-07",
      "full_with_time": "2026-12-07 00:48:51",
      "week_desc": "星期一",
      "season_name": "冬",
      "is_leap_year": false
    },
    "lunar": {
      "desc_short": "农历丙午年十月廿九",
      "year_desc": "农历丙午年",
      "month_desc": "十月",
      "day_desc": "廿九",
      "hour_desc": "子时",
      "is_leap_month": false
    },
    "stats": {
      "percents_formatted": {
        "year": "93.15%",
        "month": "22.58%",
        "week": "14.29%",
        "day": "3.39%"
      }
    },
    "term": {
      "today": "大雪",
      "stage": {
        "name": "大雪",
        "position": 1
      }
    },
    "zodiac": {
      "year": "马",
      "month": "猪",
      "day": "兔",
      "hour": "鼠"
    },
    "sixty_cycle": {
      "year": {
        "name": "丙午年"
      },
      "month": {
        "name": "己亥月"
      },
      "day": {
        "name": "乙卯日"
      }
    },
    "phase": {
      "name": "残月",
      "position": 8
    },
    "constellation": {
      "name": "射手座",
      "name_short": "射手"
    },
    "taboo": {
      "day": {
        "recommends": "祭祀.修饰垣墙.馀事勿取",
        "avoids": "诸事不宜"
      },
      "hour": {
        "hour": "子时",
        "hour_short": "子",
        "avoids": "出行.赴任.盖屋.入殓.上梁",
        "recommends": "祈福.祭祀.修造.作灶.酬神.斋醮"
      },
      "hours": [
        {
          "hour": "子时",
          "hour_short": "子",
          "recommends": "祈福.祭祀.修造.作灶.酬神.斋醮",
          "avoids": "出行.赴任.盖屋.入殓.上梁"
        },
        {
          "hour": "丑时",
          "hour_short": "丑",
          "recommends": "嫁娶.入宅.祈福.安葬.祭祀.酬神.求财",
          "avoids": "出行.赴任.修造"
        }
      ]
    },
    "nayin": {
      "year": "天河水",
      "month": "平地木",
      "day": "大溪水",
      "hour": "涧下水"
    },
    "baizi": {
      "year_baizi": "性格温和，为人正直诚信。",
      "day_baizi": "性格温和，为人正直诚信。"
    },
    "fortune": {
      "today_luck": "今日工作顺利，上司赏识",
      "career": "创新思维得到认可",
      "money": "支出较多，节俭为宜",
      "love": "情感丰富，表达爱意的好时机"
    }
  }
}`,
    notes: [
      '农历、干支、节气由 tyme4ts 在本地推算，不依赖外部接口；不传 date 按请求时刻计算。',
      '响应还包含 constants 常量表（节气、星座、法定节假日、月相等）与 taboo.hours 十二时辰宜忌，体积较大。',
      'fortune 为按日期生成的每日运势文案（今日运势、事业、财运、感情）。',
    ],
  },
  {
    id: 'weather-realtime',
    method: 'GET',
    path: '/v2/weather/realtime',
    summary: '实时天气：返回指定城市的天气实况、空气质量、日出日落、生活指数与气象预警。',
    encodings: ['json', 'text', 'markdown'],
    params: [
      {
        name: 'query',
        type: 'string',
        default: '北京',
        desc: '城市名，可写省 / 市 / 区县，如 北京、汕头、潮阳、北京朝阳；不传时依次取 city、province，最后回退北京',
      },
      { name: 'city', type: 'string', desc: '城市名，query 未传时使用' },
      { name: 'province', type: 'string', desc: '省份名，只传省份时取该省的代表城市' },
    ],
    fields: [
      { name: 'location.name', type: 'string', desc: '解析后的城市名' },
      { name: 'location.province', type: 'string', desc: '所属省份' },
      { name: 'weather.condition', type: 'string', desc: '天气现象，如 阴、多云、小雨' },
      { name: 'weather.temperature', type: 'number', desc: '实时气温（摄氏度）' },
      { name: 'weather.humidity', type: 'number', desc: '相对湿度（百分比）' },
      { name: 'weather.wind_direction', type: 'string', desc: '风向，如 东北风' },
      { name: 'weather.wind_power', type: 'string', desc: '风力等级，如 4-5' },
      { name: 'weather.weather_icon', type: 'string', desc: '天气图标直链' },
      { name: 'weather.updated', type: 'string', desc: '实况更新时间' },
      { name: 'air_quality.aqi', type: 'number', desc: '空气质量指数 AQI' },
      { name: 'air_quality.quality', type: 'string', desc: '空气质量等级描述，如 优、良' },
      { name: 'sunrise.sunrise_desc', type: 'string', desc: '日出时间，如 07:21' },
      { name: 'sunrise.sunset_desc', type: 'string', desc: '日落时间，如 16:50' },
      { name: 'life_indices[].name', type: 'string', desc: '生活指数名，如 空调开启、洗车、过敏' },
      { name: 'alerts[].detail', type: 'string', desc: '气象预警详情；无预警时 alerts 为空数组' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "location": {
      "name": "北京",
      "province": "北京市",
      "city": "北京市",
      "county": ""
    },
    "weather": {
      "condition": "阴",
      "condition_code": "02",
      "temperature": -1,
      "humidity": 94,
      "pressure": 1021,
      "precipitation": 0.2,
      "wind_direction": "东北风",
      "wind_power": "4-5",
      "weather_icon": "https://mat1.gtimg.com/qqcdn/xw/tianqi/bigIcon/heiye/02.png",
      "weather_colors": [
        "#546481",
        "#8993AF",
        "#DBC2A9"
      ],
      "updated": "2026-12-07 00:30:00",
      "updated_at": 1796574600000
    },
    "air_quality": {
      "aqi": 18,
      "level": 1,
      "quality": "优",
      "pm25": 12,
      "pm10": 15,
      "co": 0.4,
      "no2": 12,
      "o3": 47,
      "so2": 3,
      "rank": 60,
      "total_cities": 375,
      "updated": "2026-12-07 00:00:00",
      "updated_at": 1796572800000
    },
    "sunrise": {
      "sunrise": "2026-12-07 07:21:00",
      "sunrise_at": 1796599260000,
      "sunrise_desc": "07:21",
      "sunset": "2026-12-07 16:50:00",
      "sunset_at": 1796633400000,
      "sunset_desc": "16:50"
    },
    "life_indices": [
      {
        "key": "airconditioner",
        "name": "空调开启",
        "level": "较少开启",
        "description": "您将感到很舒适，一般不需要开启空调。"
      },
      {
        "key": "allergy",
        "name": "过敏",
        "level": "极不易发",
        "description": "天气条件极不易诱发过敏，有降雪，出行注意保暖。"
      },
      {
        "key": "carwash",
        "name": "洗车",
        "level": "不适宜",
        "description": "将有降水，不宜洗车，建议至少1天后再洗车。"
      }
    ],
    "alerts": [
      {
        "type": "暴雪",
        "level": "黄色",
        "level_code": "02",
        "province": "北京市",
        "city": "",
        "county": "",
        "detail": "市气象台2026年12月6日16时10分升级发布暴雪黄色预警信号：目前我市已出现降雪天气，预计6日傍晚至夜间降雪持续，大部分地区降雪量可达6毫米以上，山区降雪量…",
        "updated": "2026-12-06 16:10:00",
        "updated_at": 1796544600000
      }
    ]
  }
}`,
    notes: [
      '城市名先在内置的行政区划名录（含港澳台）中解析，未收录时回退腾讯城市搜索接口（i.news.qq.com/city/like），仍找不到返回 HTTP 404。',
      '支持区县与连写：潮阳 → 广东汕头潮阳区，北京朝阳 → 北京市朝阳区，只写省份（如 浙江）取省会。',
      'air_quality、sunrise 可能为 null；alerts 无预警时为空数组。',
    ],
  },
  {
    id: 'weather-forecast',
    method: 'GET',
    path: '/v2/weather/forecast',
    summary: '天气预报：返回逐小时与逐日预报、逐日空气质量，以及每天的日出日落时间。',
    encodings: ['json', 'text', 'markdown'],
    params: [
      {
        name: 'query',
        type: 'string',
        default: '北京',
        desc: '城市名，可写省 / 市 / 区县，如 上海、汕头、潮阳；不传时依次取 city、province，最后回退北京',
      },
      { name: 'city', type: 'string', desc: '城市名，query 未传时使用' },
      { name: 'province', type: 'string', desc: '省份名，只传省份时取该省的代表城市' },
      { name: 'days', type: 'number', default: '7', desc: '预报天数；逐日预报实际最多 8 天，日出日落最多 15 天' },
    ],
    fields: [
      { name: 'location.name', type: 'string', desc: '解析后的城市名' },
      { name: 'hourly_forecast[].datetime', type: 'string', desc: '小时时间点，如 2026-12-07 00:00' },
      { name: 'hourly_forecast[].temperature', type: 'number', desc: '该小时气温（摄氏度）' },
      { name: 'hourly_forecast[].condition', type: 'string', desc: '该小时天气现象' },
      { name: 'daily_forecast[].date', type: 'string', desc: '日期，格式 YYYY-MM-DD' },
      { name: 'daily_forecast[].day_condition', type: 'string', desc: '白天天气' },
      { name: 'daily_forecast[].night_condition', type: 'string', desc: '夜间天气' },
      { name: 'daily_forecast[].max_temperature', type: 'number', desc: '最高气温' },
      { name: 'daily_forecast[].min_temperature', type: 'number', desc: '最低气温' },
      { name: 'daily_forecast[].aqi', type: 'number', desc: '当日 AQI' },
      { name: 'daily_forecast[].air_quality', type: 'string', desc: '当日空气质量描述，如 良、轻度污染' },
      { name: 'daily_forecast[].day_wind_direction', type: 'string', desc: '白天风向' },
      { name: 'sunrise_sunset[].sunrise_desc', type: 'string', desc: '日出时间' },
      { name: 'sunrise_sunset[].sunset_desc', type: 'string', desc: '日落时间' },
    ],
    sample: `{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "location": {
      "name": "上海",
      "province": "上海市",
      "city": "上海市",
      "county": ""
    },
    "hourly_forecast": [
      {
        "datetime": "2026-12-07 00:00",
        "temperature": 18,
        "condition": "多云",
        "condition_code": "01",
        "wind_direction": "东北风",
        "wind_power": "1-3",
        "weather_icon": "https://mat1.gtimg.com/qqcdn/xw/tianqi/smallIcon/heiye/01.png"
      }
    ],
    "daily_forecast": [
      {
        "date": "2026-12-06",
        "day_condition": "多云",
        "day_condition_code": "01",
        "night_condition": "小雨",
        "night_condition_code": "07",
        "max_temperature": 26,
        "min_temperature": 18,
        "day_wind_direction": "东风",
        "day_wind_power": "1-3",
        "night_wind_direction": "东北风",
        "night_wind_power": "1-3",
        "aqi": 54,
        "aqi_level": 2,
        "air_quality": "良",
        "day_weather_icon": "https://mat1.gtimg.com/qqcdn/xw/tianqi/smallIcon/baitian/01.png",
        "night_weather_icon": "https://mat1.gtimg.com/qqcdn/xw/tianqi/smallIcon/heiye/07.png"
      },
      {
        "date": "2026-12-07",
        "day_condition": "阴",
        "day_condition_code": "02",
        "night_condition": "小雨",
        "night_condition_code": "07",
        "max_temperature": 21,
        "min_temperature": 10,
        "day_wind_direction": "北风",
        "day_wind_power": "1-3",
        "night_wind_direction": "北风",
        "night_wind_power": "1-3",
        "aqi": 56,
        "aqi_level": 2,
        "air_quality": "良",
        "day_weather_icon": "https://mat1.gtimg.com/qqcdn/xw/tianqi/smallIcon/baitian/02.png",
        "night_weather_icon": "https://mat1.gtimg.com/qqcdn/xw/tianqi/smallIcon/heiye/07.png"
      }
    ],
    "sunrise_sunset": [
      {
        "sunrise": "2026-12-07 06:39:00",
        "sunrise_at": 1796596740000,
        "sunrise_desc": "06:39",
        "sunset": "2026-12-07 16:51:00",
        "sunset_at": 1796633460000,
        "sunset_desc": "16:51"
      }
    ]
  }
}`,
    notes: [
      'days 超过上限会被截断：daily_forecast 最多 8 天，sunrise_sunset 最多 15 天，hourly_forecast 固定最多 48 小时。',
      '与实时天气相同，未知城市返回 HTTP 404。',
    ],
  },
]
