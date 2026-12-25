# ⏰ 60s API

> [!IMPORTANT]
> 公共实例 `https://60s.viki.moe` 部署在 Cloudflare Workers，每日请求额度有限，仅供开发调试；生产环境建议自行部署。

[![GitHub](https://img.shields.io/github/v/release/vikiboss/60s?label=GitHub)](https://github.com/vikiboss/60s) [![Docker](https://img.shields.io/docker/v/vikiboss/60s?style=flat&label=Docker)](https://hub.docker.com/r/vikiboss/60s) ![Node.js](https://img.shields.io/badge/Node.js-6DA55F?logo=node.js&logoColor=white) [![群](https://img.shields.io/badge/%E4%BC%81%E9%B9%85%E7%BE%A4-595941841-ff69b4)](https://qm.qq.com/q/RpJXzgfAMG)

一系列高质量、开源、可靠的开放 API，帮你快速获取每日资讯、热搜榜单、生活服务和实用工具数据。项目基于 [Hono v5](https://hono.dev/) 构建，支持 Node.js、Docker、Cloudflare Workers、Vercel、Bun 和 Deno 部署。

`/v3` 是当前维护的 API；`/v2` 已停止维护，将于 2027-07-01 停止服务，请尽快迁移至 `/v3`（迁移指南见 `/skill.md`）。

## 🤖 用 AI 快速开始

把下面这段话发给 AI，让它读取 `/skill.md` 并帮你接入：

```txt
请阅读 https://60s.viki.moe/skill.md, 帮我接入 60s API。
```

自托管实例可将地址替换为 `http://localhost:4399/skill.md`。

## ✨ 功能概览

- **每日资讯**：每天 60 秒读懂世界（JSON / 文本 / Markdown / PNG、RSS）、AI 资讯、IT 资讯、历史上的今天。
- **热搜榜单**：微博、知乎、百度、抖音、B 站、今日头条、贴吧、夸克、懂车帝、豆瓣、Hacker News、IT 之家等。
- **生活服务**：天气与预报、油价、金价、汇率、必应每日壁纸、奥运奖牌榜。
- **实用工具**：百度百科、歌词搜索、翻译、二维码、IP、WHOIS、Open Graph、疯狂星期四。
- **趣味内容**：一言、段子、今日运势、答案之书、发病文学、Epic 免费游戏、JavaScript 面试题等。

## 🚀 快速开始

### 在线体验

```bash
# JSON（默认）
curl "https://60s.viki.moe/v3/60s"

# 纯文本
curl "https://60s.viki.moe/v3/60s?format=text"

# Markdown
curl -H "Accept: text/markdown" "https://60s.viki.moe/v3/60s"

# 图片
curl "https://60s.viki.moe/v3/60s?format=image" --output 60s.png
```

所有 `/v3` 接口均支持通过 `format` 参数或 `Accept` 请求头选择 `json`、`text`、`markdown`（部分接口支持图片等特殊格式）。

### 本地运行

```bash
pnpm install
pnpm run start
# 默认运行在 http://localhost:4398
```

开发时使用 `pnpm run dev` 开启热更新。

### Docker

```bash
docker run -d \
  --restart always \
  --name 60s \
  -p 4399:4399 \
  vikiboss/60s:latest
```

### Cloudflare Workers

仓库已预置 Workers 配置，也可以 Fork 后在 Cloudflare 中通过 GitHub 直接部署。命令行部署：

```bash
pnpm install
pnpm run cf:deploy
```

### 本 fork 的自托管增强

- **HTTP 响应缓存**：`/v3` 与 `/v2` 的确定性 GET 响应会进入进程内 LRU 缓存（单飞回源、TTL、容量上限），并附带 `ETag` / `304`、`s-maxage` 与预压缩 gzip；`forceUpdate=1` 可绕过缓存。设置 `DISABLE_HTTP_CACHE=1` 可整体关闭缓存。缓存仅驻留于当前进程，多实例之间不共享。
- **按需加载**：cheerio 与旧版 v2 路由按需导入，降低冷启动成本。
- **天气城市数据**：优先使用内置城市代码表，在线地名搜索仅作兜底。
- **更多运行入口**：`pnpm run bun`、`pnpm run deno` 分别使用 Bun 与 Deno 启动；Vercel 使用仓库内的 `vercel.json` 和 `api/index.ts` 部署。
- **旧文档链接**：`/docs` 重定向到官方调试面板 `/v3/docs`。

## 📚 文档与入口

- 调试面板：https://60s.viki.moe/v3/docs
- OpenAPI JSON：https://60s.viki.moe/v3/openapi.json
- AI Skill：https://60s.viki.moe/skill.md
- 在线文档：https://60s-api.apifox.cn/
- 60s RSS：https://60s.viki.moe/v3/60s/rss

## 🤝 社区与支持

- GitHub Issues：https://github.com/vikiboss/60s/issues
- QQ 群：595941841
- 致谢：[RSSHub](https://github.com/DIYgod/RSSHub)、[RanksLiveApi](https://github.com/Rankslive/RanksLiveApi)

## 🪪 License

[MIT](license) License © 2022-PRESENT Viki
