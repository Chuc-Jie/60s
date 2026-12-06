import type { DocGroup, EndpointDoc } from './types.ts'
import { baseEndpoints } from './data/base.ts'
import { newsEndpoints } from './data/news.ts'
import { hotEndpoints } from './data/hot.ts'
import { toolsEndpoints } from './data/tools.ts'
import { funEndpoints } from './data/fun.ts'
import { miscEndpoints } from './data/misc.ts'
import { ENDPOINT_EXAMPLES } from './examples.ts'

function withExamples(endpoints: EndpointDoc[]): EndpointDoc[] {
  return endpoints.map((endpoint) => {
    const extra = ENDPOINT_EXAMPLES[endpoint.id]
    if (!extra) return endpoint
    return {
      ...endpoint,
      params: endpoint.params?.map((param) =>
        extra.param?.[param.name] ? { ...param, example: extra.param[param.name] } : param,
      ),
      examples: extra.items ?? endpoint.examples,
    }
  })
}

export const DOC_GROUPS: DocGroup[] = [
  {
    id: 'base',
    title: '🧭 基础',
    desc: '服务信息、健康检查与文档入口，用于探活、自动发现接口与阅读本页。',
    endpoints: withExamples(baseEndpoints),
  },
  {
    id: 'news',
    title: '🕘 周期资讯',
    desc: '按日或按周更新的资讯类接口：60 秒读世界、AI 与 IT 资讯、必应壁纸、汇率、金价、油价、历史上的今天、农历与天气。',
    endpoints: withExamples(newsEndpoints),
  },
  {
    id: 'hot',
    title: '🔥 热门榜单',
    desc: '各大平台实时热榜与榜单：社交、视频、新闻、音乐、电影票房、技术社区与豆瓣口碑榜。',
    endpoints: withExamples(hotEndpoints),
  },
  {
    id: 'tools',
    title: '🍱 实用工具',
    desc: '开发者与日常工具：翻译、哈希、网页元信息、二维码、百科、WHOIS、IP 查询、健康计算、密码、歌词、化合物与配色。',
    endpoints: withExamples(toolsEndpoints),
  },
  {
    id: 'fun',
    title: '🎤 消遣娱乐',
    desc: '答案之书、运势、冷笑话、JS 面试题、唱鸭、KFC 文案、段子、一言、发病文学与摸鱼日历。',
    endpoints: withExamples(funEndpoints),
  },
  {
    id: 'misc',
    title: '🏅 奥运与 Beta',
    desc: '奥运会奖牌榜、赛事列表，以及酷安与 QQ 资料等 Beta 接口（部分当前受上游限制，返回 502）。',
    endpoints: withExamples(miscEndpoints),
  },
]
