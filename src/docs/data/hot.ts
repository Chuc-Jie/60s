import type { EndpointDoc } from '../types.ts'

export const hotEndpoints: EndpointDoc[] = [
  {
    id: 'weibo',
    method: 'GET',
    path: '/v2/weibo',
    summary: '微博实时热搜榜，返回当前前 50 条热搜词与热度值，可用于热点监控与选题。',
    params: [],
    fields: [
      { name: 'title', type: 'string', desc: '热搜标题' },
      { name: 'hot_value', type: 'number', desc: '热度值，数值越大越热' },
      { name: 'link', type: 'string', desc: '微博搜索直达链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "title": "12岁男孩踩死华人厨师最多只关18个月",
      "hot_value": 726990,
      "link": "https://s.weibo.com/weibo?q=12%E5%B2%81%E7%94%B7%E5%AD%A9%E8%B8%A9%E6%AD%BB%E5%8D%8E%E4%BA%BA%E5%8E%A8%E5%B8%88%E6%9C%80…"
    },
    {
      "title": "孙颖莎把张本美和打到快哭了",
      "hot_value": 524690,
      "link": "https://s.weibo.com/weibo?q=%E5%AD%99%E9%A2%96%E8%8E%8E%E6%8A%8A%E5%BC%A0%E6%9C%AC%E7%BE%8E%E5%92%8C%E6%89%93%E5%88%B0%E…"
    },
    {
      "title": "我国为重复使用火箭设立标准体系",
      "hot_value": 519367,
      "link": "https://s.weibo.com/weibo?q=%E6%88%91%E5%9B%BD%E4%B8%BA%E9%87%8D%E5%A4%8D%E4%BD%BF%E7%94%A8%E7%81%AB%E7%AE%AD%E8%AE%BE%E…"
    }
  ]
}
`,
    notes: [
      '数据来源：微博移动端（m.weibo.cn）实时热搜榜，已过滤榜单中的推广位。',
      '无服务端缓存，每次请求实时抓取；text/markdown 编码只输出前 20 条。',
    ],
  },
  {
    id: 'zhihu',
    method: 'GET',
    path: '/v2/zhihu',
    summary: '知乎热榜，返回当前热门问题及其热度文案、回答数、关注数与创建时间。',
    params: [],
    fields: [
      { name: 'title', type: 'string', desc: '问题标题' },
      { name: 'detail', type: 'string', desc: '问题描述，可能为空' },
      { name: 'cover', type: 'string', desc: '话题封面图 URL' },
      { name: 'hot_value_desc', type: 'string', desc: '热度文案，例如「2463 万热度」' },
      { name: 'answer_cnt', type: 'number', desc: '回答数' },
      { name: 'follower_cnt', type: 'number', desc: '关注人数' },
      { name: 'comment_cnt', type: 'number', desc: '评论数' },
      { name: 'created_at', type: 'number', desc: '上榜时间戳（毫秒）' },
      { name: 'created', type: 'string', desc: '上榜时间（格式化）' },
      { name: 'link', type: 'string', desc: '问题直达链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "title": "美航逼华人女子从头等舱降舱给白人让座，事后仅额外补偿300美元旅行抵用金，这合理吗？当事人该如何维权？",
      "detail": "明明花钱买了头等舱机票，却在登机入座后被要求降至经济舱，给白人乘客让座，工作人员甚至扬言报警。近日，一名华人女子在美国航空（美航）航班上的遭遇引发广泛关注。 据中国侨网12月5日报道，事发于当地时间11月27日，当天，这名名叫Cindy的华…",
      "cover": "https://pic4.zhimg.com/v2-399f0c897af8f9a4bf9da93df2a6db3f_1440w.jpg",
      "hot_value_desc": "2463 万热度",
      "answer_cnt": 547,
      "follower_cnt": 1133,
      "comment_cnt": 0,
      "created_at": 1796475472000,
      "created": "2026/12/05 20:57:52",
      "link": "https://www.zhihu.com/question/2112651933676860863"
    },
    {
      "title": "成都混团世界杯决赛，中国队以 8:1 战胜劲敌日本队，收获四连冠，如何评价这场对决？",
      "detail": "在刚刚结束的2026年国际乒联混合团体世界杯决赛中，中国队以8:1战胜劲敌日本队，收获四连冠。更多资讯请下载央视新闻客户端 2026成都国际乒联混合团体世界杯金牌赛，国乒vs日本队对阵如下： 第一盘：林诗栋/蒯曼vs松岛辉空/大藤沙月 第二…",
      "cover": "https://picx.zhimg.com/80/v2-90e81a2bb9446a9cea98e51137ab7966_1440w.webp?source=1def8aca",
      "hot_value_desc": "367 万热度",
      "answer_cnt": 72,
      "follower_cnt": 87,
      "comment_cnt": 0,
      "created_at": 1796519060000,
      "created": "2026/12/06 09:04:20",
      "link": "https://www.zhihu.com/question/2112834756408767193"
    },
    {
      "title": "新华社发文《国际「油荒」下，中国为何不慌？》，中国是如何抵御全球能源价格波动的？",
      "detail": "今年以来，受中东地区地缘政治紧张局势加剧等因素影响，全球能源市场剧烈波动，多个国家出现燃油短缺。 11月19日，国际能源署发布《2026年世界能源展望》指出，霍尔木兹海峡能源运输受阻导致全球能源供应遭受严重冲击。截至今年10月底，中东地区石…",
      "cover": "https://pica.zhimg.com/50/v2-c01704e7ff26198dc60943b92d9e9470_b.jpg",
      "hot_value_desc": "249 万热度",
      "answer_cnt": 192,
      "follower_cnt": 374,
      "comment_cnt": 0,
      "created_at": 1796431587000,
      "created": "2026/12/05 08:46:27",
      "link": "https://www.zhihu.com/question/2112467866675172567"
    }
  ]
}
`,
    notes: [
      '数据来源：知乎热榜。',
      '热度只以 hot_value_desc 文案返回，未提供纯数值。',
      'text/markdown 编码只输出前 20 条。',
    ],
  },
  {
    id: 'douyin',
    method: 'GET',
    path: '/v2/douyin',
    summary: '抖音热榜，返回当前热门话题、热度值、封面图以及事件与活跃时间。',
    params: [],
    fields: [
      { name: 'title', type: 'string', desc: '话题标题' },
      { name: 'hot_value', type: 'number', desc: '热度值' },
      { name: 'cover', type: 'string', desc: '话题封面图 URL' },
      { name: 'link', type: 'string', desc: '抖音搜索链接' },
      { name: 'event_time', type: 'string', desc: '事件时间（格式化）' },
      { name: 'event_time_at', type: 'number', desc: '事件时间戳（秒）' },
      { name: 'active_time', type: 'string', desc: '活跃时间（格式化）' },
      { name: 'active_time_at', type: 'number', desc: '活跃时间戳（毫秒）' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "title": "AG卫冕2026CFS冠军",
      "hot_value": 12083629,
      "cover": "https://p26-sign.douyinpic.com/tos-cn-p-0015/osIDrFCrXs8VABfJiRLANslAE0DxV5NEvgfF9U~noop.jpeg?lk3s=bfd515bb&x-expires=17…",
      "link": "https://www.douyin.com/search/AG%E5%8D%AB%E5%86%952026CFS%E5%86%A0%E5%86%9B",
      "event_time": "2026/12/06 22:23:15",
      "event_time_at": 1796566995,
      "active_time": "2026-12-07 00:48:27",
      "active_time_at": 1796575707000
    },
    {
      "title": "吴宜泽成首位00后斯诺克世界第一",
      "hot_value": 11885459,
      "cover": "https://p11-sign.douyinpic.com/tos-cn-p-0015/o4E9uzIUzgDcagDfBgftFVADFRIZHAj1ALFrtA~noop.jpeg?lk3s=bfd515bb&x-expires=17…",
      "link": "https://www.douyin.com/search/%E5%90%B4%E5%AE%9C%E6%B3%BD%E6%88%90%E9%A6%96%E4%BD%8D00%E5%90%8E%E6%96%AF%E8%AF%BA%E5%85%…",
      "event_time": "2026/12/06 09:07:40",
      "event_time_at": 1796519260,
      "active_time": "2026-12-07 00:48:27",
      "active_time_at": 1796575707000
    },
    {
      "title": "中国海上风电占全球一半以上",
      "hot_value": 11515827,
      "cover": "https://p5-ex-gddgtc-sign.douyinpic.com/tos-cn-p-0015/ocTPEWeY8ACIMwMXBeLqPAAAqW78hKyfjEQBBB~noop.jpeg?lk3s=bfd515bb&x-e…",
      "link": "https://www.douyin.com/search/%E4%B8%AD%E5%9B%BD%E6%B5%B7%E4%B8%8A%E9%A3%8E%E7%94%B5%E5%8D%A0%E5%85%A8%E7%90%83%E4%B8%80…",
      "event_time": "2026/12/06 22:13:51",
      "event_time_at": 1796566431,
      "active_time": "2026-12-07 00:48:27",
      "active_time_at": 1796575707000
    }
  ]
}
`,
    notes: [
      '数据来源：抖音热榜。',
      'event_time_at 单位为秒，active_time_at 单位为毫秒，两者精度不同。',
      'text/markdown 编码只输出前 20 条。',
    ],
  },
  {
    id: 'bili',
    method: 'GET',
    path: '/v2/bili',
    summary: 'B 站热搜榜，返回当前热搜词与搜索结果页链接，最多 50 条。',
    params: [],
    fields: [
      { name: '(数组项)', type: 'object', desc: '单条热搜记录，按 B 站官方榜单顺序排列' },
      { name: 'title', type: 'string', desc: '热搜词' },
      { name: 'link', type: 'string', desc: 'B 站搜索结果页链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "title": "Spirit晋级Major八强",
      "link": "https://search.bilibili.com/all?keyword=Spirit%E6%99%8B%E7%BA%A7Major%E5%85%AB%E5%BC%BA"
    },
    {
      "title": "英伟达AI服务器暂停出货",
      "link": "https://search.bilibili.com/all?keyword=%E8%8B%B1%E4%BC%9F%E8%BE%BEAI%E6%9C%8D%E5%8A%A1%E5%99%A8%E6%9A%82%E5%81%9C%E5%87…"
    },
    {
      "title": "北京升级暴雪黄色预警",
      "link": "https://search.bilibili.com/all?keyword=%E5%8C%97%E4%BA%AC%E5%8D%87%E7%BA%A7%E6%9A%B4%E9%9B%AA%E9%BB%84%E8%89%B2%E9%A2%8…"
    }
  ]
}
`,
    notes: [
      '数据来源：B 站网页端搜索广场热搜榜，失败时回退到 App 端热搜接口并过滤商业推广位。',
      '每条只有 title 与 link 两个字段。',
      'text/markdown 编码只输出前 20 条。',
    ],
  },
  {
    id: 'toutiao',
    method: 'GET',
    path: '/v2/toutiao',
    summary: '今日头条热榜，返回当前热门话题、热度值与话题配图。',
    params: [],
    fields: [
      { name: 'title', type: 'string', desc: '话题标题' },
      { name: 'hot_value', type: 'number', desc: '热度值' },
      { name: 'cover', type: 'string', desc: '话题配图 URL，部分条目为空' },
      { name: 'link', type: 'string', desc: '头条搜索链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "title": "纽约市长回应华人厨师被殴身亡",
      "hot_value": 37810952,
      "cover": "https://p3-sign.toutiaoimg.com/top-static-files-outer/breaknews/b3d17d26-c700-4a10-9fcd-ac7a46cff8b4~tplv-tt-shrink:960:…",
      "link": "https://www.toutiao.com/trending/7715729393872502793"
    },
    {
      "title": "梅德韦杰夫再次当选统俄党主席",
      "hot_value": 34212764,
      "cover": "https://p3-sign.toutiaoimg.com/tos-cn-i-qvj2lq49k0/d317d2bcbdf74192a512a145fa3916de~tplv-tt-shrink:960:540.jpeg?_iz=3057…",
      "link": "https://www.toutiao.com/trending/7716168132125196851"
    },
    {
      "title": "读懂中国经济发展中的“政策耐心”",
      "hot_value": 30956989,
      "cover": "https://p3-sign.toutiaoimg.com/tos-cn-i-qvj2lq49k0/bd6af9084fda478aaf4c18b657a65f5e~tplv-tt-shrink:960:540.jpeg?_iz=3057…",
      "link": "https://www.toutiao.com/article/7716072244648329791"
    }
  ]
}
`,
    notes: ['数据来源：今日头条热榜（hot-board）。', 'text/markdown 编码只输出前 20 条，markdown 会额外渲染封面图。'],
  },
  {
    id: 'rednote',
    method: 'GET',
    path: '/v2/rednote',
    summary: '小红书热点榜，返回热点词、热度文案与热点类型标签。',
    degraded: '小红书热点接口的返回结构已变（data.items 缺失或为空），通常是上游接口变更或风控拦截，当前统一返回 502；上游恢复后自动可用',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单位次' },
      { name: 'title', type: 'string', desc: '热点词' },
      { name: 'score', type: 'string', desc: '热度文案，例如「947.5w」，是字符串而非数值' },
      { name: 'word_type', type: 'string', desc: '热点类型标签，例如「热」' },
      { name: 'work_type_icon', type: 'string', desc: '类型图标 URL' },
      { name: 'link', type: 'string', desc: '小红书搜索链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "用万能旅行拍照姿势美美出片",
      "score": "947.5w",
      "word_type": "热",
      "work_type_icon": "https://picasso-static.xiaohongshu.com/fe-platform/cfd317ff14757c7ede6ef5176ec487589565e49e.png",
      "link": "https://www.xiaohongshu.com/search_result?keyword=%E7%94%A8%E4%B8%87%E8%83%BD%E6%97%85%E8%A1%8C%E6%8B%8D%E7%85%A7%E5%A7%…"
    },
    {
      "rank": 2,
      "title": "耗时三年拍下古诗词里的中国",
      "score": "934.8w",
      "word_type": "热",
      "work_type_icon": "https://picasso-static.xiaohongshu.com/fe-platform/cfd317ff14757c7ede6ef5176ec487589565e49e.png",
      "link": "https://www.xiaohongshu.com/search_result?keyword=%E8%80%97%E6%97%B6%E4%B8%89%E5%B9%B4%E6%8B%8D%E4%B8%8B%E5%8F%A4%E8%AF%…"
    },
    {
      "rank": 3,
      "title": "我拍到了海鸥雨",
      "score": "903.2w",
      "word_type": "无",
      "work_type_icon": "",
      "link": "https://www.xiaohongshu.com/search_result?keyword=%E6%88%91%E6%8B%8D%E5%88%B0%E4%BA%86%E6%B5%B7%E9%B8%A5%E9%9B%A8&type=5…"
    }
  ]
}
`,
    notes: [
      '数据来源：小红书 App 热点榜接口。',
      'score 带 w 单位，需要自行换算成数值。',
      'text/markdown 编码只输出前 20 条。',
    ],
  },
  {
    id: 'dongchedi',
    method: 'GET',
    path: '/v2/dongchedi',
    summary: '懂车帝热搜榜，返回汽车相关热搜词、热度值与跳转链接。',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单位次' },
      { name: 'title', type: 'string', desc: '热搜词' },
      { name: 'url', type: 'string', desc: '条目跳转链接' },
      { name: 'score', type: 'number', desc: '热度值（数值）' },
      { name: 'score_desc', type: 'string', desc: '热度展示文案，例如「12.3w」' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "9月首周新能源销量分析",
      "url": "https://www.dongchedi.com/search?keyword=9%E6%9C%88%E9%A6%96%E5%91%A8%E6%96%B0%E8%83%BD%E6%BA%90%E9%94%80%E9%87%8F%E5%88…",
      "score": 0,
      "score_desc": ""
    },
    {
      "rank": 2,
      "title": "全新斯柯达速派谍照曝光",
      "url": "https://www.dongchedi.com/search?keyword=%E5%85%A8%E6%96%B0%E6%96%AF%E6%9F%AF%E8%BE%BE%E9%80%9F%E6%B4%BE%E8%B0%8D%E7%85%…",
      "score": 0,
      "score_desc": ""
    },
    {
      "rank": 3,
      "title": "奇瑞新SUV命名“舒享家”",
      "url": "https://www.dongchedi.com/search?keyword=%E5%A5%87%E7%91%9E%E6%96%B0SUV%E5%91%BD%E5%90%8D%E2%80%9C%E8%88%92%E4%BA%AB%E5%…",
      "score": 0,
      "score_desc": ""
    }
  ]
}
`,
    notes: [
      '数据来源：懂车帝热搜榜。',
      'score_desc 优先取上游描述，缺失时用 score 换算成 12.3w 形式；score 为 0 时为空串。',
    ],
  },
  {
    id: 'quark',
    method: 'GET',
    path: '/v2/quark',
    summary: '夸克热点文章聚合，返回热点文章列表（标题、摘要、正文、标签与互动数据），单次最多 50 条。',
    params: [],
    fields: [
      { name: 'id', type: 'string', desc: '文章 ID' },
      { name: 'title', type: 'string', desc: '文章标题' },
      { name: 'summary', type: 'string', desc: '摘要，已去掉「查看更多」等引导语' },
      { name: 'content', type: 'string', desc: '正文纯文本，已去除 HTML 标签' },
      { name: 'source', type: 'string', desc: '来源媒体' },
      { name: 'cover', type: 'string', desc: '封面图 URL' },
      { name: 'images[].url', type: 'string', desc: '正文配图地址' },
      { name: 'category', type: 'string[]', desc: '分类标签' },
      { name: 'tags', type: 'string[]', desc: '关键词标签' },
      { name: 'like_count', type: 'number', desc: '点赞数' },
      { name: 'comment_count', type: 'number', desc: '评论数' },
      { name: 'published', type: 'string', desc: '发布时间（格式化）' },
      { name: 'link', type: 'string', desc: '原文链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "id": "1656134898911976564",
      "title": "国乒力克日本队 实现混团世界杯四连冠",
      "summary": "在刚刚结束的2026年国际乒联混合团体世界杯决赛中，中国队以8:1战胜劲敌日本队，收获四连冠。 ​​​",
      "content": "新华社成都12月6日电 在刚刚结束的2026年国际乒联混合团体世界杯决赛中，中国队以8:1战胜劲敌日本队，收获四连冠。 新华社记者 王曦 摄",
      "source": "新华社",
      "cover": "https://image.uczzd.cn/11170850805606318441.jpg?id=0&from=export",
      "images": [
        {
          "url": "https://image.uczzd.cn/11170850805606318441.jpg?id=0&from=export",
          "width": 1000,
          "height": 750,
          "type": "jpg"
        }
      ],
      "category": [
        "体育",
        "乒乓球"
      ],
      "tags": [
        "日本队",
        "世界杯"
      ],
      "like_count": 55,
      "share_count": 0,
      "comment_count": 17,
      "published": "2026/12/06 21:45:00",
      "published_at": 1796564700000,
      "link": "https://123.quark.cn/detail?item_id=1656134898911976564"
    },
    {
      "id": "17452225873544945768",
      "title": "另一大巴司机叫醒乘客逃生 自己最后撤",
      "summary": "沈海高速起火事故26人遇难，另一大巴司机发现起火后，与乘务员紧急叫醒全车乘客，确认都安全后才撤。",
      "content": "据央视新闻，12月5日0时许，沈海高速宁德福鼎段吉坑隧道内发生重型半挂货车起火事故，已造成26人遇难。事故发生后，多个部门的救援人员赶到现场展开救援和伤员救治工作。记者了解到，此次事故中一辆从山东威海…",
      "source": "潇湘晨报",
      "cover": "http://image.uczzd.cn/6304410536041229918.jpg?id=0&from=export",
      "images": [
        {
          "url": "http://image.uczzd.cn/6304410536041229918.jpg?id=0&from=export",
          "width": 1170,
          "height": 1607,
          "type": "jpg"
        },
        {
          "url": "http://image.uczzd.cn/11932811145680087154.jpg?id=0&from=export",
          "width": 780,
          "height": 954,
          "type": "jpg"
        }
      ],
      "category": [
        "社会",
        "法制社会"
      ],
      "tags": [
        "乘务员",
        "货车"
      ],
      "like_count": 10,
      "share_count": 0,
      "comment_count": 4,
      "published": "2026/12/06 21:31:54",
      "published_at": 1796563914000,
      "link": "https://123.quark.cn/detail?item_id=17452225873544945768"
    }
  ]
}
`,
    notes: [
      '数据来源：夸克热点文章聚合接口，单次最多 50 条。',
      'content 为去除 HTML 标签后的纯文本，summary 会去掉「查看更多」之类的引导语。',
      'text/markdown 编码只输出前 20 条。',
    ],
  },
  {
    id: 'baidu-hot',
    method: 'GET',
    path: '/v2/baidu/hot',
    summary: '百度热搜榜，返回热搜词、热度值、条目类型与封面图。',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单位次' },
      { name: 'title', type: 'string', desc: '热搜词' },
      { name: 'desc', type: 'string', desc: '热搜描述' },
      { name: 'score', type: 'string', desc: '原始热度值，字符串形式' },
      { name: 'score_desc', type: 'string', desc: '热度展示文案，例如「780.83w」' },
      { name: 'cover', type: 'string', desc: '封面图 URL' },
      { name: 'type', type: 'string', desc: '条目类型标识，例如「3」' },
      { name: 'type_desc', type: 'string', desc: '条目类型文案，例如「热」' },
      { name: 'url', type: 'string', desc: '百度搜索链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "四连冠！国乒8比1力克日本",
      "desc": "",
      "score": "7808312",
      "score_desc": "780.83w",
      "cover": "https://fyb-2.cdn.bcebos.com/hotboard_image/a477660c2d17d12725b1326376582433",
      "type": "3",
      "type_desc": "热",
      "type_icon": "https://search-operate.cdn.bcebos.com/54a1ed72d00cd07334860b0509489d8b.png",
      "url": "https://www.baidu.com/s?wd=%E5%9B%9B%E8%BF%9E%E5%86%A0%EF%BC%81%E5%9B%BD%E4%B9%928%E6%AF%941%E5%8A%9B%E5%85%8B%E6%97%A5%…"
    },
    {
      "rank": 2,
      "title": "杭州12月气温31°C 西湖边上演乱穿衣",
      "desc": "杭州12月气温冲上31.1°C，西湖边上演“乱穿衣”名场面，市民直呼：有种12月在过夏天的感觉，前两天还穿羽绒服，今天只穿薄卫衣。",
      "score": "7714186",
      "score_desc": "771.42w",
      "cover": "https://fyb-2.cdn.bcebos.com/hotboard_image/e7efa3f569b5607b61855806af295959",
      "type": "0",
      "type_desc": null,
      "type_icon": null,
      "url": "https://www.baidu.com/s?wd=%E6%9D%AD%E5%B7%9E12%E6%9C%88%E6%B0%94%E6%B8%A931%C2%B0C+%E8%A5%BF%E6%B9%96%E8%BE%B9%E4%B8%8A…"
    },
    {
      "rank": 3,
      "title": "蓝天上的答卷",
      "desc": "12月7日，第十六届中国国际航空航天博览会即将开幕。珠海金湾机场，一架架飞机穿越海天，引擎的轰鸣声格外密集。距离第一次这样的轰鸣，已过去了整整30年。30年航展，是一部浓缩的中国航空航天奋斗史，更是世界观察中国的一扇窗户。透过这扇窗，人们看…",
      "score": "7618580",
      "score_desc": "761.86w",
      "cover": "https://fyb-2.cdn.bcebos.com/hotboard_image/b0715f933a444993b69dcd03e4d9b38a",
      "type": "0",
      "type_desc": null,
      "type_icon": null,
      "url": "https://www.baidu.com/s?wd=%E8%93%9D%E5%A4%A9%E4%B8%8A%E7%9A%84%E7%AD%94%E5%8D%B7&sa=fyb_news&rsv_dl=fyb_news"
    }
  ]
}
`,
    notes: [
      '数据来源：百度热搜榜。',
      'score 是字符串形式的原始热度值，展示请用 score_desc。',
      'type / type_desc 表示条目类型（热、新等）。',
    ],
  },
  {
    id: 'baidu-teleplay',
    method: 'GET',
    path: '/v2/baidu/teleplay',
    summary: '百度影视热度榜（电视剧），返回剧集名称、热度值与百度百科链接。',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单位次' },
      { name: 'title', type: 'string', desc: '剧集名称' },
      { name: 'desc', type: 'string', desc: '剧情简介' },
      { name: 'score', type: 'string', desc: '原始热度值，字符串形式' },
      { name: 'score_desc', type: 'string', desc: '热度展示文案，例如「9.55w」' },
      { name: 'cover', type: 'string', desc: '海报图 URL' },
      { name: 'url', type: 'string', desc: '百度百科词条链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "九门",
      "desc": "讲述了民国长沙，张启山携手吴老狗、霍仙姑追查部队集体失踪谜案，众人深入机关密布的隔世楼古墓，一边破解地下秘境重重危机，一边周旋各方势力，揭开埋藏多年的家族秘辛与家国阴谋的冒险故事",
      "score": "95471",
      "score_desc": "9.55w",
      "cover": "https://b.bdstatic.com/searchbox/file/cmsuploader/20260806/1786001211803186.jpg",
      "url": "https://baike.baidu.com/item/%E4%B9%9D%E9%97%A8/64883150?fr=resou"
    },
    {
      "rank": 2,
      "title": "非份之罪",
      "desc": "讲述重案组探员孟保接连侦破六桩离奇罪案，每起案件皆源于人心失控的贪欲，在一桩桩人性迷局之中拨开层层迷雾，挖掘欲望裹挟之下，普通人一步步走向犯罪深渊的真相故事。",
      "score": "93247",
      "score_desc": "9.32w",
      "cover": "https://b.bdstatic.com/searchbox/file/cmsuploader/20260806/1786001351723838.jpg",
      "url": "https://baike.baidu.com/item/%E9%9D%9E%E4%BB%BD%E4%B9%8B%E7%BD%AA/63762065?fr=resou"
    },
    {
      "rank": 3,
      "title": "这一秒过火",
      "desc": "讲述了民国乱世中，慕容清峄与任素素因一场相救结下命运牵绊，经历身世错位、家族恩怨和痛心离别；三年后任素素以“方牧兰”之名回归，成为慕容清峄的准大嫂，两人在爱恨纠葛中并肩踏入危局，共赴复仇的故事。",
      "score": "89745",
      "score_desc": "8.97w",
      "cover": "https://b.bdstatic.com/searchbox/file/cmsuploader/20260806/1786001445696503.jpg",
      "url": "https://baike.baidu.com/item/%E8%BF%99%E4%B8%80%E7%A7%92%E8%BF%87%E7%81%AB/65762063?fr=resou"
    }
  ]
}
`,
    notes: ['数据来源：百度影视热度榜的电视剧分类。', 'url 指向百度百科词条，不是播放页。'],
  },
  {
    id: 'baidu-tieba',
    method: 'GET',
    path: '/v2/baidu/tieba',
    summary: '百度贴吧热议榜，返回贴吧话题、摘要、热度与话题头像。',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单位次' },
      { name: 'title', type: 'string', desc: '吧名' },
      { name: 'desc', type: 'string', desc: '话题描述' },
      { name: 'abstract', type: 'string', desc: '话题摘要（正文节选）' },
      { name: 'score', type: 'number', desc: '热度值（数值）' },
      { name: 'score_desc', type: 'string', desc: '热度展示文案' },
      { name: 'avatar', type: 'string', desc: '话题头像 URL' },
      { name: 'url', type: 'string', desc: '贴吧链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "马航MH370重启搜寻",
      "desc": "马航MH370失踪12年后重启搜寻，搜寻公司签4.6亿元对赌协议：找到客机残片，才能获得报酬。",
      "abstract": "马航MH370失踪12年后重启搜寻，搜寻公司签4.6亿元对赌协议：找到客机残片，才能获得报酬。",
      "score": 1713240,
      "score_desc": "171.32w",
      "avatar": "https://tiebapic.baidu.com/forum/whfpf%3D84%2C88%2C40%3Bq%3D90/sign=1a95fc9d002309f7e73afe52143334c7/77094b36acaf2eddf61…",
      "url": "https://tieba.baidu.com/hottopic/browse/hottopic?topic_id=28373284&amp;topic_name=%E9%A9%AC%E8%88%AAMH370%E9%87%8D%E5%90…"
    },
    {
      "rank": 2,
      "title": "卢本伟升级当爸爸",
      "desc": "知名主播“五五开”卢本伟升级当爸爸，妻子官宣怀孕喜讯：欢迎女儿小番茄。",
      "abstract": "知名主播“五五开”卢本伟升级当爸爸，妻子官宣怀孕喜讯：欢迎女儿小番茄。",
      "score": 1670081,
      "score_desc": "167.01w",
      "avatar": "https://tiebapic.baidu.com/forum/whfpf%3D84%2C88%2C40%3Bq%3D90/sign=167843164108283868588f54dea49135/242dd42a2834349b323…",
      "url": "https://tieba.baidu.com/hottopic/browse/hottopic?topic_id=28373286&amp;topic_name=%E5%8D%A2%E6%9C%AC%E4%BC%9F%E5%8D%87%E…"
    },
    {
      "rank": 3,
      "title": "隧道起火两司机逃跑酿惨剧",
      "desc": "宁德隧道事故26位遇难者均为同一大巴车内乘客，货车司机弃着火挂车不顾，大巴车司机也丢下乘客关门逃跑，直接导致悲剧发生。",
      "abstract": "宁德隧道事故26位遇难者均为同一大巴车内乘客，货车司机弃着火挂车不顾，大巴车司机也丢下乘客关门逃跑，直接导致悲剧发生。",
      "score": 1571136,
      "score_desc": "157.11w",
      "avatar": "https://tiebapic.baidu.com/forum/whfpf%3D84%2C88%2C40%3Bq%3D90/sign=bb14c8f770d3d539c1685c835cbad164/b58f8c5494eef01f48d…",
      "url": "https://tieba.baidu.com/hottopic/browse/hottopic?topic_id=28373298&amp;topic_name=%E9%9A%A7%E9%81%93%E8%B5%B7%E7%81%AB%E…"
    }
  ]
}
`,
    notes: ['数据来源：百度贴吧热议榜。', '这里 score 是数值，与百度热搜榜返回字符串不同，注意类型差异。'],
  },
  {
    id: 'ncm-rank-list',
    method: 'GET',
    path: '/v2/ncm-rank/list',
    summary: '网易云音乐榜单列表，返回官方榜单的 ID、名称、简介与更新时间，用于查具体榜单详情。',
    params: [],
    fields: [
      { name: 'id', type: 'number', desc: '榜单 ID' },
      { name: 'name', type: 'string', desc: '榜单名称' },
      { name: 'description', type: 'string', desc: '榜单简介' },
      { name: 'cover', type: 'string', desc: '榜单封面图' },
      { name: 'update_frequency', type: 'string', desc: '更新频率描述，例如「刚刚更新」' },
      { name: 'updated', type: 'string', desc: '更新时间（格式化）' },
      { name: 'updated_at', type: 'number', desc: '更新时间戳（毫秒）' },
      { name: 'created', type: 'string', desc: '创建时间（格式化）' },
      { name: 'link', type: 'string', desc: '榜单网页链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "id": 19723756,
      "name": "飙升榜",
      "description": "云音乐中每天热度上升最快的100首单曲，每日更新。",
      "cover": "https://p2.music.126.net/rIi7Qzy2i2Y_1QD7cd0MYA==/109951170048506929.jpg",
      "update_frequency": "刚刚更新",
      "updated": "2026-12-06 13:48:08",
      "updated_at": 1796536088337,
      "created": "2014-06-30 15:58:56",
      "created_at": 1404115136883,
      "link": "https://music.163.com/#/discover/toplist?id=19723756"
    },
    {
      "id": 3779629,
      "name": "新歌榜",
      "description": "云音乐新歌榜：云音乐用户一周内收听所有新歌（一月内最新发行） 官方TOP排行榜，每天更新。",
      "cover": "https://p2.music.126.net/5guhqPBTcIrrhLBotgaT6w==/109951170048511751.jpg",
      "update_frequency": "刚刚更新",
      "updated": "2026-12-06 14:38:33",
      "updated_at": 1796539113872,
      "created": "2013-09-09 18:09:58",
      "created_at": 1378721398225,
      "link": "https://music.163.com/#/discover/toplist?id=3779629"
    },
    {
      "id": 2884035,
      "name": "原创榜",
      "description": "云音乐独立原创音乐人作品官方榜单，以推荐优秀原创作品为目的。每周四网易云音乐首发。申请网易音乐人：http://music.163.com/nmusician/",
      "cover": "https://p2.music.126.net/BaP9nrocNTL3gGThysv4eQ==/109951170091896587.jpg",
      "update_frequency": "每周四更新",
      "updated": "2026-12-03 10:46:51",
      "updated_at": 1796266011348,
      "created": "2013-07-25 14:05:25",
      "created_at": 1374732325894,
      "link": "https://music.163.com/#/discover/toplist?id=2884035"
    }
  ]
}
`,
    notes: [
      '数据来源：网易云音乐官方榜单列表。',
      '服务端缓存 30 分钟。',
      'id 可直接传给 /v2/ncm-rank/:id 查询该榜单的歌曲。',
    ],
  },
  {
    id: 'ncm-rank-detail',
    method: 'GET',
    path: '/v2/ncm-rank/:id',
    summary: '网易云音乐榜单详情，按榜单 ID 返回排名歌曲及其歌手、专辑、时长与音质信息。',
    params: [
      {
        name: 'id',
        type: 'string',
        desc: '榜单 ID（路径参数，必须提供），取自 /v2/ncm-rank/list；热歌榜为 3778678',
      },
      { name: 'size', type: 'string', default: '36', desc: '仅对 text/markdown 编码生效，控制输出的歌曲条数' },
    ],
    fields: [
      { name: 'rank', type: 'number', desc: '榜内名次' },
      { name: 'rank_name', type: 'string', desc: '榜单名称' },
      { name: 'title', type: 'string', desc: '歌曲名' },
      { name: 'artist[].name', type: 'string', desc: '歌手名' },
      { name: 'album.name', type: 'string', desc: '专辑名' },
      { name: 'album.published', type: 'string', desc: '专辑发行日期' },
      { name: 'duration', type: 'number', desc: '时长（毫秒）' },
      { name: 'duration_desc', type: 'string', desc: '时长展示文案，例如「4:06」' },
      { name: 'popularity', type: 'number', desc: '热度' },
      { name: 'mb.hq.size_desc', type: 'string', desc: '高音质文件体积文案，无该音质时为 null' },
      { name: 'link', type: 'string', desc: '歌曲网页链接' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://g…",
  "data": [
    {
      "id": 3469221917,
      "rank": 1,
      "rank_name": "飙升榜",
      "title": "10000小时",
      "artist": [
        {
          "id": 1204010,
          "name": "TizzyT",
          "cover": "http://p2.music.126.net/6y-UleORITEDbvrOLV0Q8A==/563939…",
          "link": "https://music.163.com/#/artist?id=1204010"
        }
      ],
      "album": {
        "id": 413705694,
        "name": "10000小时",
        "cover": "http://p2.music.126.net/xWO6dj4nFJ-87FtZ_B5-pA==/109951…",
        "published": "2026-12-05",
        "published_at": 1796400000000,
        "company": "SFNT_Record"
      },
      "duration": 246146,
      "duration_desc": "4:06",
      "popularity": 5,
      "score": 5,
      "fee": 8,
      "status": 0,
      "mb": {
        "sq": {
          "size": 27675455,
          "size_desc": "27.68 MB",
          "bitrate": 899331,
          "extension": "flac"
        },
        "hq": {
          "size": 9848685,
          "size_desc": "9.85 MB",
          "bitrate": 320000,
          "extension": "mp3"
        },
        "mq": {
          "size": 5909229,
          "size_desc": "5.91 MB",
          "bitrate": 192000,
          "extension": "mp3"
        },
        "lq": {
          "size": 3939501,
          "size_desc": "3.94 MB",
          "bitrate": 128000,
          "extension": "mp3"
        }
      },
      "link": "https://music.163.com/#/song?id=3469221917"
    }
  ]
}
`,
    notes: [
      '数据来源：网易云音乐榜单详情。',
      'size 只裁剪 text/markdown 的条目数，json 编码始终返回全量。',
      '服务端按榜单 ID 缓存 30 分钟。',
    ],
  },
  {
    id: 'maoyan-all-movie',
    method: 'GET',
    path: '/v2/maoyan/all/movie',
    summary: '猫眼电影全球票房总榜，返回影片排名、上映年份与累计票房。',
    params: [],
    fields: [
      { name: 'list[].rank', type: 'number', desc: '票房排名' },
      { name: 'list[].movie_name', type: 'string', desc: '片名' },
      { name: 'list[].release_year', type: 'string', desc: '上映年份' },
      { name: 'list[].box_office', type: 'number', desc: '累计票房（元）' },
      { name: 'list[].box_office_desc', type: 'string', desc: '票房展示文案，例如「212.01亿元」' },
      { name: 'list[].maoyan_id', type: 'string', desc: '猫眼影片 ID' },
      { name: 'tip', type: 'string', desc: '榜单统计口径说明' },
      { name: 'update_time', type: 'string', desc: '更新时间（格式化）' },
      { name: 'update_time_at', type: 'number', desc: '更新时间戳（毫秒）' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": {
    "list": [
      {
        "rank": 1,
        "maoyan_id": 243,
        "movie_name": "阿凡达",
        "release_year": "2009",
        "box_office": 21200972239,
        "box_office_desc": "212.01亿元"
      },
      {
        "rank": 2,
        "maoyan_id": 248172,
        "movie_name": "复仇者联盟 4：终局之战",
        "release_year": "2019",
        "box_office": 20299852689,
        "box_office_desc": "203亿元"
      },
      {
        "rank": 3,
        "maoyan_id": 78461,
        "movie_name": "阿凡达：水之道",
        "release_year": "2022",
        "box_office": 16825062887,
        "box_office_desc": "168.25亿元"
      }
    ],
    "tip": "注：内地票房数据实时更新，包括点映及预售票房。港澳台及海外票房为统计数据，每小时更新。汇率采用 2025年1月31日市场汇率，1美元≈7.2514人民币",
    "update_time": "2026/12/07 00:48:55",
    "update_time_at": 1796575735792
  }
}
`,
    notes: [
      '数据来源：解析猫眼专业版全球票房总榜页面。',
      '按累计票房降序排列，box_office 为数值（元），展示请用 box_office_desc。',
    ],
  },
  {
    id: 'maoyan-realtime-movie',
    method: 'GET',
    path: '/v2/maoyan/realtime/movie',
    summary: '猫眼实时票房（电影），返回大盘实时票房与各影片的票房占比、排片、场均数据。',
    params: [{ name: 'date', type: 'string', default: '今天', desc: '查询日期，格式 YYYY-MM-DD；留空取当天' }],
    fields: [
      { name: 'movie.title', type: 'string', desc: '大盘标题' },
      { name: 'movie.show_count_desc', type: 'string', desc: '当日总场次文案' },
      { name: 'movie.view_count_desc', type: 'string', desc: '当日总人次文案' },
      { name: 'movie.box_office', type: 'number', desc: '当日实时票房（元）' },
      { name: 'movie.box_office_unit', type: 'string', desc: '票房单位' },
      { name: 'movie.updated', type: 'string', desc: '数据更新时间（格式化）' },
      { name: 'movie.update_gap_second', type: 'number', desc: '距下次刷新的秒数' },
      { name: 'movie.list[].movie_name', type: 'string', desc: '片名' },
      { name: 'movie.list[].release_info', type: 'string', desc: '上映信息' },
      { name: 'movie.list[].box_office_desc', type: 'string', desc: '实时票房文案' },
      { name: 'movie.list[].box_office_rate', type: 'string', desc: '票房占比' },
      { name: 'movie.list[].show_count', type: 'number', desc: '排片场次' },
      { name: 'movie.list[].avg_seat_view', type: 'number', desc: '场均人次' },
    ],
    sample: `
{
  "code": 502,
  "message": "接口暂不可用：猫眼专业版已启用反爬保护，服务端无法获取实时数据（Unexpected token '<', \"<html>\r\n<h\"... is not valid JSON）。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。",
  "data": null
}
`,
    notes: ['数据来源：猫眼专业版实时票房大盘。', '当前上游反爬拦截固定返回 502，恢复后字段结构仍如本表所列。'],
    degraded: '猫眼专业版已启用反爬保护，服务端无法获取实时数据（上游返回 HTML 反爬页导致 JSON 解析失败）。',
  },
  {
    id: 'maoyan-realtime-tv',
    method: 'GET',
    path: '/v2/maoyan/realtime/tv',
    summary: '猫眼实时收视（电视），返回各频道节目的市占率与关注度实时数据。',
    params: [{ name: 'date', type: 'string', default: '今天', desc: '查询日期，格式 YYYY-MM-DD；留空取当天' }],
    fields: [
      { name: 'tv.update_gap_second', type: 'number', desc: '距下次刷新的秒数' },
      { name: 'tv.updated', type: 'string', desc: '数据更新时间（格式化）' },
      { name: 'tv.updated_at', type: 'number', desc: '数据更新时间戳（毫秒）' },
      { name: 'tv.list[].programme_name', type: 'string', desc: '节目名称' },
      { name: 'tv.list[].channel_name', type: 'string', desc: '频道名称' },
      { name: 'tv.list[].market_rate', type: 'number', desc: '市占率' },
      { name: 'tv.list[].market_rate_desc', type: 'string', desc: '市占率展示文案' },
      { name: 'tv.list[].attention_rate', type: 'number', desc: '关注度' },
      { name: 'tv.list[].attention_rate_desc', type: 'string', desc: '关注度展示文案' },
    ],
    sample: `
{
  "code": 502,
  "message": "接口暂不可用：猫眼专业版已启用反爬保护，服务端无法获取实时数据（Unexpected token '<', \"<html>\r\n<h\"... is not valid JSON）。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。",
  "data": null
}
`,
    notes: ['数据来源：猫眼专业版实时收视数据。', '当前上游反爬拦截固定返回 502，恢复后字段结构仍如本表所列。'],
    degraded: '猫眼专业版已启用反爬保护，服务端无法获取实时数据（上游返回 HTML 反爬页导致 JSON 解析失败）。',
  },
  {
    id: 'maoyan-realtime-web',
    method: 'GET',
    path: '/v2/maoyan/realtime/web',
    summary: '猫眼实时热度（网络剧），返回各平台网剧的当前热度与热度条数值。',
    params: [{ name: 'date', type: 'string', default: '今天', desc: '查询日期，格式 YYYY-MM-DD；留空取当天' }],
    fields: [
      { name: 'web.update_gap_second', type: 'number', desc: '距下次刷新的秒数' },
      { name: 'web.updated', type: 'string', desc: '数据更新时间（格式化）' },
      { name: 'web.updated_at', type: 'number', desc: '数据更新时间戳（毫秒）' },
      { name: 'web.list[].series_name', type: 'string', desc: '剧集名称' },
      { name: 'web.list[].release_info', type: 'string', desc: '上线信息' },
      { name: 'web.list[].platform_desc', type: 'string', desc: '播出平台' },
      { name: 'web.list[].platform_txt', type: 'string', desc: '平台展示文案' },
      { name: 'web.list[].curr_heat', type: 'number', desc: '当前热度' },
      { name: 'web.list[].curr_heat_desc', type: 'string', desc: '当前热度文案' },
      { name: 'web.list[].bar_value', type: 'number', desc: '热度条数值' },
    ],
    sample: `
{
  "code": 502,
  "message": "接口暂不可用：猫眼专业版已启用反爬保护，服务端无法获取实时数据（Unexpected token '<', \"<html>\r\n<h\"... is not valid JSON）。这属于上游数据源侧的限制，本站无法通过配置绕过；上游恢复或放开限制后接口会自动恢复。",
  "data": null
}
`,
    notes: ['数据来源：猫眼专业版网剧实时热度。', '当前上游反爬拦截固定返回 502，恢复后字段结构仍如本表所列。'],
    degraded: '猫眼专业版已启用反爬保护，服务端无法获取实时数据（上游返回 HTML 反爬页导致 JSON 解析失败）。',
  },
  {
    id: 'hacker-news-top',
    method: 'GET',
    path: '/v2/hacker-news/top',
    summary: 'Hacker News 头条榜，返回热门技术新闻的标题、得分、作者与原文链接。',
    params: [
      { name: 'limit', type: 'string', default: '10', desc: '返回条数，默认 10，超过 35 会被截断为 35' },
      { name: 'force-update', type: 'string', desc: '传任意值跳过 10 分钟缓存，强制拉取最新数据' },
    ],
    fields: [
      { name: 'id', type: 'number', desc: '条目 ID' },
      { name: 'title', type: 'string', desc: '新闻标题' },
      { name: 'link', type: 'string', desc: '原文链接' },
      { name: 'score', type: 'number', desc: '得分（点赞数）' },
      { name: 'author', type: 'string', desc: '作者用户名' },
      { name: 'created', type: 'string', desc: '发布时间（格式化）' },
      { name: 'created_at', type: 'number', desc: '发布时间戳（毫秒）' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "id": 50784883,
      "title": "Tencent solves 65 unsolved math problems with open-weight models and traces",
      "link": "https://hy.tencent.ai/research/hymath?langVersion=en",
      "score": 145,
      "author": "iamjs",
      "created": "2026-12-07 00:04:41",
      "created_at": 1796573081000
    },
    {
      "id": 50785014,
      "title": "Cracking the cryptogram in a Zürich law firm's window",
      "link": "https://www.dogatekin.com/blog/zurich-cryptogram/",
      "score": 12,
      "author": "thetrustworthy",
      "created": "2026-12-07 00:20:37",
      "created_at": 1796574037000
    },
    {
      "id": 50716565,
      "title": "How Hot Are Mitochondria?",
      "link": "https://matthewleighton.substack.com/p/how-hot-are-mitochondria",
      "score": 179,
      "author": "mleighton",
      "created": "2026-12-01 23:58:51",
      "created_at": 1796140731000
    }
  ]
}
`,
    notes: ['数据来源：Hacker News 官方 Firebase API。', '服务端缓存 10 分钟，limit 上限 35。'],
  },
  {
    id: 'hacker-news-new',
    method: 'GET',
    path: '/v2/hacker-news/new',
    summary: 'Hacker News 最新榜，返回最新发布的条目标题、得分、作者与原文链接。',
    params: [
      { name: 'limit', type: 'string', default: '10', desc: '返回条数，默认 10，超过 35 会被截断为 35' },
      { name: 'force-update', type: 'string', desc: '传任意值跳过 10 分钟缓存，强制拉取最新数据' },
    ],
    fields: [
      { name: 'id', type: 'number', desc: '条目 ID' },
      { name: 'title', type: 'string', desc: '新闻标题' },
      { name: 'link', type: 'string', desc: '原文链接' },
      { name: 'score', type: 'number', desc: '得分（点赞数）' },
      { name: 'author', type: 'string', desc: '作者用户名' },
      { name: 'created', type: 'string', desc: '发布时间（格式化）' },
      { name: 'created_at', type: 'number', desc: '发布时间戳（毫秒）' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "id": 50785263,
      "title": "LinkedIn now logs you out mid-session and then logs you in without password",
      "link": "https://grumpy.website/1834",
      "score": 1,
      "author": "reaperducer",
      "created": "2026-12-07 00:47:47",
      "created_at": 1796575667000
    },
    {
      "id": 50785236,
      "title": "Show HN: ShipGuard – Offline-first security linter for Next/Supabase/Stripe",
      "link": "https://github.com/randysalars/shipguard-cli",
      "score": 1,
      "author": "rsalars",
      "created": "2026-12-07 00:44:41",
      "created_at": 1796575481000
    },
    {
      "id": 50785222,
      "title": "VAmigaCore 6 brings A4000 emulation to vAmigaWeb",
      "link": "https://vamigaweb.github.io/doc/index.html",
      "score": 1,
      "author": "doener",
      "created": "2026-12-07 00:43:30",
      "created_at": 1796575410000
    }
  ]
}
`,
    notes: ['数据来源：Hacker News 官方 Firebase API。', '服务端缓存 10 分钟，limit 上限 35。'],
  },
  {
    id: 'hacker-news-best',
    method: 'GET',
    path: '/v2/hacker-news/best',
    summary: 'Hacker News 最佳榜，返回近期评分最高的技术新闻条目。',
    params: [
      { name: 'limit', type: 'string', default: '10', desc: '返回条数，默认 10，超过 35 会被截断为 35' },
      { name: 'force-update', type: 'string', desc: '传任意值跳过 10 分钟缓存，强制拉取最新数据' },
    ],
    fields: [
      { name: 'id', type: 'number', desc: '条目 ID' },
      { name: 'title', type: 'string', desc: '新闻标题' },
      { name: 'link', type: 'string', desc: '原文链接' },
      { name: 'score', type: 'number', desc: '得分（点赞数）' },
      { name: 'author', type: 'string', desc: '作者用户名' },
      { name: 'created', type: 'string', desc: '发布时间（格式化）' },
      { name: 'created_at', type: 'number', desc: '发布时间戳（毫秒）' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "id": 50772169,
      "title": "Your Attention Costs $100k",
      "link": "https://tornikeo.com/your-attention-costs-100k/",
      "score": 1201,
      "author": "tornikeo",
      "created": "2026-12-05 18:41:53",
      "created_at": 1796467313000
    },
    {
      "id": 50775641,
      "title": "Joint statement from Anthropic and OpenAI on recent advances in cryptography",
      "link": "https://www.anthropic.com/news/joint-statement-cryptography",
      "score": 1197,
      "author": "aghuang",
      "created": "2026-12-06 01:22:31",
      "created_at": 1796491351000
    },
    {
      "id": 50762585,
      "title": "Did AI rediscover a cryptographic attack NSA had known since 2015?",
      "link": "https://an.dywa.ng/ecc.html",
      "score": 989,
      "author": "cbeuw",
      "created": "2026-12-05 00:00:11",
      "created_at": 1796400011000
    }
  ]
}
`,
    notes: ['数据来源：Hacker News 官方 Firebase API。', '服务端缓存 10 分钟，limit 上限 35。'],
  },
  {
    id: 'douban-movie',
    method: 'GET',
    path: '/v2/douban/weekly/movie',
    summary: '豆瓣每周电影口碑榜，返回本周口碑电影及其评分、评价人数与排名变化。',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单名次' },
      { name: 'title', type: 'string', desc: '片名' },
      { name: 'id', type: 'string', desc: '豆瓣条目 ID，可拼接 https://movie.douban.com/subject/<id> 访问' },
      { name: 'rating', type: 'number', desc: '豆瓣评分，满分 10' },
      { name: 'rating_count', type: 'number', desc: '参与评价人数' },
      { name: 'good_rate', type: 'number', desc: '好评率（百分比）；剧集与综艺榜单该字段通常为 0' },
      { name: 'trend', type: 'string', desc: '相对上周的排名趋势：up 上升、equal 持平' },
      { name: 'rank_change', type: 'number', desc: '名次变化值，配合 trend 使用' },
      { name: 'card_subtitle', type: 'string', desc: '卡片副标题，含导演、主演、年份等信息' },
      { name: 'description', type: 'string', desc: '简介，部分榜单条目为空' },
      { name: 'cover', type: 'string', desc: '海报图直链' },
      { name: 'cover_proxy', type: 'string', desc: '本站图片代理地址，外链请优先使用 cover' },
      { name: 'url', type: 'string', desc: '豆瓣条目页链接' },
      { name: 'tags', type: 'string[]', desc: '榜单标签，例如「连续上榜 3 周」' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "一切如你所见",
      "id": "38643086",
      "rating": 8.5,
      "rating_count": 37921,
      "good_rate": 83,
      "trend": "up",
      "rank_change": 1,
      "card_subtitle": "2026 / 美国 / 纪录片 犯罪 / 内森·菲尔德 兰斯·奥本海姆 / 伊丽莎白·霍姆斯 内森·菲尔德",
      "description": "距离入狱服刑还有34天，血液检测公司Theranos创始人伊丽莎白·霍姆斯邀请摄制组走进自己的生活，允许他们记录她的一举一动。",
      "cover": "https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2936729175.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2936729175.jpg",
      "url": "https://movie.douban.com/subject/38643086/",
      "tags": [
        "纪录片",
        "连续上榜2周",
        "A24"
      ]
    },
    {
      "rank": 2,
      "title": "峡湾",
      "id": "37168181",
      "rating": 8,
      "rating_count": 18070,
      "good_rate": 77,
      "trend": "up",
      "rank_change": 2,
      "card_subtitle": "2026 / 罗马尼亚 法国 挪威 丹麦 芬兰 瑞典 / 剧情 惊悚 / 克里斯蒂安·蒙吉 / 塞巴斯蒂安·斯坦 雷娜特·赖因斯夫",
      "description": "故事聚焦于格奥尔基一家，讲述这家人从罗马尼亚搬迁至挪威一座偏远小村庄后，本与邻居相处融洽，却意外陷入一桩令人不安的指控。",
      "cover": "https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2935830446.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2935830446.jpg",
      "url": "https://movie.douban.com/subject/37168181/",
      "tags": [
        "戛纳电影节主竞赛单元金棕榈奖",
        "连续上榜2周"
      ]
    },
    {
      "rank": 3,
      "title": "故土",
      "id": "37487816",
      "rating": 7.6,
      "rating_count": 7706,
      "good_rate": 67,
      "trend": "up",
      "rank_change": 8,
      "card_subtitle": "2026 / 波兰 德国 意大利 法国 / 剧情 传记 / 帕维乌·帕夫利科夫斯基 / 桑德拉·惠勒 汉斯·齐施勒",
      "description": "1949年夏天，正值冷战高峰期，父女俩驾驶着一辆黑色别克车，从美国控制的法兰克福出发，穿越满目疮痍的德国，前往苏联控制的魏玛。",
      "cover": "https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2935691855.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2935691855.jpg",
      "url": "https://movie.douban.com/subject/37487816/",
      "tags": [
        "戛纳电影节主竞赛单元最佳导演"
      ]
    }
  ]
}
`,
    notes: [
      '数据来源：豆瓣每周口碑榜（电影）。',
      '服务端缓存 1 小时，trend 与 rank_change 表示相对上周的变化。',
      'cover_proxy 是本站图片代理地址，外链请优先用 cover。',
    ],
  },
  {
    id: 'douban-tv-chinese',
    method: 'GET',
    path: '/v2/douban/weekly/tv_chinese',
    summary: '豆瓣每周华语剧集口碑榜，返回本周口碑剧集及其评分与排名变化。',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单名次' },
      { name: 'title', type: 'string', desc: '剧集名称' },
      { name: 'id', type: 'string', desc: '豆瓣条目 ID，可拼接 https://movie.douban.com/subject/<id> 访问' },
      { name: 'rating', type: 'number', desc: '豆瓣评分，满分 10' },
      { name: 'rating_count', type: 'number', desc: '参与评价人数' },
      { name: 'good_rate', type: 'number', desc: '好评率（百分比）；剧集与综艺榜单该字段通常为 0' },
      { name: 'trend', type: 'string', desc: '相对上周的排名趋势：up 上升、equal 持平' },
      { name: 'rank_change', type: 'number', desc: '名次变化值，配合 trend 使用' },
      { name: 'card_subtitle', type: 'string', desc: '卡片副标题，含导演、主演、年份等信息' },
      { name: 'description', type: 'string', desc: '简介，部分榜单条目为空' },
      { name: 'cover', type: 'string', desc: '海报图直链' },
      { name: 'cover_proxy', type: 'string', desc: '本站图片代理地址，外链请优先使用 cover' },
      { name: 'url', type: 'string', desc: '豆瓣条目页链接' },
      { name: 'tags', type: 'string[]', desc: '榜单标签，例如「连续上榜 3 周」' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "伟大的长征",
      "id": "36155236",
      "rating": 8.8,
      "rating_count": 32167,
      "good_rate": 0,
      "trend": "equal",
      "rank_change": 0,
      "card_subtitle": "2026 / 中国大陆 / 剧情 历史 战争 / 张永新 / 于和伟 曹磊",
      "description": "该剧以全景式展现红军长征这一波澜壮阔的历史画卷，呈现一个个有血有肉有温度的革命故事，弘扬伟大的长征精神。",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2936465959.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2936465959.jpg",
      "url": "https://movie.douban.com/subject/36155236/",
      "tags": [
        "历史"
      ]
    },
    {
      "rank": 2,
      "title": "今天是太阳雨",
      "id": "36689621",
      "rating": 7.9,
      "rating_count": 120665,
      "good_rate": 0,
      "trend": "equal",
      "rank_change": 0,
      "card_subtitle": "2026 / 中国大陆 / 剧情 爱情 / 猫的树 / 杨超越 董思成",
      "description": "以生物系学生郑雨与孤独少年陈砚周为主线，讲述两人在家庭困境与人生暴雨中相遇相知、相互救赎的故事。",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2935903589.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2935903589.jpg",
      "url": "https://movie.douban.com/subject/36689621/",
      "tags": [
        "爱情",
        "连续上榜3周"
      ]
    },
    {
      "rank": 3,
      "title": "小城良方",
      "id": "36675942",
      "rating": 8.1,
      "rating_count": 333166,
      "good_rate": 0,
      "trend": "equal",
      "rank_change": 0,
      "card_subtitle": "2026 / 中国大陆 / 剧情 / 张晓波 / 肖战 倪大红",
      "description": "该剧讲述了当天才医生刘铮亮遭遇人生滑铁卢，被迫返回家乡从零开始的故事。",
      "cover": "https://img2.doubanio.com/view/photo/m_ratio_poster/public/p2936709341.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2936709341.jpg",
      "url": "https://movie.douban.com/subject/36675942/",
      "tags": [
        "剧情"
      ]
    }
  ]
}
`,
    notes: [
      '数据来源：豆瓣每周口碑榜（华语剧集）。',
      '剧集榜单的 good_rate 通常为 0，请以 rating 为准。',
      '服务端缓存 1 小时。',
    ],
  },
  {
    id: 'douban-tv-global',
    method: 'GET',
    path: '/v2/douban/weekly/tv_global',
    summary: '豆瓣每周外语剧集口碑榜，返回本周口碑剧集及其评分与排名变化。',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单名次' },
      { name: 'title', type: 'string', desc: '剧集名称' },
      { name: 'id', type: 'string', desc: '豆瓣条目 ID，可拼接 https://movie.douban.com/subject/<id> 访问' },
      { name: 'rating', type: 'number', desc: '豆瓣评分，满分 10' },
      { name: 'rating_count', type: 'number', desc: '参与评价人数' },
      { name: 'good_rate', type: 'number', desc: '好评率（百分比）；剧集与综艺榜单该字段通常为 0' },
      { name: 'trend', type: 'string', desc: '相对上周的排名趋势：up 上升、equal 持平' },
      { name: 'rank_change', type: 'number', desc: '名次变化值，配合 trend 使用' },
      { name: 'card_subtitle', type: 'string', desc: '卡片副标题，含导演、主演、年份等信息' },
      { name: 'description', type: 'string', desc: '简介，部分榜单条目为空' },
      { name: 'cover', type: 'string', desc: '海报图直链' },
      { name: 'cover_proxy', type: 'string', desc: '本站图片代理地址，外链请优先使用 cover' },
      { name: 'url', type: 'string', desc: '豆瓣条目页链接' },
      { name: 'tags', type: 'string[]', desc: '榜单标签，例如「连续上榜 3 周」' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "我的有罪之人",
      "id": "37806882",
      "rating": 8.4,
      "rating_count": 82568,
      "good_rate": 0,
      "trend": "equal",
      "rank_change": 0,
      "card_subtitle": "2026 / 韩国 / 剧情 喜剧 爱情 / 朴丹熙 / 任时完 薛仁雅",
      "description": "一部讲述被指为杀人嫌犯的目中无人的财阀三代，与伪装成其随行秘书潜入其中的特种部队出身刑警之间，展开的紧凑刺激的浪漫故事的电视剧。",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2935797899.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2935797899.jpg",
      "url": "https://movie.douban.com/subject/37806882/",
      "tags": [
        "韩剧",
        "喜剧"
      ]
    },
    {
      "rank": 2,
      "title": "扯淡电影史",
      "id": "38422419",
      "rating": 8.5,
      "rating_count": 5984,
      "good_rate": 0,
      "trend": "up",
      "rank_change": 9,
      "card_subtitle": "2026 / 英国 / 纪录片 真人秀 / 阿尔·坎贝尔 / 戴安·摩根 迈克尔·贝",
      "description": "菲洛梅娜·坎克探讨了电影的历史，从早期照相机和20世纪60年代的新浪潮，到电脑生成图像（CGI）和人工智能。",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2937460613.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2937460613.jpg",
      "url": "https://movie.douban.com/subject/38422419/",
      "tags": [
        "伪纪录片",
        "喜剧"
      ]
    },
    {
      "rank": 3,
      "title": "幻视任务",
      "id": "36137784",
      "rating": 8.6,
      "rating_count": 22451,
      "good_rate": 0,
      "trend": "down",
      "rank_change": 1,
      "card_subtitle": "2026 / 美国 英国 / 剧情 动作 科幻 冒险 / 克里斯托弗·J·伯恩 甘加·蒙泰罗 文森佐·纳塔利 特里·马塔拉斯 / 保罗·贝坦尼 詹姆斯·斯派德",
      "description": "在躲避追捕的过程中，幻视必须直面自己的本性，抵抗奥创的侵蚀影响，并揭开这位年轻同伴身上的谜团。",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2936506433.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2936506433.jpg",
      "url": "https://movie.douban.com/subject/36137784/",
      "tags": [
        "Disney+",
        "漫威"
      ]
    }
  ]
}
`,
    notes: [
      '数据来源：豆瓣每周口碑榜（外语剧集）。',
      '剧集榜单的 good_rate 通常为 0，请以 rating 为准。',
      '服务端缓存 1 小时。',
    ],
  },
  {
    id: 'douban-show-chinese',
    method: 'GET',
    path: '/v2/douban/weekly/show_chinese',
    summary: '豆瓣每周华语综艺口碑榜，返回本周口碑综艺及其评分与上榜周数标签。',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单名次' },
      { name: 'title', type: 'string', desc: '节目名称' },
      { name: 'id', type: 'string', desc: '豆瓣条目 ID，可拼接 https://movie.douban.com/subject/<id> 访问' },
      { name: 'rating', type: 'number', desc: '豆瓣评分，满分 10' },
      { name: 'rating_count', type: 'number', desc: '参与评价人数' },
      { name: 'good_rate', type: 'number', desc: '好评率（百分比）；剧集与综艺榜单该字段通常为 0' },
      { name: 'trend', type: 'string', desc: '相对上周的排名趋势：up 上升、equal 持平' },
      { name: 'rank_change', type: 'number', desc: '名次变化值，配合 trend 使用' },
      { name: 'card_subtitle', type: 'string', desc: '卡片副标题，含导演、主演、年份等信息' },
      { name: 'description', type: 'string', desc: '简介，部分榜单条目为空' },
      { name: 'cover', type: 'string', desc: '海报图直链' },
      { name: 'cover_proxy', type: 'string', desc: '本站图片代理地址，外链请优先使用 cover' },
      { name: 'url', type: 'string', desc: '豆瓣条目页链接' },
      { name: 'tags', type: 'string[]', desc: '榜单标签，例如「连续上榜 3 周」' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "后会友期",
      "id": "37100984",
      "rating": 8.7,
      "rating_count": 75400,
      "good_rate": 0,
      "trend": "equal",
      "rank_change": 0,
      "card_subtitle": "2026 / 中国大陆 / 真人秀 / 赵文海 / 李维嘉 张泉灵",
      "description": "",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2936933522.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2936933522.jpg",
      "url": "https://movie.douban.com/subject/37100984/",
      "tags": [
        "连续上榜4周"
      ]
    },
    {
      "rank": 2,
      "title": "现在就出发 第四季",
      "id": "37816990",
      "rating": 8,
      "rating_count": 16846,
      "good_rate": 0,
      "trend": "equal",
      "rank_change": 0,
      "card_subtitle": "2026 / 中国大陆 / 真人秀 / 王海龙 / 沈腾 白敬亭",
      "description": "",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2936261227.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2936261227.jpg",
      "url": "https://movie.douban.com/subject/37816990/",
      "tags": [
        "连续上榜4周"
      ]
    },
    {
      "rank": 3,
      "title": "地球超新鲜 第二季",
      "id": "37815373",
      "rating": 7.4,
      "rating_count": 16124,
      "good_rate": 0,
      "trend": "equal",
      "rank_change": 0,
      "card_subtitle": "2026 / 中国大陆 / 真人秀 / 孙红雷 李乃文",
      "description": "",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2933553320.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2933553320.jpg",
      "url": "https://movie.douban.com/subject/37815373/",
      "tags": []
    }
  ]
}
`,
    notes: [
      '数据来源：豆瓣每周口碑榜（华语综艺）。',
      'description 多为空，tags 里是「连续上榜 N 周」这类信息。',
      '服务端缓存 1 小时。',
    ],
  },
  {
    id: 'douban-show-global',
    method: 'GET',
    path: '/v2/douban/weekly/show_global',
    summary: '豆瓣每周外语综艺口碑榜，返回本周口碑综艺及其评分与上榜周数标签。',
    params: [],
    fields: [
      { name: 'rank', type: 'number', desc: '榜单名次' },
      { name: 'title', type: 'string', desc: '节目名称' },
      { name: 'id', type: 'string', desc: '豆瓣条目 ID，可拼接 https://movie.douban.com/subject/<id> 访问' },
      { name: 'rating', type: 'number', desc: '豆瓣评分，满分 10' },
      { name: 'rating_count', type: 'number', desc: '参与评价人数' },
      { name: 'good_rate', type: 'number', desc: '好评率（百分比）；剧集与综艺榜单该字段通常为 0' },
      { name: 'trend', type: 'string', desc: '相对上周的排名趋势：up 上升、equal 持平' },
      { name: 'rank_change', type: 'number', desc: '名次变化值，配合 trend 使用' },
      { name: 'card_subtitle', type: 'string', desc: '卡片副标题，含导演、主演、年份等信息' },
      { name: 'description', type: 'string', desc: '简介，部分榜单条目为空' },
      { name: 'cover', type: 'string', desc: '海报图直链' },
      { name: 'cover_proxy', type: 'string', desc: '本站图片代理地址，外链请优先使用 cover' },
      { name: 'url', type: 'string', desc: '豆瓣条目页链接' },
      { name: 'tags', type: 'string[]', desc: '榜单标签，例如「连续上榜 3 周」' },
    ],
    sample: `
{
  "code": 200,
  "message": "获取成功。开源地址 https://github.com/Chuc-Jie/60s，官方源 https://github.com/vikiboss/60s，官方反馈群 595941841。",
  "data": [
    {
      "rank": 1,
      "title": "魔鬼的计谋：死亡重启",
      "id": "37662385",
      "rating": 8.6,
      "rating_count": 2596,
      "good_rate": 0,
      "trend": "equal",
      "rank_change": 0,
      "card_subtitle": "2026 / 韩国 / 真人秀 / 郑中渊 / 张东民 洪榛浩",
      "description": "",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2936626237.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2936626237.jpg",
      "url": "https://movie.douban.com/subject/37662385/",
      "tags": [
        "连续上榜3周"
      ]
    },
    {
      "rank": 2,
      "title": "思想验证区域 第二季",
      "id": "37926820",
      "rating": 8.2,
      "rating_count": 4335,
      "good_rate": 0,
      "trend": "up",
      "rank_change": 1,
      "card_subtitle": "2026 / 韩国 / 冒险 真人秀 / 权成敏 / 郑在浩",
      "description": "",
      "cover": "https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2935462419.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2935462419.jpg",
      "url": "https://movie.douban.com/subject/37926820/",
      "tags": []
    },
    {
      "rank": 3,
      "title": "交换生活的我们",
      "id": "39025316",
      "rating": 8.1,
      "rating_count": 771,
      "good_rate": 0,
      "trend": "down",
      "rank_change": 1,
      "card_subtitle": "2026 / 韩国 / 纪录片 真人秀",
      "description": "",
      "cover": "https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2937363944.jpg",
      "cover_proxy": "https://doubanio.viki.moe/view/photo/m_ratio_poster/public/p2937363944.jpg",
      "url": "https://movie.douban.com/subject/39025316/",
      "tags": [
        "连续上榜3周"
      ]
    }
  ]
}
`,
    notes: [
      '数据来源：豆瓣每周口碑榜（外语综艺）。',
      'description 多为空，tags 里是「连续上榜 N 周」这类信息。',
      '服务端缓存 1 小时。',
    ],
  },
]
