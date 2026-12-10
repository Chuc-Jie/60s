import type { Context, Hono } from 'hono'
import type { AppEnv } from './app.ts'
import type { Env } from './types.ts'
import type { GoldPriceService } from './modules/gold-price.module.ts'

type Handler = (c: Context<Env>) => Response | Promise<Response | undefined> | undefined

interface RouteDef {
  path: string
  /** 每次请求调用一次 factory 创建 handler；模块本身由 ESM 缓存复用 */
  factory: () => Handler | Promise<Handler>
}

/** gold-price 每次 new 会重建配置，按单例复用；其余模块导出的是单例 service */
let goldPriceService: GoldPriceService | null = null

async function goldPrice(): Promise<Handler> {
  if (!goldPriceService) {
    const { GoldPriceService } = await import('./modules/gold-price.module.ts')
    goldPriceService = new GoldPriceService()
  }
  return goldPriceService.handle()
}

/**
 * 顺序与原 api/index.ts 的 routes 数组保持一致。
 * 模块全部改动态 import：冷启动只加载 hono 与站点路由，命中某个接口时才拉入对应模块
 * （cheerio、fontkit 这类重依赖不再进入冷启动关键路径）。
 */
const ROUTES: RouteDef[] = [
  { path: '/v2/60s', factory: async () => (await import('./modules/60s.module.ts')).service60s.handle() },
  { path: '/v2/60s/rss', factory: async () => (await import('./modules/60s-rss.module.ts')).service60sRss.handle() },
  {
    path: '/v2/answer',
    factory: async () => (await import('./modules/answer/answer.module.ts')).serviceAnswer.handle(),
  },
  { path: '/v2/baike', factory: async () => (await import('./modules/baike.module.ts')).serviceBaike.handle() },
  { path: '/v2/bili', factory: async () => (await import('./modules/bili.module.ts')).serviceBili.handle() },
  { path: '/v2/bing', factory: async () => (await import('./modules/bing.module.ts')).serviceBing.handle() },
  { path: '/v2/changya', factory: async () => (await import('./modules/changya.module.ts')).serviceChangYa.handle() },
  {
    path: '/v2/chemical',
    factory: async () => (await import('./modules/chemical.module.ts')).serviceChemical.handle(),
  },
  { path: '/v2/douyin', factory: async () => (await import('./modules/douyin.module.ts')).serviceDouyin.handle() },
  {
    path: '/v2/duanzi',
    factory: async () => (await import('./modules/duanzi/duanzi.module.ts')).serviceDuanzi.handle(),
  },
  { path: '/v2/epic', factory: async () => (await import('./modules/epic.module.ts')).serviceEpic.handle() },
  {
    path: '/v2/exchange-rate',
    factory: async () => (await import('./modules/exchange-rate.module.ts')).serviceExRate.handle(),
  },
  {
    path: '/v2/fabing',
    factory: async () => (await import('./modules/fabing/fabing.module.ts')).serviceFabing.handle(),
  },
  {
    path: '/v2/hitokoto',
    factory: async () => (await import('./modules/hitokoto/hitokoto.module.ts')).serviceHitokoto.handle(),
  },
  { path: '/v2/ip', factory: async () => (await import('./modules/ip.module.ts')).serviceIP.handle() },
  { path: '/v2/kfc', factory: async () => (await import('./modules/kfc.module.ts')).serviceKfc.handle() },
  { path: '/v2/luck', factory: async () => (await import('./modules/luck/luck.module.ts')).serviceLuck.handle() },
  {
    path: '/v2/today-in-history',
    factory: async () => (await import('./modules/today-in-history.module.ts')).serviceTodayInHistory.handle(),
  },
  { path: '/v2/toutiao', factory: async () => (await import('./modules/toutiao.module.ts')).serviceToutiao.handle() },
  { path: '/v2/weibo', factory: async () => (await import('./modules/weibo.module.ts')).serviceWeibo.handle() },
  { path: '/v2/zhihu', factory: async () => (await import('./modules/zhihu.module.ts')).serviceZhihu.handle() },
  { path: '/v2/lunar', factory: async () => (await import('./modules/lunar/lunar.module.ts')).serviceLunar.handle() },
  { path: '/v2/ai-news', factory: async () => (await import('./modules/ai-news.module.ts')).serviceAINews.handle() },
  { path: '/v2/it-news', factory: async () => (await import('./modules/it-news.module.ts')).serviceITNews.handle() },
  {
    path: '/v2/it-news/rank',
    factory: async () => (await import('./modules/it-news.module.ts')).serviceITNews.handleRank(),
  },
  {
    path: '/v2/awesome-js',
    factory: async () => (await import('./modules/awesome-js/awesome-js.module.ts')).serviceAwesomeJs.handle(),
  },
  {
    path: '/v2/qrcode',
    factory: async () => (await import('./modules/qrcode/qrcode.module.ts')).serviceQRCode.handle(),
  },
  {
    path: '/v2/dad-joke',
    factory: async () => (await import('./modules/dad-joke/dad-joke.module.ts')).serviceDadJoke.handle(),
  },
  { path: '/v2/rednote', factory: async () => (await import('./modules/rednote.module.ts')).serviceRednote.handle() },
  {
    path: '/v2/dongchedi',
    factory: async () => (await import('./modules/dongchedi.module.ts')).serviceDongchedi.handle(),
  },
  { path: '/v2/moyu', factory: async () => (await import('./modules/moyu.module.ts')).serviceMoyu.handle() },
  { path: '/v2/quark', factory: async () => (await import('./modules/quark.module.ts')).serviceQuark.handle() },
  { path: '/v2/whois', factory: async () => (await import('./modules/whois.module.ts')).serviceWhois.handle() },

  { path: '/v2/health', factory: async () => (await import('./modules/health.module.ts')).serviceHealth.handle() },
  {
    path: '/v2/password',
    factory: async () => (await import('./modules/password/password.module.ts')).servicePassword.handle(),
  },
  {
    path: '/v2/password/check',
    factory: async () => (await import('./modules/password/password.module.ts')).servicePassword.handleCheck(),
  },

  {
    path: '/v2/maoyan/all/movie',
    factory: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleAllMovie(),
  },
  {
    path: '/v2/maoyan/realtime/movie',
    factory: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleRealtime('movie'),
  },
  {
    path: '/v2/maoyan/realtime/tv',
    factory: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleRealtime('tv'),
  },
  {
    path: '/v2/maoyan/realtime/web',
    factory: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleRealtime('web'),
  },

  {
    path: '/v2/hacker-news/new',
    factory: async () => (await import('./modules/hacker-news.module.ts')).serviceHackerNews.handle('new'),
  },
  {
    path: '/v2/hacker-news/top',
    factory: async () => (await import('./modules/hacker-news.module.ts')).serviceHackerNews.handle('top'),
  },
  {
    path: '/v2/hacker-news/best',
    factory: async () => (await import('./modules/hacker-news.module.ts')).serviceHackerNews.handle('best'),
  },

  {
    path: '/v2/baidu/hot',
    factory: async () => (await import('./modules/baidu.module.ts')).serviceBaidu.handleHotSearch(),
  },
  {
    path: '/v2/baidu/teleplay',
    factory: async () => (await import('./modules/baidu.module.ts')).serviceBaidu.handleTeleplay(),
  },
  {
    path: '/v2/baidu/tieba',
    factory: async () => (await import('./modules/baidu.module.ts')).serviceBaidu.handleTieba(),
  },

  {
    path: '/v2/weather/realtime',
    factory: async () => (await import('./modules/weather.module.ts')).serviceWeather.handle(),
  },
  {
    path: '/v2/weather/forecast',
    factory: async () => (await import('./modules/weather.module.ts')).serviceWeather.handleForecast(),
  },

  { path: '/v2/ncm-rank/list', factory: async () => (await import('./modules/ncm.module.ts')).serviceNcm.handleRank() },
  // 原正则路由 /^\/v2\/ncm-rank\/(.+)$/ → Hono 路径参数（静态路由优先匹配）
  {
    path: '/v2/ncm-rank/:id',
    factory: async () => (await import('./modules/ncm.module.ts')).serviceNcm.handleRankDetail(),
  },

  { path: '/v2/color/random', factory: async () => (await import('./modules/color.module.ts')).serviceColor.handle() },
  {
    path: '/v2/color/palette',
    factory: async () => (await import('./modules/color.module.ts')).serviceColor.handlePalette(),
  },

  { path: '/v2/lyric', factory: async () => (await import('./modules/lyric.module.ts')).serviceLyric.handle() },
  {
    path: '/v2/fuel-price',
    factory: async () => (await import('./modules/fuel-price/fuel-price.module.ts')).serviceFuelPrice.handle(),
  },
  { path: '/v2/gold-price', factory: goldPrice },
  {
    path: '/v2/olympics',
    factory: async () => (await import('./modules/olympics/olympics.module.ts')).olympicsService.handle(),
  },
  {
    path: '/v2/olympics/events',
    factory: async () => (await import('./modules/olympics/olympics.module.ts')).olympicsService.handleEventList(),
  },

  {
    path: '/v2/douban/weekly/movie',
    factory: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('movie'),
  },
  {
    path: '/v2/douban/weekly/tv_chinese',
    factory: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('tv_chinese'),
  },
  {
    path: '/v2/douban/weekly/tv_global',
    factory: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('tv_global'),
  },
  {
    path: '/v2/douban/weekly/show_chinese',
    factory: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('show_chinese'),
  },
  {
    path: '/v2/douban/weekly/show_global',
    factory: async () => (await import('./modules/douban-weekly.module.ts')).serviceDoubanWeekly.handle('show_global'),
  },

  // Body-aware routes (support POST)
  { path: '/v2/og', factory: async () => (await import('./modules/og.module.ts')).serviceOG.handle() },
  { path: '/v2/hash', factory: async () => (await import('./modules/hash.module.ts')).serviceHash.handle() },
  { path: '/v2/fanyi', factory: async () => (await import('./modules/fanyi/fanyi.module.ts')).serviceFanyi.handle() },
  {
    path: '/v2/fanyi/langs',
    factory: async () => (await import('./modules/fanyi/fanyi.module.ts')).serviceFanyi.handleLangs(),
  },

  // Beta
  { path: '/v2/beta/kuan', factory: async () => (await import('./modules/kuan.module.ts')).serviceKuan.handle() },
  { path: '/v2/beta/qq/profile', factory: async () => (await import('./modules/qq.module.ts')).serviceQQ.handle() },

  // Legacy compat
  {
    path: '/v2/exchange_rate',
    factory: async () => (await import('./modules/exchange-rate.module.ts')).serviceExRate.handle(),
  },
  {
    path: '/v2/today_in_history',
    factory: async () => (await import('./modules/today-in-history.module.ts')).serviceTodayInHistory.handle(),
  },
  {
    path: '/v2/maoyan',
    factory: async () => (await import('./modules/maoyan/maoyan.module.ts')).serviceMaoyan.handleAllMovie(),
  },
  {
    path: '/v2/baidu/realtime',
    factory: async () => (await import('./modules/baidu.module.ts')).serviceBaidu.handleHotSearch(),
  },
  { path: '/v2/weather', factory: async () => (await import('./modules/weather.module.ts')).serviceWeather.handle() },
  { path: '/v2/ncm-rank', factory: async () => (await import('./modules/ncm.module.ts')).serviceNcm.handleRank() },
  { path: '/v2/color', factory: async () => (await import('./modules/color.module.ts')).serviceColor.handle() },
]

/** 站点级路由排在 API 路由之前，与原 getEndpoints() 的产物一致 */
const SITE_PATHS = ['/', '/health', '/docs', '/endpoints']

/** / 与 /endpoints 返回的路径清单：只含字面量路径（路径参数路由不计入） */
export const ENDPOINTS: string[] = [...SITE_PATHS, ...ROUTES.filter((r) => !r.path.includes(':')).map((r) => r.path)]

export function registerRoutes(app: Hono<AppEnv>) {
  for (const route of ROUTES) {
    app.all(route.path, async (c) => {
      // 部分 handler 只在错误分支返回 Response，正常分支直接 return；与原入口「空 body 200」保持一致
      const handler = await route.factory()
      const response = await handler(c)

      return response ?? c.body('', 200, { 'Content-Type': 'application/json; charset=utf-8' })
    })
  }
}
