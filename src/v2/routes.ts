import { Hono } from 'hono'

import { api } from './core/context.ts'
import type { ApiHandler } from './core/context.ts'
import type { AppEnv } from './core/env.ts'
import { optionsResponse } from './middlewares/not-found.ts'

type Method = 'get' | 'all'

export interface V2Route {
  method: Method
  path: string
  /** 懒加载：首次请求才 import 模块并创建 handler，ESM 缓存保证模块只求值一次 */
  load: () => ApiHandler | Promise<ApiHandler>
}

/** gold-price 的 service 是 class，需要按需 new 一次并复用 */
let goldPriceHandler: ApiHandler | null = null
async function goldPrice(): Promise<ApiHandler> {
  if (!goldPriceHandler) {
    const { GoldPriceService } = await import('./modules/gold-price.module.ts')
    goldPriceHandler = new GoldPriceService().handle()
  }
  return goldPriceHandler
}

// === 以下为已发布的正式接口（顺序即 / 和 /v2 返回的顺序） ===
// 所有模块均改为动态 import：冷启动不再加载 cheerio / fontkit 等重依赖。
export const v2Routes: V2Route[] = [
  { method: 'get', path: '/60s', load: async () => (await import('./modules/60s.module.ts')).service60s.handle() },
  {
    method: 'get',
    path: '/60s/rss',
    load: async () => (await import('./modules/60s-rss.module.ts')).service60sRss.handle(),
  },
  {
    method: 'get',
    path: '/answer',
    load: async () => (await import('./modules/answer/answer.module.ts')).serviceAnswer.handle(),
  },
  {
    method: 'get',
    path: '/baike',
    load: async () => (await import('./modules/baike.module.ts')).serviceBaike.handle(),
  },
  { method: 'get', path: '/bili', load: async () => (await import('./modules/bili.module.ts')).serviceBili.handle() },
  { method: 'get', path: '/bing', load: async () => (await import('./modules/bing.module.ts')).serviceBing.handle() },
  {
    method: 'get',
    path: '/changya',
    load: async () => (await import('./modules/changya.module.ts')).serviceChangYa.handle(),
  },
  {
    method: 'get',
    path: '/chemical',
    load: async () => (await import('./modules/chemical.module.ts')).serviceChemical.handle(),
  },
  {
    method: 'get',
    path: '/douyin',
    load: async () => (await import('./modules/douyin.module.ts')).serviceDouyin.handle(),
  },
  {
    method: 'get',
    path: '/duanzi',
    load: async () => (await import('./modules/duanzi/duanzi.module.ts')).serviceDuanzi.handle(),
  },
  { method: 'get', path: '/epic', load: async () => (await import('./modules/epic.module.ts')).serviceEpic.handle() },
  {
    method: 'get',
    path: '/exchange-rate',
    load: async () => (await import('./modules/exchange-rate.module.ts')).serviceExRate.handle(),
  },
  {
    method: 'get',
    path: '/fabing',
    load: async () => (await import('./modules/fabing/fabing.module.ts')).serviceFabing.handle(),
  },
  {
    method: 'get',
    path: '/hitokoto',
    load: async () => (await import('./modules/hitokoto/hitokoto.module.ts')).serviceHitokoto.handle(),
  },
  { method: 'get', path: '/ip', load: async () => (await import('./modules/ip.module.ts')).serviceIP.handle() },
  { method: 'get', path: '/kfc', load: async () => (await import('./modules/kfc.module.ts')).serviceKfc.handle() },
  {
    method: 'get',
    path: '/luck',
    load: async () => (await import('./modules/luck/luck.module.ts')).serviceLuck.handle(),
  },
  {
    method: 'get',
    path: '/today-in-history',
    load: async () => (await import('./modules/today-in-history.module.ts')).serviceTodayInHistory.handle(),
  },
  {
    method: 'get',
    path: '/toutiao',
    load: async () => (await import('./modules/toutiao.module.ts')).serviceToutiao.handle(),
  },
  {
    method: 'get',
    path: '/weibo',
    load: async () => (await import('./modules/weibo.module.ts')).serviceWeibo.handle(),
  },
  {
    method: 'get',
    path: '/zhihu',
    load: async () => (await import('./modules/zhihu.module.ts')).serviceZhihu.handle(),
  },
  {
    method: 'get',
    path: '/lunar',
    load: async () => (await import('./modules/lunar/lunar.module.ts')).serviceLunar.handle(),
  },
  {
    method: 'get',
    path: '/ai-news',
    load: async () => (await import('./modules/ai-news.module.ts')).serviceAINews.handle(),
  },
  {
    method: 'get',
    path: '/it-news',
    load: async () => (await import('./modules/it-news.module.ts')).serviceITNews.handle(),
  },
  {
    method: 'get',
    path: '/it-news/rank',
    load: async () => (await import('./modules/it-news.module.ts')).serviceITNews.handleRank(),
  },
  {
    method: 'get',
    path: '/awesome-js',
    load: async () => (await import('./modules/awesome-js/awesome-js.module.ts')).serviceAwesomeJs.handle(),
  },
  {
    method: 'get',
    path: '/qrcode',
    load: async () => (await import('./modules/qrcode/qrcode.module.ts')).serviceQRCode.handle(),
  },
  {
    method: 'get',
    path: '/dad-joke',
    load: async () => (await import('./modules/dad-joke/dad-joke.module.ts')).serviceDadJoke.handle(),
  },
  {
    method: 'get',
    path: '/rednote',
    load: async () => (await import('./modules/rednote.module.ts')).serviceRednote.handle(),
  },
  {
    method: 'get',
    path: '/dongchedi',
    load: async () => (await import('./modules/dongchedi.module.ts')).serviceDongchedi.handle(),
  },
  { method: 'get', path: '/moyu', load: async () => (await import('./modules/moyu.module.ts')).serviceMoyu.handle() },
  {
    method: 'get',
    path: '/quark',
    load: async () => (await import('./modules/quark.module.ts')).serviceQuark.handle(),
  },
  {
    method: 'get',
    path: '/whois',
    load: async () => (await import('./modules/whois.module.ts')).serviceWhois.handle(),
  },

  {
    method: 'get',
    path: '/health',
    load: async () => (await import('./modules/health.module.ts')).serviceHealth.handle(),
  },
  {
    method: 'get',
    path: '/password',
    load: async () => (await import('./modules/password/password.module.ts')).servicePassword.handle(),
  },
  {
    method: 'get',
    path: '/password/check',
    load: async () => (await import('./modules/password/password.module.ts')).servicePassword.handleCheck(),
  },

  {
    method: 'get',
    path: '/maoyan/all/movie',
    load: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleAllMovie(),
  },
  {
    method: 'get',
    path: '/maoyan/realtime/movie',
    load: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleRealtime('movie'),
  },
  {
    method: 'get',
    path: '/maoyan/realtime/tv',
    load: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleRealtime('tv'),
  },
  {
    method: 'get',
    path: '/maoyan/realtime/web',
    load: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleRealtime('web'),
  },

  {
    method: 'get',
    path: '/hacker-news/new',
    load: async () => (await import('./modules/hacker-news.module.ts')).serviceHackerNews.handle('new'),
  },
  {
    method: 'get',
    path: '/hacker-news/top',
    load: async () => (await import('./modules/hacker-news.module.ts')).serviceHackerNews.handle('top'),
  },
  {
    method: 'get',
    path: '/hacker-news/best',
    load: async () => (await import('./modules/hacker-news.module.ts')).serviceHackerNews.handle('best'),
  },

  {
    method: 'get',
    path: '/baidu/hot',
    load: async () => (await import('./modules/baidu.module.ts')).serviceBaidu.handleHotSearch(),
  },
  {
    method: 'get',
    path: '/baidu/teleplay',
    load: async () => (await import('./modules/baidu.module.ts')).serviceBaidu.handleTeleplay(),
  },
  {
    method: 'get',
    path: '/baidu/tieba',
    load: async () => (await import('./modules/baidu.module.ts')).serviceBaidu.handleTieba(),
  },

  {
    method: 'get',
    path: '/weather/realtime',
    load: async () => (await import('./modules/weather.module.ts')).serviceWeather.handle(),
  },
  {
    method: 'get',
    path: '/weather/forecast',
    load: async () => (await import('./modules/weather.module.ts')).serviceWeather.handleForecast(),
  },

  {
    method: 'get',
    path: '/ncm-rank/list',
    load: async () => (await import('./modules/ncm.module.ts')).serviceNcm.handleRank(),
  },
  {
    method: 'get',
    path: '/ncm-rank/:id',
    load: async () => (await import('./modules/ncm.module.ts')).serviceNcm.handleRankDetail(),
  },

  {
    method: 'get',
    path: '/color/random',
    load: async () => (await import('./modules/color.module.ts')).serviceColor.handle(),
  },
  {
    method: 'get',
    path: '/color/palette',
    load: async () => (await import('./modules/color.module.ts')).serviceColor.handlePalette(),
  },

  {
    method: 'all',
    path: '/lyric',
    load: async () => (await import('./modules/lyric.module.ts')).serviceLyric.handle(),
  },
  {
    method: 'all',
    path: '/fuel-price',
    load: async () => (await import('./modules/fuel-price/fuel-price.module.ts')).serviceFuelPrice.handle(),
  },
  { method: 'get', path: '/gold-price', load: goldPrice },
  {
    method: 'get',
    path: '/olympics',
    load: async () => (await import('./modules/olympics/olympics.module.ts')).olympicsService.handle(),
  },
  {
    method: 'get',
    path: '/olympics/events',
    load: async () => (await import('./modules/olympics/olympics.module.ts')).olympicsService.handleEventList(),
  },

  {
    method: 'get',
    path: '/douban/weekly/movie',
    load: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('movie'),
  },
  {
    method: 'get',
    path: '/douban/weekly/tv_chinese',
    load: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('tv_chinese'),
  },
  {
    method: 'get',
    path: '/douban/weekly/tv_global',
    load: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('tv_global'),
  },
  {
    method: 'get',
    path: '/douban/weekly/show_chinese',
    load: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('show_chinese'),
  },
  {
    method: 'get',
    path: '/douban/weekly/show_global',
    load: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('show_global'),
  },

  { method: 'all', path: '/og', load: async () => (await import('./modules/og.module.ts')).serviceOG.handle() },
  { method: 'all', path: '/hash', load: async () => (await import('./modules/hash.module.ts')).serviceHash.handle() },
  {
    method: 'all',
    path: '/fanyi',
    load: async () => (await import('./modules/fanyi/fanyi.module.ts')).serviceFanyi.handle(),
  },
  {
    method: 'all',
    path: '/fanyi/langs',
    load: async () => (await import('./modules/fanyi/fanyi.module.ts')).serviceFanyi.handleLangs(),
  },

  {
    method: 'get',
    path: '/beta/kuan',
    load: async () => (await import('./modules/kuan.module.ts')).serviceKuan.handle(),
  },
  {
    method: 'get',
    path: '/beta/qq/profile',
    load: async () => (await import('./modules/qq.module.ts')).serviceQQ.handle(),
  },

  {
    method: 'get',
    path: '/exchange_rate',
    load: async () => (await import('./modules/exchange-rate.module.ts')).serviceExRate.handle(),
  },
  {
    method: 'get',
    path: '/today_in_history',
    load: async () => (await import('./modules/today-in-history.module.ts')).serviceTodayInHistory.handle(),
  },
  {
    method: 'get',
    path: '/maoyan',
    load: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleAllMovie(),
  },
  {
    method: 'get',
    path: '/baidu/realtime',
    load: async () => (await import('./modules/baidu.module.ts')).serviceBaidu.handleHotSearch(),
  },
  {
    method: 'get',
    path: '/weather',
    load: async () => (await import('./modules/weather.module.ts')).serviceWeather.handle(),
  },
  {
    method: 'get',
    path: '/ncm-rank',
    load: async () => (await import('./modules/ncm.module.ts')).serviceNcm.handleRank(),
  },
  {
    method: 'get',
    path: '/color',
    load: async () => (await import('./modules/color.module.ts')).serviceColor.handle(),
  },
]

const GET_OPTIONS_ALLOW = 'HEAD, GET'
const ALL_OPTIONS_ALLOW = 'HEAD, DELETE, GET, PATCH, POST, PUT'
const ALL_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']

export function createV2Router(): Hono<AppEnv> {
  const router = new Hono<AppEnv>()

  for (const { method, path, load } of v2Routes) {
    const handler = api(async (ctx) => (await load())(ctx))
    if (method === 'all') {
      router.on(ALL_METHODS, path, handler)
      router.options(path, () => optionsResponse(ALL_OPTIONS_ALLOW))
    } else {
      router.get(path, handler)
      router.options(path, () => optionsResponse(GET_OPTIONS_ALLOW))
    }
  }

  return router
}
