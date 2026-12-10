# ⏰ 60s API

> 基于 [vikiboss/60s](https://github.com/vikiboss/60s) 的 **Vercel 自部署版本**，底层已从 Deno / Oak 迁移到 **Hono 5**：同一份代码同时跑在 Node.js / Bun / Deno / Cloudflare Workers，即 fork 即用。

![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-22-6DA55F?logo=node.js&logoColor=white) [![群](https://img.shields.io/badge/%E4%BC%81%E9%B9%85%E7%BE%A4-595941841-ff69b4)](https://qm.qq.com/q/RpJXzgfAMG)

一系列 **高质量、开源、可靠、全球 CDN 加速** 的开放 API 集合。已适配 Vercel Serverless Functions，路由与中间件基于 Hono 5，60+ 个接口可用，并带有内存 + CDN 两级响应缓存（少数依赖上游的接口见下方「已知不可用接口」）。

| 🕘 周期资讯 | 🔥 热门榜单 | 🍱 实用功能 | 🎤 消遣娱乐 |
|------------|------------|------------|------------|
| 60s读世界、AI新闻、汇率、壁纸、Epic、金价、油价… | 微博、知乎、抖音、B站、头条、小红书、百度… | 天气、翻译、二维码、IP查询、歌词、百科、哈希… | 段子、一言、KFC文案、答案之书、运势、摸鱼… |

## 🚀 快速开始

**线上实例**: [https://60s.youyer.top](https://60s.youyer.top)  
**接口文档**: [https://60s.youyer.top/docs](https://60s.youyer.top/docs)（含每个接口的请求参数、返回字段与示例响应）

```bash
# 健康检查
curl https://60s.youyer.top/health
# → ok

# 每日 60s（纯文本，适合推送）
curl "https://60s.youyer.top/v2/60s?encoding=text"

# 天气
curl "https://60s.youyer.top/v2/weather/realtime?query=北京"

# 微博热搜
curl "https://60s.youyer.top/v2/weibo?encoding=markdown"

# 查看全部接口
curl https://60s.youyer.top/
```

## 📦 一键部署（Vercel）

1. Fork 本仓库
2. 在 [Vercel](https://vercel.com) 导入项目
3. 无需任何配置，直接 Deploy
4. 绑定自定义域名即可

> 项目已预置 `vercel.json`，Vercel 会自动识别并部署。

## 🖥 多运行时

同一份 `src/app.ts`（Hono 实例）被四个入口复用，任选其一启动：

```bash
pnpm install

pnpm run dev      # Node.js（端口 4398，watch 模式）
pnpm run bun      # Bun（端口 4398）
pnpm run deno     # Deno（需已安装 deno，--allow-net --allow-env）
pnpm run cf:dev   # Cloudflare Workers 本地预览（wrangler）
```

Node.js 需要 **>= 22.12**（Hono 5 的 engines 下限，同时依赖原生 TypeScript 类型剥离，无需构建步骤）。

本地校验：

```bash
pnpm run smoke          # 端到端冒烟测试，覆盖约 70 个真实接口
pnpm exec tsc --noEmit  # 类型检查（必须零错误）
```

## 🐳 Docker

```bash
pnpm run docker:build    # 构建镜像
pnpm run docker:run      # 后台运行，映射宿主机 4399 端口
pnpm run docker:re-run   # 替换旧容器重新运行
```

> 容器内监听 `4399`（`Dockerfile` 中 `EXPOSE 4399`），与 `pnpm run dev` 的 `4398` 不冲突。

## ⚡ 性能与缓存

Node / Vercel 入口在业务 handler 之前挂了一层 GET 响应缓存（`src/middlewares/cache.ts`），与 CDN、模块内缓存三层协同：

| 层 | 位置 | 作用 |
|----|------|------|
| CDN | Vercel Edge | 响应带 `s-maxage` + `stale-while-revalidate`，命中不回源、不消耗函数调用 |
| 进程内存 | 每个函数实例 | 命中直接返回，不进业务 handler；上限 400 条 / 64MB，FIFO 近似 LRU |
| 模块内 | 各 module | 热门榜单类接口的短 TTL 缓存，兜住回源瞬间的并发 |

- **single-flight**：同一 URL 并发未命中时只打一次上游，其余请求等同一结果（实测 30 并发微博热搜，上游调用 30 → 1 次）
- **条件请求**：缓存响应带 `ETag`，客户端带 `If-None-Match` 时返回 `304 Not Modified`
- **预 gzip**：大于 1KB 的文本响应在入库前压好，命中时按 `Accept-Encoding` 直接回，省 CPU
- **`X-Cache` 响应头**：`HIT` / `MISS`（single-flight 的跟随者也标 `MISS`），便于确认缓存是否生效
- **路由懒加载**：`src/routes.ts` 里每个路由的模块都动态 `import()`，cheerio / fontkit 等重依赖不进冷启动
- **上游超时兜底**：`src/fetch.ts` 给没传 `signal` 的请求统一加 10s 超时，避免一个挂起的上游把整个函数拖到 `maxDuration`

TTL 按接口更新频率设定（热搜 120s、天气实时 600s、百科 / 二维码 / 歌词 86400s），随机接口与依赖客户端 IP 的接口不缓存。只缓存 `200` 响应，`502` 等错误不缓存，上游恢复后立即自愈。排查问题时可以用 `DISABLE_HTTP_CACHE=1` 关掉这一层。

## 📋 通用参数

所有接口均支持 `?encoding=` 切换输出格式：

| 值 | 说明 |
|----|------|
| `json`（默认） | 结构化 JSON |
| `text` | 纯文本，适合终端/消息推送 |
| `markdown` | Markdown，适合文档/AI 消费 |

> `/v2/60s` 额外支持 `image`（图片直链）和 `image-proxy`（代理图片）。

## ⚙️ 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `HOST` | `0.0.0.0` | 监听地址 |
| `PORT` | `4399` | 监听端口；`dev` / `start` / `bun` / `deno` 脚本里固定为 `4398` |
| `DEBUG` | 未设置 | 设置任意非空值开启请求日志与 `Common.debug` 输出 |
| `OVERSEAS_FIRST` | 未设置 | 设置后 GitHub 裸链优先、jsDelivr 次之（默认先走国内可用的 jsdmirror 镜像） |
| `ENCODING_PARAM_NAME` | `encoding` | 输出格式参数名，可改成 `?format=text` 这类写法 |
| `FETCH_TIMEOUT_MS` | `10000` | 未显式传 `signal` 的上游请求统一超时（毫秒） |
| `DISABLE_HTTP_CACHE` | 未设置 | `1` / `true` 关闭响应缓存中间件，内存缓存与 CDN 缓存头都不再生效 |

## ⚠️ 已知不可用接口（502 降级）

以下接口依赖的上游数据源已启用反爬、要求登录，或从服务器所在网络不可达，**服务端无法绕过**。
它们现在统一返回 `HTTP 502` + 具体原因（响应体 `code: 502`），不再伪装成 200 或 500；
上游恢复或放开限制后，这些接口会自动恢复，无需修改配置。

| 接口 | 原因 |
|---|---|
| `GET /v2/exchange-rate` | 上游 `open.er-api.com` 从服务器网络不可达（连接超时） |
| `GET/POST /v2/fuel-price` | 上游 `qiyoujiage.com` 从服务器网络不可达（连接超时） |
| `GET /v2/maoyan/realtime/movie`、`/tv`、`/web` | 猫眼专业版已启用 JS 反爬，需真实浏览器执行；`/v2/maoyan/all/movie` 正常 |
| `GET /v2/olympics` | `olympics.com` 对服务器 IP 返回 403/429；`/v2/olympics/events` 正常 |
| `GET /v2/beta/kuan` | 酷安 API 的 `X-App-Token` 已失效（403） |
| `GET /v2/beta/qq/profile` | 腾讯 WAF 要求登录态，服务端匿名请求被拦截（need login） |
| `GET /v2/rednote` | 小红书热点接口返回结构变更（`data.items` 缺失），疑似风控或接口改动 |
| `GET /v2/lyric?query=...` | QQ 音乐搜索接口对服务器返回非 JSON（风控/限流），HTTP 200 但无法解析 |

> 这些接口的返回示例：`{"code":502,"message":"接口暂不可用：猫眼专业版已启用反爬保护，服务端无法获取实时数据（…）。这属于上游数据源侧的限制…","data":null}`

## 🔧 与原项目的区别

| | 原项目 (vikiboss/60s) | 本 Fork |
|---|---|---|
| 框架 | Oak (Deno-first) | **Hono 5** |
| 平台 | Deno Deploy | **Vercel**（主） |
| 运行时 | Deno / Bun / Node / CF | **Node.js / Bun / Deno / CF Workers** |
| 依赖 | @oak/oak | hono + @hono/node-server |
| 部署 | Docker / Deno Deploy / CF Workers | Vercel 一键 / Docker / wrangler |
| 缓存 | 无 | 内存 LRU + CDN `s-maxage`，single-flight、ETag/304、预 gzip |
| 模块代码 | — | 核心逻辑零改动，改为原生 Hono handler |

详见 [docs/architecture.md](./docs/architecture.md)。

## 📁 项目结构

```
├── api/
│   └── index.ts          # Vercel 入口（getRequestListener(app.fetch)）
├── node.ts               # Node.js 入口
├── bun.ts                # Bun 入口
├── deno.ts               # Deno 入口
├── cf-worker.ts          # Cloudflare Workers 入口
├── src/
│   ├── app.ts            # Hono 实例：中间件、站点路由、404/500
│   ├── routes.ts         # 75 条路由定义（动态 import），/endpoints 共 78 条路径
│   ├── middlewares/
│   │   ├── encoding.ts   # encoding 参数 → c.set('encoding')
│   │   └── cache.ts      # GET 响应缓存（内存 LRU + single-flight + ETag/304 + 预 gzip）
│   ├── common.ts         # 公共工具 + 响应助手（json/text/markdown/...）
│   ├── config.ts         # 配置
│   ├── types.ts          # Env 类型（Context<Env>）
│   ├── fetch.ts          # fetch 包装（默认 10s 超时）
│   ├── docs-content.ts   # /docs 页面入口（调用 docs/render.ts 生成 HTML）
│   ├── docs/
│   │   ├── render.ts     # 文档渲染器（搜索、锚点、复制、502 提示）
│   │   └── data/         # 各分类接口的文档数据（参数、字段、示例）
│   └── modules/          # 51 个业务模块（原生 Hono handler）
├── scripts/
│   ├── smoke-test.mjs    # 端到端冒烟测试（pnpm run smoke）
│   └── bench.mjs         # 本机延迟基准（node scripts/bench.mjs，默认打 4400 端口）
├── docs/                 # 项目文档（architecture 现行；hono-* 计划/调研；legacy/ 历史）
├── vercel.json           # Vercel 部署配置
├── CLAUDE.md             # AI 编码助手开发规范
└── package.json
```

## 🤝 社区与致谢

- **原项目**: [vikiboss/60s](https://github.com/vikiboss/60s) — 感谢原作者的开源贡献
- **QQ 群**: [595941841](https://qm.qq.com/q/RpJXzgfAMG) (问题反馈、使用交流)
- **本项目**: [Chuc-Jie/60s](https://github.com/Chuc-Jie/60s)

## 🪪 License

[MIT](license) License © 2022-PRESENT Viki
