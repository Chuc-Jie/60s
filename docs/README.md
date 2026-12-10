# 项目文档

本目录收集 60s API 的项目文档，按「现行」与「历史」分层。

## 现行文档

| 文档 | 内容 |
| --- | --- |
| [architecture.md](./architecture.md) | 现行架构与迁移记录：Deno/Oak → 手写 Vercel handler → Hono 5；入口、路由、中间件、部署拓扑 |
| [hono-migration-plan.md](./hono-migration-plan.md) | Hono 迁移的分阶段实施方案与实施记录（阶段 A/B/C、每步验收、行为差异清单、回滚方案） |
| [hono-research.md](./hono-research.md) | Hono 框架调研：Oak → Hono 概念对照、版本与适配器选型、已知坑（附官方文档来源） |

## 历史文档（legacy/）

2026-07 的文档，描述 Hono 迁移**之前**的 Oak / Vercel 架构。仅作记录保留，结论与代码示例可能与现状不符，请勿据此改动代码。

- [legacy/CHANGES.md](./legacy/CHANGES.md) — Vercel 改造记录（Oak → 手写 Vercel handler 时代的逐项改动与理由）
- [legacy/REPORT.md](./legacy/REPORT.md) — 全模块实现分析报告（54 模块逐行审计）
- [legacy/COPILOT.md](./legacy/COPILOT.md) — Oak 时代的 Copilot 编码指导
- [legacy/collections.md](./legacy/collections.md) — 调研期收集的第三方 API 地址笔记

## 其他文档在哪里

- 根目录 [readme.md](../readme.md) — 项目介绍、部署方式、接口清单
- 根目录 [CHANGES.md](../CHANGES.md) — 版本变更记录（同步上游行为与 fork 自有改动）
- 根目录 [CLAUDE.md](../CLAUDE.md) — 面向 AI 编码助手的开发规范（现行 Hono 架构）
- 运行时接口文档由 `/docs` 页面提供，数据源在 `src/docs/data/`
