import type { Context, Hono } from 'hono'
import type { AppEnv } from './app.ts'
import type { Env } from './types.ts'

import { service60s } from './modules/60s.module.ts'
import { service60sRss } from './modules/60s-rss.module.ts'
import { serviceAINews } from './modules/ai-news.module.ts'
import { serviceAnswer } from './modules/answer/answer.module.ts'
import { serviceAwesomeJs } from './modules/awesome-js/awesome-js.module.ts'
import { serviceBaike } from './modules/baike.module.ts'
import { serviceBili } from './modules/bili.module.ts'
import { serviceBing } from './modules/bing.module.ts'
import { serviceChangYa } from './modules/changya.module.ts'
import { serviceChemical } from './modules/chemical.module.ts'
import { serviceDouyin } from './modules/douyin.module.ts'
import { serviceDuanzi } from './modules/duanzi/duanzi.module.ts'
import { serviceEpic } from './modules/epic.module.ts'
import { serviceExRate } from './modules/exchange-rate.module.ts'
import { serviceFabing } from './modules/fabing/fabing.module.ts'
import { serviceFanyi } from './modules/fanyi/fanyi.module.ts'
import { serviceHash } from './modules/hash.module.ts'
import { serviceHitokoto } from './modules/hitokoto/hitokoto.module.ts'
import { serviceIP } from './modules/ip.module.ts'
import { serviceKfc } from './modules/kfc.module.ts'
import { serviceLuck } from './modules/luck/luck.module.ts'
import { serviceLunar } from './modules/lunar/lunar.module.ts'
import { serviceMaoyan } from './modules/maoyan/maoyan.module.ts'
import { serviceNcm } from './modules/ncm.module.ts'
import { serviceOG } from './modules/og.module.ts'
import { serviceQQ } from './modules/qq.module.ts'
import { serviceQRCode } from './modules/qrcode/qrcode.module.ts'
import { serviceTodayInHistory } from './modules/today-in-history.module.ts'
import { serviceToutiao } from './modules/toutiao.module.ts'
import { serviceWeather } from './modules/weather.module.ts'
import { serviceWeibo } from './modules/weibo.module.ts'
import { serviceZhihu } from './modules/zhihu.module.ts'
import { serviceDadJoke } from './modules/dad-joke/dad-joke.module.ts'
import { serviceHackerNews } from './modules/hacker-news.module.ts'
import { serviceRednote } from './modules/rednote.module.ts'
import { serviceBaidu } from './modules/baidu.module.ts'
import { serviceDongchedi } from './modules/dongchedi.module.ts'
import { serviceHealth } from './modules/health.module.ts'
import { servicePassword } from './modules/password/password.module.ts'
import { serviceColor } from './modules/color.module.ts'
import { serviceKuan } from './modules/kuan.module.ts'
import { serviceLyric } from './modules/lyric.module.ts'
import { serviceMoyu } from './modules/moyu.module.ts'
import { serviceFuelPrice } from './modules/fuel-price/fuel-price.module.ts'
import { GoldPriceService } from './modules/gold-price.module.ts'
import { serviceQuark } from './modules/quark.module.ts'
import { serviceWhois } from './modules/whois.module.ts'
import { olympicsService } from './modules/olympics/olympics.module.ts'
import { serviceDoubanWeekly } from './modules/douban-weekly.module.ts'
import { serviceITNews } from './modules/it-news.module.ts'

const serviceGoldPrice = new GoldPriceService()

interface RouteDef {
  path: string
  /** 惰性实例化：与原入口一致，每次请求才调用 handle() */
  factory: () => (c: Context<Env>) => Response | Promise<Response | undefined> | undefined
}

/** 顺序与原 api/index.ts 的 routes 数组保持一致 */
const ROUTES: RouteDef[] = [
  { path: '/v2/60s', factory: () => service60s.handle() },
  { path: '/v2/60s/rss', factory: () => service60sRss.handle() },
  { path: '/v2/answer', factory: () => serviceAnswer.handle() },
  { path: '/v2/baike', factory: () => serviceBaike.handle() },
  { path: '/v2/bili', factory: () => serviceBili.handle() },
  { path: '/v2/bing', factory: () => serviceBing.handle() },
  { path: '/v2/changya', factory: () => serviceChangYa.handle() },
  { path: '/v2/chemical', factory: () => serviceChemical.handle() },
  { path: '/v2/douyin', factory: () => serviceDouyin.handle() },
  { path: '/v2/duanzi', factory: () => serviceDuanzi.handle() },
  { path: '/v2/epic', factory: () => serviceEpic.handle() },
  { path: '/v2/exchange-rate', factory: () => serviceExRate.handle() },
  { path: '/v2/fabing', factory: () => serviceFabing.handle() },
  { path: '/v2/hitokoto', factory: () => serviceHitokoto.handle() },
  { path: '/v2/ip', factory: () => serviceIP.handle() },
  { path: '/v2/kfc', factory: () => serviceKfc.handle() },
  { path: '/v2/luck', factory: () => serviceLuck.handle() },
  { path: '/v2/today-in-history', factory: () => serviceTodayInHistory.handle() },
  { path: '/v2/toutiao', factory: () => serviceToutiao.handle() },
  { path: '/v2/weibo', factory: () => serviceWeibo.handle() },
  { path: '/v2/zhihu', factory: () => serviceZhihu.handle() },
  { path: '/v2/lunar', factory: () => serviceLunar.handle() },
  { path: '/v2/ai-news', factory: () => serviceAINews.handle() },
  { path: '/v2/it-news', factory: () => serviceITNews.handle() },
  { path: '/v2/it-news/rank', factory: () => serviceITNews.handleRank() },
  { path: '/v2/awesome-js', factory: () => serviceAwesomeJs.handle() },
  { path: '/v2/qrcode', factory: () => serviceQRCode.handle() },
  { path: '/v2/dad-joke', factory: () => serviceDadJoke.handle() },
  { path: '/v2/rednote', factory: () => serviceRednote.handle() },
  { path: '/v2/dongchedi', factory: () => serviceDongchedi.handle() },
  { path: '/v2/moyu', factory: () => serviceMoyu.handle() },
  { path: '/v2/quark', factory: () => serviceQuark.handle() },
  { path: '/v2/whois', factory: () => serviceWhois.handle() },

  { path: '/v2/health', factory: () => serviceHealth.handle() },
  { path: '/v2/password', factory: () => servicePassword.handle() },
  { path: '/v2/password/check', factory: () => servicePassword.handleCheck() },

  { path: '/v2/maoyan/all/movie', factory: () => serviceMaoyan.handleAllMovie() },
  { path: '/v2/maoyan/realtime/movie', factory: () => serviceMaoyan.handleRealtime('movie') },
  { path: '/v2/maoyan/realtime/tv', factory: () => serviceMaoyan.handleRealtime('tv') },
  { path: '/v2/maoyan/realtime/web', factory: () => serviceMaoyan.handleRealtime('web') },

  { path: '/v2/hacker-news/new', factory: () => serviceHackerNews.handle('new') },
  { path: '/v2/hacker-news/top', factory: () => serviceHackerNews.handle('top') },
  { path: '/v2/hacker-news/best', factory: () => serviceHackerNews.handle('best') },

  { path: '/v2/baidu/hot', factory: () => serviceBaidu.handleHotSearch() },
  { path: '/v2/baidu/teleplay', factory: () => serviceBaidu.handleTeleplay() },
  { path: '/v2/baidu/tieba', factory: () => serviceBaidu.handleTieba() },

  { path: '/v2/weather/realtime', factory: () => serviceWeather.handle() },
  { path: '/v2/weather/forecast', factory: () => serviceWeather.handleForecast() },

  { path: '/v2/ncm-rank/list', factory: () => serviceNcm.handleRank() },
  // 原正则路由 /^\/v2\/ncm-rank\/(.+)$/ → Hono 路径参数（与上面静态路由的顺序无关，静态优先）
  { path: '/v2/ncm-rank/:id', factory: () => serviceNcm.handleRankDetail() },

  { path: '/v2/color/random', factory: () => serviceColor.handle() },
  { path: '/v2/color/palette', factory: () => serviceColor.handlePalette() },

  { path: '/v2/lyric', factory: () => serviceLyric.handle() },
  { path: '/v2/fuel-price', factory: () => serviceFuelPrice.handle() },
  { path: '/v2/gold-price', factory: () => serviceGoldPrice.handle() },
  { path: '/v2/olympics', factory: () => olympicsService.handle() },
  { path: '/v2/olympics/events', factory: () => olympicsService.handleEventList() },

  { path: '/v2/douban/weekly/movie', factory: () => serviceDoubanWeekly.handle('movie') },
  { path: '/v2/douban/weekly/tv_chinese', factory: () => serviceDoubanWeekly.handle('tv_chinese') },
  { path: '/v2/douban/weekly/tv_global', factory: () => serviceDoubanWeekly.handle('tv_global') },
  { path: '/v2/douban/weekly/show_chinese', factory: () => serviceDoubanWeekly.handle('show_chinese') },
  { path: '/v2/douban/weekly/show_global', factory: () => serviceDoubanWeekly.handle('show_global') },

  // Body-aware routes (support POST)
  { path: '/v2/og', factory: () => serviceOG.handle() },
  { path: '/v2/hash', factory: () => serviceHash.handle() },
  { path: '/v2/fanyi', factory: () => serviceFanyi.handle() },
  { path: '/v2/fanyi/langs', factory: () => serviceFanyi.handleLangs() },

  // Beta
  { path: '/v2/beta/kuan', factory: () => serviceKuan.handle() },
  { path: '/v2/beta/qq/profile', factory: () => serviceQQ.handle() },

  // Legacy compat
  { path: '/v2/exchange_rate', factory: () => serviceExRate.handle() },
  { path: '/v2/today_in_history', factory: () => serviceTodayInHistory.handle() },
  { path: '/v2/maoyan', factory: () => serviceMaoyan.handleAllMovie() },
  { path: '/v2/baidu/realtime', factory: () => serviceBaidu.handleHotSearch() },
  { path: '/v2/weather', factory: () => serviceWeather.handle() },
  { path: '/v2/ncm-rank', factory: () => serviceNcm.handleRank() },
  { path: '/v2/color', factory: () => serviceColor.handle() },
]

/** 站点级路由排在 API 路由之前，与原 getEndpoints() 的产物一致 */
const SITE_PATHS = ['/', '/health', '/docs', '/endpoints']

/** / 与 /endpoints 返回的路径清单：只含字面量路径（路径参数路由不计入） */
export const ENDPOINTS: string[] = [...SITE_PATHS, ...ROUTES.filter((r) => !r.path.includes(':')).map((r) => r.path)]

export function registerRoutes(app: Hono<AppEnv>) {
  for (const route of ROUTES) {
    app.all(route.path, async (c) => {
      // 部分 handler 只在错误分支返回 Response，正常分支直接 return；与原入口「空 body 200」保持一致
      const response = await route.factory()(c)

      return response ?? c.body('', 200, { 'Content-Type': 'application/json; charset=utf-8' })
    })
  }
}
