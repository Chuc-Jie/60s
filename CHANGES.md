# 变更记录

本项目是 [vikiboss/60s](https://github.com/vikiboss/60s) 的 Vercel fork（当前基于 Hono 5 实现）。
Oak 时代的改造历史见历史文档 [docs/legacy/CHANGES.md](docs/legacy/CHANGES.md)；本文件只记录现行版本之后的变更。

## v2.55.0 · 2026-12-10

同步上游 v2.55.0 的接口行为；代码仍为本站自己的 Hono 实现（上游是 Oak，不能直接合并）。

### 同步上游

- **/v2/og 重写**（对应上游 fee9eb0「修复 og 解析问题」，close #104）
  - 用 cheerio 解析页面 head，支持 og:title / og:description / og:image / og:image:url / twitter:image，同时兼容 property= 与 name= 两种写法。
  - 缺少 og:title 时回退到 title 标签；相对路径的封面图按页面地址转成绝对地址，仅保留 http(s)。
  - 按响应头、meta charset、字节嗅探的顺序判定编码，iso-8859-1 按 windows-1252 解码，避免 GBK/日文站点乱码。
  - 单页最多读取 30KB、单次请求 8 秒超时、最多跟随 5 次重定向。
  - 新增 SSRF 防护：拒绝非 http(s) 协议、localhost/.local/.internal，以及私网和保留地址（含 169.254.169.254 云元数据、CGNAT、IPv6 ULA/链路本地），每次重定向都会重新校验。
  - 错误语义：参数或地址不合法返回 400，目标不可达或返回非 2xx 返回 502（此前统一 500）。
  - 字节处理改用 Uint8Array 手工拼接，不再依赖 Node Buffer，Cloudflare Workers 目标同样可用。

### fork 自有改动（累计）

- 响应缓存中间件：进程内 LRU + single-flight + Cache-Control(s-maxage) + ETag/304 + 预压缩；随机、依赖客户端 IP、依赖登录态的接口不缓存（fee956f）。
- 78 条路由改为懒加载模块，冷启动 import 从 608ms 降到 133ms（fee956f）。
- 统一 10 秒请求超时（FETCH_TIMEOUT_MS 可调）；/v2/ip 改用 api.ip.sb 并加短期缓存（fee956f）。
- 上游已失效的 8 个接口统一返回 502 并说明原因，/docs 与 readme 标注（3625364）。
- /docs 重写为按接口展示请求参数、返回字段与多组请求示例（0404d1e、566f618）。
- 天气接口改用内置行政区划名录解析城市，修复汕头/广州等查不到、错误状态码与 days 参数（7b9e9f5 及后续）。

### 工具

- 新增 scripts/upstream-check.mjs：列出基线之后上游改动接口相关文件的提交，发版前跑一次；基线取与本地版本号同名的上游 tag（v2.55.0），没有则退回 merge-base。
